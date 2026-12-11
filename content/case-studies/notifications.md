# Case study: notification system

> Looks like plumbing, and it is. The depth is in keeping a marketing blast from delaying a sign-in code, and in never sending the same message twice.

## 1. Clarify

| Question | Assumption |
|---|---|
| Channels? | Push, email, SMS, plus an in-app inbox |
| Who sends? | 50 internal teams, through one API |
| Scale? | 100M users, 500M notifications a day |
| Kinds? | **Urgent** (sign-in codes, fraud), **normal** (order shipped), **bulk** (offers) |
| How fast? | Urgent within 5 seconds; bulk within hours |

## 2. Requirements

- **Functional:** send to one person or a large group; templates in many languages; user preferences and quiet hours; scheduling; delivery status.
- **Non-functional:** urgent messages are never stuck behind bulk; no duplicates; unsubscribing is always respected; survive a provider outage.

## 3. Estimates

- 500M a day ≈ **5,800/s** on average.
- A campaign to 50M people in one hour ≈ **14,000/s** on top.
- Delivery log: 500M × 200 bytes = **100 GB a day**. Keep 30 days of detail, then totals only.
- SMS is by far the dearest channel, so cost matters: prefer push, and use SMS as a fallback.

## 4. API

```
POST /notifications        Idempotency-Key: order-123-shipped
{ userId, template: "order_shipped", data: { orderId: 123 }, priority: "normal" }
→ 202 { notificationId }

POST /campaigns            { template, segment, sendAt }
GET  /notifications/{id}   → status for each channel
```

Callers say **what happened**, not which channel to use. Preferences decide that.

## 5. Data model

```
preferences(user_id, category, push, email, sms, quiet_hours, timezone)
devices(token PRIMARY KEY, user_id, platform, last_seen)
notifications(id, user_id, template, data, priority, idempotency_key UNIQUE, created_at)
deliveries(notification_id, channel, status, provider, provider_ref, attempts,
           PRIMARY KEY (notification_id, channel))
```

## 6. High-level design

```mermaid
flowchart TD
  Teams[Product teams] --> API[Notification API]
  API --> Router[Router: preferences and templates]
  Camp[Campaign service] --> Router
  Router --> Q1[[Urgent queues]]
  Router --> Q2[[Normal and bulk queues]]
  Q1 --> W[Channel workers]
  Q2 --> W
  W --> Prov[Push, email and SMS providers]
  Prov -- delivery webhooks --> Log[(Delivery log)]
  W --> Log
```

## 7. Deep dives

**Separate queues for each channel and priority.** One shared queue is the classic mistake: a 50M-person campaign goes in, and the next sign-in code waits behind it for an hour. Give urgent messages their own queues **and their own workers**. Separate by channel too, so a slow email provider doesn't hold up push.

**The router decides**, in this order:

1. Has the user turned this category off? Stop. (Urgent security messages can't be turned off.)
2. Are they at their daily limit? Drop bulk.
3. Quiet hours in **their** time zone? Hold until morning, unless urgent.
4. Which channel? Push if there's a device, otherwise email; SMS for urgent only.
5. Fill in the template in their language.

Check preferences again **just before sending**. Someone may unsubscribe while a message waits in the queue.

**No duplicates.** Queues deliver at least once, so a worker may see a message twice. Before sending, it claims the `deliveries` row: `UPDATE … SET status = 'sending' WHERE … AND status = 'queued'`. No row changed means somebody else has it.

There's still a gap: the worker sends, then crashes before saving. **You can't remove it, only choose**: send again (perhaps twice) or not (perhaps never). For a sign-in code, send again. For an offer, don't. If the provider accepts an idempotency key, pass one and the gap closes.

**Retries.** Temporary errors: try again after 1 s, 5 s, 30 s, with random variation, then move to a dead-letter queue. Permanent errors (bad number, uninstalled app): don't retry; **delete the device token or mark the address bad.** Repeatedly emailing dead addresses gets your whole domain treated as spam.

**A provider goes down.** Have two for SMS and email. After several failures, stop calling the bad one (a circuit breaker) and use the other. A sign-in code is useless after five minutes, so **every message carries an expiry** and workers drop stale ones.

**Campaigns.** Don't create 50M messages at once. A job walks through the segment in pages of 1,000, remembering where it got to, and feeds the bulk queue at a controlled rate. That makes it resumable after a crash and **stoppable when someone spots a typo**.

**Push is not guaranteed.** The provider's "accepted" doesn't mean the phone showed it. Anything important goes in the in-app inbox as well.

## 8. Failure modes

- **A team's bug sends 1M messages** → a limit per team, and an emergency stop per template.
- **Queue grows faster than it empties** → scale workers up to the provider's rate limit, then drop bulk first.
- **Wrong time zone** → if it's unknown, use the country's, and stick to safe hours.

## 9. How answers differ by level

- **Mid:** API, queue, workers, providers, preferences.
- **Senior:** priority isolation, duplicates and the crash gap, retries, provider failover, campaigns in pages.
- **Staff:** limits and cost charged to teams, email reputation, consent law, measuring whether notifications help or just make people leave.

## Practise these follow-ups

1. Merge "Asha liked your post" × 40 into "Asha and 39 others".
2. A user has three phones and reads it on one. Clear it from the others.
3. Marketing wants each message sent at the time that user is most likely to open it. Design it.
4. How do you prove to a regulator that someone who unsubscribed was never messaged again?

Related bank: [system design questions](../questions/system-design.json).
