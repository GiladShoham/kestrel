import { useEffect, useRef, useState } from 'react';

export interface AnimatedCounterProps {
  value: number;
  /** Formats every frame. Defaults to a whole number. */
  format?: (value: number) => string;
  /** Length of the animation in milliseconds. Defaults to 600. */
  duration?: number;
}

const easeOut = (progress: number) => 1 - (1 - progress) ** 3;

/** A number that counts from its previous value to the new one. Jumps straight there when motion is reduced. */
export function AnimatedCounter({
  value,
  format = (current) => String(Math.round(current)),
  duration = 600,
}: AnimatedCounterProps) {
  const [shown, setShown] = useState(value);
  const shownRef = useRef(value);

  useEffect(() => {
    const show = (next: number) => {
      shownRef.current = next;
      setShown(next);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      show(value);
      return;
    }
    const from = shownRef.current;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const progress = Math.min(1, Math.max(0, (now - start) / duration));
      show(from + (value - from) * easeOut(progress));
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return <span>{format(shown)}</span>;
}
