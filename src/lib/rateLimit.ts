import { SUBMISSIONS_PER_HOUR } from './config';

const HOUR_MS = 60 * 60 * 1000;

// Recent submission times per IP. In memory: it resets on restart and only
// works with one app instance, which is all this needs.
const hits = new Map<string, number[]>();

/**
 * Records a submission attempt and returns false once an IP has made more
 * than SUBMISSIONS_PER_HOUR in the last hour.
 */
const allowSubmission = ({ ip }: { ip: string }) => {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter(time => now - time < HOUR_MS);

  if (recent.length >= SUBMISSIONS_PER_HOUR) {
    hits.set(ip, recent);

    return false;
  }

  hits.set(ip, [...recent, now]);

  return true;
};

export { allowSubmission };
