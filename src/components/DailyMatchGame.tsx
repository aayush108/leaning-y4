import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Sparkles, Trophy } from 'lucide-react';
import { GRAMMAR_QUESTIONS } from '../data/englishData';
import { GEOGRAPHY_QUESTIONS } from '../data/geographyData';
import { MATHS_QUESTIONS } from '../data/mathsData';
import { ANIMALS_QUIZ, ELECTRICITY_QUIZ, MATTER_QUIZ, SOUND_QUIZ } from '../data/scienceData';
import type { SkillId } from '../types';
import { playTone } from '../utils/audio';

interface DailyMatchGameProps {
  alreadyDoneToday: boolean;
  soundEnabled: boolean;
  onRecordAnswer: (skill: SkillId, isCorrect: boolean, coins: number, xp: number) => void;
  onFinishDaily: () => void;
  onBack: () => void;
}

interface DailyItem {
  id: string;
  subjectLabel: string;
  skill: SkillId;
  question: string;
  options: string[];
  correctIndex: number;
  tip: string;
}

export function DailyMatchGame({
  alreadyDoneToday,
  soundEnabled,
  onRecordAnswer,
  onFinishDaily,
  onBack,
}: DailyMatchGameProps) {
  const items = useMemo<DailyItem[]>(() => {
    const mcGrammar = GRAMMAR_QUESTIONS.filter((q) => q.mode === 'multiple-choice' && q.options);
    const gPick = [...mcGrammar].sort(() => Math.random() - 0.5).slice(0, 2);
    const sPool = [...ELECTRICITY_QUIZ, ...MATTER_QUIZ, ...SOUND_QUIZ, ...ANIMALS_QUIZ];
    const sPick = [...sPool].sort(() => Math.random() - 0.5).slice(0, 1);
    const mPick = [...MATHS_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 2);
    const geoPick = [...GEOGRAPHY_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 1);

    return [
      ...gPick.map((g) => ({
        id: g.id,
        subjectLabel: 'Year 4 English',
        skill: g.skill,
        question: g.sentence ? `${g.prompt} "${g.sentence}"` : g.prompt,
        options: g.options!,
        correctIndex: g.correctIndex!,
        tip: g.coachTip,
      })),
      ...mPick.map((m) => ({
        id: m.id,
        subjectLabel: 'Year 4 Maths',
        skill: 'maths' as SkillId,
        question: m.question,
        options: m.options,
        correctIndex: m.correctIndex,
        tip: m.tip,
      })),
      ...geoPick.map((g) => ({
        id: g.id,
        subjectLabel: 'Year 4 Geography',
        skill: 'geography' as SkillId,
        question: g.question,
        options: g.options,
        correctIndex: g.correctIndex,
        tip: g.explanation,
      })),
      ...sPick.map((s) => ({
        id: s.id,
        subjectLabel: 'Year 4 Science',
        skill: s.skill,
        question: s.question,
        options: s.options,
        correctIndex: s.correctIndex,
        tip: s.coachTip,
      })),
    ];
  }, []);

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [goals, setGoals] = useState(0);
  const [done, setDone] = useState(false);
  const [claimedBonusJustNow, setClaimedBonusJustNow] = useState(false);

  const current = items[idx];

  const handlePick = (optIdx: number) => {
    if (answered) return;
    setPicked(optIdx);
    setAnswered(true);
    const ok = optIdx === current.correctIndex;
    if (ok) {
      setGoals((g) => g + 1);
      playTone('goal', soundEnabled);
    } else {
      playTone('save', soundEnabled);
    }
    onRecordAnswer(current.skill, ok, ok ? 12 : 3, ok ? 22 : 6);
  };

  const handleNext = () => {
    if (idx + 1 >= items.length) {
      if (!alreadyDoneToday) {
        setClaimedBonusJustNow(true);
      }
      setDone(true);
      onFinishDaily();
      playTone('whistle', soundEnabled);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
      setAnswered(false);
    }
  };

  return (
    <section className="game-panel" aria-label="Daily Cup Matchday">
      <div className="drill-topbar">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to Pitch
        </button>
        <span className="hud-pill hud-pill--gold">
          <Trophy size={16} />
          Daily Cup Match ({idx + 1}/{items.length})
        </span>
      </div>

      <div>
        <h2 className="section-title">🏆 Daily Cup Match (All-Subject Mix)</h2>
        <p className="section-sub">
          {alreadyDoneToday
            ? 'You already claimed today’s +35 Coin bonus — replay anytime for extra XP!'
            : 'Finish all 6 matchday questions to claim a +35 Match Coin daily bonus!'}
        </p>
      </div>

      {done ? (
        <div className="question-box goal-pop">
          <h3 className="hero-title">Daily Cup Final Complete! 🏆</h3>
          <p className="hero-desc">
            Final score: <strong>{goals} out of {items.length}</strong> goals!
            {claimedBonusJustNow ? ' You earned +35 bonus Match Coins!' : ''}
          </p>
          <button type="button" className="btn btn--primary" style={{ marginBlockStart: '1rem' }} onClick={onBack}>
            Back to Stadium Hub
          </button>
        </div>
      ) : (
        <>
          <div className="question-box">
            <span className="arena-tag">{current.subjectLabel}</span>
            <p className="question-prompt" style={{ marginBlockStart: '0.5rem' }}>
              {current.question}
            </p>
          </div>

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
            <div className={`coach-banner goal-pop ${picked === current.correctIndex ? 'coach-banner--goal' : 'coach-banner--tip'}`}>
              <div style={{ flex: '1 1 240px' }}>
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  {picked === current.correctIndex ? <CheckCircle2 size={17} /> : <Sparkles size={17} />}
                  {picked === current.correctIndex ? 'MATCHDAY GOAL!' : 'Coach’s Tip:'}
                </strong>
                <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)' }}>{current.tip}</p>
              </div>
              <button type="button" className="btn btn--gold" onClick={handleNext}>
                {idx + 1 >= items.length ? 'Lift Trophy' : 'Next Play →'}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
