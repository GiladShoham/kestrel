import type { AuditEntry } from '@kestrel/contracts/risk';
import { usePositions } from '@kestrel/hooks/use-positions';
import { useRisk } from '@kestrel/hooks/use-risk';
import { useSession } from '@kestrel/hooks/use-session';
import { useStrategies } from '@kestrel/hooks/use-strategies';
import { formatTime } from '@kestrel/lib/time';
import { Card } from '@kestrel/ui/card';
import { DataTable, type DataTableColumn } from '@kestrel/ui/data-table';
import { PositionsTable } from '@kestrel/widgets/positions-table';
import { RiskPanel } from '@kestrel/widgets/risk-panel';
import styles from './risk-page.module.css';

const auditColumns: DataTableColumn<AuditEntry>[] = [
  { id: 'time', header: 'Time', cell: (entry) => formatTime(entry.at) },
  { id: 'actor', header: 'Who', cell: (entry) => entry.actor },
  { id: 'action', header: 'What', cell: (entry) => entry.action },
  { id: 'detail', header: 'Details', cell: (entry) => entry.detail },
];

/** Limits, the positions that use them, and who changed what. */
export function RiskPage() {
  const { usage, audit, updateLimit, error } = useRisk();
  const { summary } = usePositions();
  const { strategies } = useStrategies();
  const { reasonAgainst } = useSession();
  const readOnlyReason = reasonAgainst('risk:edit-limits');

  return (
    <div className={styles.page}>
      <Card title="Limits">
        <RiskPanel usage={usage} onLimitChange={readOnlyReason ? undefined : updateLimit} />
        {readOnlyReason && <p className={styles.note}>Changing limits: {readOnlyReason.toLowerCase()}</p>}
        {error && (
          <p className={styles.error} role="alert">
            Nothing changed: {error}
          </p>
        )}
      </Card>
      <div className={styles.details}>
        <Card title="Audit trail" isFlush>
          <DataTable
            label="Audit trail"
            columns={auditColumns}
            rows={audit}
            getRowKey={(entry) => entry.id}
            emptyText="No changes today. Limit changes and kill switch use are recorded here."
            maxHeight={320}
          />
        </Card>
        <Card title="Exposure by position" isFlush>
          <PositionsTable
            positions={summary?.positions ?? []}
            strategyNames={Object.fromEntries(strategies.map(({ id, name }) => [id, name]))}
          />
        </Card>
      </div>
    </div>
  );
}
