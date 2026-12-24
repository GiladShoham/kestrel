---
description: Emergency stop for all trading on the desk, with a confirmation and a reason.
owner: risk
labels: widget, risk
---

# Kill switch

```tsx
import { KillSwitch } from '@kestrel/widgets/kill-switch';

<KillSwitch
  state={killSwitch}
  onTrip={tripKillSwitch}
  onReset={resetKillSwitch}
  blockedReason={reasonAgainst(killSwitch.engaged ? 'kill-switch:reset' : 'kill-switch:trip')}
/>;
```

The same control stops trading and allows it again. Both ask for a reason first. The striped frame is reserved for this control and for the banner that says trading is stopped, so do not use it elsewhere.

`blockedReason` applies to the current position of the switch. A trader can trip it but not reset it.
