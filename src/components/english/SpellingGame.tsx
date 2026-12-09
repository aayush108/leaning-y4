import { useMemo, useState } from 'react';
import { ArrowLeft, Delete, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { AFFIX_ITEMS, CLEAN_HOMOPHONE_ITEMS, SPELLING_WORDS } from '../../data/englishData';
import type { SkillId } from '../../types';
import { playTone, speakText } from '../../utils/audio';

interface SpellingGameProps {
  soundEnabled: boolean;
  speechEnabled: boolean;
  onRecordAnswer: (skill: SkillId, isCorrect: boolean, coins: number, xp: number) => void;
  onCompleteDrill: (badgeIds: string[]) => void;
  onBack: () => void;
}

type SpellingMode = 'spelling' | 'homophones' | 'affixes';

function scrambleLetters(word: string): string[] {
  const letters = word.split('');
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  return letters;
}

export function SpellingGame({
  soundEnabled,
  speechEnabled,
  onRecordAnswer,
  onCompleteDrill,
  onBack,
}: SpellingGameProps) {
  const [mode, setMode] = useState<SpellingMode>('spelling');
  const [seed, setSeed] = useState(0);

  const spellingSet = useMemo(
    () => [...SPELLING_WORDS].sort(() => Math.random() - 0.5).slice(0, 5),
    [seed]
  );
  const homophoneSet = useMemo(
    () => [...CLEAN_HOMOPHONE_ITEMS].sort(() => Math.random() - 0.5).slice(0, 5),
    [seed]
  );
  const affixSet = useMemo(
    () => [...AFFIX_ITEMS].sort(() => Math.random() - 0.5).slice(0, 5),
    [seed]
  );

  const [step, setStep] = useState(0);
  const [goals, setGoals] = useState(0);
  const [finished, setFinished] = useState(false);

  // Tile spelling state
  const currentWord = spellingSet[step] ?? spellingSet[0];
  const scrambled = useMemo(() => scrambleLetters(currentWord.word), [currentWord]);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [typedGuess, setTypedGuess] = useState('');
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const switchMode = (nextMode: SpellingMode) => {
    setMode(nextMode);
    setSeed((s) => s + 1);
    setStep(0);
    setGoals(0);
    setFinished(false);
    setPickedIndices([]);
    setTypedGuess('');
    setAnswered(false);
    setIsCorrect(false);
    setSelectedOption(null);
  };

  const resetRoundState = () => {
    setPickedIndices([]);
    setTypedGuess('');
    setAnswered(false);
    setIsCorrect(false);
    setSelectedOption(null);
  };

  const activeWordGuess = pickedIndices.length > 0 ? pickedIndices.map((idx) => scrambled[idx]).join('') : typedGuess.trim().toLowerCase();

  const submitSpelling = () => {
    if (answered || !activeWordGuess) return;
    const ok = activeWordGuess === currentWord.word.toLowerCase();
    setAnswered(true);
    setIsCorrect(ok);
    if (ok) {
      setGoals((g) => g + 1);
      playTone('goal', soundEnabled);
    } else {
      playTone('save', soundEnabled);
    }
    onRecordAnswer('year34-spelling', ok, ok ? 12 : 2, ok ? 22 : 5);
  };

  const currentHomophone = homophoneSet[step] ?? homophoneSet[0];
  const currentAffix = affixSet[step] ?? affixSet[0];
  const affixOptions = useMemo(
    () => [currentAffix.result, ...currentAffix.distractors].sort(() => Math.random() - 0.5),
    [currentAffix]
  );

  const handleOptionChoice = (choice: string, expected: string, skill: SkillId) => {
    if (answered) return;
    setSelectedOption(choice);
    const ok = choice === expected;
    setAnswered(true);
    setIsCorrect(ok);
    if (ok) {
      setGoals((g) => g + 1);
      playTone('goal', soundEnabled);
    } else {
      playTone('save', soundEnabled);
    }
    onRecordAnswer(skill, ok, ok ? 10 : 2, ok ? 18 : 5);
  };

  const handleNext = () => {
    const total = 5;
    if (step + 1 >= total) {
      setFinished(true);
      onCompleteDrill(['spelling-striker']);
      playTone('whistle', soundEnabled);
    } else {
      setStep((s) => s + 1);
      resetRoundState();
    }
  };

  return (
    <section className="game-panel" aria-label="Word Vault Spelling Test">
      <div className="drill-topbar">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to Pitch
        </button>
        <div className="drill-progress-dots">
          {[0, 1, 2, 3, 4].map((dot) => (
            <span
              key={dot}
              className={`drill-dot ${dot < step ? 'drill-dot--done' : ''} ${
                dot === step ? 'drill-dot--current' : ''
              }`}
            />
          ))}
        </div>
        <span className="hud-pill hud-pill--gold">⚽ Goals: {goals} / 5</span>
      </div>

      <div>
        <h2 className="section-title">🧤 Spelling Test: Word Vault</h2>
        <p className="section-sub">Listen to each word, use the clue, then spell it from memory. Type it or build it with letter tiles.</p>
      </div>

      <div className="material-chips" role="group" aria-label="Word Vault training mode">
        <button
          type="button"
          className={`material-chip ${mode === 'spelling' ? 'material-chip--active' : ''}`}
          onClick={() => switchMode('spelling')}
        >
          Spelling Test · Year 3/4 Words
        </button>
        <button
          type="button"
          className={`material-chip ${mode === 'homophones' ? 'material-chip--active' : ''}`}
          onClick={() => switchMode('homophones')}
        >
          Homophone Header
        </button>
        <button
          type="button"
          className={`material-chip ${mode === 'affixes' ? 'material-chip--active' : ''}`}
          onClick={() => switchMode('affixes')}
        >
          Prefix &amp; Suffix Lab
        </button>
      </div>

      {finished ? (
        <div className="question-box goal-pop">
          <h3 className="hero-title">Shootout Complete! 🏆</h3>
          <p className="hero-desc">
            You smashed <strong>{goals} out of 5</strong> penalties into the back of the net!
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBlockStart: '1rem' }}>
            <button type="button" className="btn btn--primary" onClick={() => switchMode(mode)}>
              <RotateCcw size={18} />
              Take 5 More Penalties
            </button>
            <button type="button" className="btn btn--ghost" onClick={onBack}>
              Return to Stadium Hub
            </button>
          </div>
        </div>
      ) : mode === 'spelling' ? (
        <>
          <div className="question-box">
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.6rem', alignItems: 'center' }}>
              <span className="arena-tag">Matchday Spelling Test · {step + 1} of 5</span>
              <button
                type="button"
                className="btn btn--cyan"
                onClick={() => speakText(`${currentWord.word}. ${currentWord.sentence}`, speechEnabled, 0.9)}
              >
                <Volume2 size={18} />
                Hear Word &amp; Sentence
              </button>
            </div>
            <p className="question-prompt" style={{ marginBlockStart: '0.65rem' }}>
              Listen to the word, then spell it from memory. Clue: {currentWord.clue}
            </p>
            <p className="sentence-highlight">
              “{currentWord.sentence.replace(new RegExp(currentWord.word, 'i'), '_______')}”
            </p>
          </div>

          <div className="letter-slots" aria-label="Word slots">
            {currentWord.word.split('').map((_, idx) => {
              const letter =
                pickedIndices.length > 0
                  ? pickedIndices[idx] !== undefined
                    ? scrambled[pickedIndices[idx]]
                    : ''
                  : typedGuess[idx] ?? '';
              return (
                <button
                  key={idx}
                  type="button"
                  className={`letter-slot ${letter ? 'letter-slot--filled' : ''}`}
                  disabled={answered || pickedIndices.length === 0}
                  onClick={() => {
                    if (pickedIndices[idx] !== undefined) {
                      setPickedIndices((prev) => prev.filter((_, pIdx) => pIdx !== idx));
                    }
                  }}
                >
                  {letter}
                </button>
              );
            })}
          </div>

          <div className="letter-bank" role="group" aria-label="Scrambled letter tiles">
            {scrambled.map((char, idx) => {
              const used = pickedIndices.includes(idx);
              return (
                <button
                  key={`${char}-${idx}`}
                  type="button"
                  disabled={answered || used}
                  className="letter-tile"
                  onClick={() => {
                    setTypedGuess('');
                    playTone('kick', soundEnabled);
                    setPickedIndices((prev) => [...prev, idx]);
                  }}
                >
                  {char}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', justifyContent: 'center', alignItems: 'center' }}>
            <input
              type="text"
              value={typedGuess}
              disabled={answered}
              onChange={(e) => {
                setPickedIndices([]);
                setTypedGuess(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitSpelling();
              }}
              placeholder="Or type spelling on laptop..."
              aria-label="Type spelling"
              style={{
                padding: '0.65rem 0.9rem',
                borderRadius: '10px',
                border: '1px solid var(--border-subtle)',
                background: 'rgba(11, 20, 34, 0.85)',
                minInlineSize: '230px',
              }}
            />
            <button
              type="button"
              className="btn btn--ghost"
              disabled={answered}
              onClick={() => {
                setPickedIndices([]);
                setTypedGuess('');
              }}
            >
              <Delete size={17} />
              Clear
            </button>
            <button
              type="button"
              className="btn btn--primary"
              disabled={answered || activeWordGuess.length === 0}
              onClick={submitSpelling}
            >
              Shoot Penalty! ⚽
            </button>
          </div>

          {answered && (
            <div className={`coach-banner goal-pop ${isCorrect ? 'coach-banner--goal' : 'coach-banner--tip'}`}>
              <div style={{ flex: '1 1 250px' }}>
                <strong>
                  {isCorrect
                    ? `GOAL! "${currentWord.word}" is spot on! (+12 Coins)`
                    : `Close! Correct spelling: "${currentWord.word.toUpperCase()}"`}
                </strong>
                <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)' }}>{currentWord.tip}</p>
              </div>
              <button type="button" className="btn btn--gold" onClick={handleNext}>
                {step + 1 >= 5 ? 'Finish Shootout' : 'Next Penalty →'}
              </button>
            </div>
          )}
        </>
      ) : mode === 'homophones' ? (
        <>
          <div className="question-box">
            <span className="arena-tag">Homophone Header</span>
            <p className="question-prompt" style={{ marginBlockStart: '0.5rem' }}>
              Pick the homophone that fits the meaning of this sentence:
            </p>
            <p className="sentence-highlight">
              {currentHomophone.sentenceBefore}
              <strong>{answered ? currentHomophone.correct : '______'}</strong>
              {currentHomophone.sentenceAfter}
            </p>
          </div>

          <div className="options-grid">
            {currentHomophone.options.map((opt) => (
              <button
                key={opt}
                type="button"
                disabled={answered}
                className={`option-btn ${
                  answered && opt === currentHomophone.correct
                    ? 'option-btn--correct'
                    : answered && selectedOption === opt && opt !== currentHomophone.correct
                      ? 'option-btn--wrong'
                      : ''
                }`}
                onClick={() => handleOptionChoice(opt, currentHomophone.correct, 'homophones')}
              >
                <span className="option-letter">⚽</span>
                <span style={{ fontSize: '1.1rem' }}>{opt}</span>
              </button>
            ))}
          </div>

          {answered && (
            <div className={`coach-banner goal-pop ${isCorrect ? 'coach-banner--goal' : 'coach-banner--tip'}`}>
              <div style={{ flex: '1 1 250px' }}>
                <strong>
                  {isCorrect ? 'HEADER GOAL! (+10 Coins)' : `Keeper tip — it’s "${currentHomophone.correct}"`}
                </strong>
                <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)' }}>{currentHomophone.tip}</p>
              </div>
              <button type="button" className="btn btn--gold" onClick={handleNext}>
                {step + 1 >= 5 ? 'Finish Shootout' : 'Next Header →'}
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="question-box">
            <span className="arena-tag">
              {currentAffix.kind === 'prefix' ? 'Prefix Power' : 'Suffix Power'} • Root: “{currentAffix.root}”
            </span>
            <p className="question-prompt" style={{ marginBlockStart: '0.5rem' }}>
              {currentAffix.meaningPrompt}
            </p>
          </div>

          <div className="options-grid">
            {affixOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                disabled={answered}
                className={`option-btn ${
                  answered && opt === currentAffix.result
                    ? 'option-btn--correct'
                    : answered && selectedOption === opt && opt !== currentAffix.result
                      ? 'option-btn--wrong'
                      : ''
                }`}
                onClick={() => handleOptionChoice(opt, currentAffix.result, 'prefixes-suffixes')}
              >
                <span className="option-letter">⚡</span>
                <span>{opt}</span>
              </button>
            ))}
          </div>

          {answered && (
            <div className={`coach-banner goal-pop ${isCorrect ? 'coach-banner--goal' : 'coach-banner--tip'}`}>
              <div style={{ flex: '1 1 250px' }}>
                <strong>
                  <Sparkles size={16} />{' '}
                  {isCorrect ? `STRIKE! "${currentAffix.result}" (+10 Coins)` : `Answer: "${currentAffix.result}"`}
                </strong>
                <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)' }}>{currentAffix.tip}</p>
              </div>
              <button type="button" className="btn btn--gold" onClick={handleNext}>
                {step + 1 >= 5 ? 'Finish Lab' : 'Next Word →'}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
