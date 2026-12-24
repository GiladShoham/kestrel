import '@kestrel/ui/theme';
import { Button } from './index';

const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, padding: 16 } as const;

export function Variants() {
  return (
    <div style={row}>
      <Button variant="primary">Run backtest</Button>
      <Button>Pause</Button>
      <Button variant="quiet">Cancel</Button>
      <Button variant="buy">Buy 100 ORCA</Button>
      <Button variant="sell">Sell 100 ORCA</Button>
      <Button variant="danger">Stop trading</Button>
    </div>
  );
}

export function Sizes() {
  return (
    <div style={row}>
      <Button size="small">Small</Button>
      <Button>Medium</Button>
      <Button size="large">Large</Button>
    </div>
  );
}

export function Unavailable() {
  return (
    <div style={row}>
      <Button disabled>Disabled</Button>
      <Button variant="primary" isBusy>
        Running
      </Button>
    </div>
  );
}
