import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import type { SkillId } from '../types';
import { playTone } from '../utils/audio';

interface MathsSprintProps {
  name: string;
  best: number | null;
  soundEnabled: boolean;
  onRecordAnswer: (skill: SkillId, isCorrect: boolean, coins: number, xp: number) => void;
  onCompleteDrill: (badgeIds: string[]) => void;
  onSprintTime: (seconds: number) => void;
  onBack: () => void;
}

type Op = 'times' | 'divide' | 'both';
interface Q {
  text: string;
  answer: number;
  options: number[];
}

const ROUND = 10;
const ALL_TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const rand = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const shuffle = <T,>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5);

function makeQuestion(tables: number[], op: Op): Q {
  const t = tables[rand(0, tables.length - 1)];
  const m = rand(2, 12);
  const useDivide = op === 'divide' || (op === 'both' && Math.random() < 0.5);
  const product = t * m;
  const answer = useDivide ? m : product;
  const text = useDivide ? `${product} ÷ ${t} = ?` : Math.random() < 0.5 ? `${t} × ${m} = ?` : `${m} × ${t} = ?`;
  // plausible wrong answers: neighbours in the table, off-by-one, off-by-ten
  const pool = useDivide
    ? [answer + 1, answer - 1, answer + 2, answer - 2, t, answer + 10]
    : [product + t, product - t, product + m, product - m, product + 1, product - 1, product + 10, product - 10];
  const wrong = shuffle(Array.from(new Set(pool.filter((n) => n > 0 && n !== answer)))).slice(0, 3);
  while (wrong.length < 3) {
    const n = answer + rand(3, 15);
    if (!wrong.includes(n) && n !== answer) wrong.push(n);
  }
  return { text, answer, options: shuffle([answer, ...wrong]) };
}

export function MathsSprint({ name, best, soundEnabled, onRecordAnswer, onCompleteDrill, onSprintTime, onBack }: MathsSprintProps) {
  const [tables, setTables] = useState<number[]>([2, 5, 10]);
  const [op, setOp] = useState<Op>('times');
  const [phase, setPhase] = useState<'setup' | 'play' | 'done'>('setup');
  const [qs, setQs] = useState<Q[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'no' | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [finalTime, setFinalTime] = useState(0);
  const [newBest, setNewBest] = useState(false);
  const startRef = useRef(0);
  const lock = useRef(false);

  useEffect(() => {
    if (phase !== 'play') return;
    const id = window.setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 250);
    return () => window.clearInterval(id);
  }, [phase]);

  const toggleTable = (t: number) =>
    setTables((cur) => (cur.includes(t) ? (cur.length > 1 ? cur.filter((x) => x !== t) : cur) : [...cur, t].sort((a, b) => a - b)));

  const start = () => {
    setQs(Array.from({ length: ROUND }, () => makeQuestion(tables, op)));
    setIdx(0);
    setScore(0);
    setFlash(null);
    setElapsed(0);
    setNewBest(false);
    lock.current = false;
    startRef.current = Date.now();
    setPhase('play');
    playTone('whistle', soundEnabled);
  };

  const answer = (value: number) => {
    if (lock.current) return;
    lock.current = true;
    const q = qs[idx];
    const ok = value === q.answer;
    setFlash(ok ? 'ok' : 'no');
    playTone(ok ? 'goal' : 'save', soundEnabled);
    onRecordAnswer('maths', ok, ok ? 6 : 1, ok ? 12 : 3);
    const nextScore = score + (ok ? 1 : 0);
    window.setTimeout(() => {
      setFlash(null);
      lock.current = false;
      if (idx + 1 >= ROUND) {
        const secs = Math.max(1, Math.round((Date.now() - startRef.current) / 1000));
        setScore(nextScore);
        setFinalTime(secs);
        // only a clean sheet counts towards the best time
        if (nextScore === ROUND) {
          setNewBest(best === null || secs < best);
          onSprintTime(secs);
        }
        onCompleteDrill(nextScore === ROUND ? ['times-table-titan', 'perfect-round'] : ['times-table-titan']);
        setPhase('done');
        playTone('whistle', soundEnabled);
      } else {
        setScore(nextScore);
        setIdx((i) => i + 1);
      }
    }, 650);
  };

  const q = qs[idx];

  return (
    <section className="game-panel maths-game" aria-label="Times table penalty shootout">
      <div className="drill-topbar">
        <button type="button" className="btn btn--ghost" onClick={phase === 'setup' ? onBack : () => setPhase('setup')}>
          <ArrowLeft size={18} />
          {phase === 'setup' ? 'Back to Pitch' : 'Change tables'}
        </button>
        {phase === 'play' && <span className="hud-pill hud-pill--gold">⏱️ {elapsed}s</span>}
        {best !== null && <span className="hud-pill hud-pill--mint">🏅 Best clean sheet: {best}s</span>}
      </div>

      <div>
        <h2 className="section-title">⚡ Times Table Penalty Shootout</h2>
        <p className="section-sub">10 quick-fire penalties. Answer fast, but get every one right for a clean sheet!</p>
      </div>

      {phase === 'setup' && (
        <div className="question-box" style={{ display: 'grid', gap: '0.9rem' }}>
          <div>
            <strong>1. Choose your sums</strong>
            <div className="material-chips" style={{ marginBlockStart: '0.5rem' }}>
              {([['times', '✖️ Times'], ['divide', '➗ Divide'], ['both', '🔀 Both']] as [Op, string][]).map(([id, label]) => (
                <button key={id} type="button" className={`material-chip ${op === id ? 'material-chip--active' : ''}`} onClick={() => setOp(id)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <strong>2. Pick your tables</strong>
            <div className="material-chips" style={{ marginBlockStart: '0.5rem' }}>
              {ALL_TABLES.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={tables.includes(t)}
                  className={`material-chip ${tables.includes(t) ? 'material-chip--active' : ''}`}
                  onClick={() => toggleTable(t)}
                >
                  {t}×
                </button>
              ))}
              <button type="button" className="material-chip" onClick={() => setTables(ALL_TABLES)}>
                All
              </button>
            </div>
          </div>
          <button type="button" className="btn btn--gold btn--big" onClick={start}>
            Take the first penalty, {name}! ⚽
          </button>
        </div>
      )}

      {phase === 'play' && q && (
        <div className={`question-box sprint-box ${flash === 'ok' ? 'sprint-box--ok' : flash === 'no' ? 'sprint-box--no' : ''}`}>
          <div className="drill-progress-dots" aria-hidden="true">
            {qs.map((_, i) => (
              <span key={i} className={`drill-dot ${i < idx ? 'drill-dot--done' : i === idx ? 'drill-dot--current' : ''}`} />
            ))}
          </div>
          <p className="sprint-sum">{q.text}</p>
          <div className="sprint-options">
            {q.options.map((o) => (
              <button
                key={o}
                type="button"
                className={`sprint-btn ${flash && o === q.answer ? 'sprint-btn--right' : ''}`}
                disabled={flash !== null}
                onClick={() => answer(o)}
              >
                {o}
              </button>
            ))}
          </div>
          <p className="section-sub" style={{ textAlign: 'center' }}>
            {flash === 'ok' ? '⚽ GOAL!' : flash === 'no' ? '🧤 Saved! Keep going!' : `Penalty ${idx + 1} of ${ROUND}`}
          </p>
        </div>
      )}

      {phase === 'done' && (
        <div className="question-box goal-pop finish-card">
          <div className="finish-emoji">{score === ROUND ? '🏆' : '🎉'}</div>
          <h3 className="hero-title">
            {score === ROUND ? `Clean sheet, ${name}!` : `Full time, ${name}!`}
          </h3>
          <p className="hero-desc">
            You scored <strong>{score} out of {ROUND}</strong> in <strong>{finalTime} seconds</strong>.
            {newBest && ' ⭐ That’s a new personal best!'}
            {score < ROUND && ' Get all 10 right to set a best time.'}
          </p>
          <div className="welcome-actions">
            <button type="button" className="btn btn--primary" onClick={start}>
              <RotateCcw size={17} />
              Go again
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setPhase('setup')}>
              Change tables
            </button>
            <button type="button" className="btn btn--ghost" onClick={onBack}>
              Back to Pitch
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
