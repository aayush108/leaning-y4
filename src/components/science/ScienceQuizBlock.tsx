import { useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import type { ScienceQuizItem, SkillId } from '../../types';
import { playTone } from '../../utils/audio';

interface ScienceQuizBlockProps {
  title: string;
  items: ScienceQuizItem[];
  soundEnabled: boolean;
  onRecordAnswer: (skill: SkillId, isCorrect: boolean, coins: number, xp: number) => void;
  onCompleteDrill: (badgeIds: string[]) => void;
}

export function ScienceQuizBlock({
  title,
  items,
  soundEnabled,
  onRecordAnswer,
  onCompleteDrill,
}: ScienceQuizBlockProps) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const current = items[idx];

  const handlePick = (optIdx: number) => {
    if (answered) return;
    setPicked(optIdx);
    setAnswered(true);
    const ok = optIdx === current.correctIndex;
    if (ok) {
      setScore((s) => s + 1);
      playTone('goal', soundEnabled);
    } else {
      playTone('save', soundEnabled);
    }
    onRecordAnswer(current.skill, ok, ok ? 10 : 2, ok ? 20 : 5);
  };

  const handleNext = () => {
    if (idx + 1 >= items.length) {
      setDone(true);
      onCompleteDrill(['science-spark']);
      playTone('whistle', soundEnabled);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
      setAnswered(false);
    }
  };

  const handleReset = () => {
    setIdx(0);
    setPicked(null);
    setAnswered(false);
    setScore(0);
    setDone(false);
  };

  if (done) {
    return (
      <div className="question-box goal-pop">
        <h3 className="hero-title">{title} Complete! ⚡</h3>
        <p className="hero-desc">
          You scored <strong>{score} out of {items.length}</strong> in the Stadium Science Lab!
        </p>
        <button type="button" className="btn btn--cyan" style={{ marginBlockStart: '0.85rem' }} onClick={handleReset}>
          <RotateCcw size={17} />
          Replay Lab Mission
        </button>
      </div>
    );
  }

  return (
    <div className="question-box" style={{ display: 'grid', gap: '0.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="arena-tag">
          {title} • Mission {idx + 1}/{items.length}
        </span>
        <span className="hud-pill hud-pill--gold">⚡ Score: {score}</span>
      </div>

      <p className="question-prompt" style={{ margin: 0 }}>
        {current.question}
      </p>

      <div className="options-grid">
        {current.options.map((opt, oIdx) => (
          <button
            key={opt}
            type="button"
            disabled={answered}
            className={`option-btn ${
              answered && oIdx === current.correctIndex
                ? 'option-btn--correct'
                : answered && picked === oIdx && oIdx !== current.correctIndex
                  ? 'option-btn--wrong'
                  : ''
            }`}
            onClick={() => handlePick(oIdx)}
          >
            <span className="option-letter">{['A', 'B', 'C', 'D'][oIdx]}</span>
            <span>{opt}</span>
          </button>
        ))}
      </div>

      {answered && (
        <div
          className={`coach-banner goal-pop ${
            picked === current.correctIndex ? 'coach-banner--goal' : 'coach-banner--tip'
          }`}
        >
          <div style={{ flex: '1 1 240px' }}>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              {picked === current.correctIndex ? <CheckCircle2 size={17} /> : <Sparkles size={17} />}
              {picked === current.correctIndex ? 'LAB GOAL! (+10 Coins)' : 'Scientist Tip:'}
            </strong>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)' }}>{current.coachTip}</p>
          </div>
          <button type="button" className="btn btn--gold" onClick={handleNext}>
            {idx + 1 >= items.length ? 'Complete Lab' : 'Next Mission →'}
          </button>
        </div>
      )}
    </div>
  );
}
