---
description: Form for sending a manual market or limit order.
owner: execution
labels: widget, orders
---

# Order ticket

Presentational. The page owns the draft and sends the order, usually with `useOrderTicket`.

```tsx
import { useOrderTicket } from '@kestrel/hooks/use-orders';
import { OrderTicket } from '@kestrel/widgets/order-ticket';

const ticket = useOrderTicket('ORCA');

<OrderTicket
  quotes={quotes}
  draft={ticket.draft}
  onDraftChange={ticket.setDraft}
  estimate={ticket.estimate}
  onSubmit={ticket.submit}
/>;
```

- The two large keys show the bid and the ask. Pressing one picks the side.
- Switching to a limit order starts from the last price. Switching instrument goes back to a market order, so an old price is never sent for a new instrument.
- The presets under the quantity fill it in with one press.
- The venue decides the fee. The cost summary shows the fee, its share of the trade, and what you pay or receive in the end.
- Recent orders in the chosen instrument are listed under the form.
- `blockedReason` disables sending and shows why, for example when the kill switch is on.
- The button always says exactly what it will send.
