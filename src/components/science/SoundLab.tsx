import { useMemo, useState } from 'react';
import { ArrowLeft, Volume2 } from 'lucide-react';
import { SOUND_QUIZ } from '../../data/scienceData';
import type { SkillId } from '../../types';
import { playFrequencyPreview } from '../../utils/audio';
import { ScienceQuizBlock } from './ScienceQuizBlock';

interface SoundLabProps {
  soundEnabled: boolean;
  onRecordAnswer: (skill: SkillId, isCorrect: boolean, coins: number, xp: number) => void;
  onCompleteDrill: (badgeIds: string[]) => void;
  onBack: () => void;
}

export function SoundLab({
  soundEnabled,
  onRecordAnswer,
  onCompleteDrill,
  onBack,
}: SoundLabProps) {
  const [pitchHz, setPitchHz] = useState(330);
  const [volumePct, setVolumePct] = useState(70);
  const [distanceM, setDistanceM] = useState(10);

  const perceivedStrength = Math.max(8, Math.round(volumePct * (1 - distanceM / 130)));

  const wavePath = useMemo(() => {
    const cycles = (pitchHz / 110) * 2.2;
    const amp = (perceivedStrength / 100) * 44;
    const points: string[] = [];
    for (let x = 0; x <= 420; x += 6) {
      const t = (x / 420) * Math.PI * 2 * cycles;
      const y = 60 + Math.sin(t) * amp;
      points.push(`${x === 0 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`);
    }
    return points.join(' ');
  }, [pitchHz, perceivedStrength]);

  return (
    <section className="game-panel" aria-label="Stadium Roar Sound Lab">
      <div className="drill-topbar">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to Pitch
        </button>
        <span className="hud-pill hud-pill--gold">
          <Volume2 size={16} />
          Year 4 Science: Sound
        </span>
      </div>

      <div>
        <h2 className="section-title">🥁 Stadium Roar Sound Lab</h2>
        <p className="section-sub">
          Adjust vibration speed (pitch), hit strength (volume), and distance across the pitch to watch and hear the wave!
        </p>
      </div>

      <div className="lab-stage">
        <svg viewBox="0 0 420 120" style={{ inlineSize: '100%', maxInlineSize: '520px', marginInline: 'auto', background: '#07101d', borderRadius: '12px' }} role="img" aria-label="Live sound wave oscilloscope">
          <line x1="0" y1="60" x2="420" y2="60" stroke="rgba(148,163,184,0.25)" strokeWidth="1" />
          <path d={wavePath} fill="none" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
        </svg>

        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <div>
            <label htmlFor="pitch-slider" style={{ fontWeight: 700 }}>
              Pitch (Vibration Speed): {pitchHz} Hz ({pitchHz < 260 ? 'Low Drum' : pitchHz > 500 ? 'High Whistle' : 'Mid Horn'})
            </label>
            <input
              id="pitch-slider"
              type="range"
              min={150}
              max={750}
              value={pitchHz}
              onChange={(e) => setPitchHz(Number(e.target.value))}
              style={{ inlineSize: '100%', accentColor: '#fbbf24' }}
            />
          </div>

          <div>
            <label htmlFor="vol-slider" style={{ fontWeight: 700 }}>
              Hit Strength (Volume): {volumePct}%
            </label>
            <input
              id="vol-slider"
              type="range"
              min={15}
              max={100}
              value={volumePct}
              onChange={(e) => setVolumePct(Number(e.target.value))}
              style={{ inlineSize: '100%', accentColor: '#34d399' }}
            />
          </div>

          <div>
            <label htmlFor="dist-slider" style={{ fontWeight: 700 }}>
              Distance from Speaker: {distanceM} metres (Heard strength: {perceivedStrength}%)
            </label>
            <input
              id="dist-slider"
              type="range"
              min={1}
              max={100}
              value={distanceM}
              onChange={(e) => setDistanceM(Number(e.target.value))}
              style={{ inlineSize: '100%', accentColor: '#38bdf8' }}
            />
          </div>
        </div>

        <button
          type="button"
          className="btn btn--cyan"
          onClick={() => playFrequencyPreview(pitchHz, perceivedStrength, soundEnabled)}
        >
          <Volume2 size={18} />
          Play Sound Wave Pulse
        </button>
      </div>

      <ScienceQuizBlock
        title="Sound & Vibrations"
        items={SOUND_QUIZ}
        soundEnabled={soundEnabled}
        onRecordAnswer={onRecordAnswer}
        onCompleteDrill={onCompleteDrill}
      />
    </section>
  );
}
