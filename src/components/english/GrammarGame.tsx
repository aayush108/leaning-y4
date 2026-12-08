import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { GRAMMAR_QUESTIONS } from '../../data/englishData';
import type { GrammarQuestion, SkillId } from '../../types';
import { playTone, speakText } from '../../utils/audio';

interface GrammarGameProps {
  soundEnabled: boolean;
  speechEnabled: boolean;
  onRecordAnswer: (skill: SkillId, isCorrect: boolean, coins: number, xp: number) => void;
  onCompleteDrill: (badgeIds: string[]) => void;
  onBack: () => void;
}

type TopicFilter = 'all' | GrammarQuestion['skill'];

const FILTER_LABELS: { id: TopicFilter; label: string }[] = [
  { id: 'all', label: 'All Grammar Mix' },
  { id: 'fronted-adverbials', label: 'Fronted Adverbials' },
  { id: 'direct-speech', label: 'Direct Speech' },
  { id: 'apostrophes', label: 'Apostrophes' },
  { id: 'standard-english', label: 'Standard English' },
  { id: 'expanded-clauses', label: 'Noun Phrases & Clauses' },
];

function pickRoundQuestions(filter: TopicFilter): GrammarQuestion[] {
  const pool = filter === 'all' ? GRAMMAR_QUESTIONS : GRAMMAR_QUESTIONS.filter((q) => q.skill === filter);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(5, shuffled.length));
}

export function GrammarGame({
  soundEnabled,
  speechEnabled,
  onRecordAnswer,
  onCompleteDrill,
  onBack,
}: GrammarGameProps) {
  const [filter, setFilter] = useState<TopicFilter>('all');
  const [questions, setQuestions] = useState<GrammarQuestion[]>(() => pickRoundQuestions('all'));
  const [index, setIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [selectedGap, setSelectedGap] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [roundGoals, setRoundGoals] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = questions[index];

  const startNewRound = (nextFilter: TopicFilter) => {
    setFilter(nextFilter);
    setQuestions(pickRoundQuestions(nextFilter));
    setIndex(0);
    setSelectedChoice(null);
    setSelectedGap(null);
    setAnswered(false);
    setIsCorrect(false);
    setRoundGoals(0);
    setFinished(false);
  };

  const progressDots = useMemo(
    () =>
      questions.map((q, i) => ({
        id: q.id,
        status: i < index ? 'done' : i === index ? 'current' : 'pending',
      })),
    [questions, index]
  );

  const handleGapTap = (gapIdx: number) => {
    if (answered || current.mode !== 'comma-tap') return;
    setSelectedGap(gapIdx);
    const ok = gapIdx === current.correctGapIndex;
    setAnswered(true);
    setIsCorrect(ok);
    if (ok) {
      setRoundGoals((g) => g + 1);
      playTone('goal', soundEnabled);
    } else {
      playTone('save', soundEnabled);
    }
    onRecordAnswer(current.skill, ok, ok ? 10 : 2, ok ? 20 : 5);
  };

  const handleChoiceTap = (choiceIdx: number) => {
    if (answered || current.mode !== 'multiple-choice') return;
    setSelectedChoice(choiceIdx);
    const ok = choiceIdx === current.correctIndex;
    setAnswered(true);
    setIsCorrect(ok);
    if (ok) {
      setRoundGoals((g) => g + 1);
      playTone('goal', soundEnabled);
    } else {
      playTone('save', soundEnabled);
    }
    onRecordAnswer(current.skill, ok, ok ? 10 : 2, ok ? 20 : 5);
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
      onCompleteDrill(['comma-captain']);
      playTone('whistle', soundEnabled);
    } else {
      setIndex((i) => i + 1);
      setSelectedChoice(null);
      setSelectedGap(null);
      setAnswered(false);
      setIsCorrect(false);
    }
  };

  return (
    <section className="game-panel" aria-label="Free-Kick Grammar Arena">
      <div className="drill-topbar">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to Pitch
        </button>
        <div className="drill-progress-dots" aria-label={`Question ${index + 1} of ${questions.length}`}>
          {progressDots.map((dot) => (
            <span
              key={dot.id}
              className={`drill-dot ${dot.status === 'done' ? 'drill-dot--done' : ''} ${
                dot.status === 'current' ? 'drill-dot--current' : ''
              }`}
            />
          ))}
        </div>
        <span className="hud-pill hud-pill--gold">⚽ Goals: {roundGoals} / {questions.length}</span>
      </div>

      <div>
        <h2 className="section-title">🥅 Free-Kick Grammar Arena</h2>
        <p className="section-sub">Pick a Year 4 grammar drill or play the full match mix.</p>
      </div>

      <div className="material-chips" role="group" aria-label="Grammar topic filter">
        {FILTER_LABELS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`material-chip ${filter === item.id ? 'material-chip--active' : ''}`}
            onClick={() => startNewRound(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {finished ? (
        <div className="question-box goal-pop">
          <h3 className="hero-title">Full-Time Whistle! 🎉</h3>
          <p className="hero-desc">
            You scored <strong>{roundGoals} out of {questions.length}</strong> free kicks in Free-Kick Grammar!
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBlockStart: '1rem' }}>
            <button type="button" className="btn btn--primary" onClick={() => startNewRound(filter)}>
              <RotateCcw size={18} />
              Play Fresh Drill
            </button>
            <button type="button" className="btn btn--ghost" onClick={onBack}>
              Return to Stadium Hub
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="question-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <span className="arena-tag">{current.skill.replace('-', ' ')}</span>
              {speechEnabled && (
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() =>
                    speakText(
                      `${current.prompt} ${current.sentence ?? current.words?.join(' ') ?? ''}`,
                      speechEnabled
                    )
                  }
                  aria-label="Read question aloud"
                >
                  <Volume2 size={18} />
                  Listen
                </button>
              )}
            </div>
            <p className="question-prompt" style={{ marginBlockStart: '0.5rem' }}>
              {current.prompt}
            </p>
            {current.sentence && <p className="sentence-highlight">{current.sentence}</p>}
          </div>

          {current.mode === 'comma-tap' && current.words && (
            <div className="comma-sentence" role="group" aria-label="Tap where the comma goes">
              {current.words.map((word, wIdx) => {
                const isLast = wIdx === current.words!.length - 1;
                const isCorrectGap = wIdx === current.correctGapIndex;
                const isPicked = wIdx === selectedGap;
                return (
                  <span key={`${word}-${wIdx}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <span className="word-chip">{word}</span>
                    {!isLast && (
                      <button
                        type="button"
                        disabled={answered}
                        aria-label={`Insert comma after ${word}`}
                        className={`comma-gap-btn ${
                          answered && isCorrectGap
                            ? 'comma-gap-btn--correct'
                            : answered && isPicked && !isCorrectGap
                              ? 'comma-gap-btn--wrong'
                              : ''
                        }`}
                        onClick={() => handleGapTap(wIdx)}
                      >
                        {answered && isCorrectGap ? ',' : isPicked ? '×' : ','}
                      </button>
                    )}
                  </span>
                );
              })}
            </div>
          )}

          {current.mode === 'multiple-choice' && current.options && (
            <div className="options-grid">
              {current.options.map((opt, idx) => {
                const letters = ['A', 'B', 'C', 'D'];
                const isRight = idx === current.correctIndex;
                const isChosen = idx === selectedChoice;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={answered}
                    className={`option-btn ${
                      answered && isRight
                        ? 'option-btn--correct'
                        : answered && isChosen && !isRight
                          ? 'option-btn--wrong'
                          : ''
                    }`}
                    onClick={() => handleChoiceTap(idx)}
                  >
                    <span className="option-letter">{letters[idx]}</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {answered && (
            <div className={`coach-banner goal-pop ${isCorrect ? 'coach-banner--goal' : 'coach-banner--tip'}`}>
              <div style={{ flex: '1 1 260px' }}>
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  {isCorrect ? <CheckCircle2 size={18} /> : <Sparkles size={18} />}
                  {isCorrect ? 'TOP CORNER GOAL! (+10 Coins, +20 XP)' : 'SAVED BY THE KEEPER! Coach’s Tip:'}
                </strong>
                <p style={{ margin: '0.3rem 0 0', color: 'var(--text-muted)' }}>{current.coachTip}</p>
              </div>
              <button type="button" className="btn btn--gold" onClick={handleNext}>
                {index + 1 >= questions.length ? 'Finish Match' : 'Next Kick →'}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
