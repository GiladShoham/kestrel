---
description: Guards the desk with limits, pre-trade checks, the kill switch and an audit trail.
owner: risk
labels: service, risk
---

# Risk service

Port 4714. The only owner of `data/audit-log`. Limits and the state of the kill switch live here too.

| Endpoint | Permission | Does |
| --- | --- | --- |
| `GET /status` | | Kill switch state and usage of every limit |
| `GET /audit` | | Changes to limits and the kill switch, newest first |
| `POST /check` | `order:place` | Judges an order before it is accepted |
| `POST /kill-switch/trip` | `kill-switch:trip` | Stops all trading, needs a reason |
| `POST /kill-switch/reset` | `kill-switch:reset` | Allows trading again, needs a reason |
| `PATCH /limits/:id` | `risk:edit-limits` | Changes the ceiling of a limit |

Every change to a limit or to the kill switch is recorded in the audit log with who, when and why.

## Events

Publishes `risk.kill-switch-changed` on every change of the switch, and `risk.limit-usage-changed` each time a limit moves between ok, warning and breached. Limits are measured every three seconds.

A breach does not trip the kill switch by itself. That decision stays with a person.
