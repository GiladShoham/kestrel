import type { Strategy } from '@kestrel/contracts/strategies';
import { createTable } from '@kestrel/data/in-memory-db';

/** The strategies the desk has deployed. */
export interface StrategiesStore {
  list(): Strategy[];
  get(id: string): Strategy | undefined;
  /** Inserts a strategy, or replaces the one with the same id. */
  save(strategy: Strategy): Strategy;
}

/** Creates the store, empty unless given strategies to start with. */
export function createStrategiesStore(seed: Strategy[] = []): StrategiesStore {
  const { all, get, put } = createTable<Strategy>({ keyOf: (strategy) => strategy.id, seed });
  return { list: all, get, save: put };
}

/** The strategies deployed on the demo desk. */
export function seedStrategies(): Strategy[] {
  return [
    {
      id: 'orca-trend',
      name: 'Orca trend',
      description: 'Follows the intraday trend in robotics.',
      kind: 'momentum',
      symbol: 'ORCA',
      status: 'running',
      lookback: 60,
      tradeSize: 300,
    },
    {
      id: 'vela-fade',
      name: 'Vela fade',
      description: 'Fades stretched moves in semiconductors.',
      kind: 'mean-reversion',
      symbol: 'VELA',
      status: 'running',
      lookback: 45,
      tradeSize: 500,
    },
    {
      id: 'index-drift',
      name: 'Index drift',
      description: 'Rides slow moves of the broad market.',
      kind: 'momentum',
      symbol: 'BRDX',
      status: 'running',
      lookback: 90,
      tradeSize: 200,
    },
    {
      id: 'tarn-fade',
      name: 'Tarn fade',
      description: 'Buys dips and sells spikes in energy.',
      kind: 'mean-reversion',
      symbol: 'TARN',
      status: 'running',
      lookback: 30,
      tradeSize: 600,
    },
    {
      id: 'nimbus-breakout',
      name: 'Nimbus breakout',
      description: 'Joins cloud moves out of the recent range.',
      kind: 'breakout',
      symbol: 'NIMB',
      status: 'paused',
      lookback: 60,
      tradeSize: 200,
    },
    {
      id: 'helyx-breakout',
      name: 'Helyx breakout',
      description: 'Joins biotech moves out of the recent range.',
      kind: 'breakout',
      symbol: 'HLYX',
      status: 'paused',
      lookback: 45,
      tradeSize: 400,
    },
  ];
}
