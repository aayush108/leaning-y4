import { useEffect } from 'react';

interface LevelUpOverlayProps {
  name: string;
  level: number;
  title: string;
  avatar: string;
  onClose: () => void;
}

export function LevelUpOverlay({ name, level, title, avatar, onClose }: LevelUpOverlayProps) {
  useEffect(() => {
    const t = window.setTimeout(onClose, 4200);
    const onKey = (e: KeyboardEvent) => (e.key === 'Escape' || e.key === 'Enter') && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className="levelup-overlay" role="dialog" aria-modal="true" aria-label="Level up!" onClick={onClose}>
      <div className="levelup-rays" aria-hidden="true" />
      <div className="levelup-card">
        <div className="levelup-trophy" aria-hidden="true">
          🏆
        </div>
        <div className="levelup-title">LEVEL UP!</div>
        <div className="levelup-level">Level {level}</div>
        <div className="levelup-avatar" aria-hidden="true">
          {avatar}
        </div>
        <p className="levelup-text">
          Amazing, {name}! You are now a <strong>{title}</strong>!
        </p>
        <span className="levelup-hint">Tap anywhere to keep playing</span>
      </div>
    </div>
  );
}
