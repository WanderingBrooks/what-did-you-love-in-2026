// How fast the drifting bubbles move, in pixels per second. Movement is
// scaled by the time between frames, so it's the same on 60Hz and 120Hz
// screens.

// The beaver on the welcome page, and the Everyone page with only a few bubbles
const DRIFT_SPEED_FAST = 56;
// The Everyone page once it's crowded. Many bubbles at full speed feel busy.
const DRIFT_SPEED_SLOW = 24;
// Up to this many bubbles move at the fast speed
const FEW_BUBBLES = 3;
// From this many bubbles on they move at the slow speed. In between, the
// speed slides linearly from fast to slow.
const MANY_BUBBLES = 20;
// Each bubble's speed varies by up to this share either way, so they don't
// all move in lockstep
const SPEED_SPREAD = 0.2;
// Longest frame step we'll simulate, so coming back to a hidden tab doesn't
// make everything jump
const MAX_FRAME_SECONDS = 0.05;

const bubbleSpeed = ({ count }: { count: number }) => {
  const progress = Math.min(
    1,
    Math.max(0, (count - FEW_BUBBLES) / (MANY_BUBBLES - FEW_BUBBLES)),
  );

  return DRIFT_SPEED_FAST + (DRIFT_SPEED_SLOW - DRIFT_SPEED_FAST) * progress;
};

// Seconds since the previous frame, capped at MAX_FRAME_SECONDS
const frameSeconds = ({ now, last }: { now: number; last: number }) =>
  Math.min(MAX_FRAME_SECONDS, Math.max(0, (now - last) / 1000));

export {
  DRIFT_SPEED_FAST,
  SPEED_SPREAD,
  MAX_FRAME_SECONDS,
  bubbleSpeed,
  frameSeconds,
};
