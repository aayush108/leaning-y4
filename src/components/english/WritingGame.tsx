import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Newspaper, Volume2 } from 'lucide-react';
import { PROOFREAD_CHALLENGES, WRITING_PROMPTS } from '../../data/englishData';
import type { SkillId } from '../../types';
import { playTone, speakText } from '../../utils/audio';

interface WritingGameProps {
  clubName: string;
  soundEnabled: boolean;
  speechEnabled: boolean;
  onRecordAnswer: (skill: SkillId, isCorrect: boolean, coins: number, xp: number) => void;
  onCompleteDrill: (badgeIds: string[]) => void;
  onBack: () => void;
}

export function WritingGame({
  clubName,
  soundEnabled,
  speechEnabled,
  onRecordAnswer,
  onCompleteDrill,
  onBack,
}: WritingGameProps) {
  const [adverbial, setAdverbial] = useState(WRITING_PROMPTS.adverbials[0]);
  const [nounPhrase, setNounPhrase] = useState(WRITING_PROMPTS.nounPhrases[0]);
  const [conjIdx, setConjIdx] = useState(0);
  const [quote, setQuote] = useState(WRITING_PROMPTS.quotes[0]);
  const [customEnding, setCustomEnding] = useState('');
  const [published, setPublished] = useState(false);

  // Proof-reading challenge
  const [prIdx, setPrIdx] = useState(0);
  const [prChoice, setPrChoice] = useState<number | null>(null);
  const [prAnswered, setPrAnswered] = useState(false);

  const conj = WRITING_PROMPTS.conjunctions[conjIdx];
  const fullReport = `${adverbial} ${nounPhrase} launched an attack for ${clubName} ${conj.word} ${conj.clause}. ${quote}${
    customEnding.trim() ? ` ${customEnding.trim()}` : ''
  }`;

  const handlePublish = () => {
    setPublished(true);
    playTone('goal', soundEnabled);
    onRecordAnswer('writing-composition', true, 15, 25);
    onCompleteDrill(['press-box']);
  };

  const prChallenge = PROOFREAD_CHALLENGES[prIdx];

  const handleProofPick = (idx: number) => {
    if (prAnswered) return;
    setPrChoice(idx);
    setPrAnswered(true);
    const ok = idx === prChallenge.correctIndex;
    playTone(ok ? 'goal' : 'save', soundEnabled);
    onRecordAnswer('writing-composition', ok, ok ? 10 : 2, ok ? 18 : 5);
  };

  return (
    <section className="game-panel" aria-label="Press Box Match Report Builder">
      <div className="drill-topbar">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to Pitch
        </button>
        <span className="hud-pill hud-pill--gold">
          <Newspaper size={16} />
          Press Box Chronicle
        </span>
      </div>

      <div>
        <h2 className="section-title">📰 Press Box: Match Report Builder</h2>
        <p className="section-sub">
          Combine Year 4 writing superpowers (fronted adverbial + expanded noun phrase + conjunction + direct speech) into your own match report!
        </p>
      </div>

      <div className="question-box" style={{ display: 'grid', gap: '0.85rem' }}>
        <div>
          <label htmlFor="adv-select" style={{ display: 'block', fontWeight: 700, marginBlockEnd: '0.3rem' }}>
            1. Fronted Adverbial Opener (remember the comma!):
          </label>
          <select
            id="adv-select"
            value={adverbial}
            onChange={(e) => setAdverbial(e.target.value)}
            style={{
              inlineSize: '100%',
              padding: '0.6rem',
              borderRadius: '10px',
              background: 'var(--bg-panel-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {WRITING_PROMPTS.adverbials.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="np-select" style={{ display: 'block', fontWeight: 700, marginBlockEnd: '0.3rem' }}>
            2. Expanded Noun Phrase (adjectives + prepositional phrase):
          </label>
          <select
            id="np-select"
            value={nounPhrase}
            onChange={(e) => setNounPhrase(e.target.value)}
            style={{
              inlineSize: '100%',
              padding: '0.6rem',
              borderRadius: '10px',
              background: 'var(--bg-panel-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {WRITING_PROMPTS.nounPhrases.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="conj-select" style={{ display: 'block', fontWeight: 700, marginBlockEnd: '0.3rem' }}>
            3. Subordinating Conjunction Clause:
          </label>
          <select
            id="conj-select"
            value={conjIdx}
            onChange={(e) => setConjIdx(Number(e.target.value))}
            style={{
              inlineSize: '100%',
              padding: '0.6rem',
              borderRadius: '10px',
              background: 'var(--bg-panel-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {WRITING_PROMPTS.conjunctions.map((item, idx) => (
              <option key={item.word} value={idx}>
                {item.word} {item.clause}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="quote-select" style={{ display: 'block', fontWeight: 700, marginBlockEnd: '0.3rem' }}>
            4. Direct Speech Quote (inverted commas):
          </label>
          <select
            id="quote-select"
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            style={{
              inlineSize: '100%',
              padding: '0.6rem',
              borderRadius: '10px',
              background: 'var(--bg-panel-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {WRITING_PROMPTS.quotes.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="custom-line" style={{ display: 'block', fontWeight: 700, marginBlockEnd: '0.3rem' }}>
            5. Optional: Add your own final sentence!
          </label>
          <input
            id="custom-line"
            type="text"
            value={customEnding}
            onChange={(e) => setCustomEnding(e.target.value)}
            placeholder="e.g. Everyone celebrated with orange slices in the dressing room."
            style={{
              inlineSize: '100%',
              padding: '0.65rem 0.8rem',
              borderRadius: '10px',
              background: 'rgba(11, 20, 34, 0.85)',
              border: '1px solid var(--border-subtle)',
            }}
          />
        </div>
      </div>

      <div className="question-box" style={{ borderColor: 'rgba(251, 191, 36, 0.5)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
          <strong>📰 {clubName} Matchday Chronicle</strong>
          {speechEnabled && (
            <button type="button" className="btn btn--cyan" onClick={() => speakText(fullReport, speechEnabled)}>
              <Volume2 size={18} />
              Hear Commentary
            </button>
          )}
        </div>
        <p className="sentence-highlight" style={{ lineHeight: 1.65 }}>
          {fullReport}
        </p>
        <div style={{ marginBlockStart: '0.8rem', display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
          <button type="button" className="btn btn--primary" onClick={handlePublish}>
            Publish Report! (+15 Coins)
          </button>
          {published && (
            <span className="hud-pill hud-pill--mint">
              <CheckCircle2 size={16} /> Published to Club Chronicle!
            </span>
          )}
        </div>
      </div>

      {/* Proof-reading Bonus */}
      <div className="question-box">
        <span className="arena-tag">Bonus Proof-Read Check • {prChallenge.title}</span>
        <p className="question-prompt" style={{ marginBlockStart: '0.5rem' }}>
          {prChallenge.bugPrompt}
        </p>
        <p className="sentence-highlight" style={{ borderColor: 'var(--accent-coral)' }}>
          Buggy draft: {prChallenge.flawedText}
        </p>
        <div className="options-grid" style={{ marginBlockStart: '0.75rem' }}>
          {prChallenge.options.map((opt, idx) => (
            <button
              key={opt}
              type="button"
              disabled={prAnswered}
              className={`option-btn ${
                prAnswered && idx === prChallenge.correctIndex
                  ? 'option-btn--correct'
                  : prAnswered && prChoice === idx && idx !== prChallenge.correctIndex
                    ? 'option-btn--wrong'
                    : ''
              }`}
              onClick={() => handleProofPick(idx)}
            >
              <span className="option-letter">{['A', 'B', 'C', 'D'][idx]}</span>
              <span>{opt}</span>
            </button>
          ))}
        </div>
        {prAnswered && (
          <div className="coach-banner coach-banner--goal goal-pop" style={{ marginBlockStart: '0.75rem' }}>
            <div style={{ flex: '1 1 240px' }}>
              <strong>{prChoice === prChallenge.correctIndex ? 'Sharp Editor! (+10 Coins)' : 'Editor Tip:'}</strong>
              <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)' }}>{prChallenge.coachTip}</p>
            </div>
            <button
              type="button"
              className="btn btn--gold"
              onClick={() => {
                setPrIdx((i) => (i + 1) % PROOFREAD_CHALLENGES.length);
                setPrChoice(null);
                setPrAnswered(false);
              }}
            >
              Next Proof-Read →
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
