import type { AuditEntry } from '@kestrel/contracts/risk';
import { createTable } from '@kestrel/data/in-memory-db';

/** Append-only record of changes to the desk's safety settings. */
export interface AuditLog {
  /** Adds an entry stamped with the current time. */
  record(entry: Pick<AuditEntry, 'actor' | 'action' | 'detail'>): AuditEntry;
  /** All entries, newest first. */
  entries(): AuditEntry[];
}

/** Creates an empty audit log. */
export function createAuditLog(): AuditLog {
  const table = createTable<AuditEntry>({ keyOf: (entry) => entry.id });

  return {
    record: (entry) => table.put({ ...entry, id: crypto.randomUUID(), at: new Date().toISOString() }),
    entries: () => table.all().reverse(),
  };
}
