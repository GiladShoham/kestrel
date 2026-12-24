import type { CSSProperties } from 'react';
import { tokens } from './index';

const swatch: CSSProperties = { width: 96, height: 56, borderRadius: 4, marginBottom: 6 };

export function Colours() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: 16 }}>
      {Object.entries(tokens).map(([name, value]) => (
        <div key={name}>
          <div style={{ ...swatch, background: value }} />
          {name}
        </div>
      ))}
    </div>
  );
}

export function TypeScale() {
  return (
    <div style={{ padding: 16 }}>
      {['--text-xxl', '--text-xl', '--text-l', '--text-m', '--text-s'].map((size) => (
        <p key={size} style={{ fontSize: `var(${size})` }}>
          ORCA 182.40 +1.25%
        </p>
      ))}
    </div>
  );
}
