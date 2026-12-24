import { useState, type FormEvent } from 'react';
import type { RiskLimit } from '@kestrel/contracts/risk';
import { Button } from '@kestrel/ui/button';
import { TextField } from '@kestrel/ui/field';
import styles from './risk-panel.module.css';

interface LimitEditorProps {
  limit: RiskLimit;
  onChange: (maximum: number) => void;
}

/** Opens a small form to change one limit. */
export function LimitEditor({ limit, onChange }: LimitEditorProps) {
  const [value, setValue] = useState<string>();
  if (value === undefined) {
    return (
      <Button
        size="small"
        variant="quiet"
        aria-label={`Change ${limit.label.toLowerCase()} limit`}
        onClick={() => setValue(String(limit.maximum))}
      >
        Change limit
      </Button>
    );
  }

  function save(event: FormEvent) {
    event.preventDefault();
    onChange(Number(value));
    setValue(undefined);
  }

  return (
    <form className={styles.editor} onSubmit={save}>
      <TextField
        label={`${limit.label} limit in dollars`}
        isLabelHidden
        type="number"
        min={1}
        step="any"
        required
        autoFocus
        value={value}
        onChange={setValue}
      />
      <Button type="submit" variant="primary">
        Save limit
      </Button>
      <Button variant="quiet" onClick={() => setValue(undefined)}>
        Cancel
      </Button>
    </form>
  );
}
