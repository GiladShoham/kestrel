import { useRisk } from '@kestrel/hooks/use-risk';
import { useSession } from '@kestrel/hooks/use-session';
import { formatTime } from '@kestrel/lib/time';
import { SelectField } from '@kestrel/ui/field';
import { KillSwitch } from '@kestrel/widgets/kill-switch';
import { NavLink } from 'react-router';
import styles from './app.module.css';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/orders', label: 'Orders' },
  { to: '/strategies', label: 'Strategies' },
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/risk', label: 'Risk' },
  { to: '/backtest', label: 'Backtest' },
];

/** Navigation, the signed-in user and the kill switch, on every page. */
export function Header() {
  const { user, users, signIn, reasonAgainst } = useSession();
  const { killSwitch, tripKillSwitch, resetKillSwitch } = useRisk();

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <span className={styles.brand}>
          <img src="/favicon.svg" alt="" width="26" height="26" />
          Kestrel
        </span>
        <nav className={styles.nav} aria-label="Main">
          {links.map(({ to, label }) => (
            <NavLink key={to} to={to} className={styles.link}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className={styles.session}>
          <SelectField
            label="Signed in as"
            isLabelHidden
            value={user?.id ?? ''}
            options={users.map(({ id, name, role }) => ({ value: id, label: `${name}, ${role.replace('-', ' ')}` }))}
            onChange={signIn}
          />
          <KillSwitch
            state={killSwitch}
            onTrip={tripKillSwitch}
            onReset={resetKillSwitch}
            blockedReason={reasonAgainst(killSwitch.engaged ? 'kill-switch:reset' : 'kill-switch:trip')}
          />
        </div>
      </div>
      {killSwitch.engaged && (
        <div className={styles.stopped} role="alert">
          <p className={styles.stoppedText}>
            <strong>Trading is stopped.</strong> {killSwitch.changedBy} at{' '}
            {killSwitch.changedAt && formatTime(killSwitch.changedAt)}: {killSwitch.reason}
          </p>
        </div>
      )}
    </header>
  );
}
