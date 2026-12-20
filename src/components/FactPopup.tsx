import { useEffect, useRef } from 'react';
import type { FunFact } from '../data/funFacts';

const LABELS: Record<FunFact['category'], string> = {
  english: 'English',
  maths: 'Maths',
  geography: 'Geography',
  science: 'Science',
  football: 'Football',
  animals: 'Animals',
  space: 'Space',
};
export const factCategoryLabel = (c: FunFact['category']) => LABELS[c];

export function FactPopup({ fact, name, total, found, onClose }: { fact: FunFact; name: string; total: number; found: number; onClose: () => void }) {
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    btn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fact-overlay" role="dialog" aria-modal="true" aria-label="New fun fact unlocked">
      <div className="fact-card goal-pop">
        <div className="fact-ribbon">🎁 New fun fact, {name}!</div>
        <div className="fact-emoji">{fact.emoji}</div>
        <span className="fact-cat">{LABELS[fact.category]}</span>
        <p className="fact-text">{fact.text}</p>
        <p className="fact-count">
          Fact card {found} of {total} collected
        </p>
        <button ref={btn} type="button" className="btn btn--gold btn--big" onClick={onClose}>
          Wow! Keep playing →
        </button>
      </div>
    </div>
  );
}
