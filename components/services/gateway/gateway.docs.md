---
description: The single entry point of the browser, with sign-in and routing to the services.
owner: platform
labels: service, gateway, security
---

# Gateway

Port 4710. The web app talks to nothing else.

| Endpoint | Does |
| --- | --- |
| `GET /api/session` | Who is signed in, and who works on the desk |
| `POST /api/session` | Signs in as another member of the desk |
| `/api/<service>/*` | Forwards to the service, needs a session |

## Sign-in

There are no passwords. Single sign-on is simulated: a browser without a session becomes Maya Levin, a trader, and anyone can switch to another member of the desk to see what their role allows.

The session is a signed token in an HTTP-only cookie. The gateway forwards it as a bearer header and leaves permissions to each service.

`/api/<service>/events` is never forwarded. Domain events only travel between services.
