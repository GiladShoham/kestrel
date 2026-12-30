import '@kestrel/ui/theme';
import { useState } from 'react';
import { SelectField, TextField } from './index';

const frame = { width: 260, padding: 16 };

export function Text() {
  const [value, setValue] = useState('100');
  return (
    <div style={frame}>
      <TextField label="Quantity" type="number" value={value} onChange={setValue} unit="kg" hint="Whole kilograms" />
    </div>
  );
}

export function WithError() {
  return (
    <div style={frame}>
      <TextField label="Quantity" value="0" onChange={() => {}} error="Enter a number above zero" />
    </div>
  );
}

export function Select() {
  const [value, setValue] = useState('daily');
  const options = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
  ];
  return (
    <div style={frame}>
      <SelectField label="Report" value={value} options={options} onChange={setValue} />
    </div>
  );
}
