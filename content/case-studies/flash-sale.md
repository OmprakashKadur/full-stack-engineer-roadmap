# Case study: flash sale

> A million people, ten thousand phones, one second. The trick is to see that almost everyone must be told no, and to do that cheaply, far away from the database.

## 1. Clarify

| Question | Assumption |
|---|---|
| What's sold? | One product, 10,000 units, at 10:00:00 sharp |
| How many people? | 1M waiting on the page |
| Limit per person? | One each |
| Overselling? | Never |
| Fairness? | Fastest internet shouldn't always win; bots shouldn't win at all |

Tickets and popular hotel rooms are the same problem.

## 2. Requirements

- **Functional:** see the sale page, try to buy, hold an item while paying, release it if payment fails.
- **Non-functional:** never sell more than 10,000; the rest of the shop stays up; everyone gets an honest answer quickly.

## 3. Estimates

- Requests: 1M people clicking in the first seconds, many more than once ≈ **several million requests** in ten seconds.
- Actual orders: **10,000**. So over 99% of requests should never reach the database.
- Admit **500 people a second** to checkout: if everyone admitted buys, stock is gone in 20 seconds.

**That last number is the whole design.** 500 a second is easy for one Postgres database.

## 4. API

```
GET  /sale/{id}             static page from the CDN, with a countdown
POST /sale/{id}/queue       → { ticket }           signed; join the waiting room
GET  /sale/{id}/queue/me    → { position } or { admission token }
POST /sale/{id}/reserve     needs an admission token → { reservationId, expiresAt }
POST /orders                { reservationId, payment }
```

## 5. Data model

```
stock(sale_id, remaining, CHECK (remaining >= 0))
reservations(id, sale_id, user_id, status, expires_at, UNIQUE (sale_id, user_id))
orders(id, reservation_id UNIQUE, payment_id, status)
```

`UNIQUE (sale_id, user_id)` enforces one each. `CHECK` makes overselling impossible even if the code is wrong.

## 6. High-level design

```mermaid
flowchart TD
  Users[1M shoppers] --> CDN[CDN: page and countdown]
  Users --> Wait[Waiting room]
  Wait -- 500 a second --> Res[Reservation service]
  Wait -- sold out --> No[Sold out page on CDN]
  Res --> DB[(Stock and reservations)]
  Res --> Pay[Payment]
  Pay -- paid --> Order[Order confirmed]
  Pay -- failed or expired --> Release[Unit returned]
  Release --> DB
```

## 7. Deep dives

**The waiting room does the work.** Everyone joins a queue and only a steady trickle goes through. Two rules make it fair:

- People who arrive **before 10:00 get a random position** at 10:00. Otherwise it rewards whoever refreshes fastest, which means bots.
- People after 10:00 go to the back, in order.

Positions live in Redis. Clients ask "is it my turn?" every few seconds with a random delay. When the stock is gone, the answer becomes a cached "sold out" page and traffic drops immediately.

**Reserving a unit, in one transaction:**

```sql
UPDATE stock SET remaining = remaining - 1
 WHERE sale_id = $1 AND remaining > 0;         -- no row changed means sold out

INSERT INTO reservations (id, sale_id, user_id, status, expires_at)
VALUES ($2, $1, $3, 'held', now() + interval '5 minutes');   -- fails if they already have one
```

Every buyer updates the same row, so they wait for each other. One row handles hundreds of short updates a second, which suits our 500. Need more? Split the stock into ten rows of 1,000 and pick one at random, trying another when it's empty.

**Why not count in Redis?** You can, and it's faster. But if Redis restarts and loses the count, you oversell, and you still need the database to record reservations. With the waiting room in front, you don't need the speed. *Explaining why you don't need it is a better answer than using it.*

**Releasing units.** Payment fails or five minutes pass: a job marks the reservation expired and adds the unit back **in one transaction**, changing the row only if it's still `held`. That check stops the same unit being returned twice.

**The nasty race: the payment succeeds just after the hold expires.** Set the payment's own time limit shorter than the hold (four minutes against five). If it still happens, try to take a fresh unit; if none are left, refund automatically and say so.

**Bots.** Require a signed-in account created before the sale was announced, one ticket per account, rate limits, and a challenge when joining. Review orders sharing one address or card before shipping.

**Protecting the rest of the shop.** Run the sale on separate servers and a separate database, so if it falls over, normal shopping carries on.

## 8. Failure modes

- **Everyone's countdown ends at once** → browsers add up to two seconds of random delay. Positions are drawn at random anyway, so nobody loses out.
- **Payment provider slows down** → lower the admission rate automatically. That's the main control during the sale.
- **Reservation service crashes** → admission tokens are signed and short-lived, so a restarted server can still check them.

## 9. How answers differ by level

- **Mid:** atomic stock update, reservation with expiry, caching the page.
- **Senior:** waiting room with a calculated admission rate, releasing units, late payments, isolating the sale.
- **Staff:** fairness and bots as product decisions, rehearsals with realistic load, what staff can change mid-sale, and what to tell the 990,000 who lose.

## Practise these follow-ups

1. Now there are numbered seats, and people choose their own. What changes?
2. Stock sits in five warehouses. How do you split it?
3. At 10:00:05 you discover a pricing mistake. How do you stop the sale?
4. How do you test this before the day?

Related bank: [system design questions](../questions/system-design.json).
