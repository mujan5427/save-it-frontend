/**
 * Format an ISO 8601 UTC date-time string (e.g. from API) into the user's local
 * date and time for display. Uses the browser's locale and timezone.
 */
export function formatLocalDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
