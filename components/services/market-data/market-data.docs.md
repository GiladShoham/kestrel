---
description: Serves live quotes and price history from a simulated exchange feed.
owner: execution
labels: service, market-data
---

# Market data service

Port 4711. Read only, so it needs no permissions.

| Endpoint | Returns |
| --- | --- |
| `GET /quotes` | The latest quote of every instrument |
| `GET /quotes/stream` | The same list every second, as server-sent events |
| `GET /history/:symbol?resolution=minute` | Prices of the current session, one per minute |
| `GET /history/:symbol?resolution=day` | 260 daily closes |

## The feed

`createPriceFeed(now)` simulates ten made-up instruments. Each has its own seeded random walk, so every start tells the same story up to that moment. After that it ticks once a second.
