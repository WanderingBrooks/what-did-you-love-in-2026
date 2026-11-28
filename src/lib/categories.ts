// The fixed list of things people can share, in the order the form shows
// them. Labels and placeholders live in messages/en.json under
// `categories.<key>`. Changing a key orphans answers already saved under it.
const CATEGORIES = [
  'movie',
  'album',
  'song',
  'podcast',
  'book',
  'tv',
  'wildcard',
] as const;

type Category = (typeof CATEGORIES)[number];

export type { Category };
export { CATEGORIES };
