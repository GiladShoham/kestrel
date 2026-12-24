import '@kestrel/ui/theme';
import { Card } from './index';

export function Basic() {
  return (
    <div style={{ width: 320, padding: 16 }}>
      <Card title="Desk notes">The feed was slow between 10:02 and 10:05.</Card>
    </div>
  );
}

export function WithActions() {
  return (
    <div style={{ width: 320, padding: 16 }}>
      <Card title="Orders" actions={<span>2 working</span>}>
        Limit orders stay here until they trade.
      </Card>
    </div>
  );
}
