const PICTOGRAPHIC = /\p{Extended_Pictographic}|\p{Regional_Indicator}|⃣/u;

/**
 * True when the value is exactly one emoji (one grapheme cluster that
 * renders as an emoji). Accepts ZWJ sequences like 🧑‍🍳 and flags like 🇸🇪.
 */
const isSingleEmoji = ({ value }: { value: string }) => {
  const graphemes = [...new Intl.Segmenter().segment(value)];

  return graphemes.length === 1 && PICTOGRAPHIC.test(value);
};

/**
 * Turns a two-letter country code into its flag emoji, e.g. SE -> 🇸🇪.
 * Regional indicator symbols start at U+1F1E6 for "A".
 */
const countryFlag = ({ code }: { code: string }) =>
  String.fromCodePoint(
    ...code
      .toUpperCase()
      .split('')
      .map(char => 0x1f1e6 + char.charCodeAt(0) - 65),
  );

// Offered as the starting emoji on the form, first free one wins
const DEFAULT_EMOJIS = [
  '🎧',
  '🌻',
  '🍿',
  '🦊',
  '🐙',
  '🌙',
  '🍓',
  '🦉',
  '🌵',
  '🐢',
  '🧁',
  '🎸',
];

export { isSingleEmoji, countryFlag, DEFAULT_EMOJIS };
