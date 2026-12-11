# Case study: payments system

> The correctness question. Anyone can draw a payment service; interviewers want to see what happens when the network fails between "charge the card" and "save that we charged it".

## 1. Clarify

| Question | Assumption |
|---|---|
| What are we building? | Payments for a marketplace: buyers pay, sellers are paid out weekly |
| Payment methods? | UPI and cards, through an outside payment provider. We never touch card numbers |
| Scale? | 5M orders a day, with a 10× peak during sales |
| Refunds? | Full and partial |
| What matters most? | Never charge twice, never lose a payment. A slow payment is better than a wrong one |

## 2. Requirements

- **Functional:** take a payment, refund it, pay sellers, show each payment's status.
- **Non-functional:** no double charges, every rupee traceable, 99.99% available, an audit trail that can't be edited.

## 3. Estimates

- Payments: 5M a day ≈ **58/s**, about **600/s** at peak. Small. **This is a correctness problem, not a scale problem,** and saying so early is a strong signal.
- Ledger: about 4 entries per payment → 20M rows a day ≈ 7 billion a year. At 200 bytes each that's **1.5 TB a year**: one well-partitioned Postgres can start, and shard later.

## 4. API

```
POST /payments               Idempotency-Key: <order id + attempt>
     { orderId, amountMinor, currency, method }   → 202 { paymentId, status: "pending", nextAction }
GET  /payments/{id}          → { status }
POST /payments/{id}/refunds  Idempotency-Key: …   { amountMinor }
POST /webhooks/provider      signed by the provider
```

It returns **202, not 200**: UPI and card checks take seconds to minutes, so the result arrives later.

## 5. Data model

```
payments(id, order_id, amount_minor, currency, status, provider_ref, idempotency_key UNIQUE, created_at)
ledger_entries(id, transaction_id, account, amount_minor, created_at)   -- only ever inserted
webhook_events(provider_event_id PRIMARY KEY, body, received_at)
outbox(id, event, created_at, sent_at)
```

Money is a whole number of paise or cents. **Never a float.**

## 6. High-level design

```mermaid
flowchart TD
  App[Checkout app] --> API[Payment API]
  API --> DB[(Payments and ledger)]
  API --> PSP[Payment provider]
  PSP -- webhook --> Hook[Webhook handler]
  Hook --> DB
  DB -- outbox --> Queue[[Event queue]]
  Queue --> Orders[Order service]
  Recon[Reconciliation job] --> DB
  Recon --> PSP
```

## 7. Deep dives

**A payment is a state machine.** Status only moves along these arrows, enforced in the database (`UPDATE … WHERE id = ? AND status = 'pending'`). A late webhook saying "failed" can't undo a success.

```mermaid
stateDiagram-v2
  [*] --> created
  created --> pending
  pending --> succeeded
  pending --> failed
  succeeded --> refunded
```

**The question they're waiting for: we call the provider, and the request times out. Did the customer pay?** You can't know. So:

1. Save the payment as `pending` **before** calling the provider.
2. Send the provider **our payment id as its idempotency key**.
3. On a timeout, *don't* mark it failed. Leave it pending.
4. Find out: from the webhook, or by asking the provider for the status after 30 s, 2 min, 10 min.
5. Retrying with the same key is safe. A new key could charge twice.

**Idempotency in our own API.** Insert the key with a unique constraint, in the same transaction as the payment. If it's already there, return the saved payment. The same key with a different amount is an error.

**Webhooks** arrive late, twice, out of order, or never. Check the signature, insert the event id (a duplicate does nothing), reply 200 quickly, and process from a queue. **Never rely on webhooks alone.**

**Double-entry ledger.** Every movement is two or more rows that add up to zero:

| Transaction | Account | Amount |
|---|---|---|
| Buyer pays ₹1,000 | provider_receivable | +100000 |
| | seller_payable | −90000 |
| | platform_fee | −10000 |

Rows are never edited; a mistake is fixed by adding a reversing entry. A balance is the sum of the rows, so you can always explain it.

**Reconciliation** is the safety net. Every day, compare our ledger with the provider's settlement file. Paid there but pending here: fix it. Paid here but missing there: alert a person. **Mentioning this unprompted is what separates senior candidates.**

## 8. Failure modes

- **Provider down** → switch to a second provider for *new* payments only. Never move one that's pending: it may have gone through.
- **Our database down** → refuse payments. Don't take money you can't record.
- **Crash after saving, before publishing the event** → the outbox sends it later.
- **Two refund requests at once** → lock the payment row and check that refunds don't exceed the amount paid.

## 9. How answers differ by level

- **Mid:** payment table, provider, idempotency key, webhooks.
- **Senior:** timeouts and unknown results, state machine, ledger, outbox, reconciliation.
- **Staff:** several providers and routing, staying outside card-security (PCI) scope, payouts and disputes, multi-region, what to show the customer when the truth isn't known yet.

## Practise these follow-ups

1. The customer sees "failed", but their bank shows the money gone. Walk through what happened.
2. How would you add wallets, so one order can be paid partly from a wallet and partly by card?
3. Seller payouts run weekly. How do you make sure a crash half-way doesn't pay anyone twice?
4. Finance says the ledger is ₹500 out. How do you find it?

Related bank: [system design questions](../questions/system-design.json). Code: [wallet and payments solution](/solutions/mc-013).
