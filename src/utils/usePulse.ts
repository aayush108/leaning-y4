import { useEffect, useRef, useState } from 'react';

/** Returns a counter that goes up every time `value` increases (0 until the first increase). */
export function usePulse(value: number): number {
  const prev = useRef(value);
  const [bumps, setBumps] = useState(0);
  useEffect(() => {
    if (value > prev.current) setBumps((b) => b + 1);
    prev.current = value;
  }, [value]);
  return bumps;
}
