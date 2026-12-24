import { useState, type FormEvent } from 'react';
import { createMarketDataClient } from '@kestrel/clients/market-data';
import { createStrategiesClient } from '@kestrel/clients/strategies';
import {
  strategyKindNames,
  type BacktestReport,
  type CloneRequest,
  type Strategy,
  type StrategyTemplate,
  type TemplateRisk,
} from '@kestrel/contracts/strategies';
import { formatMoney, formatPercent } from '@kestrel/lib/money';
import { Badge } from '@kestrel/ui/badge';
import { BarList } from '@kestrel/ui/bar-list';
import { Button } from '@kestrel/ui/button';
import { Card } from '@kestrel/ui/card';
import { DataTable, strategyKindColumn, type DataTableColumn } from '@kestrel/ui/data-table';
import { Delta } from '@kestrel/ui/delta';
import { Dialog } from '@kestrel/ui/dialog';
import { SelectField, TextField } from '@kestrel/ui/field';
import { LineChart } from '@kestrel/ui/line-chart';
import { StatTile } from '@kestrel/ui/stat-tile';
import { Tabs } from '@kestrel/ui/tabs';
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import styles from './strategy-hub.module.css';

const strategiesClient = createStrategiesClient({ baseUrl: '/api/strategies' });
const marketDataClient = createMarketDataClient({ baseUrl: '/api/market-data' });

/** Backtest reports by template id. The history behind them is fixed, so each one runs once. */
export const reportCache = new Map<string, BacktestReport>();

export interface StrategyHubProps {
  /** Disables cloning and says why. */
  cloneBlockedReason?: string;
  /** Leaves out backtest results and says why. */
  backtestBlockedReason?: string;
}

interface ComparedTemplate {
  template: StrategyTemplate;
  report: BacktestReport;
}

const maximumCompared = 4;

const views = [
  { id: 'browse', label: 'Browse' },
  { id: 'compare', label: 'Compare returns' },
];

const kindOptions = [
  { value: 'all', label: 'All signals' },
  ...Object.entries(strategyKindNames).map(([value, label]) => ({ value, label })),
];

const riskOptions = [
  { value: 'all', label: 'Any risk' },
  { value: 'low', label: 'Low risk' },
  { value: 'medium', label: 'Medium risk' },
  { value: 'high', label: 'High risk' },
];

const riskNames: Record<TemplateRisk, string> = { low: 'Low', medium: 'Medium', high: 'High' };
const riskOrder: Record<TemplateRisk, number> = { low: 1, medium: 2, high: 3 };

async function loadReport({ id, kind, symbol, lookback, tradeSize }: StrategyTemplate): Promise<BacktestReport> {
  const cached = reportCache.get(id);
  if (cached) return cached;
  const report = await strategiesClient.backtest({ kind, symbol, lookback, tradeSize });
  reportCache.set(id, report);
  return report;
}

/** The strategy marketplace: browse templates, see how they did, compare their returns and clone one. */
export function StrategyHub({ cloneBlockedReason, backtestBlockedReason }: StrategyHubProps) {
  const queryClient = useQueryClient();
  const [viewId, setViewId] = useState('browse');
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState('all');
  const [risk, setRisk] = useState('all');
  const [selectedId, setSelectedId] = useState<string>();
  const [comparedIds, setComparedIds] = useState<string[]>([]);
  const [form, setForm] = useState<CloneRequest>();
  const [created, setCreated] = useState<Strategy>();

  const { data: templates = [], error: templatesError } = useQuery({
    queryKey: ['strategy-templates'],
    queryFn: strategiesClient.listTemplates,
    staleTime: Infinity,
  });
  const { data: symbols = [] } = useQuery({
    queryKey: ['traded-symbols'],
    queryFn: async () => (await marketDataClient.getQuotes()).map(({ symbol }) => symbol),
    staleTime: Infinity,
  });
  const reportQueries = useQueries({
    queries: templates.map((template) => ({
      queryKey: ['template-report', template.id],
      queryFn: () => loadReport(template),
      enabled: backtestBlockedReason === undefined,
      staleTime: Infinity,
    })),
  });
  const clone = useMutation({
    mutationFn: ({ templateId, request }: { templateId: string; request: CloneRequest }) =>
      strategiesClient.cloneTemplate(templateId, request),
    onSuccess: (strategy) => {
      setCreated(strategy);
      setForm(undefined);
      return queryClient.invalidateQueries({ queryKey: ['strategies'] });
    },
  });

  const reports = new Map(templates.map((template, index) => [template.id, reportQueries[index]?.data]));
  const shown = templates.filter(
    (template) =>
      (kind === 'all' || template.kind === kind) &&
      (risk === 'all' || template.risk === risk) &&
      `${template.name} ${template.description} ${template.symbol}`.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const selected = shown.find(({ id }) => id === selectedId) ?? shown[0];
  const selectedReport = selected && reports.get(selected.id);
  const compared = templates
    .filter(({ id }) => comparedIds.includes(id))
    .flatMap((template) => {
      const report = reports.get(template.id);
      return report ? [{ template, report }] : [];
    })
    .sort((a, b) => b.report.totalReturn - a.report.totalReturn);

  function toggleCompared(id: string) {
    setComparedIds(comparedIds.includes(id) ? comparedIds.filter((other) => other !== id) : [...comparedIds, id]);
  }

  function openForm(template: StrategyTemplate) {
    clone.reset();
    setCreated(undefined);
    setForm({
      name: `My ${template.name.toLowerCase()}`,
      symbol: template.symbol,
      lookback: template.lookback,
      tradeSize: template.tradeSize,
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (selected && form) clone.mutate({ templateId: selected.id, request: form });
  }

  const columns: DataTableColumn<StrategyTemplate>[] = [
    {
      id: 'name',
      header: 'Template',
      sortBy: (template) => template.name,
      cell: (template) => <strong>{template.name}</strong>,
    },
    strategyKindColumn((template) => template.kind),
    {
      id: 'symbol',
      header: 'Instrument',
      isOptional: true,
      sortBy: (template) => template.symbol,
      cell: (template) => template.symbol,
    },
    {
      id: 'risk',
      header: 'Risk',
      sortBy: (template) => riskOrder[template.risk],
      cell: (template) => riskNames[template.risk],
    },
    {
      id: 'published',
      header: 'Published',
      isOptional: true,
      sortBy: (template) => template.publishedAt,
      cell: (template) => dayjs(template.publishedAt).format('D MMM YYYY'),
    },
    {
      id: 'return',
      header: 'Return, one year',
      align: 'end',
      sortBy: (template) => reports.get(template.id)?.totalReturn ?? 0,
      cell: (template) => {
        const report = reports.get(template.id);
        if (!report) return backtestBlockedReason ? '' : 'Running';
        return (
          <Delta value={report.totalReturn}>{formatPercent(report.totalReturn, { signed: true, digits: 1 })}</Delta>
        );
      },
    },
    {
      id: 'compare',
      header: 'Compare',
      align: 'end',
      cell: (template) => {
        const isCompared = comparedIds.includes(template.id);
        return (
          <input
            type="checkbox"
            aria-label={`Compare ${template.name}`}
            checked={isCompared}
            disabled={!reports.get(template.id) || (!isCompared && comparedIds.length >= maximumCompared)}
            onClick={(event) => event.stopPropagation()}
            onChange={() => toggleCompared(template.id)}
          />
        );
      },
    },
  ];

  if (templatesError) {
    return (
      <p className={styles.error} role="alert">
        The marketplace did not load: {templatesError.message}
      </p>
    );
  }

  return (
    <>
      <Tabs label="Marketplace views" items={views} activeId={viewId} onChange={setViewId}>
        {viewId === 'browse' ? (
          <div className={styles.browse}>
            <Card title="Templates" isFlush>
              <div className={styles.filters}>
                <TextField
                  label="Search templates"
                  type="search"
                  placeholder="Name, idea or instrument"
                  value={search}
                  onChange={setSearch}
                />
                <SelectField label="Signal" value={kind} options={kindOptions} onChange={setKind} />
                <SelectField label="Risk" value={risk} options={riskOptions} onChange={setRisk} />
              </div>
              <DataTable
                label="Strategy templates"
                columns={columns}
                rows={shown}
                getRowKey={(template) => template.id}
                selectedKey={selected?.id}
                onSelectRow={(template) => setSelectedId(template.id)}
                emptyText={templates.length === 0 ? 'Loading templates' : 'No template matches. Try fewer filters'}
              />
            </Card>
            {selected && (
              <Card
                title={selected.name}
                actions={
                  <Button
                    variant="primary"
                    disabled={cloneBlockedReason !== undefined}
                    onClick={() => openForm(selected)}
                  >
                    Clone template
                  </Button>
                }
              >
                <div className={styles.detail}>
                  <p>{selected.description}</p>
                  {cloneBlockedReason && <p className={styles.note}>Cloning: {cloneBlockedReason.toLowerCase()}</p>}
                  {created && (
                    <p role="status">
                      <Badge tone="positive">{created.name} is on the strategies page, paused until you run it</Badge>
                    </p>
                  )}
                  <div className={styles.figures}>
                    <StatTile label="Signal" value={strategyKindNames[selected.kind]} />
                    <StatTile label="Lookback" value={`${selected.lookback} prices`} />
                    <StatTile label="Trade size" value={`${selected.tradeSize} ${selected.symbol}`} />
                  </div>
                  {selectedReport ? (
                    <>
                      <div className={styles.figures}>
                        <StatTile
                          label="Profit"
                          value={formatMoney(selectedReport.profit, { signed: true })}
                          trend={selectedReport.profit < 0 ? 'down' : 'up'}
                        />
                        <StatTile
                          label="Largest drawdown"
                          value={formatPercent(selectedReport.maxDrawdown, { digits: 1 })}
                        />
                        <StatTile label="Sharpe ratio" value={selectedReport.sharpe.toFixed(2).replace('-', '\u2212')} />
                        <StatTile
                          label="Winning trades"
                          value={formatPercent(selectedReport.winRate, { digits: 0 })}
                        />
                      </div>
                      <LineChart
                        label={`Backtest profit of ${selected.name}`}
                        points={selectedReport.equity.map(({ at, profit }) => ({ x: Date.parse(at), y: profit }))}
                        formatX={(time) => dayjs(time).format('D MMM')}
                        formatY={(profit) => formatMoney(profit)}
                      />
                      <p className={styles.note}>Simulated on the past year of daily closes, after fees.</p>
                    </>
                  ) : (
                    <p className={styles.note}>
                      {backtestBlockedReason
                        ? `Backtest results: ${backtestBlockedReason.toLowerCase()}`
                        : 'Running the backtest'}
                    </p>
                  )}
                </div>
              </Card>
            )}
          </div>
        ) : (
          <Card title="Return over the past year">
            {compared.length < 2 ? (
              <p className={styles.note}>
                Tick two to {maximumCompared} templates under Browse to compare them here. Now chosen: {compared.length}
              </p>
            ) : (
              <div className={styles.comparison}>
                <BarList
                  label="Return over the past year"
                  items={compared.map(({ template, report }) => ({
                    id: template.id,
                    label: template.name,
                    value: report.totalReturn,
                    valueText: formatPercent(report.totalReturn, { signed: true, digits: 1 }),
                  }))}
                />
                <DataTable
                  label="Compared templates"
                  rows={compared}
                  getRowKey={({ template }) => template.id}
                  emptyText="Nothing to compare yet"
                  columns={[
                    { id: 'name', header: 'Template', cell: ({ template }) => <strong>{template.name}</strong> },
                    strategyKindColumn<ComparedTemplate>(({ template }) => template.kind),
                    {
                      id: 'drawdown',
                      header: 'Largest drawdown',
                      align: 'end',
                      sortBy: ({ report }) => report.maxDrawdown,
                      cell: ({ report }) => formatPercent(report.maxDrawdown, { digits: 1 }),
                    },
                    {
                      id: 'sharpe',
                      header: 'Sharpe ratio',
                      align: 'end',
                      sortBy: ({ report }) => report.sharpe,
                      cell: ({ report }) => report.sharpe.toFixed(2).replace('-', '\u2212'),
                    },
                    {
                      id: 'orders',
                      header: 'Orders',
                      align: 'end',
                      sortBy: ({ report }) => report.tradeCount,
                      cell: ({ report }) => report.tradeCount,
                    },
                  ]}
                />
              </div>
            )}
          </Card>
        )}
      </Tabs>
      <Dialog title={`Clone ${selected?.name ?? ''}`} isOpen={form !== undefined} onClose={() => setForm(undefined)}>
        {form && (
          <form className={styles.form} onSubmit={submit}>
            <TextField
              label="Name"
              required
              maxLength={40}
              pattern=".*\S.*"
              value={form.name}
              onChange={(name) => setForm({ ...form, name })}
            />
            <SelectField
              label="Instrument"
              value={form.symbol}
              options={(symbols.length > 0 ? symbols : [form.symbol]).map((symbol) => ({ value: symbol, label: symbol }))}
              onChange={(symbol) => setForm({ ...form, symbol })}
            />
            <TextField
              label="Lookback"
              type="number"
              min={5}
              max={120}
              required
              value={form.lookback || ''}
              onChange={(lookback) => setForm({ ...form, lookback: Number(lookback) })}
              hint="Minutes once it trades live, from 5 to 120"
            />
            <TextField
              label="Trade size in shares"
              type="number"
              min={1}
              required
              value={form.tradeSize || ''}
              onChange={(tradeSize) => setForm({ ...form, tradeSize: Number(tradeSize) })}
            />
            {clone.error && (
              <p className={styles.error} role="alert">
                Not cloned: {clone.error.message}
              </p>
            )}
            <div className={styles.actions}>
              <Button onClick={() => setForm(undefined)}>Go back</Button>
              <Button type="submit" variant="primary" isBusy={clone.isPending}>
                Create strategy
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </>
  );
}
