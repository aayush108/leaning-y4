import { useState } from 'react';
import type { GameRoute } from '../types';
import type { JourneyState } from '../data/journey';

export function StarRow({ stars }: { stars: number }) {
  return (
    <span className="star-row" aria-label={`${stars} of 3 stars`}>
      {[1, 2, 3].map((n) => (
        <span key={n} className={n <= stars ? 'star star--on' : 'star'} aria-hidden="true">
          ★
        </span>
      ))}
    </span>
  );
}

interface JourneyMapProps {
  states: JourneyState[];
  name: string;
  onOpen: (route: GameRoute) => void;
}

export function JourneyMap({ states, name, onOpen }: JourneyMapProps) {
  const [hint, setHint] = useState<string | null>(null);
  const total = states.reduce((n, s) => n + s.stars, 0);
  const max = states.length * 3;
  const nextIdx = states.findIndex((s) => s.unlocked && s.stars < 3);

  return (
    <section className="journey" aria-label="Your season journey">
      <div className="journey-head">
        <div>
          <h2 className="section-title">🏟️ Your Season Journey</h2>
          <p className="section-sub">Earn stars to unlock the next stadium, {name}!</p>
        </div>
        <span className="hud-pill hud-pill--gold">
          ⭐ {total} / {max} stars
        </span>
      </div>
      <div className="xp-track" aria-hidden="true">
        <div className="xp-fill" style={{ inlineSize: `${Math.round((total / max) * 100)}%` }} />
      </div>

      <ol className="journey-path">
        {states.map((s, i) => {
          const isNext = i === nextIdx;
          return (
            <li key={s.route} className={`journey-stop ${i % 2 === 0 ? 'journey-stop--left' : 'journey-stop--right'}`}>
              <button
                type="button"
                className={`journey-node ${!s.unlocked ? 'journey-node--locked' : ''} ${isNext ? 'journey-node--next' : ''}`}
                aria-label={`${s.title}, ${s.unlocked ? `${s.stars} of 3 stars` : 'locked'}`}
                onClick={() => {
                  if (s.unlocked) {
                    setHint(null);
                    onOpen(s.route);
                  } else {
                    setHint(`Earn 1 star on ${states[i - 1].title} to unlock ${s.title}!`);
                  }
                }}
              >
                <span className="journey-icon" aria-hidden="true">
                  {s.icon}
                </span>
                {!s.unlocked && (
                  <span className="journey-lock" aria-hidden="true">
                    🔒
                  </span>
                )}
                {isNext && <span className="journey-play">PLAY</span>}
              </button>
              <div className="journey-label">
                <strong>{s.title}</strong>
                <StarRow stars={s.stars} />
              </div>
            </li>
          );
        })}
      </ol>
      {hint && (
        <p className="journey-hint" role="status">
          {hint}
        </p>
      )}
    </section>
  );
}
