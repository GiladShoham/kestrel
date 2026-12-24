/** Formats a timestamp as a 24 hour clock time in the local time zone: 14:32:05. */
export function formatTime(at: string | Date, { seconds = true }: { seconds?: boolean } = {}): string {
  return new Date(at).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    ...(seconds && { second: '2-digit' }),
  });
}

/** Formats a timestamp as a short date: 4 Mar 2026. */
export function formatDate(at: string | Date): string {
  return new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Returns the moment a number of minutes before another one. */
export function minutesBefore(moment: Date, minutes: number): Date {
  return new Date(moment.getTime() - minutes * 60_000);
}
