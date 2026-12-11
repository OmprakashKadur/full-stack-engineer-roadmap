# Case study: news feed

> The fan-out question. Interviewers want to see you reason about read vs write amplification, the celebrity problem and ranking, with numbers to back the choice.

## 1. Clarify

| Question | Assumption |
|---|---|
| What's in the feed? | Posts from accounts you follow; text and media links |
| Chronological or ranked? | Ranked, with a "latest" option |
| Scale? | 300M daily active users, 10 feed loads each per day, 50M new posts a day |
| Follow graph? | Average 200 follows; some accounts have tens of millions of followers |
| Freshness? | A new post should appear for followers within a few seconds |

## 2. Requirements

- **Functional:** publish a post; load the feed page by page; follow and unfollow.
- **Non-functional:** feed load p99 under 300 ms; posting fast for the author; freshness within seconds; available over consistent (a missing post for a few seconds is fine).

## 3. Estimates

- Feed reads: 300M × 10 = 3 billion a day ≈ **35,000/s**, about **100,000/s** at peak.
- Posts: 50M a day ≈ **580/s**.
- Fan-out on write: 50M posts × 200 followers = **10 billion feed inserts a day** ≈ 116,000/s. Heavy, but it's spread across many partitions and is just appending IDs.
- Feed cache: keep the latest ~500 post IDs per active user: 300M × 500 × 8 bytes ≈ **1.2 TB** of IDs across a Redis cluster. Large but feasible; inactive users get no precomputed feed.

## 4. API

```
POST /posts                   { body, mediaIds[] }
GET  /feed?cursor=&limit=20   → { items: [post…], nextCursor }
POST /users/{id}/follow
```

Use cursor-based pagination (a ranking score or post ID), never offsets: the feed changes while you scroll.

## 5. Data model

```
posts(post_id, author_id, body, media, created_at)        -- by post_id
follows(follower_id, followee_id, created_at)             -- both directions indexed
feed_cache: user_id → sorted list of (post_id, score)     -- Redis sorted set, capped
```

## 6. High-level design

```mermaid
flowchart TD
  Author --> Post[Post service]
  Post --> Posts[(Posts)]
  Post -- normal authors --> Fan[Fan-out workers]
  Fan --> Feeds[(Feed caches)]
  Reader --> Feed[Feed service: merge and rank]
  Feeds --> Feed
  Posts -- celebrity posts --> Feed
```

## 7. Deep dives

**Push, pull, or hybrid?**

| Model | How | Good for | Problem |
|---|---|---|---|
| Fan-out on write (push) | Insert the post ID into every follower's feed | Fast reads | Celebrities: one post → millions of writes |
| Fan-out on read (pull) | At read time, fetch recent posts from everyone you follow and merge | Cheap writes | Slow reads for users following hundreds of accounts |
| **Hybrid** | Push for normal authors; pull for accounts above a follower threshold, merged at read time | Both | More moving parts |

The hybrid is the expected answer, and the threshold (say 100k followers) is a tunable.

**Ranking:** candidate generation (the merged IDs) → features (author affinity, engagement, recency, media type) → a scoring model → light re-ranking for diversity (don't show five posts in a row from one author). Start with a simple weighted score and say how you'd evolve it to a learned model with offline evaluation and A/B tests.

**Hydration:** the feed holds IDs; the feed service batch-fetches post bodies and author profiles from caches. Deleted or private posts are filtered at this step, so deletions take effect immediately.

**Inactive users:** don't fan out to users who haven't logged in for weeks. Build their feed on demand with the pull path when they return.

**Unfollow:** remove the author's posts lazily at read time (filter by current follow set) rather than rewriting caches.

## 8. Failure modes

- Fan-out backlog after a big event → feeds are a little stale; readers still see celebrity posts via pull.
- Feed cache loss → rebuild from the pull path for affected users; rate-limit rebuilds.
- Hot post → cache hydrated posts aggressively; counts (likes) updated asynchronously and approximately.

## 9. How answers differ by level

- **Mid:** posts store, follow graph, push model with a cache, pagination.
- **Senior:** hybrid fan-out with numbers, ranking pipeline, inactive users, deletion and privacy.
- **Staff:** ranking experimentation and metrics (what are we optimising, and what are the harms?), cost of the cache fleet, multi-region, integrity (spam and abuse in ranking).

## Practise these follow-ups

1. How would you add ads into the feed?
2. How do you keep "seen" posts from reappearing?
3. A user follows 5,000 accounts. Does your design still work?
4. How would you measure whether a new ranking model is better?

Related bank: [system design questions](../questions/system-design.json).
