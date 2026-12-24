import { useState, type FormEvent } from 'react';
import type { KillSwitchState } from '@kestrel/contracts/risk';
import { Button } from '@kestrel/ui/button';
import { Dialog } from '@kestrel/ui/dialog';
import { TextField } from '@kestrel/ui/field';
import styles from './kill-switch.module.css';

export interface KillSwitchProps {
  state: KillSwitchState;
  /** Stops all trading. Called with the reason the user gave. */
  onTrip: (reason: string) => void;
  /** Allows trading again. Called with the reason the user gave. */
  onReset: (reason: string) => void;
  /** Disables the switch in its current position and says why. */
  blockedReason?: string;
}

const texts = {
  trip: {
    action: 'Stop trading',
    title: 'Stop all trading?',
    body: 'Working orders are cancelled, strategies are paused and new orders are refused. Open positions stay open.',
  },
  reset: {
    action: 'Allow trading',
    title: 'Allow trading again?',
    body: 'New orders will be accepted. Strategies stay paused until someone runs them.',
  },
};

/** The emergency stop of the desk. Asks for a reason before it changes anything. */
export function KillSwitch({ state, onTrip, onReset, blockedReason }: KillSwitchProps) {
  const [isAsking, setIsAsking] = useState(false);
  const [reason, setReason] = useState('');
  const text = state.engaged ? texts.reset : texts.trip;

  function confirm(event: FormEvent) {
    event.preventDefault();
    (state.engaged ? onReset : onTrip)(reason.trim());
    close();
  }

  function close() {
    setIsAsking(false);
    setReason('');
  }

  return (
    <>
      <span className={styles.guard} title={blockedReason}>
        <Button
          variant={state.engaged ? 'secondary' : 'danger'}
          disabled={blockedReason !== undefined}
          onClick={() => setIsAsking(true)}
        >
          {text.action}
        </Button>
      </span>
      <Dialog title={text.title} isOpen={isAsking} onClose={close}>
        <p>{text.body}</p>
        <form className={styles.form} onSubmit={confirm}>
          <TextField
            label="Reason"
            hint="Goes to the audit trail with your name"
            required
            pattern=".*\S.*"
            autoFocus
            value={reason}
            onChange={setReason}
          />
          <div className={styles.actions}>
            <Button onClick={close}>Go back</Button>
            <Button type="submit" variant={state.engaged ? 'primary' : 'danger'}>
              {text.action}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
