import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  FlaskConical,
  Globe2,
  Lock,
  Shirt,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DailyMatchGame } from './components/DailyMatchGame';
import { GeographyGame } from './components/GeographyGame';
import { GrammarGame } from './components/english/GrammarGame';
import { ReadingGame } from './components/english/ReadingGame';
import { SpellingGame } from './components/english/SpellingGame';
import { WritingGame } from './components/english/WritingGame';
import { LockerRoom } from './components/LockerRoom';
import { ParentCorner } from './components/ParentCorner';
import { AnimalsLab } from './components/science/AnimalsLab';
import { ElectricityLab } from './components/science/ElectricityLab';
import { HabitatsLab } from './components/science/HabitatsLab';
import { MatterLab } from './components/science/MatterLab';
import { SoundLab } from './components/science/SoundLab';
import { BADGE_DEFS, REWARD_ITEMS } from './data/rewardsData';
import type { GameRoute, PlayerState, RewardItem, SkillId } from './types';
import { stopSpeaking } from './utils/audio';
import {
  createInitialState,
  getLevelInfo,
  getTodayKey,
  loadPlayerState,
  savePlayerState,
} from './utils/storage';

interface ArenaCardDef {
  route: GameRoute;
  subject: 'english' | 'geography' | 'science';
  icon: string;
  tag: string;
  title: string;
  desc: string;
  cta: string;
}

const ENGLISH_ARENAS: ArenaCardDef[] = [
  {
    route: 'english-grammar',
    subject: 'english',
    icon: '🥅',
    tag: 'Grammar & Punctuation',
    title: 'Free-Kick Grammar',
    desc: 'Place commas after fronted adverbials, rescue speech marks, fix apostrophes, and catch Standard English fouls.',
    cta: 'Take Free Kicks →',
  },
  {
    route: 'english-spelling',
    subject: 'english',
    icon: '🧤',
    tag: 'Spelling & Word Power',
    title: 'Spelling Test Shootout',
    desc: 'Listen, spell Year 3/4 statutory words from memory, then train homophones and prefixes.',
    cta: 'Step to Penalty Spot →',
  },
  {
    route: 'english-reading',
    subject: 'english',
    icon: '🔍',
    tag: 'Reading Comprehension',
    title: 'VAR Scouting Reports',
    desc: 'Read matchday & science mysteries, highlight clue sentences like VAR, and master Year 4 inference.',
    cta: 'Inspect Evidence →',
  },
  {
    route: 'english-writing',
    subject: 'english',
    icon: '📰',
    tag: 'Composition & Editing',
    title: 'Press Box Chronicle',
    desc: 'Build thrilling match reports with fronted adverbials, expanded noun phrases, dialogue, and proof-read checks.',
    cta: 'Write Match Report →',
  },
];

const SCIENCE_ARENAS: ArenaCardDef[] = [
  {
    route: 'science-electricity',
    subject: 'science',
    icon: '💡',
    tag: 'Electricity',
    title: 'Floodlight Circuit Lab',
    desc: 'Wire switches, test metal conductors vs insulators, and power up the stadium floodlights.',
    cta: 'Open Circuit Lab →',
  },
  {
    route: 'science-matter',
    subject: 'science',
    icon: '🧊',
    tag: 'States of Matter',
    title: 'Pitch Ice & Steam Lab',
    desc: 'Slide the thermometer from -15°C to 115°C to watch particles switch state and explore the water cycle.',
    cta: 'Open Matter Lab →',
  },
  {
    route: 'science-sound',
    subject: 'science',
    icon: '🥁',
    tag: 'Sound & Vibrations',
    title: 'Stadium Roar Sound Lab',
    desc: 'Control pitch, volume, and distance across the pitch on a live wave oscilloscope with real audio.',
    cta: 'Open Sound Lab →',
  },
  {
    route: 'science-animals',
    subject: 'science',
    icon: '🍊',
    tag: 'Animals & Humans',
    title: 'Half-Time Fuel Lab',
    desc: 'Trace food through the human digestive system, master tooth types, and explore pitch food chains.',
    cta: 'Open Biology Lab →',
  },
  {
    route: 'science-habitats',
    subject: 'science',
    icon: '🌿',
    tag: 'Living Things & Habitats',
    title: 'Pitch-Side Nature Key',
    desc: 'Use a branching classification key to group vertebrates and invertebrates around Striker Park.',
    cta: 'Open Nature Key →',
  },
];

const GEOGRAPHY_ARENAS: ArenaCardDef[] = [
  {
    route: 'geography-world-cup',
    subject: 'geography',
    icon: '🗺️',
    tag: 'Year 4 Geography',
    title: 'World Cup Explorers',
    desc: 'Scout countries, capitals, continents, landmarks and map skills. Ask the coach for a definition and a worked example whenever you need help.',
    cta: 'Explore the World →',
  },
];

export function App() {
  const [player, setPlayer] = useState<PlayerState>(() => loadPlayerState());
  const [route, setRoute] = useState<GameRoute>('home');
  const [toastBadge, setToastBadge] = useState<string | null>(null);

  useEffect(() => {
    savePlayerState(player);
    document.documentElement.style.setProperty('--club-kit', player.kitColor);
  }, [player]);

  const navigate = (nextRoute: GameRoute) => {
    stopSpeaking();
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const levelInfo = getLevelInfo(player.xp);
  const todayKey = getTodayKey();
  const dailyDoneToday = player.dailyCompletedDate === todayKey;

  const equippedMascotItem =
    REWARD_ITEMS.find((r) => r.id === player.equippedMascot) ?? REWARD_ITEMS.find((r) => r.id === 'mascot-fox')!;
  const equippedStadiumItem =
    REWARD_ITEMS.find((r) => r.id === player.equippedStadium) ?? REWARD_ITEMS.find((r) => r.id === 'stadium-training')!;

  const handleRecordAnswer = (skill: SkillId, isCorrect: boolean, coins: number, xp: number) => {
    setPlayer((prev) => {
      const nextGoals = prev.goals + (isCorrect ? 1 : 0);
      const nextStreak = isCorrect ? prev.streak + 1 : 0;
      const nextBestStreak = Math.max(prev.bestStreak, nextStreak);
      const nextBadges = [...prev.badges];
      let newlyEarned: string | null = null;

      const grantBadge = (id: string) => {
        if (!nextBadges.includes(id)) {
          nextBadges.push(id);
          newlyEarned = id;
        }
      };

      if (nextGoals >= 1) grantBadge('first-goal');
      if (nextStreak >= 3) grantBadge('hat-trick');
      if (nextGoals >= 10) grantBadge('ten-goals');

      if (newlyEarned) {
        const def = BADGE_DEFS.find((b) => b.id === newlyEarned);
        if (def) setToastBadge(`${def.icon} Badge Unlocked: ${def.name}!`);
      }

      const prevSkill = prev.skills[skill];
      return {
        ...prev,
        xp: prev.xp + xp,
        coins: prev.coins + coins,
        goals: nextGoals,
        streak: nextStreak,
        bestStreak: nextBestStreak,
        badges: nextBadges,
        skills: {
          ...prev.skills,
          [skill]: {
            attempts: prevSkill.attempts + 1,
            correct: prevSkill.correct + (isCorrect ? 1 : 0),
          },
        },
      };
    });
  };

  const handleCompleteDrill = (badgeIds: string[]) => {
    setPlayer((prev) => {
      const nextBadges = [...prev.badges];
      let latestBadge: string | null = null;
      for (const id of badgeIds) {
        if (!nextBadges.includes(id)) {
          nextBadges.push(id);
          latestBadge = id;
        }
      }
      if (latestBadge) {
        const def = BADGE_DEFS.find((b) => b.id === latestBadge);
        if (def) setToastBadge(`${def.icon} Badge Unlocked: ${def.name}!`);
      }
      return {
        ...prev,
        missionsCompleted: prev.missionsCompleted + 1,
        badges: nextBadges,
      };
    });
  };

  const handleFinishDaily = () => {
    setPlayer((prev) => {
      const bonus = prev.dailyCompletedDate === todayKey ? 0 : 35;
      return {
        ...prev,
        coins: prev.coins + bonus,
        xp: prev.xp + (bonus > 0 ? 40 : 10),
        dailyCompletedDate: todayKey,
        missionsCompleted: prev.missionsCompleted + 1,
      };
    });
  };

  const handleUnlockItem = (item: RewardItem) => {
    setPlayer((prev) => {
      if (prev.unlockedItems.includes(item.id) || prev.coins < item.cost) return prev;
      const updated: PlayerState = {
        ...prev,
        coins: prev.coins - item.cost,
        unlockedItems: [...prev.unlockedItems, item.id],
      };
      if (item.category === 'kit') updated.kitColor = item.value;
      if (item.category === 'mascot') updated.equippedMascot = item.id;
      if (item.category === 'stadium') updated.equippedStadium = item.id;
      return updated;
    });
  };

  const handleEquipItem = (item: RewardItem) => {
    setPlayer((prev) => {
      if (!prev.unlockedItems.includes(item.id)) return prev;
      const updated = { ...prev };
      if (item.category === 'kit') updated.kitColor = item.value;
      if (item.category === 'mascot') updated.equippedMascot = item.id;
      if (item.category === 'stadium') updated.equippedStadium = item.id;
      return updated;
    });
  };

  return (
    <div className="app-shell">
      <header className="scoreboard-header">
        <div
          className="club-brand"
          style={{ cursor: 'pointer' }}
          onClick={() => navigate('home')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') navigate('home');
          }}
        >
          <div className="kit-crest" aria-hidden="true">
            {player.crestEmoji}
          </div>
          <div style={{ minInlineSize: 0 }}>
            <h1 className="club-title">{player.clubName}</h1>
            <p className="club-subtitle">
              {player.playerName} • Lvl {levelInfo.level} {levelInfo.title}
            </p>
          </div>
        </div>

        <div className="hud-pills">
          <span className="hud-pill hud-pill--mint" title="Career Goals">
            ⚽ {player.goals}
          </span>
          <span className="hud-pill hud-pill--gold" title="Match Coins">
            🪙 {player.coins}
          </span>
          <span className="hud-pill" title="Current Pass Streak">
            🔥 {player.streak}x
          </span>

          <button
            type="button"
            className="icon-btn"
            aria-label={player.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            onClick={() => setPlayer((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
          >
            {player.soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          <button type="button" className="icon-btn" onClick={() => navigate('locker')}>
            <Shirt size={18} />
            Locker
          </button>

          <button type="button" className="icon-btn" onClick={() => navigate('parent')}>
            <Lock size={17} />
            Parent
          </button>
        </div>
      </header>

      <main className="main-stage">
        {toastBadge && (
          <div className="coach-banner coach-banner--goal goal-pop" role="status" aria-live="polite">
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <Award size={18} />
              {toastBadge}
            </strong>
            <button type="button" className="btn btn--ghost" onClick={() => setToastBadge(null)}>
              Nice!
            </button>
          </div>
        )}

        {route === 'home' && (
          <>
            <section className="pitch-hero" aria-label="Club Stadium Hub">
              <div>
                <span className="hero-badge">
                  <Sparkles size={14} />
                  {equippedStadiumItem.icon} {equippedStadiumItem.name} • Mascot: {equippedMascotItem.icon}{' '}
                  {equippedMascotItem.name}
                </span>
                <h2 className="hero-title">Kick Off Year 4 English, Geography &amp; Science!</h2>
                <p className="hero-desc">
                  Every drill takes just 2–4 minutes. Score goals to earn Match Coins, unlock new football kits, and build your stadium!
                </p>

                <div className="xp-bar-wrap">
                  <div className="xp-bar-labels">
                    <span>
                      Level {levelInfo.level}: {levelInfo.title}
                    </span>
                    <span>
                      {player.xp} XP {levelInfo.progressPct < 100 ? `(Next: ${levelInfo.nextXp})` : '(MAX)'}
                    </span>
                  </div>
                  <div className="xp-track">
                    <div className="xp-fill" style={{ inlineSize: `${levelInfo.progressPct}%` }} />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <button type="button" className="btn btn--gold" onClick={() => navigate('daily')}>
                  <Trophy size={19} />
                  {dailyDoneToday ? 'Replay Daily Cup Match' : 'Daily Cup (+35 Coins!)'}
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => navigate('locker')}>
                  <Shirt size={18} />
                  Kits &amp; Trophy Cabinet ({player.badges.length}/{BADGE_DEFS.length})
                </button>
              </div>
            </section>

            {/* Year 4 English Section */}
            <div className="section-header">
              <h2 className="section-title">
                <BookOpen size={20} color="#34d399" />
                Training Pitch: UK Year 4 English
              </h2>
              <p className="section-sub">Grammar, Spelling, Reading Inference &amp; Match Report Writing</p>
            </div>

            <div className="arena-grid">
              {ENGLISH_ARENAS.map((card) => (
                <div key={card.route} className="arena-card-wrap">
                  <button type="button" className="arena-card" onClick={() => navigate(card.route)}>
                    <div>
                      <div className="arena-card-top">
                        <div className="arena-icon">{card.icon}</div>
                        <span className="arena-tag">{card.tag}</span>
                      </div>
                      <h3 className="arena-title">{card.title}</h3>
                      <p className="arena-desc">{card.desc}</p>
                    </div>
                    <div className="arena-footer">
                      <span>{card.cta}</span>
                      <span>⚽ +10 Coins/Goal</span>
                    </div>
                  </button>
                </div>
              ))}
            </div>

            {/* Year 4 Geography Section */}
            <div className="section-header" style={{ marginBlockStart: '0.5rem' }}>
              <h2 className="section-title">
                <Globe2 size={20} color="#a10019" />
                World Cup Explorers: Year 4 Geography
              </h2>
              <p className="section-sub">Countries, continents, capitals, map skills and physical features</p>
            </div>

            <div className="arena-grid arena-grid--geography">
              {GEOGRAPHY_ARENAS.map((card) => (
                <div key={card.route} className="arena-card-wrap">
                  <button type="button" className="arena-card arena-card--geography" onClick={() => navigate(card.route)}>
                    <div>
                      <div className="arena-card-top">
                        <div className="arena-icon arena-icon--geography">{card.icon}</div>
                        <span className="arena-tag">{card.tag}</span>
                      </div>
                      <h3 className="arena-title">{card.title}</h3>
                      <p className="arena-desc">{card.desc}</p>
                    </div>
                    <div className="arena-footer arena-footer--geography">
                      <span>{card.cta}</span>
                      <span>🗺️ Learn as you play</span>
                    </div>
                  </button>
                </div>
              ))}
            </div>

            {/* Year 4 Science Section */}
            <div className="section-header" style={{ marginBlockStart: '0.5rem' }}>
              <h2 className="section-title">
                <FlaskConical size={20} color="#38bdf8" />
                Stadium Science Labs: UK Year 4 Science
              </h2>
              <p className="section-sub">All 5 statutory Year 4 Science topics with live experiments</p>
            </div>

            <div className="arena-grid">
              {SCIENCE_ARENAS.map((card) => (
                <div key={card.route} className="arena-card-wrap">
                  <button
                    type="button"
                    className="arena-card arena-card--science"
                    onClick={() => navigate(card.route)}
                  >
                    <div>
                      <div className="arena-card-top">
                        <div className="arena-icon arena-icon--science">{card.icon}</div>
                        <span className="arena-tag">{card.tag}</span>
                      </div>
                      <h3 className="arena-title">{card.title}</h3>
                      <p className="arena-desc">{card.desc}</p>
                    </div>
                    <div className="arena-footer" style={{ color: 'var(--accent-cyan)' }}>
                      <span>{card.cta}</span>
                      <span>⚡ Interactive Lab</span>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {route === 'daily' && (
          <DailyMatchGame
            alreadyDoneToday={dailyDoneToday}
            soundEnabled={player.soundEnabled}
            onRecordAnswer={handleRecordAnswer}
            onFinishDaily={handleFinishDaily}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'english-grammar' && (
          <GrammarGame
            soundEnabled={player.soundEnabled}
            speechEnabled={player.speechEnabled}
            onRecordAnswer={handleRecordAnswer}
            onCompleteDrill={handleCompleteDrill}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'english-spelling' && (
          <SpellingGame
            soundEnabled={player.soundEnabled}
            speechEnabled={player.speechEnabled}
            onRecordAnswer={handleRecordAnswer}
            onCompleteDrill={handleCompleteDrill}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'english-reading' && (
          <ReadingGame
            soundEnabled={player.soundEnabled}
            speechEnabled={player.speechEnabled}
            onRecordAnswer={handleRecordAnswer}
            onCompleteDrill={handleCompleteDrill}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'english-writing' && (
          <WritingGame
            clubName={player.clubName}
            soundEnabled={player.soundEnabled}
            speechEnabled={player.speechEnabled}
            onRecordAnswer={handleRecordAnswer}
            onCompleteDrill={handleCompleteDrill}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'geography-world-cup' && (
          <GeographyGame
            soundEnabled={player.soundEnabled}
            speechEnabled={player.speechEnabled}
            onRecordAnswer={handleRecordAnswer}
            onCompleteDrill={handleCompleteDrill}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'science-electricity' && (
          <ElectricityLab
            soundEnabled={player.soundEnabled}
            onRecordAnswer={handleRecordAnswer}
            onCompleteDrill={handleCompleteDrill}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'science-matter' && (
          <MatterLab
            soundEnabled={player.soundEnabled}
            onRecordAnswer={handleRecordAnswer}
            onCompleteDrill={handleCompleteDrill}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'science-sound' && (
          <SoundLab
            soundEnabled={player.soundEnabled}
            onRecordAnswer={handleRecordAnswer}
            onCompleteDrill={handleCompleteDrill}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'science-animals' && (
          <AnimalsLab
            soundEnabled={player.soundEnabled}
            onRecordAnswer={handleRecordAnswer}
            onCompleteDrill={handleCompleteDrill}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'science-habitats' && (
          <HabitatsLab
            soundEnabled={player.soundEnabled}
            onRecordAnswer={handleRecordAnswer}
            onCompleteDrill={handleCompleteDrill}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'locker' && (
          <LockerRoom
            player={player}
            onUnlockItem={handleUnlockItem}
            onEquipItem={handleEquipItem}
            onUpdateProfile={(playerName, clubName, crestEmoji) =>
              setPlayer((p) => ({ ...p, playerName, clubName, crestEmoji }))
            }
            onBack={() => navigate('home')}
          />
        )}

        {route === 'parent' && (
          <ParentCorner
            player={player}
            onToggleSound={() => setPlayer((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
            onToggleSpeech={() => setPlayer((p) => ({ ...p, speechEnabled: !p.speechEnabled }))}
            onUpdatePin={(parentPin) => setPlayer((p) => ({ ...p, parentPin }))}
            onRestoreState={(next) => setPlayer(next)}
            onResetAll={() => setPlayer(createInitialState())}
            onBack={() => navigate('home')}
          />
        )}
      </main>

      <footer className="footer-note">
        Striker Academy FC • Free Local &amp; Offline PWA • Aligned with UK National Curriculum (Lower KS2 / Year 4)
      </footer>
    </div>
  );
}
