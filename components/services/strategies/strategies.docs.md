---
description: Runs and pauses automated strategies, sends their orders and backtests new ideas.
owner: strategies
labels: service, strategies
---

# Strategies service

Port 4712. The only owner of `data/strategies-store`.

| Endpoint | Permission | Does |
| --- | --- | --- |
| `GET /` | | Lists the strategies |
| `GET /templates` | | Lists the marketplace templates, newest first |
| `POST /templates/:id/clone` | `strategy:create` | Adds a paused strategy based on a template |
| `POST /:id/run` | `strategy:control` | Starts live trading, 409 while the kill switch is on |
| `POST /:id/pause` | `strategy:control` | Stops live trading, the position stays open |
| `POST /backtests` | `backtest:run` | Simulates a strategy over 260 days of closes |
| `POST /events` | `events:deliver` | Receives domain events from other services |

## Live trading

Every ten seconds the service reads the signal of each running strategy from the prices of the session. When the position differs from what the signal asks for, it sends a market order to the orders service, which applies the same risk checks as for a person.

### Near the exposure limit

Strategies leave room for people. While the desk uses more than 90% of its gross exposure limit, as reported by the risk service, strategies stop adding to it:

- An order that opens or grows a position is held back. The signal is read again in the next round.
- An order that closes a position goes through. One that would turn a long into a short, or the other way round, is trimmed to the part that closes.

## Events

Publishes `strategy.created` and `strategy.status-changed`. Listens to `risk.kill-switch-changed` and pauses everything when the switch goes on. Resetting the switch does not resume strategies: someone has to run each one again.
