import styles from './choice-chips.module.css';

export interface Choice<Value> {
  value: Value;
  label: string;
}

export interface ChoiceChipsProps<Value> {
  /** Names the group for screen readers. */
  label: string;
  choices: Choice<Value>[];
  /** The chosen value. No chip is pressed when it matches none of the choices. */
  value: Value;
  onChange: (value: Value) => void;
}

/** A row of small buttons for picking one of a few values. */
export function ChoiceChips<Value extends string | number>({
  label,
  choices,
  value,
  onChange,
}: ChoiceChipsProps<Value>) {
  return (
    <div className={styles.chips} role="group" aria-label={label}>
      {choices.map((choice) => (
        <button
          key={choice.value}
          type="button"
          className={styles.chip}
          aria-pressed={choice.value === value}
          onClick={() => onChange(choice.value)}
        >
          {choice.label}
        </button>
      ))}
    </div>
  );
}
