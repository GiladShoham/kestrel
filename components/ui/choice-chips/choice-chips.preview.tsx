import '@kestrel/ui/theme';
import { useState } from 'react';
import { ChoiceChips } from './index';

const sizes = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];

export function Sizes() {
  const [size, setSize] = useState('medium');
  return (
    <div style={{ width: 280, padding: 16 }}>
      <ChoiceChips label="Size" choices={sizes} value={size} onChange={setSize} />
    </div>
  );
}

export function NothingChosen() {
  return (
    <div style={{ width: 280, padding: 16 }}>
      <ChoiceChips label="Size" choices={sizes} value="" onChange={() => {}} />
    </div>
  );
}
