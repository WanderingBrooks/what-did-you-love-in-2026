// The year this edition is about. Shown in the copy ("What did you love in
// 2026?"). Next year's edition only needs this changed.
const YEAR = 2026;

// How many .bubble-N color classes globals.css defines. People get them in
// the order they answered.
const BUBBLE_COLOR_COUNT = 8;

// Submissions allowed per IP address per hour, to slow down bots
const SUBMISSIONS_PER_HOUR = 5;

// Where the browser remembers which response is yours, so your bubble can
// say so, and the secret that lets it edit that response. Not an account:
// clearing site data or switching devices forgets both.
const MY_RESPONSE_KEY = 'wdyl:my-response-id';
const MY_EDIT_KEY = 'wdyl:my-edit-key';

export {
  YEAR,
  BUBBLE_COLOR_COUNT,
  SUBMISSIONS_PER_HOUR,
  MY_RESPONSE_KEY,
  MY_EDIT_KEY,
};
