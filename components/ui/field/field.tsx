import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import styles from './field.module.css';

interface SharedProps {
  label: string;
  /** Keeps the label for screen readers only. Use when the context already names the control. */
  isLabelHidden?: boolean;
}

export interface TextFieldProps
  extends SharedProps, Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  value: string | number;
  onChange: (value: string) => void;
  /** Unit of the value, shown inside the input at its end. */
  unit?: string;
  /** Helps to fill in the field. */
  hint?: string;
  /** Says what is wrong with the value. Replaces the hint. */
  error?: string;
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectFieldProps extends SharedProps {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
}

/** A labelled text or number input. */
export function TextField({ label, isLabelHidden, value, onChange, unit, hint, error, ...input }: TextFieldProps) {
  const id = useId();
  const note = error ?? hint;
  return (
    <Labelled id={id} label={label} isLabelHidden={isLabelHidden}>
      <div className={styles.inputRow}>
        <input
          {...input}
          id={id}
          className={`${styles.control} ${unit ? styles.hasUnit : ''}`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
        />
        {unit && (
          <span className={styles.unit} aria-hidden="true">
            {unit}
          </span>
        )}
      </div>
      {note && (
        <p id={`${id}-note`} className={error ? styles.error : styles.hint}>
          {note}
        </p>
      )}
    </Labelled>
  );
}

/** A labelled choice from a list. */
export function SelectField({ label, isLabelHidden, value, options, onChange, disabled }: SelectFieldProps) {
  const id = useId();
  return (
    <Labelled id={id} label={label} isLabelHidden={isLabelHidden}>
      <select
        id={id}
        className={`${styles.control} ${styles.select}`}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Labelled>
  );
}

function Labelled({ id, label, isLabelHidden, children }: SharedProps & { id: string; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={isLabelHidden ? styles.hidden : styles.label}>
        {label}
      </label>
      {children}
    </div>
  );
}
