'use client';

import { useEffect, useRef } from 'react';
import {
  MAX_FRAME_SECONDS,
  SPEED_SPREAD,
  bubbleSpeed,
  frameSeconds,
} from '@/lib/motion';
import { cn } from '@/lib/utils';
import classes from './bubbles.module.css';

type BubblePerson = {
  id: string;
  emoji: string;
  pickCount: number;
  colorClass: string;
  isMe: boolean;
};

type BubblesProps = {
  people: BubblePerson[];
  onSelect: (id: string) => void;
};

type Body = {
  el: HTMLButtonElement;
  base: number;
  r: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

// Share of the area the bubbles together should cover. Sizes scale to hit
// it, so a few people get big bubbles and a crowd gets smaller ones.
const TARGET_FILL = 0.28;
const MIN_SCALE = 0.45;
const MAX_SCALE = 1.6;

// More picks, bigger bubble. Yours is a touch bigger again.
const baseRadius = ({ pickCount, isMe }: BubblePerson) =>
  28 + pickCount * 4 + (isMe ? 6 : 0);

// Pixels per second in a random direction, slower when there are more bubbles
const randomVelocity = ({ count }: { count: number }) => {
  const angle = Math.random() * Math.PI * 2;
  const spread = 1 + (Math.random() * 2 - 1) * SPEED_SPREAD;
  const speed = bubbleSpeed({ count }) * spread;

  return { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed };
};

/**
 * Everyone as a floating bubble. Bubbles drift, bounce off the edges and
 * off each other on contact. Tapping one opens that person's picks.
 */
const Bubbles = ({ people, onSelect }: BubblesProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = container.clientWidth;
    let height = container.clientHeight;

    const bodies: Body[] = people.flatMap((person, index) => {
      const el = buttonRefs.current.get(person.id);

      if (!el) {
        return [];
      }

      const angle = (index / people.length) * Math.PI * 2;

      return [
        {
          el,
          base: baseRadius(person),
          r: 0,
          x: width / 2 + Math.cos(angle) * width * 0.3,
          y: height / 2 + Math.sin(angle) * height * 0.3,
          ...randomVelocity({ count: people.length }),
        },
      ];
    });

    const layout = () => {
      width = container.clientWidth;
      height = container.clientHeight;

      const baseArea = bodies.reduce(
        (sum, body) => sum + Math.PI * body.base ** 2,
        0,
      );

      const scale = Math.min(
        MAX_SCALE,
        Math.max(
          MIN_SCALE,
          Math.sqrt((TARGET_FILL * width * height) / baseArea),
        ),
      );

      bodies.forEach(body => {
        body.r = body.base * scale;
        body.el.style.width = `${body.r * 2}px`;
        body.el.style.height = `${body.r * 2}px`;
        body.el.style.fontSize = `${body.r * 0.95}px`;
      });
    };

    const step = ({ seconds }: { seconds: number }) => {
      bodies.forEach(body => {
        if (!still) {
          body.x += body.vx * seconds;
          body.y += body.vy * seconds;
        }

        if (body.x < body.r) {
          body.vx = Math.abs(body.vx);
        }

        if (body.x > width - body.r) {
          body.vx = -Math.abs(body.vx);
        }

        if (body.y < body.r) {
          body.vy = Math.abs(body.vy);
        }

        if (body.y > height - body.r) {
          body.vy = -Math.abs(body.vy);
        }

        body.x = Math.max(body.r, Math.min(width - body.r, body.x));
        body.y = Math.max(body.r, Math.min(height - body.r, body.y));
      });

      // Push overlapping pairs apart and, if they're moving towards each
      // other, swap their velocity along the line between their centres
      // (an elastic bounce between equal masses)
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i];
          const b = bodies[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distance = Math.hypot(dx, dy) || 1;
          const minDistance = a.r + b.r;

          if (distance < minDistance) {
            const overlap = (minDistance - distance) / 2;
            const ux = dx / distance;
            const uy = dy / distance;

            a.x -= ux * overlap;
            a.y -= uy * overlap;
            b.x += ux * overlap;
            b.y += uy * overlap;

            const closing = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;

            if (closing < 0) {
              a.vx += closing * ux;
              a.vy += closing * uy;
              b.vx -= closing * ux;
              b.vy -= closing * uy;
            }
          }
        }
      }

      bodies.forEach(body => {
        body.el.style.transform = `translate(${body.x - body.r}px, ${body.y - body.r}px)`;
      });
    };

    let frame = 0;
    let last = performance.now();

    const tick = (now = last) => {
      step({ seconds: frameSeconds({ now, last }) });
      last = now;
      frame = requestAnimationFrame(tick);
    };

    layout();
    // Bubbles stay hidden until they have a size and position
    container.classList.add(classes.ready);

    // Reduced motion: settle the starting overlaps once, then stop
    if (still) {
      for (let i = 0; i < 200; i++) {
        step({ seconds: MAX_FRAME_SECONDS });
      }
    } else {
      tick();
    }

    const observer = new ResizeObserver(() => {
      layout();

      if (still) {
        step({ seconds: MAX_FRAME_SECONDS });
      }
    });

    observer.observe(container);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [people]);

  return (
    <div ref={containerRef} className={classes.container}>
      {people.map(person => (
        <button
          key={person.id}
          ref={el => {
            if (el) {
              buttonRefs.current.set(person.id, el);
            } else {
              buttonRefs.current.delete(person.id);
            }
          }}
          type="button"
          className={cn(classes.bubble, person.colorClass)}
          onClick={() => onSelect(person.id)}
        >
          {person.emoji}
        </button>
      ))}
    </div>
  );
};

export type { BubblePerson };
export { Bubbles };
