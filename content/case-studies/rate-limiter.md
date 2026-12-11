# Case study: rate limiter

> A small system with a lot of depth. It tests algorithms, race conditions and one judgement call: what to do when the limiter itself is down.

## 1. Clarify

| Question | Assumption |
|---|---|
| Why limit? | Protect services, share capacity fairly, sell plans (free and paid) |
| Limit by what? | API key when signed in; IP address otherwise |
| Scale? | 1M requests a second, 10M active keys |
| How exact? | A few percent over is fine. A hard spending limit is a different problem |
| Where does it run? | In the API gateway, before our services |

## 2. Requirements

- **Functional:** several rules per key (say 10 a second *and* 1,000 an hour); change rules without a deploy; tell clients when to retry.
- **Non-functional:** adds under 5 ms; keeps working if a node dies; a limiter failure must not become an outage.

## 3. Estimates

- Memory: a token bucket is two numbers. With the key and overhead, about 100 bytes × 10M keys = **1 GB**. Memory isn't the problem.
- Traffic: 1M checks a second ÷ about 100k a second per Redis node = **at least 10 shards**. Traffic is the problem.

## 4. API

When over the limit:

```
HTTP/1.1 429 Too Many Requests
Retry-After: 12
```

Rules live in a config service: `{ plan: "free", limits: [{ rate: 10, per: "second", burst: 20 }] }`.

## 5. Choosing the algorithm

| Algorithm | How | Good | Bad |
|---|---|---|---|
| **Fixed window** | Count per calendar minute | Simplest; one counter | Allows double: 100 at 10:00:59 and 100 more at 10:01:00 |
| **Sliding log** | Keep the time of every request | Exact | Memory grows with traffic |
| **Sliding window counter** | Mix this window's count with part of the last one's | Small and close to exact | An estimate |
| **Token bucket** | Tokens refill steadily; each request takes one | Allows short bursts; two numbers | Two settings to tune |
| **Leaky bucket** | Requests queue and leave at a fixed rate | Very smooth output | Adds delay |

**Choose token bucket** for APIs: real clients are bursty, and a user who was quiet should be able to make 20 quick calls.

## 6. High-level design

```mermaid
flowchart TD
  Client --> GW[API gateway + limiter]
  GW -- allowed --> Svc[Services]
  GW <--> Redis[(Redis shards)]
  Config[Rules service] -- every 30 s --> GW
  GW -- refusals --> Metrics[Metrics]
```

## 7. Deep dives

**The race.** Read the count, check it, write it back: two gateways can both read 9 and both allow the tenth. The check and update must be **one atomic step**, which in Redis means a small Lua script:

```lua
-- KEYS[1] bucket   ARGV: rate per second, burst size
local t = redis.call('TIME')                       -- one clock for all gateways
local now = t[1] + t[2] / 1e6
local b = redis.call('HMGET', KEYS[1], 'tokens', 'at')
local rate, burst = tonumber(ARGV[1]), tonumber(ARGV[2])
local tokens = tonumber(b[1]) or burst
local at = tonumber(b[2]) or now

tokens = math.min(burst, tokens + (now - at) * rate)
local allowed = tokens >= 1
if allowed then tokens = tokens - 1 end

redis.call('HSET', KEYS[1], 'tokens', tokens, 'at', now)
redis.call('EXPIRE', KEYS[1], math.ceil(burst / rate) + 1)   -- a full bucket needn't be stored
return allowed and 1 or 0
```

**Cutting the load.** A network call per request is expensive. Let each gateway **borrow tokens in batches**: take 50 from Redis, spend them locally. That's up to 50× fewer calls for busy keys. The cost: with 20 gateways a key could be off by as much as 1,000, so use small batches for small limits. This trade-off is the best thing to discuss.

**Hot keys.** One huge customer lands on one shard. Batching mostly fixes it; otherwise split the bucket into several with a share of the limit each.

**When Redis is down.** *Fail open* (allow everything) or *fail closed* (refuse)? It depends on the endpoint:

- **Normal APIs: fail open**, with a rough local limit in each gateway. A limiter shouldn't take down the product.
- **Sign-in, one-time codes, paid AI calls: fail closed** or a strict local limit. Here the limit *is* the security or the budget.

**Who is the user?** An office or a mobile network shares one IP address among thousands of people, so IP limits must be generous. Don't trust `X-Forwarded-For` unless your own proxy set it.

**More than one region:** give each region its own share of the limit. One global counter would add 100 ms or more to every request.

**Limiting isn't enough under overload.** If *everyone* is within their limit but the system is struggling, you need load shedding: drop the least important requests first.

## 8. Failure modes

- **Clients retry at once on 429** → send `Retry-After`, and document backoff with random delay.
- **A wrong rule blocks everybody** → ship rules in "log only" mode first.
- **Redis slow rather than down** → a timeout of about 5 ms, then treat it as down.

## 9. How answers differ by level

- **Mid:** compares algorithms, uses Redis, returns 429.
- **Senior:** atomic script, batching, hot keys, fail open or closed per endpoint.
- **Staff:** limiting by cost rather than by count (one search can equal 100 reads), fairness between tenants, load shedding, safe rule rollouts.

## Practise these follow-ups

1. Limit an AI endpoint by tokens, when you only know the count after the reply.
2. A customer says they're blocked at half their limit. How do you investigate?
3. How do you limit failed sign-ins per account without letting an attacker lock people out?

Related bank: [system design questions](../questions/system-design.json).
