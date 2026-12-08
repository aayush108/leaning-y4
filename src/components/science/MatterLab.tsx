import { useState } from 'react';
import { ArrowLeft, Thermometer } from 'lucide-react';
import { MATTER_QUIZ, WATER_CYCLE_STAGES } from '../../data/scienceData';
import type { SkillId } from '../../types';
import { playTone } from '../../utils/audio';
import { ScienceQuizBlock } from './ScienceQuizBlock';

interface MatterLabProps {
  soundEnabled: boolean;
  onRecordAnswer: (skill: SkillId, isCorrect: boolean, coins: number, xp: number) => void;
  onCompleteDrill: (badgeIds: string[]) => void;
  onBack: () => void;
}

export function MatterLab({
  soundEnabled,
  onRecordAnswer,
  onCompleteDrill,
  onBack,
}: MatterLabProps) {
  const [tempC, setTempC] = useState(20);
  const [activeStageId, setActiveStageId] = useState(WATER_CYCLE_STAGES[0].id);

  const matterState = tempC <= 0 ? 'solid' : tempC < 100 ? 'liquid' : 'gas';
  const activeStage = WATER_CYCLE_STAGES.find((s) => s.id === activeStageId) ?? WATER_CYCLE_STAGES[0];

  const stateMeta = {
    solid: {
      title: 'SOLID (Ice on the Pitch)',
      color: '#93c5fd',
      desc: 'Particles are tightly packed in a fixed grid and only vibrate gently. Keeps its shape!',
    },
    liquid: {
      title: 'LIQUID (Water in Bottle)',
      color: '#38bdf8',
      desc: 'Particles stay close together but slide past each other. Flows and takes the container shape.',
    },
    gas: {
      title: 'GAS (Water Vapour / Steam)',
      color: '#fde047',
      desc: 'Particles zoom rapidly in all directions with big gaps between them. Spreads to fill space!',
    },
  }[matterState];

  return (
    <section className="game-panel" aria-label="Pitch Ice & Steam Lab">
      <div className="drill-topbar">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to Pitch
        </button>
        <span className="hud-pill hud-pill--mint">
          <Thermometer size={16} />
          Year 4 Science: States of Matter
        </span>
      </div>

      <div>
        <h2 className="section-title">🧊 Pitch Ice &amp; Steam Lab</h2>
        <p className="section-sub">
          Slide the stadium thermometer to watch water particles switch between Solid, Liquid, and Gas!
        </p>
      </div>

      <div className="lab-stage">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
          <label htmlFor="temp-slider" style={{ fontWeight: 800 }}>
            Pitch Thermometer: <span style={{ color: stateMeta.color }}>{tempC}°C</span>
          </label>
          <div className="material-chips">
            <button type="button" className="material-chip" onClick={() => setTempC(-8)}>
              ❄️ Freeze (-8°C)
            </button>
            <button type="button" className="material-chip" onClick={() => setTempC(22)}>
              💧 Matchday (22°C)
            </button>
            <button type="button" className="material-chip" onClick={() => setTempC(105)}>
              ♨️ Boil (105°C)
            </button>
          </div>
        </div>

        <input
          id="temp-slider"
          type="range"
          min={-15}
          max={115}
          value={tempC}
          onChange={(e) => setTempC(Number(e.target.value))}
          style={{ inlineSize: '100%', accentColor: '#38bdf8' }}
        />

        <div className="particle-box" aria-live="polite">
          {Array.from({ length: 18 }).map((_, i) => (
            <span
              key={i}
              className={`particle-dot particle-dot--${matterState}`}
              style={{ background: stateMeta.color }}
            />
          ))}
        </div>

        <div>
          <strong style={{ color: stateMeta.color }}>{stateMeta.title}</strong>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)' }}>{stateMeta.desc}</p>
        </div>

        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingBlockStart: '0.75rem' }}>
          <p style={{ margin: '0 0 0.45rem', fontWeight: 700 }}>Explore the Stadium Water Cycle:</p>
          <div className="material-chips">
            {WATER_CYCLE_STAGES.map((stage) => (
              <button
                key={stage.id}
                type="button"
                className={`material-chip ${activeStageId === stage.id ? 'material-chip--active' : ''}`}
                onClick={() => {
                  setActiveStageId(stage.id);
                  playTone('kick', soundEnabled);
                }}
              >
                {stage.term}
              </button>
            ))}
          </div>
          <p style={{ margin: '0.5rem 0 0', color: 'var(--text-muted)' }}>
            <strong>{activeStage.term}:</strong> {activeStage.clue}
          </p>
        </div>
      </div>

      <ScienceQuizBlock
        title="States of Matter"
        items={MATTER_QUIZ}
        soundEnabled={soundEnabled}
        onRecordAnswer={onRecordAnswer}
        onCompleteDrill={onCompleteDrill}
      />
    </section>
  );
}
