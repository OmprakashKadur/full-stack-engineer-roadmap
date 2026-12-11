# Case study: ride-hailing dispatch

> The location question. Two things at once: a flood of throwaway location updates, and a small number of trips that must be exactly right. Good answers treat them differently.

## 1. Clarify

| Question | Assumption |
|---|---|
| Which part? | Finding a driver and tracking the trip. Payments and maps are outside services |
| Scale? | 1M drivers online at peak, 5M trips a day, 100 cities |
| Location updates? | Every 4 seconds from each driver |
| How fast a match? | A driver found within about 10 seconds |
| Pooling? | Not now |

## 2. Requirements

- **Functional:** drivers share their location; riders see nearby cars, request, match and track; either side can cancel.
- **Non-functional:** a driver never gets two trips at once; a city keeps working when another fails; a few seconds of stale location is fine.

## 3. Estimates

- Location updates: 1M ÷ 4 s = **250,000 writes a second**. This dominates.
- Trips: 5M a day ≈ **58/s**, perhaps 300/s at peak. Small.
- Memory: 1M drivers × 100 bytes = **100 MB**. All current locations fit in one machine's memory; only the write rate needs several.

So: locations belong **in memory, sharded by city**; trips belong **in a database**.

## 4. API

```
driver app   WebSocket: { lat, lng, at } every 4 s;  receives offers
POST /rides                { pickup, dropoff, productType }   → { rideId }
POST /rides/{id}/accept    (driver)
POST /rides/{id}/cancel
rider app    WebSocket: status and the driver's position
```

## 5. Data model

```
In memory:  cell id → set of drivers;   driver id → { position, status, updatedAt }
Database:   rides(id, rider_id, driver_id, status, pickup, dropoff, price, version)
            drivers(id, status, current_ride_id)
History:    location points → stream → cheap storage, for prices, disputes and arrival times
```

## 6. High-level design

```mermaid
flowchart LR
  Driver[Driver app] --> Gate[WebSocket gateways]
  Rider[Rider app] --> Gate
  Gate --> Loc[Location service by city]
  Gate --> Ride[Ride service]
  Ride --> Match[Matching service]
  Match --> Loc
  Match --> ETA[Travel time service]
  Ride --> DB[(Rides database)]
  Loc -- history --> Stream[[Event stream]]
```

## 7. Deep dives

**Finding nearby drivers.** "Within 3 km" against a million rows with an ordinary index is slow: latitude and longitude indexes each cover a whole strip of the planet. Instead, **divide the map into cells** (hexagons with H3, or squares with geohash) and keep a set of drivers per cell. To search, look in the rider's cell and its neighbours, then go one ring wider until you have enough candidates.

Always check the neighbours: the closest driver may be 20 metres away in the next cell.

**Straight-line distance is the wrong measure.** A driver 300 m away across a river may be 15 minutes away. Use cells to pick about 20 candidates, then ask the travel-time service to rank them.

**Matching: first-come or in batches?**

| | Greedy | Batched |
|---|---|---|
| How | Each request takes the nearest driver at once | Collect 2 seconds of requests, then match them all together |
| Good | Simple, instant | Lower total waiting time |
| Bad | Rider A takes a car that was much better for rider B | Adds a delay |

Start greedy; batch in busy areas.

**Never double-book a driver.** Two riders may both choose the same car. Make the claim one atomic step:

```sql
UPDATE drivers SET status = 'offered', current_ride_id = $1
 WHERE id = $2 AND status = 'available';      -- no row changed: someone was first, try the next
```

The offer lasts 15 seconds. No answer: release the driver and offer the trip to the next one. Keep the offer in a table with an expiry rather than in a timer in memory, so a restart doesn't strand anybody.

**The trip is a state machine,** and every change checks the current state:

```mermaid
stateDiagram-v2
  [*] --> requested
  requested --> matched
  matched --> arrived
  arrived --> on_trip
  on_trip --> completed
  requested --> cancelled
  matched --> cancelled
```

That settles the awkward race, "driver arrives as the rider cancels": whichever update lands first wins, and the other is refused and told why.

**Shard by city.** Trips rarely cross cities, so a city's drivers, riders and matching can live together. One city's New Year's Eve doesn't hurt the rest. Big cities get several shards; trips near a border search both.

**Stale drivers.** No update for 15 seconds: leave them out of matching. On reconnecting, the app sends its state again, because **the database decides who's on a trip**, not the phone.

## 8. Failure modes

- **Location server dies** → nothing to restore. Drivers reconnect, and the map refills within 4 seconds. This is why it's fine in memory.
- **Travel-time service slow** → fall back to straight-line distance × 1.4.
- **Ride database fails over** → new requests wait a few seconds; live trips continue on the phones and sync afterwards.
- **Driver enters a tunnel** → predict along the road, and don't cancel.

## 9. How answers differ by level

- **Mid:** location updates, geohash, nearest driver, trip table.
- **Senior:** splits hot locations from durable trips, atomic offers, neighbour cells, sharding by city, failure recovery.
- **Staff:** batched matching and fairness to drivers, surge pricing as a feedback loop, city-by-city rollouts, measuring whether a matching change helped when riders and drivers affect each other.

## Practise these follow-ups

1. Add pooled rides.
2. How do you calculate surge pricing, and stop it jumping about?
3. Some drivers fake their location to get airport trips. How do you catch them?
4. Location updates must drop by half to save battery. What do you lose, and how do you hide it?

Related bank: [system design questions](../questions/system-design.json).
