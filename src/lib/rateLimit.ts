import { SUBMISSIONS_PER_HOUR } from './config';

const HOUR_MS = 60 * 60 * 1000;

// Recent saved submissions per IP. In memory: it resets on restart and only
// works with one app instance, which is all this needs.
const hits = new Map<string, number[]>();

const recentHits = ({ ip }: { ip: string }) => {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter(time => now - time < HOUR_MS);

  hits.set(ip, recent);

  return recent;
};

/**
 * True once an IP has saved SUBMISSIONS_PER_HOUR answers in the last hour.
 * Only saved answers count (see recordSubmission), so validation mistakes
 * or a lost emoji race don't lock a household out.
 */
const isRateLimited = ({ ip }: { ip: string }) =>
  recentHits({ ip }).length >= SUBMISSIONS_PER_HOUR;

/** Counts one saved answer against the IP's hourly limit. */
const recordSubmission = ({ ip }: { ip: string }) => {
  hits.set(ip, [...recentHits({ ip }), Date.now()]);
};

export { isRateLimited, recordSubmission };
