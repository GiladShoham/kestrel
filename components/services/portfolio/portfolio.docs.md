---
description: Turns fills into positions and values the desk at live prices.
owner: execution
labels: service, portfolio
---

# Portfolio service

Port 4715. The only owner of `data/positions-store`.

| Endpoint | Permission | Does |
| --- | --- | --- |
| `GET /summary` | | Positions, exposure and P&L at the latest prices |
| `GET /pnl` | | Desk P&L through the session, oldest first |
| `POST /events` | `events:deliver` | Receives domain events from other services |

## Where positions come from

Positions are never edited. On start the service reads today's orders, replays their fills against the price history and so rebuilds both the positions and the P&L curve. From then on it follows `order.filled` events. A fill that arrives twice counts once.

The curve gets a new point every five seconds.
