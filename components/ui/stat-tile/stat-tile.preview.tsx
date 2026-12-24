import '@kestrel/ui/theme';
import { StatTile } from './index';

export function Row() {
  return (
    <div style={{ display: 'flex', gap: 32, padding: 16 }}>
      <StatTile label="Realised" value="+$2,373" trend="up" />
      <StatTile label="Unrealised" value={'\u2212$486'} trend="down" />
      <StatTile label="Gross exposure" value="$317K" detail="63% of the limit" />
    </div>
  );
}
