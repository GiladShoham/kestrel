import '@kestrel/ui/theme';
import { BacktestForm, type BacktestFormProps } from './index';

function Example(props: Partial<BacktestFormProps>) {
  return (
    <div style={{ width: 280, padding: 16 }}>
      <BacktestForm
        symbols={['BRDX', 'ORCA', 'VELA']}
        initial={{ kind: 'momentum', symbol: 'ORCA', lookback: 20, tradeSize: 100 }}
        onSubmit={() => {}}
        {...props}
      />
    </div>
  );
}

export function Ready() {
  return <Example />;
}

export function Running() {
  return <Example isRunning />;
}

export function Blocked() {
  return <Example blockedReason="Not available to a viewer" />;
}
