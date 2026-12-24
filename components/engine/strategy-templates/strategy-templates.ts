import type { CloneRequest, Strategy, StrategyKind, StrategyTemplate } from '@kestrel/contracts/strategies';
import { minimumLookback } from '@kestrel/engine/strategy-runner';
import { catalogue } from './catalogue';

const lookbacks: Record<StrategyKind, number> = { momentum: 20, 'mean-reversion': 20, breakout: 30 };

/** Lookback of a signal when nobody chose one. */
export function defaultLookback(kind: StrategyKind): number {
  return lookbacks[kind];
}

/** Every template in the marketplace, newest first. */
export function listTemplates(): StrategyTemplate[] {
  return catalogue.toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/** Returns a template by id, or undefined when there is none. */
export function findTemplate(id: string): StrategyTemplate | undefined {
  return catalogue.find((template) => template.id === id);
}

/** Creates a paused strategy from a template and the settings someone chose. Raises a lookback that is too short to work. */
export function createFromTemplate(template: StrategyTemplate, request: CloneRequest, id: string): Strategy {
  return {
    id,
    name: request.name,
    description: template.description,
    kind: template.kind,
    symbol: request.symbol,
    status: 'paused',
    lookback: Math.max(request.lookback, minimumLookback(template.kind)),
    tradeSize: request.tradeSize,
    templateId: template.id,
  };
}
