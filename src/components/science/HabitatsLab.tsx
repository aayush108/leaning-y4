import { useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Trees } from 'lucide-react';
import { HABITATS_QUIZ, PARK_CREATURES } from '../../data/scienceData';
import type { SkillId } from '../../types';
import { playTone } from '../../utils/audio';
import { ScienceQuizBlock } from './ScienceQuizBlock';

interface HabitatsLabProps {
  soundEnabled: boolean;
  onRecordAnswer: (skill: SkillId, isCorrect: boolean, coins: number, xp: number) => void;
  onCompleteDrill: (badgeIds: string[]) => void;
  onBack: () => void;
}

export function HabitatsLab({
  soundEnabled,
  onRecordAnswer,
  onCompleteDrill,
  onBack,
}: HabitatsLabProps) {
  const [creatureIdx, setCreatureIdx] = useState(0);
  const [step, setStep] = useState<'backbone' | 'detail' | 'solved'>('backbone');
  const [clueFeedback, setClueFeedback] = useState('Use the yes/no classification key to group this Striker Park creature!');

  const creature = PARK_CREATURES[creatureIdx];

  const handleBackboneAnswer = (hasBackbone: boolean) => {
    if (hasBackbone === creature.backbone) {
      playTone('coin', soundEnabled);
      setStep('detail');
      setClueFeedback(
        hasBackbone
          ? 'Correct! It is a VERTEBRATE (has a backbone). Now pick its matching subgroup!'
          : 'Correct! It is an INVERTEBRATE (no backbone). Now pick its matching subgroup!'
      );
    } else {
      playTone('save', soundEnabled);
      setClueFeedback(
        creature.backbone
          ? 'Hint: Look closer — this creature has an internal skeleton and backbone!'
          : 'Hint: This creature has NO internal backbone!'
      );
    }
  };

  const detailOptions = creature.backbone
    ? ['Bird (Feathers & Wings)', 'Mammal (Warm-blooded, Hair/Spines)', 'Amphibian (Moist Skin)', 'Fish (Gills & Fins)']
    : ['Insect (6 Legs & Exoskeleton)', 'Annelid Worm (0 Legs, Soft Segmented Body)'];

  const handleGroupPick = (label: string) => {
    const matches =
      (creature.id === 'robin' && label.startsWith('Bird')) ||
      (creature.id === 'hedgehog' && label.startsWith('Mammal')) ||
      (creature.id === 'frog' && label.startsWith('Amphibian')) ||
      (creature.id === 'pike' && label.startsWith('Fish')) ||
      (creature.id === 'beetle' && label.startsWith('Insect')) ||
      (creature.id === 'worm' && label.startsWith('Annelid'));

    if (matches) {
      playTone('goal', soundEnabled);
      setStep('solved');
      setClueFeedback(`Classified! ${creature.name} is a ${creature.group}. ${creature.fact}`);
      onRecordAnswer('living-things', true, 10, 18);
    } else {
      playTone('save', soundEnabled);
      setClueFeedback(`Not quite! Clue: ${creature.fact}`);
    }
  };

  const nextCreature = () => {
    setCreatureIdx((i) => (i + 1) % PARK_CREATURES.length);
    setStep('backbone');
    setClueFeedback('Use the yes/no classification key to group this Striker Park creature!');
  };

  return (
    <section className="game-panel" aria-label="Pitch-Side Nature Classification Lab">
      <div className="drill-topbar">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to Pitch
        </button>
        <span className="hud-pill hud-pill--mint">
          <Trees size={16} />
          Year 4 Science: Living Things &amp; Habitats
        </span>
      </div>

      <div>
        <h2 className="section-title">🌿 Pitch-Side Nature Key</h2>
        <p className="section-sub">
          Inspect creatures spotted around the stadium park and classify them using a branching key!
        </p>
      </div>

      <div className="lab-stage">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '2.5rem' }}>{creature.emoji}</span>
            <div>
              <h3 style={{ margin: 0 }}>{creature.name}</h3>
              <span className="arena-tag">
                Specimen {creatureIdx + 1} of {PARK_CREATURES.length}
              </span>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={nextCreature}>
            <RotateCcw size={16} />
            Next Creature
          </button>
        </div>

        <p style={{ margin: 0, fontWeight: 700 }}>{clueFeedback}</p>

        {step === 'backbone' && (
          <div className="options-grid">
            <button type="button" className="option-btn" onClick={() => handleBackboneAnswer(true)}>
              <span className="option-letter">Y</span>
              <span>YES — It has a backbone (Vertebrate)</span>
            </button>
            <button type="button" className="option-btn" onClick={() => handleBackboneAnswer(false)}>
              <span className="option-letter">N</span>
              <span>NO — No backbone (Invertebrate)</span>
            </button>
          </div>
        )}

        {step === 'detail' && (
          <div className="options-grid">
            {detailOptions.map((opt) => (
              <button key={opt} type="button" className="option-btn" onClick={() => handleGroupPick(opt)}>
                <span className="option-letter">🔍</span>
                <span>{opt}</span>
              </button>
            ))}
          </div>
        )}

        {step === 'solved' && (
          <div className="coach-banner coach-banner--goal goal-pop">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <CheckCircle2 size={18} />
              <strong>+10 Coins!</strong> Classified as {creature.group}.
            </span>
            <button type="button" className="btn btn--gold" onClick={nextCreature}>
              Classify Next Creature →
            </button>
          </div>
        )}
      </div>

      <ScienceQuizBlock
        title="Habitats & Classification"
        items={HABITATS_QUIZ}
        soundEnabled={soundEnabled}
        onRecordAnswer={onRecordAnswer}
        onCompleteDrill={onCompleteDrill}
      />
    </section>
  );
}
