---
description: Accepts orders after a risk check, fills them against live quotes and cancels them.
owner: execution
labels: service, orders
---

# Orders service

Port 4713. The only owner of `data/orders-store`.

| Endpoint | Permission | Does |
| --- | --- | --- |
| `GET /` | | Lists the orders of the session, newest first |
| `GET /estimate` | | Prices a draft given as query parameters, places nothing |
| `POST /` | `order:place` | Places an order |
| `POST /:id/cancel` | `order:cancel` | Cancels a working order, 409 when it is already done |
| `POST /events` | `events:deliver` | Receives domain events from other services |

Endpoints for many orders at once are in `services/bulk-orders`, mounted here under `/bulk`.

Orders name a `venue`, `exchange` or `dark-pool`, which decides the fee. Without one they go to the exchange.

## Life of an order

1. The draft is validated and priced at the current quote.
2. The risk service checks it. A refused order is stored as `rejected` with the reason.
3. It trades at once if the quote allows. What is left is tried again every second.

## Events

Publishes `order.placed`, `order.filled`, `order.cancelled` and `order.rejected`. Listens to `risk.kill-switch-changed` and cancels all working orders when the switch goes on.
