# Kestrel

The trading desk of our own book. Automated strategies trade the firm's money, and the people on the desk watch them, step in with manual orders and keep the risk inside its limits. There are no outside customers.

The name comes from the kestrel, a small falcon which can hover in one spot against the wind, watching the ground, and dive when it sees its chance. That is the job of the desk: watch the market closely, and act at the right moment.

On the desk you can:

- watch live quotes, positions and P&L
- place and cancel manual orders
- run, pause and backtest strategies
- follow risk limits, and stop all trading with the kill switch

This repository runs against a simulated exchange. All data is in memory and starts from the same believable morning every time, so nothing here can reach a real market.

## Quick start

You need Node 26 and pnpm 12.

```sh
pnpm install
pnpm dev
```

Open http://localhost:4700. You are signed in as Maya Levin, a trader. Switch to another member of the desk in the header to see what their role allows.

| Command | Does |
| --- | --- |
| `pnpm dev` | Starts every service and the web app |
| `pnpm service:orders` | Starts one service, the same goes for the others |
| `pnpm test` | Runs all tests |
| `pnpm typecheck` | Checks types |
| `pnpm build` | Builds the web app into `dist/` |

## Ports

| Process | Port | Override |
| --- | --- | --- |
| Web app | 4700 | `KESTREL_WEB_PORT` |
| Gateway | 4710 | `KESTREL_GATEWAY_PORT` |
| Market data | 4711 | `KESTREL_MARKET_DATA_PORT` |
| Strategies | 4712 | `KESTREL_STRATEGIES_PORT` |
| Orders | 4713 | `KESTREL_ORDERS_PORT` |
| Risk | 4714 | `KESTREL_RISK_PORT` |
| Portfolio | 4715 | `KESTREL_PORTFOLIO_PORT` |
| Notifications | 4716 | `KESTREL_NOTIFICATIONS_PORT` |

`KESTREL_SESSION_SECRET` signs the session tokens. Set it anywhere but on your own machine.

## Structure

Everything is a component under `components/<scope>/<name>`, with its own docs and tests.

| Scope | Holds |
| --- | --- |
| `apps` | What we ship |
| `pages` | One per route, connect hooks to widgets |
| `widgets` | Parts of the desk that know the domain |
| `hooks` | Server state for React |
| `ui` | Design system, knows nothing about trading |
| `clients` | One typed client per service |
| `services` | One HTTP process each |
| `engine` | Trading rules as pure functions |
| `data` | In-memory stores |
| `access` | Sessions and permissions |
| `lib` | General helpers |
| `contracts` | Types shared by all of the above |

Which scope may use which, and why, is in [docs/architecture.md](docs/architecture.md).

## Adding a component

1. Create `components/<scope>/<name>/` and write the code in `<name>.ts` or `<name>.tsx`.
2. Add `index.ts` with named re-exports only. That is the public API, so keep it small and give everything in it a JSDoc comment.
3. Add `<name>.docs.md` with `description`, `owner` and `labels` in the frontmatter, and an example that works.
4. For `ui` and `widgets`, add `<name>.preview.tsx`. Each named export is a component without props that renders on its own.
5. Add `<name>.spec.ts` for anything with logic.
6. Use it. A component that no app or service reaches should not be here.

Import other components through the alias, as in `import { Button } from '@kestrel/ui/button'`, and never reach into their files.
