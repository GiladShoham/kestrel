# Architecture

## Processes

```
browser
  | /api, session cookie
gateway
  | bearer token
  +-- market-data
  +-- orders -------> risk, market-data
  +-- risk ---------> portfolio
  +-- portfolio ----> market-data, orders
  +-- strategies ---> orders, portfolio, risk, market-data
  +-- notifications
```

Arrows are HTTP calls through the typed clients. The browser only knows the gateway. Each store under `data` belongs to exactly one service, and everyone else asks that service.

Facts travel as domain events: a service publishes a topic, the event bus posts it to the peers that service lists in its `main.ts`. Topics are strings and the payload types are in `contracts/events`, next to a table of who publishes and who listens. No import connects the two sides, so check that table before changing a topic or a payload.

## Which scope may use which

| Scope | May import from |
| --- | --- |
| `contracts` | `contracts` |
| `lib` | `lib` |
| `ui` | `ui` |
| `access` | `contracts` |
| `data` | `data/in-memory-db`, `contracts`, `lib` |
| `engine` | `engine`, `contracts`, `lib` |
| `clients` | `contracts`, `lib` |
| `services` | `data`, `engine`, `access`, `clients`, `contracts`, `lib` |
| `hooks` | `clients`, `contracts`, `access/permissions` |
| `widgets` | `ui`, `contracts`, `lib` |
| `pages` | `widgets`, `hooks`, `ui`, `contracts`, `lib` |
| `apps` | `pages`, `widgets`, `hooks`, `ui`, `lib` |

Reasons behind the ones that come up most:

- **`ui` knows no domain.** It takes text and numbers, so it can be used for anything and changes only for design reasons.
- **Widgets take data as props.** Pages call the hooks. That keeps widgets easy to preview and test.
- **Only services touch `data` and `engine`.** The browser gets results, never rules or storage. When the UI needs a number the engine knows, such as a fee, it asks a service.
- **Services do not import services.** They use clients or events.

## Rules for every component

- Import other components only through `@kestrel/<scope>/<name>`. Deep imports bypass the public API.
- No cycles.
- No orphans: an app or a service reaches every component.
- One job each. If the description needs "and also", split it.
- The docs change together with the code.

## Permissions

Every service endpoint that changes state calls `requireUser` from `access/session` and `assertCan` from `access/permissions`. What each role may do is decided there and nowhere else. The UI disables what a role cannot do, but that is a courtesy.

The one exception is `POST /api/session` on the gateway, which is how someone signs in.

Changes to limits and to the kill switch also go to the audit log.

## Conventions

- Ratios are fractions: 0.05 is 5%. `formatPercent` does the conversion.
- Amounts are dollars. Fees are rounded to cents where they are calculated, everything else only when shown.
- Timestamps are ISO 8601 strings.
- A rejected order is a result, not an error. Errors are for requests that were wrong or not allowed.

## Owners

The `owner` in the docs of a component names the team that reviews changes to it.

| Team | Looks after |
| --- | --- |
| `design-system` | `ui` |
| `execution` | Market data, orders, fees, positions and P&L |
| `strategies` | Strategies, signals, indicators and backtests |
| `risk` | Limits, kill switch and audit trail |
| `platform` | Gateway, sessions, permissions, events, shared libraries and the web app |
