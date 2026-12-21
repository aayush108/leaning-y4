import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { PlayerProfile } from '../utils/storage';

const AVATARS = ['🦊', '🦁', '🐼', '🦄', '🐉', '🦈', '🤖', '🐙', '⚽', '🚀', '🐯', '🐸'];

interface WelcomeScreenProps {
  profiles: PlayerProfile[];
  onPick: (id: string) => void;
  onCreate: (name: string, avatar: string) => void;
  onDelete: (id: string) => void;
}

export function WelcomeScreen({ profiles, onPick, onCreate, onDelete }: WelcomeScreenProps) {
  const [adding, setAdding] = useState(profiles.length === 0);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[0]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate(name, avatar);
  };

  return (
    <div className="welcome">
      <div className="welcome-bg" aria-hidden="true">
        {['⚽', '⭐', '🏆', '🎉', '🚀', '🌈', '⚡', '🎈'].map((e, i) => (
          <span key={i} className={`welcome-float welcome-float--${i}`}>
            {e}
          </span>
        ))}
      </div>

      <div className="welcome-card">
        <div className="welcome-logo">⚽</div>
        <h1 className="welcome-title">Striker Academy</h1>
        <p className="welcome-tagline">Learn, play, score goals and win trophies!</p>

        {!adding && (
          <>
            <h2 className="welcome-question">Who’s playing today?</h2>
            <div className="profile-grid">
              {profiles.map((p) => (
                <div key={p.id} className="profile-wrap">
                  <button type="button" className="profile-card" onClick={() => onPick(p.id)}>
                    <span className="profile-avatar">{p.avatar}</span>
                    <span className="profile-name">{p.name}</span>
                  </button>
                  <button
                    type="button"
                    className="profile-delete"
                    aria-label={`Delete ${p.name}`}
                    onClick={() => {
                      if (window.confirm(`Delete ${p.name} and all their progress? This cannot be undone.`)) onDelete(p.id);
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <button type="button" className="profile-card profile-card--new" onClick={() => setAdding(true)}>
                <span className="profile-avatar">
                  <Plus size={34} />
                </span>
                <span className="profile-name">New player</span>
              </button>
            </div>
          </>
        )}

        {adding && (
          <form className="new-player" onSubmit={submit}>
            <h2 className="welcome-question">What’s your name, champion?</h2>
            <label htmlFor="new-player-name" className="sr-only">
              Your name
            </label>
            <input
              id="new-player-name"
              className="name-input"
              type="text"
              maxLength={20}
              autoFocus
              placeholder="Type your name…"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <p className="welcome-pick">Pick your player:</p>
            <div className="avatar-row">
              {AVATARS.map((a) => (
                <button
                  key={a}
                  type="button"
                  aria-label={`Choose ${a}`}
                  aria-pressed={avatar === a}
                  className={`avatar-btn ${avatar === a ? 'avatar-btn--active' : ''}`}
                  onClick={() => setAvatar(a)}
                >
                  {a}
                </button>
              ))}
            </div>
            <div className="welcome-actions">
              <button type="submit" className="btn btn--gold btn--big" disabled={!name.trim()}>
                Kick off! ⚽
              </button>
              {profiles.length > 0 && (
                <button type="button" className="btn btn--ghost" onClick={() => setAdding(false)}>
                  Back
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
