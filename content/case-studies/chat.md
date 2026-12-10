# Case study: chat and messaging

> Tests real-time delivery, ordering, fan-out and offline handling. The core difficulty is keeping millions of long-lived connections and still delivering every message exactly once from the user's point of view.

## 1. Clarify

| Question | Assumption |
|---|---|
| One-to-one, groups, or both? | Both; groups up to 500 members |
| Scale? | 50M daily active users, 40 messages each per day |
| Features? | Delivery and read receipts, typing indicators, online presence, history sync across devices, media as links |
| End-to-end encryption? | Not in this version; mention how it would change the design |
| Message retention? | Forever, unless deleted |

## 2. Requirements

- **Functional:** send and receive in real time; offline users get messages when they reconnect; history on every device; receipts; presence.
- **Non-functional:** p99 delivery under 500 ms for online users; no lost messages; per-conversation ordering; durable before acknowledged.

## 3. Estimates

- Messages: 50M × 40 = **2 billion a day** ≈ 23,000/s average, about **70,000/s** at peak.
- Storage: ~300 bytes per message with metadata → 600 GB/day → roughly **220 TB a year** before replication. This needs a horizontally scalable store.
- Connections: if 20% of daily users are online at once, that's **10M concurrent WebSockets**. At about 50,000–100,000 connections per gateway server, that's 100–200 gateway servers plus headroom.

## 4. API and protocol

- **WebSocket** for live traffic (send, deliver, receipts, typing); REST for history, conversation lists and media upload URLs.
- Client sends `{clientMsgId, conversationId, body}`. The server replies `ack {clientMsgId, serverMsgId, seq}` only after the message is durably stored.
- The client retries unacknowledged sends with the same `clientMsgId`; the server deduplicates on it. That gives exactly-once from the user's point of view on top of at-least-once delivery.

## 5. Data model

```
messages(conversation_id, seq, server_msg_id, sender_id, body, created_at)   -- partition by conversation_id, sort by seq
conversations(id, type, members[], last_seq)
inbox(user_id, conversation_id, last_read_seq, last_delivered_seq)
```

A wide-column store (Cassandra, ScyllaDB) or DynamoDB fits: writes are append-heavy and reads are "latest N messages of one conversation". Partitioning by conversation keeps each conversation's messages together and ordered by `seq`.

## 6. High-level design

```
clients ⇄ WebSocket gateways ─► chat service ─► message store
                 ▲                    │
                 │                    ├─► sequence per conversation
                 │                    └─► fan-out ─► presence / routing table (user → gateway)
                 └──────── push to online members' gateways
offline members ─► push notification service (APNs / FCM)
```

## 7. Deep dives

**Ordering:** a per-conversation sequence number assigned by the chat service (one logical writer per conversation, e.g. by routing each conversation to a partition owner, or an atomic counter). Clients sort by `seq` and detect gaps; a gap triggers a fetch of missing messages. Global ordering across conversations isn't needed.

**Routing to the right gateway:** a presence/routing store (Redis) maps `user_id → gateway_id` with a TTL refreshed by heartbeats. Fan-out looks up each member and sends to their gateway through a pub/sub or direct RPC.

**Groups:** for 500 members, fan-out on write to each member's gateway is fine. Very large channels (100k+) switch to fan-out on read: members pull new messages when they open the channel.

**Offline and multi-device:** each device keeps `last_seq` per conversation. On reconnect it asks "everything after seq N" for each active conversation. Push notifications are a hint, never the delivery mechanism.

**Receipts and typing:** receipts update `inbox` rows and are fanned out like small messages. Typing indicators are ephemeral: send through pub/sub, never store them.

**Presence at scale:** don't broadcast every status change to every contact. Send presence only to users who have the conversation open, and batch updates.

## 8. Failure modes

- Gateway crash → clients reconnect (with jittered backoff so they don't stampede) to another gateway and resync from `last_seq`.
- Store write fails → no ack, so the client retries; deduplication prevents doubles.
- Fan-out lag → messages are stored first, so they're never lost; they arrive late at worst.
- Hot group → rate-limit and batch deliveries for very active groups.

## 9. Trade-offs to discuss

- WebSocket vs long polling vs server-sent events: WebSocket for two-way traffic; long polling as a fallback for restrictive networks.
- Push vs pull fan-out for large groups.
- End-to-end encryption moves message content off the server's view: no server-side search, and multi-device sync needs key management per device.

## 10. How answers differ by level

- **Mid:** WebSocket gateways, a store partitioned by conversation, acks and retries.
- **Senior:** sequence numbers and gap detection, idempotent sends, routing table, offline sync, large-group strategy.
- **Staff:** capacity per gateway, reconnect storms, multi-region (users homed to a region, cross-region conversations), encryption and compliance (retention, legal hold).

## Practise these follow-ups

1. How do you edit and delete messages across devices?
2. How would you add message search?
3. A celebrity broadcast channel has 2 million members. What changes?
4. How do you deploy a new gateway version without dropping 10M connections at once?

Related bank: [system design questions](../questions/system-design.json).
