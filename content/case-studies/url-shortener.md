# Case study: URL shortener

> The classic warm-up design. Interviewers use it to see whether you can run the whole method cleanly: clarify, estimate, design, then go deep on IDs, caching and analytics. Practise it out loud in 45 minutes.

## 1. Clarify (5 minutes)

Ask, then state your assumptions:

| Question | Assumption for this walkthrough |
|---|---|
| Custom aliases? | Yes, optional |
| Expiry? | Optional per link; default never |
| Analytics? | Click counts per link per day, plus country and referrer |
| Scale? | 100 million new links a month, read-heavy (100 reads per write) |
| Edit or delete links? | Owner can disable a link; destination can't change (prevents bait-and-switch) |
| Abuse? | Must block known malware and phishing destinations |

## 2. Requirements

- **Functional:** create a short link (optional alias, optional expiry); redirect; disable; per-link analytics.
- **Non-functional:** redirects fast (p99 under 50 ms at the edge region), highly available reads (a broken redirect breaks other people's pages), links never collide, analytics can be minutes behind.

## 3. Estimates

- Writes: 100M per month ÷ (30 × 86,400 s) ≈ **40 per second**; peak about 3× ≈ 120/s.
- Reads: 100 × writes ≈ **4,000 per second** on average; plan for about **12,000/s** at peak.
- Storage: 100M × 12 months × 5 years = 6 billion links × ~500 bytes ≈ **3 TB**. Fits on a modest cluster; it's not a big-data problem.
- Code length: base62 with 6 characters = 62⁶ ≈ 57 billion codes, enough for 6 billion; use **7 characters** (3.5 trillion) for headroom and to make guessing harder.
- Hot set: a small share of links get most clicks, so a cache of a few GB in Redis serves the bulk of reads.

## 4. API

```
POST /api/links          { url, alias?, expiresAt? }  → 201 { code, shortUrl }
GET  /{code}             → 301/302 Location: <destination>
PATCH /api/links/{code}  { disabled: true }
GET  /api/links/{code}/stats?from=&to=
```

**301 or 302?** A 301 is cached by browsers, so repeat clicks never reach you: cheaper, but you lose analytics and can't disable the link for people who already clicked. Use **302** (or 307) when analytics or disabling matter, which they do here.

## 5. Data model

```
links(code PK, destination, owner_id, created_at, expires_at NULL, disabled BOOL)
clicks_daily(code, day, country, referrer_domain, count)   -- aggregated, not raw
```

Key-value access by `code` dominates, so any store with a fast primary-key read works: Postgres with good caching up to this scale, or DynamoDB/Cassandra if you want effortless horizontal scale.

## 6. High-level design

```mermaid
flowchart TD
  Visitor --> CDN[CDN]
  CDN --> Red[Redirect service]
  Red --> Cache[(Redis cache)]
  Cache -- miss --> DB[(Links)]
  Red -- click events --> Q[[Queue]]
  Q --> Agg[Aggregator]
  Agg --> Stats[(Daily clicks)]
  Creator --> API[Create API]
  API --> ID[ID generator]
  ID --> DB
  API -- later --> Safe[Safe-browsing check]
```

## 7. Deep dives

**Generating codes without collisions**

| Approach | How | Trade-off |
|---|---|---|
| Hash the URL (e.g. first 7 chars of base62(SHA-256)) | Same URL → same code | Collisions need a retry loop; the same URL from two users shares a code, which breaks per-user analytics |
| Random code + uniqueness check | Generate, insert with a unique constraint, retry on conflict | Simple; retries rare while the space is sparse |
| Counter + base62 | A global counter, encoded | No collisions, but sequential codes are guessable and the counter is a bottleneck |
| **Pre-allocated ranges** | Each app server leases a block of 10,000 IDs from a coordinator, encodes them (optionally shuffled with a reversible permutation) | No coordination per request, no collisions; a crashed server wastes part of a block, which is fine |

A strong answer picks ranges (or random + unique constraint at this modest write rate) and explains why.

**Custom aliases:** same table, same unique constraint; reserve words like `api`, `admin`, and block offensive aliases.

**Caching:** read-through cache keyed by code, TTL of hours; cache negative results ("not found") briefly to stop scans from hammering the DB. Disabling a link deletes its cache entry.

**Analytics without slowing redirects:** the redirect handler emits an event to a queue (Kafka, Kinesis, SQS) and returns immediately. Consumers aggregate per minute and upsert into `clicks_daily`. Losing a few events under failure is acceptable; say so.

**Abuse:** check new destinations against a safe-browsing list before activating, rescan periodically, rate-limit creation per user and IP, and add an interstitial for flagged links.

## 8. Failure modes

- Cache down → DB takes full read load: make sure the DB can survive peak reads for a while, or serve from a replica fleet.
- Queue down → redirects must still work; buffer or drop analytics events.
- Hot link (viral) → one cache key gets huge traffic: replicate hot keys or cache at the CDN with a short TTL.
- Region outage → replicate links to multiple regions; reads are local, writes go to one primary (or use a multi-region store).

## 9. How answers differ by level

- **Junior/mid:** clean API, data model, a working ID strategy, cache, and correct estimates.
- **Senior:** compares ID strategies with reasons, separates analytics from the redirect path, covers abuse, hot keys and multi-region.
- **Staff:** asks about the business (free vs paid tiers, retention rules for click data, privacy), sets SLOs, and plans the migration path from one region to many.

## Practise these follow-ups

1. How would you let users edit the destination safely?
2. How do you delete a user's data on request when click data is aggregated?
3. What changes if writes grow 100×?
4. How would you detect and stop someone enumerating all codes?

Related bank: [system design questions](../questions/system-design.json).
