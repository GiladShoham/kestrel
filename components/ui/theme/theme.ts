import './theme.css';

/** Colour tokens as CSS values, for inline styles and SVG. Stylesheets use the variables directly. */
export const tokens = {
  text: 'var(--text)',
  textMuted: 'var(--text-muted)',
  line: 'var(--line)',
  /** Gains, buys and longs. */
  up: 'var(--up)',
  /** Losses, sells and shorts. */
  down: 'var(--down)',
  /** Selection and series that are neither a gain nor a loss. */
  accent: 'var(--accent)',
  /** Things that need attention. */
  warning: 'var(--warning)',
} as const;
