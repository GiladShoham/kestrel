import { useState, type FormEvent } from 'react';
import { strategyKindNames, type BacktestRequest, type StrategyKind } from '@kestrel/contracts/strategies';
import { Button } from '@kestrel/ui/button';
import { SelectField, TextField } from '@kestrel/ui/field';
import styles from './backtest-form.module.css';

export interface BacktestFormProps {
  /** Instruments to choose from. */
  symbols: string[];
  /** Settings the form starts with. */
  initial: BacktestRequest;
  onSubmit: (request: BacktestRequest) => void;
  isRunning?: boolean;
  /** Disables the form and says why. */
  blockedReason?: string;
}

const kinds: { value: StrategyKind; label: string; idea: string }[] = [
  { value: 'momentum', label: strategyKindNames.momentum, idea: 'Holds in the direction of the recent trend.' },
  { value: 'mean-reversion', label: strategyKindNames['mean-reversion'], idea: 'Trades against moves far from the recent average.' },
  { value: 'breakout', label: strategyKindNames.breakout, idea: 'Joins a move out of the recent range.' },
];

/** Settings for a backtest. */
export function BacktestForm({ symbols, initial, onSubmit, isRunning, blockedReason }: BacktestFormProps) {
  const [request, setRequest] = useState(initial);
  const change = (changes: Partial<BacktestRequest>) => setRequest({ ...request, ...changes });

  function submit(event: FormEvent) {
    event.preventDefault();
    onSubmit(request);
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <SelectField
        label="Signal"
        value={request.kind}
        options={kinds}
        onChange={(kind) => change({ kind: kind as StrategyKind })}
      />
      <p className={styles.note}>{kinds.find(({ value }) => value === request.kind)?.idea}</p>
      <SelectField
        label="Instrument"
        value={request.symbol}
        options={symbols.map((symbol) => ({ value: symbol, label: symbol }))}
        onChange={(symbol) => change({ symbol })}
      />
      <TextField
        label="Lookback in days"
        type="number"
        min={5}
        max={120}
        required
        value={request.lookback || ''}
        onChange={(lookback) => change({ lookback: Number(lookback) })}
        hint="From 5 to 120"
      />
      <TextField
        label="Trade size in shares"
        type="number"
        min={1}
        required
        value={request.tradeSize || ''}
        onChange={(tradeSize) => change({ tradeSize: Number(tradeSize) })}
      />
      <Button type="submit" variant="primary" isBusy={isRunning} disabled={blockedReason !== undefined}>
        Run backtest
      </Button>
      {blockedReason && <p className={styles.note}>{blockedReason}</p>}
    </form>
  );
}
