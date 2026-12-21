import { useState } from 'react';
import { ArrowLeft, Check, Lock, Shield, Sparkles } from 'lucide-react';
import { BADGE_DEFS, REWARD_ITEMS } from '../data/rewardsData';
import type { PlayerState, RewardItem } from '../types';
import { playTone } from '../utils/audio';

interface LockerRoomProps {
  player: PlayerState;
  onUnlockItem: (item: RewardItem) => void;
  onEquipItem: (item: RewardItem) => void;
  onUpdateProfile: (playerName: string, clubName: string, crestEmoji: string) => void;
  onBack: () => void;
}

const CREST_OPTIONS = ['⚽', '🦁', '⚡', '🦊', '🔥', '🏆', '🐼', '🦄', '🐉', '🦈', '🤖', '🐙', '🚀', '🐯', '🐸'];

export function LockerRoom({
  player,
  onUnlockItem,
  onEquipItem,
  onUpdateProfile,
  onBack,
}: LockerRoomProps) {
  const [nameInput, setNameInput] = useState(player.playerName);
  const [clubInput, setClubInput] = useState(player.clubName);
  const [crestInput, setCrestInput] = useState(player.crestEmoji);
  const [savedBanner, setSavedBanner] = useState(false);

  const isEquipped = (item: RewardItem) => {
    if (item.category === 'kit') return player.kitColor === item.value;
    if (item.category === 'mascot') return player.equippedMascot === item.id;
    return player.equippedStadium === item.id;
  };

  return (
    <section className="game-panel" aria-label="Locker Room and Trophy Cabinet">
      <div className="drill-topbar">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to Pitch
        </button>
        <span className="hud-pill hud-pill--gold">🪙 Match Coins: {player.coins}</span>
      </div>

      <div>
        <h2 className="section-title">👕 Club Locker Room &amp; Trophy Cabinet</h2>
        <p className="section-sub">
          Customise your squad and spend earned Match Coins on kits, mascots, and stadium upgrades!
        </p>
      </div>

      {/* Club Customiser */}
      <div className="question-box" style={{ display: 'grid', gap: '0.75rem' }}>
        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
          <Shield size={17} />
          Player &amp; Club Identity
        </strong>
        <div className="options-grid">
          <div>
            <label htmlFor="player-name" style={{ display: 'block', fontSize: '0.85rem', marginBlockEnd: '0.25rem' }}>
              Player Name
            </label>
            <input
              id="player-name"
              type="text"
              maxLength={24}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              style={{
                inlineSize: '100%',
                padding: '0.55rem 0.75rem',
                borderRadius: '10px',
                border: '1px solid var(--border-subtle)',
                background: 'rgba(11, 20, 34, 0.85)',
              }}
            />
          </div>
          <div>
            <label htmlFor="club-name" style={{ display: 'block', fontSize: '0.85rem', marginBlockEnd: '0.25rem' }}>
              Club Name
            </label>
            <input
              id="club-name"
              type="text"
              maxLength={28}
              value={clubInput}
              onChange={(e) => setClubInput(e.target.value)}
              style={{
                inlineSize: '100%',
                padding: '0.55rem 0.75rem',
                borderRadius: '10px',
                border: '1px solid var(--border-subtle)',
                background: 'rgba(11, 20, 34, 0.85)',
              }}
            />
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>Crest:</span>
          {CREST_OPTIONS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className={`material-chip ${crestInput === emoji ? 'material-chip--active' : ''}`}
              onClick={() => setCrestInput(emoji)}
            >
              {emoji}
            </button>
          ))}
          <button
            type="button"
            className="btn btn--primary"
            style={{ marginInlineStart: 'auto' }}
            onClick={() => {
              onUpdateProfile(nameInput.trim() || player.playerName, clubInput.trim() || 'Striker United FC', crestInput);
              playTone('coin', player.soundEnabled);
              setSavedBanner(true);
              setTimeout(() => setSavedBanner(false), 2000);
            }}
          >
            {savedBanner ? 'Saved!' : 'Save Club Details'}
          </button>
        </div>
      </div>

      {/* Rewards Shop */}
      <div>
        <h3 className="section-title" style={{ fontSize: '1.1rem', marginBlockEnd: '0.6rem' }}>
          <Sparkles size={18} />
          Club Shop (Earned Coins Only — 100% Free)
        </h3>
        <div className="arena-grid">
          {REWARD_ITEMS.map((item) => {
            const owned = player.unlockedItems.includes(item.id);
            const equipped = isEquipped(item);
            const canAfford = player.coins >= item.cost;

            return (
              <div key={item.id} className="skill-stat-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.65rem' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '1.6rem' }}>{item.icon}</span>
                    <span className="arena-tag">{item.category}</span>
                  </div>
                  <h4 style={{ margin: '0.4rem 0 0.2rem' }}>{item.name}</h4>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)' }}>{item.description}</p>
                </div>

                {owned ? (
                  <button
                    type="button"
                    disabled={equipped}
                    className={`btn ${equipped ? 'btn--ghost' : 'btn--primary'}`}
                    onClick={() => {
                      playTone('kick', player.soundEnabled);
                      onEquipItem(item);
                    }}
                  >
                    {equipped ? (
                      <>
                        <Check size={16} /> Equipped
                      </>
                    ) : (
                      'Equip'
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    className="btn btn--gold"
                    onClick={() => {
                      playTone('goal', player.soundEnabled);
                      onUnlockItem(item);
                    }}
                  >
                    {!canAfford && <Lock size={15} />}
                    Unlock ({item.cost} Coins)
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Career Badges */}
      <div>
        <h3 className="section-title" style={{ fontSize: '1.1rem', marginBlockEnd: '0.6rem' }}>
          🏅 Career Trophy Badges ({player.badges.length} / {BADGE_DEFS.length})
        </h3>
        <div className="skill-progress-list">
          {BADGE_DEFS.map((badge) => {
            const earned = player.badges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className="skill-stat-card"
                style={{ opacity: earned ? 1 : 0.55, borderColor: earned ? 'rgba(251, 191, 36, 0.5)' : undefined }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <span style={{ fontSize: '1.6rem' }}>{earned ? badge.icon : '🔒'}</span>
                  <div>
                    <strong>{badge.name}</strong>
                    <p style={{ margin: '0.15rem 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {badge.desc}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
