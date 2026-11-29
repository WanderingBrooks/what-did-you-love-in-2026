import 'server-only';

import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

// The secret that lets a browser edit the answer it shared. The browser
// keeps the secret; the database only keeps its hash.

const hashEditKey = ({ key }: { key: string }) =>
  createHash('sha256').update(key).digest('hex');

/** A new random secret and the hash to save with the response. */
const createEditKey = () => {
  const key = randomBytes(32).toString('base64url');

  return { key, hash: hashEditKey({ key }) };
};

/** Whether a secret from the browser matches the saved hash. */
const matchesEditKey = ({
  key,
  hash,
}: {
  key: string;
  hash: string | null;
}) => {
  if (!hash) {
    return false;
  }

  const given = Buffer.from(hashEditKey({ key }), 'hex');
  const saved = Buffer.from(hash, 'hex');

  return given.length === saved.length && timingSafeEqual(given, saved);
};

export { createEditKey, matchesEditKey };
