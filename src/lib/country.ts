import 'server-only';

import { env } from './env';

// Codes Cloudflare sends when it can't place the visitor: XX unknown, T1 Tor
const UNKNOWN_COUNTRIES = ['XX', 'T1'];

/**
 * The visitor's two-letter country code from Cloudflare's CF-IPCountry
 * header, or null. In dev (no Cloudflare) it falls back to DEV_COUNTRY.
 */
const getCountry = ({ headerList }: { headerList: Headers }) => {
  const code = headerList.get('cf-ipcountry')?.toUpperCase();

  if (code && /^[A-Z]{2}$/.test(code) && !UNKNOWN_COUNTRIES.includes(code)) {
    return code;
  }

  return env.NODE_ENV === 'development' ? (env.DEV_COUNTRY ?? null) : null;
};

export { getCountry };
