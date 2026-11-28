'use client';

import { useEffect, useRef } from 'react';
import classes from './beaverBubble.module.css';

// Pixels per frame in each direction, so it drifts diagonally
const VELOCITY = { x: 0.75, y: -0.55 };
// Gap kept from the edges of the screen
const EDGE = 8;

/**
 * The beaver mascot: a bubble like the ones on the Everyone page, drifting
 * around its parent (which must be positioned) and bouncing off the edges.
 * Sits still for people who turned off animations.
 */
const BeaverBubble = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bubble = ref.current;
    const parent = bubble?.parentElement;

    if (!bubble || !parent) {
      return;
    }

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // The server draws it in the bottom-left corner (see .bubble). Start the
    // animation from wherever it is on screen, then position it by transform.
    // Measured from the rendered box, not offsetLeft/Top, so it's also right
    // when the effect runs again and the transform is already applied.
    const box = bubble.getBoundingClientRect();
    const parentBox = parent.getBoundingClientRect();
    let x = box.left - parentBox.left;
    let y = box.top - parentBox.top;

    bubble.classList.add(classes.moving);
    let vx = VELOCITY.x;
    let vy = VELOCITY.y;
    let frame = 0;

    const tick = () => {
      const maxX = parent.clientWidth - bubble.offsetWidth - EDGE;
      const maxY = parent.clientHeight - bubble.offsetHeight - EDGE;

      if (!still) {
        x += vx;
        y += vy;

        if (x < EDGE || x > maxX) {
          vx = x < EDGE ? Math.abs(vx) : -Math.abs(vx);
        }

        if (y < EDGE || y > maxY) {
          vy = y < EDGE ? Math.abs(vy) : -Math.abs(vy);
        }
      }

      x = Math.max(EDGE, Math.min(maxX, x));
      y = Math.max(EDGE, Math.min(maxY, y));
      bubble.style.transform = `translate(${x}px, ${y}px)`;
      frame = requestAnimationFrame(tick);
    };

    tick();

    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div ref={ref} className={classes.bubble}>
      <span className="text-emoji-mascot">🦫</span>
    </div>
  );
};

export { BeaverBubble };
