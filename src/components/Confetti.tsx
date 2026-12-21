import { useEffect, useMemo, useState } from 'react';

const COLOURS = ['#ff4d6d', '#ffb703', '#06d6a0', '#4cc9f0', '#9b5de5', '#ff9f1c', '#f15bb5'];

/** Falls over the screen for ~2.5s each time `burst` changes to a non-zero value. */
export function Confetti({ burst }: { burst: number }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!burst) return;
    setVisible(true);
    const t = window.setTimeout(() => setVisible(false), 2600);
    return () => window.clearTimeout(t);
  }, [burst]);

  const pieces = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 1.6 + Math.random() * 1.2,
        size: 8 + Math.random() * 8,
        colour: COLOURS[i % COLOURS.length],
        drift: (Math.random() - 0.5) * 160,
        round: i % 3 === 0,
      })),
    // regenerate a fresh pattern for every burst
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [burst]
  );

  if (!visible) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.round ? p.size : p.size * 1.6,
            background: p.colour,
            borderRadius: p.round ? '50%' : '2px',
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            ['--drift' as string]: `${p.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
