import '@kestrel/ui/theme';
import { useState } from 'react';
import { AnimatedCounter } from './index';

export function CountsToTheNewValue() {
  const [value, setValue] = useState(120);
  return (
    <div style={{ padding: 16 }}>
      <p style={{ fontSize: 32 }}>
        <AnimatedCounter value={value} />
      </p>
      <button onClick={() => setValue(value + 75)}>Add 75</button>
    </div>
  );
}
