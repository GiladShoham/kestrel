import type { LimitUsage, LimitUsageLevel, RiskLimitId } from '@kestrel/contracts/risk';
import { formatMoney, formatPercent } from '@kestrel/lib/money';
import { Meter, type MeterProps } from '@kestrel/ui/meter';
import { LimitEditor } from './limit-editor';
import styles from './risk-panel.module.css';

export interface RiskPanelProps {
  usage: LimitUsage[];
  /** Adds a form to change each limit. Leave it out for people who may not. */
  onLimitChange?: (id: RiskLimitId, maximum: number) => void;
}

const levels: Record<LimitUsageLevel, { meter: MeterProps['level']; words: string }> = {
  ok: { meter: 'normal', words: '' },
  warning: { meter: 'warning', words: ', near limit' },
  breached: { meter: 'exceeded', words: ', over limit' },
};

/** How much of each risk limit the desk is using. */
export function RiskPanel({ usage, onLimitChange }: RiskPanelProps) {
  if (usage.length === 0) return <p className={styles.empty}>Waiting for the risk service</p>;

  return (
    <ul className={styles.list}>
      {usage.map(({ limit, used, utilisation, level }) => (
        <li key={limit.id} className={styles.item}>
          <Meter
            label={limit.label}
            value={utilisation / 100}
            valueText={`${formatPercent(utilisation / 100, { digits: 0 })}${levels[level].words}`}
            level={levels[level].meter}
          />
          <p className={styles.amounts}>
            {formatMoney(used)} of {formatMoney(limit.maximum)}
          </p>
          {onLimitChange && <LimitEditor limit={limit} onChange={(maximum) => onLimitChange(limit.id, maximum)} />}
        </li>
      ))}
    </ul>
  );
}
