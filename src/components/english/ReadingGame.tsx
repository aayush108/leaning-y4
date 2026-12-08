import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Search, Volume2 } from 'lucide-react';
import { READING_PASSAGES } from '../../data/englishData';
import type { SkillId } from '../../types';
import { playTone, speakText, stopSpeaking } from '../../utils/audio';

interface ReadingGameProps {
  soundEnabled: boolean;
  speechEnabled: boolean;
  onRecordAnswer: (skill: SkillId, isCorrect: boolean, coins: number, xp: number) => void;
  onCompleteDrill: (badgeIds: string[]) => void;
  onBack: () => void;
}

export function ReadingGame({
  soundEnabled,
  speechEnabled,
  onRecordAnswer,
  onCompleteDrill,
  onBack,
}: ReadingGameProps) {
  const [passageIdx, setPassageIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [selectedSentence, setSelectedSentence] = useState<number | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [caseSolved, setCaseSolved] = useState(false);

  const passage = READING_PASSAGES[passageIdx];
  const question = passage.questions[qIdx];

  const selectPassage = (idx: number) => {
    stopSpeaking();
    setPassageIdx(idx);
    setQIdx(0);
    setSelectedSentence(null);
    setSelectedOption(null);
    setAnswered(false);
    setIsCorrect(false);
    setCaseSolved(false);
  };

  const handleOption = (optIdx: number) => {
    if (answered) return;
    setSelectedOption(optIdx);
    const ok = optIdx === question.correctIndex;
    const foundEvidence =
      question.evidenceSentenceIndex !== undefined && selectedSentence === question.evidenceSentenceIndex;
    setAnswered(true);
    setIsCorrect(ok);

    if (ok) {
      playTone('goal', soundEnabled);
    } else {
      playTone('save', soundEnabled);
    }

    const bonusCoins = ok && foundEvidence ? 14 : ok ? 10 : 2;
    const bonusXp = ok && foundEvidence ? 25 : ok ? 18 : 6;
    onRecordAnswer('reading-comprehension', ok, bonusCoins, bonusXp);
  };

  const handleNextQuestion = () => {
    if (qIdx + 1 >= passage.questions.length) {
      setCaseSolved(true);
      onCompleteDrill(['var-detective']);
      playTone('whistle', soundEnabled);
    } else {
      setQIdx((i) => i + 1);
      setSelectedSentence(null);
      setSelectedOption(null);
      setAnswered(false);
      setIsCorrect(false);
    }
  };

  return (
    <section className="game-panel" aria-label="VAR Scouting Reports">
      <div className="drill-topbar">
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => {
            stopSpeaking();
            onBack();
          }}
        >
          <ArrowLeft size={18} />
          Back to Pitch
        </button>
        <span className="hud-pill hud-pill--mint">
          <Search size={16} />
          Case {passageIdx + 1} of {READING_PASSAGES.length}
        </span>
      </div>

      <div>
        <h2 className="section-title">🔍 VAR Scouting Reports (Reading Detective)</h2>
        <p className="section-sub">
          Tap the clue sentence in the report for +4 bonus coins, then answer the VAR question!
        </p>
      </div>

      <div className="material-chips" role="group" aria-label="Choose a scouting report">
        {READING_PASSAGES.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            className={`material-chip ${passageIdx === idx ? 'material-chip--active' : ''}`}
            onClick={() => selectPassage(idx)}
          >
            {p.title}
          </button>
        ))}
      </div>

      <div className="passage-box">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
          <div>
            <span className="arena-tag">{passage.category}</span>
            <h3 style={{ margin: '0.3rem 0 0' }}>{passage.title}</h3>
          </div>
          {speechEnabled && (
            <button
              type="button"
              className="btn btn--cyan"
              onClick={() => speakText(`${passage.title}. ${passage.sentences.join(' ')}`, speechEnabled)}
            >
              <Volume2 size={18} />
              Read Report Aloud
            </button>
          )}
        </div>

        <p style={{ margin: '0.2rem 0', fontSize: '0.84rem', color: 'var(--accent-gold)' }}>
          Detective Tip: Tap the sentence below that holds the clue before picking your answer!
        </p>

        {passage.sentences.map((sent, sIdx) => {
          const isPicked = selectedSentence === sIdx;
          const isActualEvidence = answered && question.evidenceSentenceIndex === sIdx;
          return (
            <button
              key={sIdx}
              type="button"
              className={`passage-sentence ${isPicked ? 'passage-sentence--selected' : ''} ${
                isActualEvidence ? 'passage-sentence--evidence' : ''
              }`}
              onClick={() => {
                if (!answered) setSelectedSentence(sIdx);
              }}
            >
              <strong>{sIdx + 1}.</strong> {sent}
            </button>
          );
        })}
      </div>

      {caseSolved ? (
        <div className="question-box goal-pop">
          <h3 className="hero-title">Case Closed! 🏆</h3>
          <p className="hero-desc">
            Brilliant detective work on <strong>{passage.title}</strong>! Try another scouting report to sharpen your Year 4 inference skills.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBlockStart: '1rem' }}>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => selectPassage((passageIdx + 1) % READING_PASSAGES.length)}
            >
              Next Scouting Report →
            </button>
            <button type="button" className="btn btn--ghost" onClick={onBack}>
              Return to Stadium Hub
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="question-box">
            <span className="arena-tag">
              Skill: {question.type.toUpperCase()} ({qIdx + 1}/{passage.questions.length})
            </span>
            <p className="question-prompt" style={{ marginBlockStart: '0.5rem' }}>
              {question.question}
            </p>
          </div>

          <div className="options-grid">
            {question.options.map((opt, oIdx) => (
              <button
                key={opt}
                type="button"
                disabled={answered}
                className={`option-btn ${
                  answered && oIdx === question.correctIndex
                    ? 'option-btn--correct'
                    : answered && selectedOption === oIdx && oIdx !== question.correctIndex
                      ? 'option-btn--wrong'
                      : ''
                }`}
                onClick={() => handleOption(oIdx)}
              >
                <span className="option-letter">{['A', 'B', 'C', 'D'][oIdx]}</span>
                <span>{opt}</span>
              </button>
            ))}
          </div>

          {answered && (
            <div className={`coach-banner goal-pop ${isCorrect ? 'coach-banner--goal' : 'coach-banner--tip'}`}>
              <div style={{ flex: '1 1 250px' }}>
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={18} />
                  {isCorrect
                    ? selectedSentence === question.evidenceSentenceIndex
                      ? 'VAR MASTERSTROKE! Evidence + Answer (+14 Coins)'
                      : 'GREAT DEDUCTION! (+10 Coins)'
                    : 'Check the highlighted green evidence sentence above!'}
                </strong>
                <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)' }}>{question.coachTip}</p>
              </div>
              <button type="button" className="btn btn--gold" onClick={handleNextQuestion}>
                {qIdx + 1 >= passage.questions.length ? 'Close Case' : 'Next Clue →'}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
