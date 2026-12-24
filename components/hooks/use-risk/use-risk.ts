import { createRiskClient } from '@kestrel/clients/risk';
import type { AuditEntry, KillSwitchState, LimitUsage, RiskLimitId } from '@kestrel/contracts/risk';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const client = createRiskClient({ baseUrl: '/api/risk' });

export interface RiskState {
  killSwitch: KillSwitchState;
  usage: LimitUsage[];
  /** Newest first. */
  audit: AuditEntry[];
  /** Stops all trading. */
  tripKillSwitch: (reason: string) => void;
  /** Allows trading again. */
  resetKillSwitch: (reason: string) => void;
  /** Changes a limit, in dollars. */
  updateLimit: (id: RiskLimitId, maximum: number) => void;
  /** Why the last change failed. */
  error?: string;
}

/** Limits, kill switch and audit trail of the desk, with the controls to change them. */
export function useRisk(): RiskState {
  const queryClient = useQueryClient();
  const status = useQuery({ queryKey: ['risk', 'status'], queryFn: client.getStatus, refetchInterval: 1000 });
  const audit = useQuery({ queryKey: ['risk', 'audit'], queryFn: client.getAudit, refetchInterval: 5000 });
  const change = useMutation({
    mutationFn: (send: () => Promise<unknown>) => send(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['risk'] }),
  });

  return {
    killSwitch: status.data?.killSwitch ?? { engaged: false },
    usage: status.data?.usage ?? [],
    audit: audit.data ?? [],
    tripKillSwitch: (reason) => change.mutate(() => client.tripKillSwitch(reason)),
    resetKillSwitch: (reason) => change.mutate(() => client.resetKillSwitch(reason)),
    updateLimit: (id, maximum) => change.mutate(() => client.updateLimit(id, maximum)),
    error: change.error?.message,
  };
}
