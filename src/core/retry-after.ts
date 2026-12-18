/** Accept delay-seconds or the standard GMT HTTP date. Reject partial numeric strings. */
export function retryAfterSeconds(headers: Headers): number | null {
  const value = headers.get('retry-after')?.trim();
  if (!value) return null;
  if (/^\d+$/.test(value)) return Number(value);
  const date = new Date(value);
  if (!Number.isFinite(date.getTime()) || date.toUTCString() !== value) return null;
  const delay = date.getTime() - Date.now();
  return delay >= 0 ? delay / 1000 : null;
}
