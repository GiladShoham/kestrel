import type { ButtonHTMLAttributes } from 'react';
import styles from './button.module.css';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** `buy` and `sell` are for sending orders only. Defaults to `secondary`. */
  variant?: 'primary' | 'secondary' | 'quiet' | 'buy' | 'sell' | 'danger';
  /** Defaults to `medium`. */
  size?: 'small' | 'medium' | 'large';
  /** Disables the button while its action runs. */
  isBusy?: boolean;
}

/** Starts an action. The label says what will happen. */
export function Button({
  variant = 'secondary',
  size = 'medium',
  isBusy = false,
  disabled,
  type = 'button',
  className = '',
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      className={`${styles.button} ${styles[variant]} ${styles[size]} ${className}`}
    />
  );
}
