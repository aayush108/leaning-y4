import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { FUN_FACTS, type FactCategory } from '../data/funFacts';
import { factCategoryLabel } from './FactPopup';

const CATS: (FactCategory | 'all')[] = ['all', 'english', 'maths', 'geography', 'science', 'football', 'animals', 'space'];

export function FactsBook({ collected, onBack }: { collected: string[]; onBack: () => void }) {
  const [cat, setCat] = useState<FactCategory | 'all'>('all');
  const list = FUN_FACTS.filter((f) => cat === 'all' || f.category === cat);
  const have = new Set(collected);

  return (
    <section className="game-panel" aria-label="Fun fact collection">
      <div className="drill-topbar">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to Pitch
        </button>
        <span className="hud-pill hud-pill--gold">💡 {collected.length} / {FUN_FACTS.length} facts</span>
      </div>
      <div>
        <h2 className="section-title">💡 My Fun Fact Collection</h2>
        <p className="section-sub">Finish any game round to unlock a brand-new fact card. Can you collect them all?</p>
      </div>
      <div className="xp-track" aria-hidden="true">
        <div className="xp-fill" style={{ inlineSize: `${Math.round((collected.length / FUN_FACTS.length) * 100)}%` }} />
      </div>
      <div className="material-chips">
        {CATS.map((c) => (
          <button
            key={c}
            type="button"
            className={`material-chip ${cat === c ? 'material-chip--active' : ''}`}
            onClick={() => setCat(c)}
          >
            {c === 'all' ? '🌟 All' : factCategoryLabel(c)}
          </button>
        ))}
      </div>
      <div className="fact-grid">
        {list.map((f) =>
          have.has(f.id) ? (
            <article key={f.id} className={`fact-tile fact-tile--${f.category}`}>
              <span className="fact-tile-emoji">{f.emoji}</span>
              <span className="fact-tile-cat">{factCategoryLabel(f.category)}</span>
              <p>{f.text}</p>
            </article>
          ) : (
            <article key={f.id} className="fact-tile fact-tile--locked" aria-label="Locked fact card">
              <span className="fact-tile-emoji">❓</span>
              <span className="fact-tile-cat">{factCategoryLabel(f.category)}</span>
              <p>Play a round to unlock!</p>
            </article>
          )
        )}
      </div>
    </section>
  );
}
