import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { MATHS_QUESTIONS, type MathsTopic } from '../data/mathsData';
import type { SkillId } from '../types';
import { playTone } from '../utils/audio';

interface MathsQuizProps {
  name: string;
  soundEnabled: boolean;
  onRecordAnswer: (skill: SkillId, isCorrect: boolean, coins: number, xp: number) => void;
  onCompleteDrill: (badgeIds: string[]) => void;
  onBack: () => void;
}

const TOPICS: { id: MathsTopic | 'all'; label: string }[] = [
  { id: 'all', label: '🌟 Mixed' },
  { id: 'place-value', label: '🔢 Place value' },
  { id: 'fractions', label: '🍕 Fractions' },
  { id: 'decimals', label: '🔟 Decimals' },
  { id: 'measure', label: '📏 Measure' },
  { id: 'shape', label: '🔷 Shape' },
  { id: 'money', label: '💷 Money' },
  { id: 'time', label: '⏰ Time' },
  { id: 'patterns', label: '✖️ Patterns' },
  { id: 'data', label: '📊 Data' },
];

const ROUND = 8;

export function MathsQuiz({ name, soundEnabled, onRecordAnswer, onCompleteDrill, onBack }: MathsQuizProps) {
  const [topic, setTopic] = useState<MathsTopic | 'all'>('all');
  const [round, setRound] = useState(0);
  const items = useMemo(() => {
    const pool = topic === 'all' ? MATHS_QUESTIONS : MATHS_QUESTIONS.filter((q) => q.topic === topic);
    return [...pool].sort(() => Math.random() - 0.5).slice(0, ROUND);
    // `round` forces a fresh draw on replay
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic, round]);

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const current = items[idx];
  const answered = picked !== null;

  const restart = (nextTopic: MathsTopic | 'all' = topic) => {
    setTopic(nextTopic);
    setRound((r) => r + 1);
    setIdx(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  const pick = (i: number) => {
    if (answered) return;
    setPicked(i);
    const ok = i === current.correctIndex;
    if (ok) setScore((s) => s + 1);
    playTone(ok ? 'goal' : 'save', soundEnabled);
    onRecordAnswer('maths', ok, ok ? 10 : 2, ok ? 20 : 5);
  };

  const next = () => {
    if (idx + 1 >= items.length) {
      setDone(true);
      onCompleteDrill(score === items.length ? ['maths-wizard', 'perfect-round'] : ['maths-wizard']);
      playTone('whistle', soundEnabled);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
    }
  };

  return (
    <section className="game-panel maths-game" aria-label="Maths match quiz">
      <div className="drill-topbar">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to Pitch
        </button>
        {!done && <span className="hud-pill hud-pill--gold">🔢 Score: {score}</span>}
      </div>

      <div>
        <h2 className="section-title">🔢 Maths Match Day</h2>
        <p className="section-sub">Pick a topic, then answer {ROUND} questions to score goals!</p>
      </div>

      <div className="material-chips">
        {TOPICS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`material-chip ${topic === t.id ? 'material-chip--active' : ''}`}
            onClick={() => restart(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? null : done ? (
        <div className="question-box goal-pop finish-card">
          <div className="finish-emoji">{score === items.length ? '🏆' : score >= items.length / 2 ? '🎉' : '💪'}</div>
          <h3 className="hero-title">
            {score === items.length ? `PERFECT, ${name}!` : score >= items.length / 2 ? `Great match, ${name}!` : `Good effort, ${name}!`}
          </h3>
          <p className="hero-desc">
            You scored <strong>{score} out of {items.length}</strong>. Every round makes your brain stronger!
          </p>
          <button type="button" className="btn btn--primary" onClick={() => restart()}>
            <RotateCcw size={17} />
            Play again
          </button>
        </div>
      ) : (
        <div className="question-box" style={{ display: 'grid', gap: '0.75rem' }}>
          <div className="drill-progress-dots" aria-hidden="true">
            {items.map((q, i) => (
              <span key={q.id} className={`drill-dot ${i < idx ? 'drill-dot--done' : i === idx ? 'drill-dot--current' : ''}`} />
            ))}
          </div>
          <span className="arena-tag">
            Question {idx + 1} of {items.length}
          </span>
          <p className="question-prompt" style={{ margin: 0 }}>
            {current.question}
          </p>
          <div className="options-grid">
            {current.options.map((opt, i) => (
              <button
                key={opt}
                type="button"
                disabled={answered}
                className={`option-btn ${
                  answered && i === current.correctIndex
                    ? 'option-btn--correct'
                    : answered && picked === i
                      ? 'option-btn--wrong'
                      : ''
                }`}
                onClick={() => pick(i)}
              >
                <span className="option-letter">{['A', 'B', 'C', 'D'][i]}</span>
                <span>{opt}</span>
              </button>
            ))}
          </div>
          {answered && (
            <div className={`coach-banner goal-pop ${picked === current.correctIndex ? 'coach-banner--goal' : 'coach-banner--tip'}`}>
              <div style={{ flex: '1 1 240px' }}>
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  {picked === current.correctIndex ? <CheckCircle2 size={17} /> : <Sparkles size={17} />}
                  {picked === current.correctIndex ? `GOAL! Brilliant, ${name}! (+10 Coins)` : 'Nearly! Here’s how:'}
                </strong>
                <p style={{ margin: '0.25rem 0 0' }}>{current.tip}</p>
              </div>
              <button type="button" className="btn btn--gold" onClick={next}>
                {idx + 1 >= items.length ? 'Finish round' : 'Next →'}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
