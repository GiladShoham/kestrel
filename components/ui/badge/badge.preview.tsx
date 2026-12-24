import '@kestrel/ui/theme';
import { Badge } from './index';

export function Tones() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, padding: 16 }}>
      <Badge>Paused</Badge>
      <Badge tone="active">Partly filled</Badge>
      <Badge tone="positive">Running</Badge>
      <Badge tone="negative">Rejected</Badge>
      <Badge tone="warning">Near limit</Badge>
    </div>
  );
}
