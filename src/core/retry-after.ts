const RFC850 = /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), (\d{2})-([A-Z][a-z]{2})-(\d{2}) (\d{2}:\d{2}:\d{2}) GMT$/;
const ASCTIME = /^([A-Z][a-z]{2}) ([A-Z][a-z]{2}) ( [1-9]|[12]\d|3[01]) (\d{2}:\d{2}:\d{2}) (\d{4})$/;

// RFC 9110 §5.6.7. Normalize obsolete forms before parsing so asctime is
// always UTC and two-digit years use the moving 50-year cutoff.
function canonicalHttpDate(value: string, now: number): string {
  const rfc850 = RFC850.exec(value);
  if (rfc850) {
    const [, weekday, day, month, shortYear, time] = rfc850;
    const limit = new Date(now).getUTCFullYear() + 50;
    const year = limit - ((limit - Number(shortYear)) % 100);
    return [weekday.slice(0, 3) + ',', day, month, year, time, 'GMT'].join(' ');
  }
  const asctime = ASCTIME.exec(value);
  if (asctime) {
    const [, weekday, month, day, time, year] = asctime;
    return [weekday + ',', day.replace(' ', '0'), month, year, time, 'GMT'].join(' ');
  }
  return value;
}

/** Accept delay-seconds or an HTTP date. Reject partial numbers and invalid calendar dates. */
export function retryAfterSeconds(headers: Headers): number | null {
  const value = headers.get('retry-after')?.trim();
  if (!value) return null;
  if (/^\d+$/.test(value)) return Number(value);
  const now = Date.now();
  const canonical = canonicalHttpDate(value, now);
  const date = new Date(canonical);
  if (!Number.isFinite(date.getTime()) || date.toUTCString() !== canonical) return null;
  const delay = date.getTime() - now;
  return delay >= 0 ? delay / 1000 : null;
}
