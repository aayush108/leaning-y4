import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, HeartPulse, RotateCcw } from 'lucide-react';
import { ANIMALS_QUIZ, DIGESTIVE_ORGANS } from '../../data/scienceData';
import type { SkillId } from '../../types';
import { playTone } from '../../utils/audio';
import { ScienceQuizBlock } from './ScienceQuizBlock';

interface AnimalsLabProps {
  soundEnabled: boolean;
  onRecordAnswer: (skill: SkillId, isCorrect: boolean, coins: number, xp: number) => void;
  onCompleteDrill: (badgeIds: string[]) => void;
  onBack: () => void;
}

export function AnimalsLab({
  soundEnabled,
  onRecordAnswer,
  onCompleteDrill,
  onBack,
}: AnimalsLabProps) {
  const shuffledOrgans = useMemo(
    () => [DIGESTIVE_ORGANS[2], DIGESTIVE_ORGANS[0], DIGESTIVE_ORGANS[4], DIGESTIVE_ORGANS[1], DIGESTIVE_ORGANS[3]],
    []
  );
  const [nextOrder, setNextOrder] = useState(1);
  const [completedOrgans, setCompletedOrgans] = useState<string[]>([]);
  const [organNote, setOrganNote] = useState('Tap the digestive organs in the order half-time orange slices travel!');

  const handleOrganTap = (organId: string) => {
    const organ = DIGESTIVE_ORGANS.find((o) => o.id === organId);
    if (!organ || completedOrgans.includes(organId)) return;

    if (organ.order === nextOrder) {
      const updated = [...completedOrgans, organId];
      setCompletedOrgans(updated);
      setNextOrder((n) => n + 1);
      if (updated.length === DIGESTIVE_ORGANS.length) {
        setOrganNote(`Relay Complete! (+12 Coins, +20 XP) — ${organ.emoji} ${organ.name}: ${organ.role}`);
        playTone('goal', soundEnabled);
        onRecordAnswer('animals-humans', true, 12, 20);
      } else {
        setOrganNote(`${organ.emoji} ${organ.name}: ${organ.role}`);
        playTone('coin', soundEnabled);
      }
    } else {
      playTone('save', soundEnabled);
      setOrganNote(`Not quite ${organ.name} yet! Think where food goes at step ${nextOrder}.`);
    }
  };

  const resetPath = () => {
    setNextOrder(1);
    setCompletedOrgans([]);
    setOrganNote('Tap the digestive organs in the order half-time orange slices travel!');
  };

  return (
    <section className="game-panel" aria-label="Half-Time Fuel Biology Lab">
      <div className="drill-topbar">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to Pitch
        </button>
        <span className="hud-pill hud-pill--mint">
          <HeartPulse size={16} />
          Year 4 Science: Animals &amp; Humans
        </span>
      </div>

      <div>
        <h2 className="section-title">🍊 Half-Time Fuel Lab (Digestion, Teeth &amp; Food Chains)</h2>
        <p className="section-sub">
          Trace the path of a half-time snack through the human digestive system in the right order!
        </p>
      </div>

      <div className="lab-stage">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
          <strong>Digestive Relay ({completedOrgans.length} / {DIGESTIVE_ORGANS.length})</strong>
          <button type="button" className="icon-btn" onClick={resetPath}>
            <RotateCcw size={16} />
            Reset Relay
          </button>
        </div>

        <div className="material-chips">
          {shuffledOrgans.map((organ) => {
            const done = completedOrgans.includes(organ.id);
            return (
              <button
                key={organ.id}
                type="button"
                disabled={done}
                className={`material-chip ${done ? 'material-chip--active' : ''}`}
                onClick={() => handleOrganTap(organ.id)}
              >
                <span>{organ.emoji}</span>
                <span>
                  {done ? `${organ.order}. ` : ''}
                  {organ.name}
                </span>
              </button>
            );
          })}
        </div>

        <div className={`coach-banner ${completedOrgans.length === DIGESTIVE_ORGANS.length ? 'coach-banner--goal' : 'coach-banner--tip'}`}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            {completedOrgans.length === DIGESTIVE_ORGANS.length && <CheckCircle2 size={18} />}
            {organNote}
          </span>
        </div>

        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingBlockStart: '0.75rem' }}>
          <strong>Pitch Food Chain Example:</strong>
          <p style={{ margin: '0.35rem 0 0', color: 'var(--text-muted)' }}>
            🌱 <strong>Grass</strong> (Producer) → 🪱 <strong>Worm</strong> (Primary Consumer / Prey) → 🐦{' '}
            <strong>Robin</strong> (Consumer / Prey) → 🦊 <strong>Fox</strong> (Top Predator)
          </p>
        </div>
      </div>

      <ScienceQuizBlock
        title="Digestion & Food Chains"
        items={ANIMALS_QUIZ}
        soundEnabled={soundEnabled}
        onRecordAnswer={onRecordAnswer}
        onCompleteDrill={onCompleteDrill}
      />
    </section>
  );
}
