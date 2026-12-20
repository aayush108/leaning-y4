import { useRef, useState } from 'react';
import { ArrowLeft, Copy, Download, Lock, RotateCcw, Upload, Volume2, VolumeX } from 'lucide-react';
import type { PlayerState } from '../types';
import { exportSaveCode, importSaveCode, SKILL_METADATA } from '../utils/storage';

interface ParentCornerProps {
  player: PlayerState;
  onToggleSound: () => void;
  onToggleSpeech: () => void;
  onUpdatePin: (pin: string) => void;
  onRestoreState: (next: PlayerState) => void;
  onResetAll: () => void;
  onBack: () => void;
}

export function ParentCorner({
  player,
  onToggleSound,
  onToggleSpeech,
  onUpdatePin,
  onRestoreState,
  onResetAll,
  onBack,
}: ParentCornerProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState('');
  const [newPin, setNewPin] = useState(player.parentPin);
  const [transferText, setTransferText] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const resetDialogRef = useRef<HTMLDialogElement>(null);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinEntry.trim() === player.parentPin) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('Incorrect PIN (default is 1234).');
    }
  };

  const handleCopyCode = async () => {
    const code = exportSaveCode(player);
    setTransferText(code);
    try {
      await navigator.clipboard.writeText(code);
      setStatusMsg('Save Code copied! Paste it on the Android tablet or Windows laptop to transfer progress.');
    } catch {
      setStatusMsg('Save Code generated below — select and copy it manually.');
    }
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(player, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'striker-academy-y4-save.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Downloaded striker-academy-y4-save.json backup.');
  };

  const handleImportCode = () => {
    const restored = importSaveCode(transferText);
    if (!restored) {
      setStatusMsg('Could not read that Save Code. Please check you pasted the whole code starting with SA4:');
      return;
    }
    onRestoreState(restored);
    setStatusMsg('Progress restored successfully!');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const restored = importSaveCode(content);
      if (!restored) {
        setStatusMsg('Invalid backup file.');
        return;
      }
      onRestoreState(restored);
      setStatusMsg('Backup file loaded successfully!');
    };
    reader.readAsText(file);
  };

  if (!unlocked) {
    return (
      <section className="game-panel" aria-label="Parent Corner PIN Gate">
        <div className="drill-topbar">
          <button type="button" className="btn btn--ghost" onClick={onBack}>
            <ArrowLeft size={18} />
            Back to Pitch
          </button>
          <span className="hud-pill">
            <Lock size={15} />
            Parent Corner
          </span>
        </div>

        <form onSubmit={handlePinSubmit} className="question-box" style={{ maxInlineSize: '420px', marginInline: 'auto', inlineSize: '100%' }}>
          <h2 className="section-title">🔐 Parent Corner Access</h2>
          <p className="section-sub" style={{ marginBlockEnd: '0.75rem' }}>
            Enter your 4-digit Parent PIN to view Year 4 curriculum mastery and transfer progress between devices. (Default PIN: <strong>1234</strong>)
          </p>
          <input
            type="password"
            inputMode="numeric"
            maxLength={8}
            value={pinEntry}
            onChange={(e) => setPinEntry(e.target.value)}
            placeholder="Enter PIN..."
            aria-label="Parent PIN"
            style={{
              inlineSize: '100%',
              padding: '0.65rem 0.85rem',
              borderRadius: '10px',
              border: '1px solid var(--border-subtle)',
              background: 'rgba(11, 20, 34, 0.85)',
              marginBlockEnd: '0.65rem',
            }}
          />
          {pinError && <p style={{ color: 'var(--accent-coral)', margin: '0 0 0.65rem' }}>{pinError}</p>}
          <button type="submit" className="btn btn--primary" style={{ inlineSize: '100%' }}>
            Unlock Parent Corner
          </button>
        </form>
      </section>
    );
  }

  const englishSkills = SKILL_METADATA.filter((s) => s.subject === 'english');
  const mathsSkills = SKILL_METADATA.filter((s) => s.subject === 'maths');
  const geographySkills = SKILL_METADATA.filter((s) => s.subject === 'geography');
  const scienceSkills = SKILL_METADATA.filter((s) => s.subject === 'science');

  return (
    <section className="game-panel" aria-label="Parent Curriculum Dashboard">
      <div className="drill-topbar">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to Pitch
        </button>
        <span className="hud-pill hud-pill--mint">Parent Curriculum Dashboard</span>
      </div>

      <div>
        <h2 className="section-title">📊 UK Year 4 Curriculum Mastery</h2>
        <p className="section-sub">
          Track accuracy across Year 4 English, Geography and Science, adjust audio settings, or move saves between your Android tablet and Windows laptop.
        </p>
      </div>

      {/* Audio & PIN Settings */}
      <div className="question-box" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
          <button type="button" className="btn btn--ghost" onClick={onToggleSound}>
            {player.soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
            Sound FX: {player.soundEnabled ? 'ON' : 'OFF'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={onToggleSpeech}>
            🗣️ Read-Aloud Voice: {player.speechEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label htmlFor="new-pin" style={{ fontSize: '0.85rem', fontWeight: 700 }}>
            Change PIN:
          </label>
          <input
            id="new-pin"
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={newPin}
            onChange={(e) => setNewPin(e.target.value)}
            style={{
              inlineSize: '90px',
              padding: '0.45rem 0.6rem',
              borderRadius: '8px',
              border: '1px solid var(--border-subtle)',
              background: 'rgba(11, 20, 34, 0.85)',
            }}
          />
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              if (newPin.trim().length >= 4) {
                onUpdatePin(newPin.trim());
                setStatusMsg('Parent PIN updated!');
              }
            }}
          >
            Save PIN
          </button>
        </div>
      </div>

      {/* English Mastery */}
      <div>
        <h3 className="section-title" style={{ fontSize: '1.08rem', marginBlockEnd: '0.55rem' }}>
          ⚽ Year 4 English Areas
        </h3>
        <div className="skill-progress-list">
          {englishSkills.map((skill) => {
            const stat = player.skills[skill.id];
            const pct = stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : 0;
            return (
              <div key={skill.id} className="skill-stat-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <strong>{skill.label}</strong>
                  <span style={{ color: 'var(--accent-gold)', fontWeight: 800, whiteSpace: 'nowrap', flexShrink: 0 }}>
                    {stat.attempts > 0 ? `${pct}% (${stat.correct}/${stat.attempts})` : 'Not played yet'}
                  </span>
                </div>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {skill.shortDesc}
                </p>
                <div className="skill-bar-track">
                  <div className="skill-bar-fill" style={{ inlineSize: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Maths Mastery */}
      <div>
        <h3 className="section-title" style={{ fontSize: '1.08rem', marginBlockEnd: '0.55rem' }}>
          🔢 Year 4 Maths
        </h3>
        <div className="skill-progress-list">
          {mathsSkills.map((skill) => {
            const stat = player.skills[skill.id];
            const pct = stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : 0;
            return (
              <div key={skill.id} className="skill-stat-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <strong>{skill.label}</strong>
                  <span style={{ color: 'var(--accent-coral)', fontWeight: 800, whiteSpace: 'nowrap', flexShrink: 0 }}>
                    {stat.attempts > 0 ? `${pct}% (${stat.correct}/${stat.attempts})` : 'Not played yet'}
                  </span>
                </div>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {skill.shortDesc}
                </p>
                <div className="skill-bar-track">
                  <div className="skill-bar-fill" style={{ inlineSize: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Geography Mastery */}
      <div>
        <h3 className="section-title" style={{ fontSize: '1.08rem', marginBlockEnd: '0.55rem' }}>
          🗺️ Year 4 Geography
        </h3>
        <div className="skill-progress-list">
          {geographySkills.map((skill) => {
            const stat = player.skills[skill.id];
            const pct = stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : 0;
            return (
              <div key={skill.id} className="skill-stat-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <strong>{skill.label}</strong>
                  <span style={{ color: 'var(--accent-coral)', fontWeight: 800, whiteSpace: 'nowrap', flexShrink: 0 }}>
                    {stat.attempts > 0 ? `${pct}% (${stat.correct}/${stat.attempts})` : 'Not played yet'}
                  </span>
                </div>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {skill.shortDesc}
                </p>
                <div className="skill-bar-track">
                  <div className="skill-bar-fill" style={{ inlineSize: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Science Mastery */}
      <div>
        <h3 className="section-title" style={{ fontSize: '1.08rem', marginBlockEnd: '0.55rem' }}>
          ⚡ Year 4 Science Topics
        </h3>
        <div className="skill-progress-list">
          {scienceSkills.map((skill) => {
            const stat = player.skills[skill.id];
            const pct = stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : 0;
            return (
              <div key={skill.id} className="skill-stat-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <strong>{skill.label}</strong>
                  <span style={{ color: 'var(--accent-cyan)', fontWeight: 800, whiteSpace: 'nowrap', flexShrink: 0 }}>
                    {stat.attempts > 0 ? `${pct}% (${stat.correct}/${stat.attempts})` : 'Not played yet'}
                  </span>
                </div>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {skill.shortDesc}
                </p>
                <div className="skill-bar-track">
                  <div className="skill-bar-fill" style={{ inlineSize: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cross-Device Save Transfer */}
      <div className="question-box" style={{ display: 'grid', gap: '0.75rem' }}>
        <h3 className="section-title" style={{ fontSize: '1.08rem' }}>
          🔄 Transfer Progress (Android Tablet ↔ Windows Laptop)
        </h3>
        <p className="section-sub">
          Because this app is 100% local and free with no accounts or servers, use a Save Code or JSON file to move progress between devices:
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
          <button type="button" className="btn btn--cyan" onClick={handleCopyCode}>
            <Copy size={17} />
            Generate &amp; Copy Save Code
          </button>
          <button type="button" className="btn btn--ghost" onClick={handleDownloadBackup}>
            <Download size={17} />
            Download JSON Backup
          </button>
          <label className="btn btn--ghost" style={{ cursor: 'pointer' }}>
            <Upload size={17} />
            Upload JSON Backup
            <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="sr-only" />
          </label>
        </div>

        <textarea
          rows={3}
          value={transferText}
          onChange={(e) => setTransferText(e.target.value)}
          placeholder="Paste a Save Code (SA4:...) here to restore progress onto this device..."
          aria-label="Save Code input or output"
          style={{
            inlineSize: '100%',
            padding: '0.65rem',
            borderRadius: '10px',
            border: '1px solid var(--border-subtle)',
            background: 'rgba(11, 20, 34, 0.85)',
            fontFamily: 'ui-monospace, SFMono-Regular, monospace',
            fontSize: '0.82rem',
          }}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.6rem' }}>
          <button type="button" className="btn btn--primary" onClick={handleImportCode} disabled={!transferText.trim()}>
            Restore from Save Code
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            style={{ borderColor: 'rgba(251, 113, 133, 0.5)', color: '#fda4af' }}
            onClick={() => resetDialogRef.current?.showModal()}
          >
            <RotateCcw size={16} />
            Reset All Progress
          </button>
        </div>

        {statusMsg && <p style={{ margin: 0, color: 'var(--accent-mint)', fontWeight: 700 }}>{statusMsg}</p>}
      </div>

      {/* Native <dialog> modal confirmation per modern-web-guidance */}
      <dialog ref={resetDialogRef} className="academy-dialog" aria-labelledby="reset-dialog-title">
        <h1 id="reset-dialog-title" style={{ margin: '0 0 0.5rem', fontSize: '1.25rem' }}>
          Reset all academy progress?
        </h1>
        <p style={{ margin: '0 0 1rem', color: 'var(--text-muted)' }}>
          This clears all XP, goals, Match Coins, unlocked kits, and curriculum stats on this device. You may want to download a JSON backup first.
        </p>
        <form method="dialog" style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
          <button type="submit" value="cancel" autoFocus className="btn btn--ghost">
            Keep Progress
          </button>
          <button
            type="button"
            className="btn btn--gold"
            onClick={() => {
              onResetAll();
              resetDialogRef.current?.close();
              setStatusMsg('Progress has been reset to a fresh season.');
            }}
          >
            Yes, Reset Season
          </button>
        </form>
      </dialog>
    </section>
  );
}
