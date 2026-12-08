import { useState } from 'react';
import { ArrowLeft, Lightbulb, Zap } from 'lucide-react';
import { CONDUCTOR_MATERIALS, ELECTRICITY_QUIZ } from '../../data/scienceData';
import type { SkillId } from '../../types';
import { playTone } from '../../utils/audio';
import { ScienceQuizBlock } from './ScienceQuizBlock';

interface ElectricityLabProps {
  soundEnabled: boolean;
  onRecordAnswer: (skill: SkillId, isCorrect: boolean, coins: number, xp: number) => void;
  onCompleteDrill: (badgeIds: string[]) => void;
  onBack: () => void;
}

export function ElectricityLab({
  soundEnabled,
  onRecordAnswer,
  onCompleteDrill,
  onBack,
}: ElectricityLabProps) {
  const [switchClosed, setSwitchClosed] = useState(true);
  const [selectedMaterial, setSelectedMaterial] = useState(CONDUCTOR_MATERIALS[0]);

  const bulbLit = switchClosed && selectedMaterial.isConductor;

  return (
    <section className="game-panel" aria-label="Floodlight Circuit Lab">
      <div className="drill-topbar">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to Pitch
        </button>
        <span className="hud-pill hud-pill--gold">
          <Zap size={16} />
          Year 4 Science: Electricity
        </span>
      </div>

      <div>
        <h2 className="section-title">💡 Floodlight Circuit Lab</h2>
        <p className="section-sub">
          Test materials in the stadium circuit gap and toggle the switch to see what powers the floodlight!
        </p>
      </div>

      <div className="lab-stage">
        <svg viewBox="0 0 460 190" style={{ inlineSize: '100%', maxInlineSize: '520px', marginInline: 'auto' }} role="img" aria-label="Interactive simple series circuit diagram">
          {/* Outer wire loop */}
          <rect
            x="40"
            y="35"
            width="380"
            height="120"
            rx="16"
            fill="none"
            stroke={bulbLit ? '#fbbf24' : '#64748b'}
            strokeWidth="6"
          />

          {/* Cell / Battery on Left */}
          <rect x="20" y="65" width="40" height="60" rx="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="3" />
          <text x="40" y="92" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="800">
            CELL
          </text>
          <text x="40" y="109" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="900">
            + / -
          </text>

          {/* Switch at Top */}
          <rect x="175" y="18" width="110" height="34" rx="10" fill="#0f172a" />
          <circle cx="192" cy="35" r="6" fill="#38bdf8" />
          <circle cx="268" cy="35" r="6" fill="#38bdf8" />
          <line
            x1="192"
            y1="35"
            x2={switchClosed ? 268 : 254}
            y2={switchClosed ? 35 : 14}
            stroke={switchClosed ? '#34d399' : '#fb7185'}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <text x="230" y="66" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="700">
            Switch: {switchClosed ? 'CLOSED' : 'OPEN'}
          </text>

          {/* Floodlight Bulb on Right */}
          <circle
            cx="420"
            cy="95"
            r="30"
            fill={bulbLit ? '#fde047' : '#1e293b'}
            stroke={bulbLit ? '#f59e0b' : '#94a3b8'}
            strokeWidth="4"
          />
          <text x="420" y="100" textAnchor="middle" fill={bulbLit ? '#0b1422' : '#94a3b8'} fontSize="22">
            💡
          </text>

          {/* Test Material Slot at Bottom */}
          <rect x="155" y="135" width="150" height="40" rx="12" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
          <text x="230" y="160" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="800">
            {selectedMaterial.emoji} {selectedMaterial.name}
          </text>
        </svg>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            type="button"
            className={`btn ${switchClosed ? 'btn--primary' : 'btn--gold'}`}
            onClick={() => {
              playTone('kick', soundEnabled);
              setSwitchClosed((prev) => !prev);
            }}
          >
            Toggle Switch ({switchClosed ? 'Currently CLOSED' : 'Currently OPEN'})
          </button>

          <span className={`hud-pill ${bulbLit ? 'hud-pill--gold' : ''}`}>
            <Lightbulb size={16} />
            {bulbLit
              ? 'FLOODLIGHT ON! Complete Conductor Circuit'
              : !switchClosed
                ? 'BULB OFF — Open Switch Breaks Circuit'
                : 'BULB OFF — Insulator Blocks Flow'}
          </span>
        </div>

        <div>
          <p style={{ margin: '0 0 0.45rem', fontWeight: 700 }}>Swap Test Object into Circuit Gap:</p>
          <div className="material-chips">
            {CONDUCTOR_MATERIALS.map((mat) => (
              <button
                key={mat.id}
                type="button"
                className={`material-chip ${selectedMaterial.id === mat.id ? 'material-chip--active' : ''}`}
                onClick={() => {
                  setSelectedMaterial(mat);
                  playTone(mat.isConductor && switchClosed ? 'coin' : 'kick', soundEnabled);
                }}
              >
                <span>{mat.emoji}</span>
                <span>{mat.name}</span>
              </button>
            ))}
          </div>
          <p style={{ margin: '0.6rem 0 0', color: 'var(--text-muted)' }}>
            <strong>Lab Observation:</strong> {selectedMaterial.note}
          </p>
        </div>
      </div>

      <ScienceQuizBlock
        title="Electricity Lab"
        items={ELECTRICITY_QUIZ}
        soundEnabled={soundEnabled}
        onRecordAnswer={onRecordAnswer}
        onCompleteDrill={onCompleteDrill}
      />
    </section>
  );
}
