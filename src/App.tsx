import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Calculator,
  FlaskConical,
  Globe2,
  Lightbulb,
  Lock,
  Music,
  Shirt,
  Sparkles,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DashBubble } from './components/DashBubble';
import { Confetti } from './components/Confetti';
import { FactPopup } from './components/FactPopup';
import { FactsBook } from './components/FactsBook';
import { WelcomeScreen } from './components/WelcomeScreen';
import { LevelUpOverlay } from './components/LevelUpOverlay';
import { JourneyMap, StarRow } from './components/JourneyMap';
import { journeyStates } from './data/journey';
import { FUN_FACTS, type FactCategory, type FunFact } from './data/funFacts';
import { BADGE_DEFS, getAutoBadges, REWARD_ITEMS } from './data/rewardsData';
import type { GameRoute, PlayerState, RewardItem, SkillId } from './types';
import { playTone, stopSpeaking, type ToneType } from './utils/audio';
import { startMusic, stopMusic } from './utils/music';
import { usePulse } from './utils/usePulse';
import {
  createInitialState,
  createProfile,
  deleteProfile,
  getLevelInfo,
  getTodayKey,
  loadPlayerState,
  loadProfiles,
  savePlayerState,
  type PlayerProfile,
} from './utils/storage';

const MathsQuiz = lazy(() => import('./components/MathsQuiz').then((m) => ({ default: m.MathsQuiz })));
const MathsSprint = lazy(() => import('./components/MathsSprint').then((m) => ({ default: m.MathsSprint })));
const DailyMatchGame = lazy(() => import('./components/DailyMatchGame').then((m) => ({ default: m.DailyMatchGame })));
const GeographyGame = lazy(() => import('./components/GeographyGame').then((m) => ({ default: m.GeographyGame })));
const GrammarGame = lazy(() => import('./components/english/GrammarGame').then((m) => ({ default: m.GrammarGame })));
const ReadingGame = lazy(() => import('./components/english/ReadingGame').then((m) => ({ default: m.ReadingGame })));
const SpellingGame = lazy(() => import('./components/english/SpellingGame').then((m) => ({ default: m.SpellingGame })));
const WritingGame = lazy(() => import('./components/english/WritingGame').then((m) => ({ default: m.WritingGame })));
const LockerRoom = lazy(() => import('./components/LockerRoom').then((m) => ({ default: m.LockerRoom })));
const ParentCorner = lazy(() => import('./components/ParentCorner').then((m) => ({ default: m.ParentCorner })));
const AnimalsLab = lazy(() => import('./components/science/AnimalsLab').then((m) => ({ default: m.AnimalsLab })));
const ElectricityLab = lazy(() => import('./components/science/ElectricityLab').then((m) => ({ default: m.ElectricityLab })));
const HabitatsLab = lazy(() => import('./components/science/HabitatsLab').then((m) => ({ default: m.HabitatsLab })));
const MatterLab = lazy(() => import('./components/science/MatterLab').then((m) => ({ default: m.MatterLab })));
const SoundLab = lazy(() => import('./components/science/SoundLab').then((m) => ({ default: m.SoundLab })));

interface ArenaCardDef {
  route: GameRoute;
  subject: 'english' | 'maths' | 'geography' | 'science';
  icon: string;
  tag: string;
  title: string;
  desc: string;
  cta: string;
}

/** Stars earned across one subject, shown as a bar under its heading. */
function SectionProgress({ cards, starsFor }: { cards: ArenaCardDef[]; starsFor: (route: GameRoute) => number }) {
  const max = cards.length * 3;
  const earned = cards.reduce((total, card) => total + starsFor(card.route), 0);
  const pct = max ? Math.round((earned / max) * 100) : 0;
  return (
    <div className="section-progress" role="progressbar" aria-label="Stars earned in this subject" aria-valuemin={0} aria-valuemax={max} aria-valuenow={earned}>
      <span className="section-progress-fill" style={{ inlineSize: `${pct}%` }} />
      <small>⭐ {earned} / {max} stars</small>
    </div>
  );
}

const CATEGORY_BY_ROUTE: Record<string, FactCategory> = {
  'english': 'english', 'maths': 'maths', 'geography': 'geography', 'science': 'science',
};
function categoryForRoute(route: GameRoute): FactCategory | null {
  const key = Object.keys(CATEGORY_BY_ROUTE).find((k) => route.startsWith(k));
  return key ? CATEGORY_BY_ROUTE[key] : null;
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

const MATHS_ARENAS: ArenaCardDef[] = [
  {
    route: 'maths-quiz',
    subject: 'maths',
    icon: '🔢',
    tag: 'Number & Problem Solving',
    title: 'Maths Match Day',
    desc: 'Fractions, decimals, shapes, money, time and more. Pick a topic and score goals with your brain!',
    cta: 'Kick Off Maths →',
  },
  {
    route: 'maths-sprint',
    subject: 'maths',
    icon: '⚡',
    tag: 'Times Tables',
    title: 'Times Table Penalty Shootout',
    desc: 'Race the clock with quick-fire multiplication and division. Beat your best time for a clean sheet!',
    cta: 'Take a Penalty →',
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
  const [profiles, setProfiles] = useState<PlayerProfile[]>(() => loadProfiles());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [initial, setInitial] = useState<PlayerState | null>(null);

  const startPlaying = (id: string, state?: PlayerState) => {
    setInitial(state ?? loadPlayerState(id));
    setActiveId(id);
  };

  if (!activeId || !initial) {
    return (
      <WelcomeScreen
        profiles={profiles}
        onPick={(id) => startPlaying(id)}
        onCreate={(name, avatar) => {
          const { profile, state } = createProfile(name, avatar);
          setProfiles(loadProfiles());
          startPlaying(profile.id, state);
        }}
        onDelete={(id) => {
          deleteProfile(id);
          setProfiles(loadProfiles());
        }}
      />
    );
  }

  return (
    <GameApp
      key={activeId}
      profileId={activeId}
      initial={initial}
      onSwitchPlayer={() => {
        setProfiles(loadProfiles());
        setActiveId(null);
        setInitial(null);
      }}
    />
  );
}

const CHEERS = ['GOAL!', 'Brilliant!', 'What a strike!', 'Nailed it!', 'Superstar!', 'Top corner!', 'Wonderful!', 'Yes!'];

function GameApp({
  profileId,
  initial,
  onSwitchPlayer,
}: {
  profileId: string;
  initial: PlayerState;
  onSwitchPlayer: () => void;
}) {
  const [player, setPlayer] = useState<PlayerState>(initial);
  const playerRef = useRef<PlayerState>(initial);
  const [route, setRoute] = useState<GameRoute>('home');
  const [allGamesOpen, setAllGamesOpen] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1000px)').matches,
  );
  const [toastBadge, setToastBadge] = useState<string | null>(null);
  const [cheer, setCheer] = useState<{ text: string; key: number } | null>(null);
  const [confettiKey, setConfettiKey] = useState(0);
  const [pendingFact, setPendingFact] = useState<FunFact | null>(null);
  const [levelUp, setLevelUp] = useState<{ level: number; title: string } | null>(null);
  const jingleBusyUntil = useRef(0);

  useEffect(() => {
    savePlayerState(profileId, player);
    document.documentElement.style.setProperty('--club-kit', player.kitColor);
  }, [player, profileId]);

  // Background music follows the player's setting and stops when they leave the game
  useEffect(() => {
    if (player.musicEnabled) startMusic();
    else stopMusic();
    return () => stopMusic();
  }, [player.musicEnabled]);

  useEffect(() => {
    if (!toastBadge) return;
    const t = window.setTimeout(() => setToastBadge(null), 5000);
    return () => window.clearTimeout(t);
  }, [toastBadge]);

  useEffect(() => {
    if (!cheer) return;
    const t = window.setTimeout(() => setCheer(null), 1500);
    return () => window.clearTimeout(t);
  }, [cheer]);

  const showCheer = (text: string) => setCheer({ text, key: Date.now() });
  const burst = () => setConfettiKey((k) => k + 1);

  /** Reward jingles queue up one after another so they never talk over each other. */
  const rewardSound = (type: ToneType, lengthSec: number) => {
    if (!playerRef.current.soundEnabled) return;
    const now = performance.now() / 1000;
    const delay = Math.max(0.15, jingleBusyUntil.current - now);
    jingleBusyUntil.current = now + delay + lengthSec;
    playTone(type, true, delay);
  };

  /**
   * Every change to the player goes through here, so badges, level-ups and
   * celebrations are worked out in exactly one place.
   */
  const commit = (fn: (p: PlayerState) => PlayerState) => {
    const prev = playerRef.current;
    let next = fn(prev);
    const prevLevel = getLevelInfo(prev.xp);
    const nextLevel = getLevelInfo(next.xp);
    const auto = getAutoBadges(next, nextLevel.level).filter((b) => !next.badges.includes(b));
    if (auto.length) next = { ...next, badges: [...next.badges, ...auto] };
    const fresh = next.badges.filter((b) => !prev.badges.includes(b));
    playerRef.current = next;
    setPlayer(next);

    const leveledUp = nextLevel.level > prevLevel.level;
    if (fresh.length) {
      const def = BADGE_DEFS.find((b) => b.id === fresh[fresh.length - 1]);
      if (def) {
        setToastBadge(`${def.icon} Badge unlocked: ${def.name}!${fresh.length > 1 ? ` (+${fresh.length - 1} more!)` : ''}`);
      }
      burst();
      if (!leveledUp) rewardSound('badge', 0.9);
    }
    if (leveledUp) {
      setLevelUp({ level: nextLevel.level, title: nextLevel.title });
      rewardSound('levelup', 2.0);
      burst();
    }
  };

  const navigate = (nextRoute: GameRoute) => {
    stopSpeaking();
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const levelInfo = getLevelInfo(player.xp);
  const todayKey = getTodayKey();
  const dailyDoneToday = player.dailyCompletedDate === todayKey;
  const name = player.playerName;
  const coinBump = usePulse(player.coins);
  const goalBump = usePulse(player.goals);
  const journey = useMemo(() => journeyStates(player), [player]);
  const starsByRoute = useMemo(() => new Map(journey.map((s) => [s.route, s.stars])), [journey]);
  const starsFor = (route: GameRoute) => starsByRoute.get(route) ?? 0;
  const nextStop = journey.find((s) => s.unlocked && s.stars < 3) ?? null;
  const factOfTheDay = useMemo(() => FUN_FACTS[Math.floor(Date.now() / 86_400_000) % FUN_FACTS.length], []);

  const equippedMascotItem =
    REWARD_ITEMS.find((r) => r.id === player.equippedMascot) ?? REWARD_ITEMS.find((r) => r.id === 'mascot-fox')!;
  const equippedStadiumItem =
    REWARD_ITEMS.find((r) => r.id === player.equippedStadium) ?? REWARD_ITEMS.find((r) => r.id === 'stadium-training')!;

  const isGameRoute = !['home', 'facts', 'locker', 'parent'].includes(route);
  const sideFact = useMemo(() => {
    const category = categoryForRoute(route);
    const pool = category ? FUN_FACTS.filter((f) => f.category === category) : FUN_FACTS;
    return pool[Math.floor(Date.now() / 60_000) % pool.length];
  }, [route]);

  // Keyboard play: 1-4 pick answers, Enter continues, arrows move between choices.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (/^[1-4]$/.test(e.key)) {
        if (route === 'home') return;
        const options = [...document.querySelectorAll<HTMLButtonElement>('.option-btn')].filter((b) => !b.disabled);
        const pick = options[Number(e.key) - 1];
        if (pick) {
          e.preventDefault();
          pick.click();
        }
        return;
      }

      if (e.key === 'Enter' && route !== 'home' && !(target && target.tagName === 'BUTTON' && !target.classList.contains('option-btn'))) {
        const next = [...document.querySelectorAll<HTMLButtonElement>('.stage-main button')].find(
          (b) => !b.disabled && /^(Next|Finish round|Keep playing)/.test(b.textContent?.trim() ?? ''),
        );
        if (next) {
          e.preventDefault();
          next.click();
        }
        return;
      }

      if (e.key.startsWith('Arrow')) {
        const active = document.activeElement as HTMLElement | null;
        const selectors = ['.option-btn', '.journey-node', '.arena-card'];
        const selector = selectors.find((sel) => active?.matches(sel));
        if (!active || !selector) return;
        const list = [...document.querySelectorAll<HTMLElement>(selector)].filter(
          (el) =>
            !(el as HTMLButtonElement).disabled &&
            !el.classList.contains('journey-node--locked') &&
            el.offsetParent !== null,
        );
        const index = list.indexOf(active);
        if (index < 0) return;
        const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
        e.preventDefault();
        list[(index + step + list.length) % list.length].focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [route]);

  const handleRecordAnswer = (skill: SkillId, isCorrect: boolean, coins: number, xp: number) => {
    const nextStreak = isCorrect ? playerRef.current.streak + 1 : 0;
    commit((p) => {
      const prevSkill = p.skills[skill];
      return {
        ...p,
        xp: p.xp + xp,
        coins: p.coins + coins,
        goals: p.goals + (isCorrect ? 1 : 0),
        streak: nextStreak,
        bestStreak: Math.max(p.bestStreak, nextStreak),
        skills: {
          ...p.skills,
          [skill]: {
            attempts: prevSkill.attempts + 1,
            correct: prevSkill.correct + (isCorrect ? 1 : 0),
          },
        },
      };
    });
    if (isCorrect) {
      if (nextStreak === 3 || nextStreak === 5 || nextStreak === 10) {
        showCheer(`🔥 ${nextStreak} in a row, ${name}!`);
      } else {
        showCheer(`${CHEERS[Math.floor(Math.random() * CHEERS.length)]} +${coins} 🪙`);
      }
    }
  };

  const awardFact = () => {
    const have = new Set(playerRef.current.collectedFacts);
    const unseen = FUN_FACTS.filter((f) => !have.has(f.id));
    if (unseen.length === 0) return;
    const fact = unseen[Math.floor(Math.random() * unseen.length)];
    commit((p) => ({ ...p, collectedFacts: [...p.collectedFacts, fact.id] }));
    setPendingFact(fact);
    rewardSound('fact', 1.0);
  };

  const handleCompleteDrill = (badgeIds: string[]) => {
    commit((p) => ({
      ...p,
      coins: p.coins + 15,
      xp: p.xp + 25,
      missionsCompleted: p.missionsCompleted + 1,
      badges: Array.from(new Set([...p.badges, ...badgeIds])),
    }));
    burst();
    awardFact();
  };

  const handleFinishDaily = () => {
    commit((p) => {
      const bonus = p.dailyCompletedDate === todayKey ? 0 : 35;
      return {
        ...p,
        coins: p.coins + bonus,
        xp: p.xp + (bonus > 0 ? 40 : 10),
        dailyCompletedDate: todayKey,
        missionsCompleted: p.missionsCompleted + 1,
      };
    });
    burst();
    awardFact();
  };

  const handleUnlockItem = (item: RewardItem) => {
    const before = playerRef.current;
    if (!before.unlockedItems.includes(item.id) && before.coins >= item.cost) {
      rewardSound('unlock', 0.8);
      burst();
    }
    commit((prev) => {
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
    commit((prev) => {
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
      <Confetti burst={confettiKey} />
      {cheer && (
        <div key={cheer.key} className="cheer-pop" role="status" aria-live="polite">
          {cheer.text}
        </div>
      )}
      {levelUp && (
        <LevelUpOverlay
          name={name}
          level={levelUp.level}
          title={levelUp.title}
          avatar={player.crestEmoji}
          onClose={() => setLevelUp(null)}
        />
      )}
      {pendingFact && (
        <FactPopup
          fact={pendingFact}
          name={name}
          total={FUN_FACTS.length}
          found={player.collectedFacts.length}
          onClose={() => setPendingFact(null)}
        />
      )}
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
          <span key={`g${goalBump}`} className={`hud-pill hud-pill--mint ${goalBump ? 'pill-bump' : ''}`} title="Career Goals">
            ⚽ {player.goals}
          </span>
          <span key={`c${coinBump}`} className={`hud-pill hud-pill--gold ${coinBump ? 'pill-bump pill-bump--coin' : ''}`} title="Match Coins">
            🪙 {player.coins}
          </span>
          <span className="hud-pill" title="Current Pass Streak">
            🔥 {player.streak}x
          </span>

          <button
            type="button"
            className="icon-btn"
            aria-label={player.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            onClick={() => commit((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
          >
            {player.soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          <button
            type="button"
            className={`icon-btn ${player.musicEnabled ? 'icon-btn--on' : ''}`}
            aria-label={player.musicEnabled ? 'Turn music off' : 'Turn music on'}
            aria-pressed={player.musicEnabled}
            title={player.musicEnabled ? 'Music on' : 'Music off'}
            onClick={() => commit((p) => ({ ...p, musicEnabled: !p.musicEnabled }))}
          >
            <Music size={18} />
            <span className={player.musicEnabled ? 'music-bars' : 'music-bars music-bars--off'} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </button>

          <button type="button" className="icon-btn" onClick={() => navigate('locker')}>
            <Shirt size={18} />
            <span className="btn-label">Locker</span>
          </button>

          <button type="button" className="icon-btn" onClick={onSwitchPlayer} title="Switch player">
            <Users size={18} />
            <span className="btn-label">Switch</span>
          </button>

          <button type="button" className="icon-btn" onClick={() => navigate('parent')}>
            <Lock size={17} />
            <span className="btn-label">Parent</span>
          </button>
        </div>
      </header>

      <main className={`main-stage${isGameRoute ? ' has-side' : ''}`}>
        <div className="stage-main">
        <Suspense fallback={<div className="loading-card" role="status">Warming up the pitch… ⚽</div>}>
        {toastBadge && (
          <div className="badge-toast" role="status" aria-live="polite">
            <span className="badge-toast-shine" aria-hidden="true" />
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <Award size={20} />
              {toastBadge}
            </strong>
            <button type="button" className="btn btn--gold" onClick={() => setToastBadge(null)}>
              Nice!
            </button>
          </div>
        )}

        {route === 'home' && (
          <div className="home-layout">
            <section className="pitch-hero" aria-label="Club Stadium Hub" data-mascot={equippedMascotItem.icon}>
              <div>
                <span className="hero-badge">
                  <Sparkles size={14} />
                  {equippedStadiumItem.icon} {equippedStadiumItem.name} • Mascot: {equippedMascotItem.icon}{' '}
                  {equippedMascotItem.name}
                </span>
                <h2 className="hero-title">Hi {name}! {equippedMascotItem.icon} Ready to play?</h2>
                <p className="hero-desc">
                  Score goals to earn Match Coins, collect fun fact cards, win badges and unlock new kits, mascots and stadiums!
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
                {nextStop && (
                  <button type="button" className="btn btn--primary" onClick={() => navigate(nextStop.route)}>
                    ▶ Continue: {nextStop.title}
                  </button>
                )}
                <button type="button" className={`btn btn--gold ${dailyDoneToday ? '' : 'btn--glow'}`} onClick={() => navigate('daily')}>
                  <Trophy size={19} />
                  {dailyDoneToday ? 'Replay Daily Cup Match' : 'Daily Cup (+35 Coins!)'}
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => navigate('locker')}>
                  <Shirt size={18} />
                  Kits &amp; Trophy Cabinet ({player.badges.length}/{BADGE_DEFS.length})
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => navigate('facts')}>
                  <Lightbulb size={18} />
                  My Fun Facts ({player.collectedFacts.length}/{FUN_FACTS.length})
                </button>
              </div>
            </section>

            <button type="button" className="fact-of-day" onClick={() => navigate('facts')}>
              <span className="fact-of-day-emoji">{factOfTheDay.emoji}</span>
              <span>
                <strong>Fun fact of the day</strong>
                <span className="fact-of-day-text">{factOfTheDay.text}</span>
              </span>
            </button>

            <JourneyMap states={journey} name={name} onOpen={navigate} />

            <details className="all-games" open={allGamesOpen} onToggle={(e) => setAllGamesOpen(e.currentTarget.open)}>
              <summary className="all-games-summary">📚 All games: pick any one to play</summary>

            {/* Year 4 English Section */}
            <div className="section-header">
              <h2 className="section-title">
                <BookOpen size={20} color="#34d399" />
                Training Pitch: UK Year 4 English
              </h2>
              <p className="section-sub">Grammar, Spelling, Reading Inference &amp; Match Report Writing</p>
            </div>

            <SectionProgress cards={ENGLISH_ARENAS} starsFor={starsFor} />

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
                      <StarRow stars={starsFor(card.route)} />
                    </div>
                    <div className="arena-footer">
                      <span>{card.cta}</span>
                      <span>⚽ +10 Coins/Goal</span>
                    </div>
                  </button>
                </div>
              ))}
            </div>

            {/* Year 4 Maths Section */}
            <div className="section-header" style={{ marginBlockStart: '0.5rem' }}>
              <h2 className="section-title">
                <Calculator size={20} color="#f97316" />
                Number Crunchers: Year 4 Maths
              </h2>
              <p className="section-sub">Quizzes on every topic plus a times table shootout</p>
            </div>

            <SectionProgress cards={MATHS_ARENAS} starsFor={starsFor} />

            <div className="arena-grid arena-grid--maths">
              {MATHS_ARENAS.map((card) => (
                <div key={card.route} className="arena-card-wrap">
                  <button type="button" className="arena-card arena-card--maths" onClick={() => navigate(card.route)}>
                    <div>
                      <div className="arena-card-top">
                        <div className="arena-icon arena-icon--maths">{card.icon}</div>
                        <span className="arena-tag">{card.tag}</span>
                      </div>
                      <h3 className="arena-title">{card.title}</h3>
                      <p className="arena-desc">{card.desc}</p>
                      <StarRow stars={starsFor(card.route)} />
                    </div>
                    <div className="arena-footer arena-footer--maths">
                      <span>{card.cta}</span>
                      <span>🔢 +10 Coins/Goal</span>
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

            <SectionProgress cards={GEOGRAPHY_ARENAS} starsFor={starsFor} />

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
                      <StarRow stars={starsFor(card.route)} />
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

            <SectionProgress cards={SCIENCE_ARENAS} starsFor={starsFor} />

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
                      <StarRow stars={starsFor(card.route)} />
                    </div>
                    <div className="arena-footer" style={{ color: 'var(--accent-cyan)' }}>
                      <span>{card.cta}</span>
                      <span>⚡ Interactive Lab</span>
                    </div>
                  </button>
                </div>
              ))}
            </div>
            </details>
          </div>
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

        {route === 'maths-quiz' && (
          <MathsQuiz
            name={name}
            soundEnabled={player.soundEnabled}
            onRecordAnswer={handleRecordAnswer}
            onCompleteDrill={handleCompleteDrill}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'maths-sprint' && (
          <MathsSprint
            name={name}
            best={player.sprintBest}
            soundEnabled={player.soundEnabled}
            onRecordAnswer={handleRecordAnswer}
            onCompleteDrill={handleCompleteDrill}
            onSprintTime={(secs) =>
              commit((p) => (p.sprintBest === null || secs < p.sprintBest ? { ...p, sprintBest: secs } : p))
            }
            onBack={() => navigate('home')}
          />
        )}

        {route === 'facts' && <FactsBook collected={player.collectedFacts} onBack={() => navigate('home')} />}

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
              commit((p) => ({ ...p, playerName, clubName, crestEmoji }))
            }
            onBack={() => navigate('home')}
          />
        )}

        {route === 'parent' && (
          <ParentCorner
            player={player}
            onToggleSound={() => commit((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
            onToggleSpeech={() => commit((p) => ({ ...p, speechEnabled: !p.speechEnabled }))}
            onUpdatePin={(parentPin) => commit((p) => ({ ...p, parentPin }))}
            onRestoreState={(next) => commit(() => next)}
            onResetAll={() => commit((p) => ({ ...createInitialState(), playerName: p.playerName, crestEmoji: p.crestEmoji }))}
            onBack={() => navigate('home')}
          />
        )}
        </Suspense>
        </div>
        {isGameRoute && (
          <aside className="stage-side" aria-label="Match info">
            <div className="stage-stat-row">
              <span>🪙 {player.coins}</span>
              <span>🔥 {player.streak} in a row</span>
              <span>⭐ {journey.reduce((n, st) => n + st.stars, 0)} / 36</span>
            </div>
            <div className="did-you-know">
              <span className="did-you-know-label">💡 Did you know?</span>
              <p>{sideFact.emoji} {sideFact.text}</p>
            </div>
            <p className="keys-hint">⌨️ Press 1–4 to pick an answer, Enter for the next question, arrow keys to move between choices.</p>
          </aside>
        )}
        <DashBubble icon={equippedMascotItem.icon} speechEnabled={player.speechEnabled} />
      </main>

      <footer className="footer-note">
        Striker Academy • Playing as {name} • Free, offline &amp; ad-free • UK Year 4 curriculum
      </footer>
    </div>
  );
}
