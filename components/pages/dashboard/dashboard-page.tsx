import { useActivity } from '@kestrel/hooks/use-activity';
import { useOrders, useOrderTicket } from '@kestrel/hooks/use-orders';
import { usePositions } from '@kestrel/hooks/use-positions';
import { usePriceHistory, useQuotes } from '@kestrel/hooks/use-quotes';
import { useRisk } from '@kestrel/hooks/use-risk';
import { useSession } from '@kestrel/hooks/use-session';
import { useStrategies } from '@kestrel/hooks/use-strategies';
import { Card } from '@kestrel/ui/card';
import { ActivityFeed } from '@kestrel/widgets/activity-feed';
import { CancelOrders } from '@kestrel/widgets/cancel-orders';
import { OrderBlotter } from '@kestrel/widgets/order-blotter';
import { OrderTicket } from '@kestrel/widgets/order-ticket';
import { PnlChart } from '@kestrel/widgets/pnl-chart';
import { PositionsTable } from '@kestrel/widgets/positions-table';
import { RiskPanel } from '@kestrel/widgets/risk-panel';
import { Watchlist } from '@kestrel/widgets/watchlist';
import styles from './dashboard-page.module.css';

const emptySummary = { positions: [], dayPnl: 0, realisedPnl: 0, unrealisedPnl: 0, fees: 0, grossExposure: 0 };

/** The whole desk on one screen. */
export function DashboardPage() {
  const quotes = useQuotes();
  const history = usePriceHistory(quotes.map(({ symbol }) => symbol));
  const { summary = emptySummary, pnlHistory } = usePositions();
  const { orders, cancel, cancelAll, isCancellingAll } = useOrders();
  const { draft, setDraft, submit, ...ticket } = useOrderTicket('ORCA');
  const { killSwitch, usage } = useRisk();
  const { strategies } = useStrategies();
  const { reasonAgainst } = useSession();
  const activity = useActivity();

  const strategyNames = Object.fromEntries(strategies.map(({ id, name }) => [id, name]));

  return (
    <div className={styles.page}>
      <div className={styles.market}>
        <Card title="Watchlist" isFlush>
          <Watchlist
            quotes={quotes}
            history={history}
            selectedSymbol={draft.symbol}
            onSelect={(symbol) => setDraft({ ...draft, symbol, type: 'market', limitPrice: undefined })}
          />
        </Card>
        <Card title="Activity" isFlush>
          <ActivityFeed entries={activity} />
        </Card>
      </div>
      <div className={styles.desk}>
        <Card title="Desk P&L today">
          <PnlChart history={pnlHistory} summary={summary} />
        </Card>
        <Card title="Positions" isFlush>
          <PositionsTable positions={summary.positions} strategyNames={strategyNames} />
        </Card>
        <Card
          title="Orders"
          isFlush
          actions={
            !reasonAgainst('order:cancel') && (
              <CancelOrders orders={orders} onConfirm={cancelAll} isBusy={isCancellingAll} />
            )
          }
        >
          <OrderBlotter
            orders={orders}
            strategyNames={strategyNames}
            onCancel={reasonAgainst('order:cancel') ? undefined : cancel}
            maxHeight={320}
          />
        </Card>
      </div>
      <div className={styles.controls}>
        <Card title="New order">
          <OrderTicket
            {...ticket}
            quotes={quotes}
            draft={draft}
            onDraftChange={setDraft}
            onSubmit={submit}
            blockedReason={reasonAgainst('order:place') ?? (killSwitch.engaged ? 'The kill switch is on' : undefined)}
          />
        </Card>
        <Card title="Risk limits">
          <RiskPanel usage={usage} />
        </Card>
      </div>
    </div>
  );
}
