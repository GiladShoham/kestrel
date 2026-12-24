import { strategyKindNames, type StrategyKind } from '@kestrel/contracts/strategies';
import type { DataTableColumn } from './data-table';
import styles from './data-table.module.css';

/** A sortable column that names the kind of a strategy, with a mark per kind for quick scanning. */
export function strategyKindColumn<Row>(getKind: (row: Row) => StrategyKind): DataTableColumn<Row> {
  return {
    id: 'strategy-kind',
    header: 'Signal',
    sortBy: (row) => strategyKindNames[getKind(row)],
    cell: (row) => (
      <span className={styles.kind} data-kind={getKind(row)}>
        {strategyKindNames[getKind(row)]}
      </span>
    ),
  };
}
