import '@kestrel/ui/theme';
import { useSession } from '@kestrel/hooks/use-session';
import { BacktestPage } from '@kestrel/pages/backtest';
import { DashboardPage } from '@kestrel/pages/dashboard';
import { MarketplacePage } from '@kestrel/pages/marketplace';
import { OrdersPage } from '@kestrel/pages/orders';
import { RiskPage } from '@kestrel/pages/risk';
import { StrategiesPage } from '@kestrel/pages/strategies';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import styles from './app.module.css';
import { Header } from './header';

const queryClient = new QueryClient();

/** The desk in the browser: providers, header and routes. */
export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Desk />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

function Desk() {
  const { user } = useSession();
  // Other requests need the session cookie, so nothing else mounts before it is there.
  if (!user) return <p className={styles.loading}>Connecting to the desk</p>;

  return (
    <>
      <Header />
      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/strategies" element={<StrategiesPage />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
          <Route path="/risk" element={<RiskPage />} />
          <Route path="/backtest" element={<BacktestPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
