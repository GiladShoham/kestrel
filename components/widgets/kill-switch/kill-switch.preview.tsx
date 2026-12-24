import '@kestrel/ui/theme';
import { useState } from 'react';
import type { KillSwitchState } from '@kestrel/contracts/risk';
import { KillSwitch } from './index';

const frame = { minHeight: 320, padding: 16 };

export function Interactive() {
  const [state, setState] = useState<KillSwitchState>({ engaged: false });
  return (
    <div style={frame}>
      <KillSwitch
        state={state}
        onTrip={(reason) => setState({ engaged: true, reason })}
        onReset={(reason) => setState({ engaged: false, reason })}
      />
      <p>{state.engaged ? `Trading is stopped: ${state.reason}` : 'Trading is allowed'}</p>
    </div>
  );
}

export function BlockedForTraders() {
  return (
    <div style={{ padding: 16 }}>
      <KillSwitch
        state={{ engaged: true, reason: 'Feed is stale' }}
        onTrip={() => {}}
        onReset={() => {}}
        blockedReason="Not available to a trader"
      />
    </div>
  );
}
