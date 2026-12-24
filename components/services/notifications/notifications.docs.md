---
description: Turns the domain events of the other services into the desk's activity feed.
owner: platform
labels: service, notifications, events
---

# Notifications service

Port 4716. Knows the other services only through their events.

| Endpoint | Permission | Does |
| --- | --- | --- |
| `GET /` | | The last 100 activities, newest first |
| `POST /events` | `events:deliver` | Receives domain events from other services |

Listens to every topic in `contracts/events`. The words for each topic are in `descriptions.ts`. Adding a topic to `DomainEvents` makes the build fail until it has a description there.

The feed starts empty when the service starts.
