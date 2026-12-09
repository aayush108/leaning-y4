import type { PlayerState, SkillId, SkillMeta } from '../types';

const STORAGE_KEY = 'striker_academy_y4_save_v1';

export const SKILL_METADATA: SkillMeta[] = [
  {
    id: 'fronted-adverbials',
    subject: 'english',
    label: 'Fronted Adverbials & Commas',
    shortDesc: 'Time, place & manner openers with comma placement',
  },
  {
    id: 'direct-speech',
    subject: 'english',
    label: 'Direct Speech & Inverted Commas',
    shortDesc: 'Punctuating matchday dialogue accurately',
  },
  {
    id: 'apostrophes',
    subject: 'english',
    label: 'Possessive Apostrophes',
    shortDesc: 'Singular, regular plural & irregular plural possession',
  },
  {
    id: 'standard-english',
    subject: 'english',
    label: 'Standard English Verbs',
    shortDesc: 'Fixing spoken slips (we were, I did, should have)',
  },
  {
    id: 'expanded-clauses',
    subject: 'english',
    label: 'Expanded Noun Phrases & Clauses',
    shortDesc: 'Rich modifiers, pronouns & subordinating conjunctions',
  },
  {
    id: 'year34-spelling',
    subject: 'english',
    label: 'Year 3/4 Statutory Spelling',
    shortDesc: 'Core statutory tricky words & dictation',
  },
  {
    id: 'homophones',
    subject: 'english',
    label: 'Homophones & Near-Homophones',
    shortDesc: 'Context-driven word choices (accept/except, affect/effect)',
  },
  {
    id: 'prefixes-suffixes',
    subject: 'english',
    label: 'Prefixes & Suffixes',
    shortDesc: 'Root morphology with un-, dis-, sub-, inter-, -ation, -ous',
  },
  {
    id: 'reading-comprehension',
    subject: 'english',
    label: 'Reading Inference & Evidence',
    shortDesc: 'Inference, prediction, summary & vocabulary in context',
  },
  {
    id: 'writing-composition',
    subject: 'english',
    label: 'Composition & Proof-Reading',
    shortDesc: 'Guided match reports & editing punctuation/spelling slips',
  },
  {
    id: 'geography',
    subject: 'geography',
    label: 'World Cup Geography',
    shortDesc: 'Capitals, continents, map features and physical geography concepts',
  },
  {
    id: 'electricity',
    subject: 'science',
    label: 'Electricity & Circuits',
    shortDesc: 'Series circuits, switches, conductors & insulators',
  },
  {
    id: 'states-of-matter',
    subject: 'science',
    label: 'States of Matter & Water Cycle',
    shortDesc: 'Solids, liquids, gases, melting, evaporation & condensation',
  },
  {
    id: 'sound',
    subject: 'science',
    label: 'Sound & Vibrations',
    shortDesc: 'Vibrations, pitch, volume & distance fading',
  },
  {
    id: 'animals-humans',
    subject: 'science',
    label: 'Digestion, Teeth & Food Chains',
    shortDesc: 'Human digestive system, teeth types & predator/prey chains',
  },
  {
    id: 'living-things',
    subject: 'science',
    label: 'Living Things & Habitats',
    shortDesc: 'Grouping vertebrates/invertebrates, keys & environment change',
  },
];

export function createEmptySkills(): Record<SkillId, { attempts: number; correct: number }> {
  return {
    'fronted-adverbials': { attempts: 0, correct: 0 },
    'direct-speech': { attempts: 0, correct: 0 },
    apostrophes: { attempts: 0, correct: 0 },
    'standard-english': { attempts: 0, correct: 0 },
    'expanded-clauses': { attempts: 0, correct: 0 },
    'year34-spelling': { attempts: 0, correct: 0 },
    homophones: { attempts: 0, correct: 0 },
    'prefixes-suffixes': { attempts: 0, correct: 0 },
    'reading-comprehension': { attempts: 0, correct: 0 },
    'writing-composition': { attempts: 0, correct: 0 },
    geography: { attempts: 0, correct: 0 },
    electricity: { attempts: 0, correct: 0 },
    'states-of-matter': { attempts: 0, correct: 0 },
    sound: { attempts: 0, correct: 0 },
    'animals-humans': { attempts: 0, correct: 0 },
    'living-things': { attempts: 0, correct: 0 },
  };
}

export function createInitialState(): PlayerState {
  return {
    version: 1,
    playerName: 'Striker #9',
    clubName: 'Striker United FC',
    kitColor: '#16a34a',
    crestEmoji: '⚽',
    xp: 0,
    coins: 30,
    goals: 0,
    streak: 0,
    bestStreak: 0,
    missionsCompleted: 0,
    dailyCompletedDate: null,
    unlockedItems: ['kit-emerald', 'mascot-fox', 'stadium-training'],
    equippedMascot: 'mascot-fox',
    equippedStadium: 'stadium-training',
    badges: [],
    soundEnabled: true,
    speechEnabled: true,
    parentPin: '1234',
    skills: createEmptySkills(),
  };
}

export function loadPlayerState(): PlayerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    const defaults = createInitialState();
    return {
      ...defaults,
      ...parsed,
      skills: {
        ...defaults.skills,
        ...(parsed.skills ?? {}),
      },
      unlockedItems: Array.isArray(parsed.unlockedItems)
        ? Array.from(new Set([...defaults.unlockedItems, ...parsed.unlockedItems]))
        : defaults.unlockedItems,
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
    };
  } catch {
    return createInitialState();
  }
}

export function savePlayerState(state: PlayerState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function exportSaveCode(state: PlayerState): string {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return `SA4:${btoa(binary)}`;
}

export function importSaveCode(rawInput: string): PlayerState | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;
  try {
    let jsonStr = trimmed;
    if (trimmed.startsWith('SA4:')) {
      const b64 = trimmed.slice(4);
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      jsonStr = new TextDecoder().decode(bytes);
    }
    const parsed = JSON.parse(jsonStr) as Partial<PlayerState>;
    if (typeof parsed !== 'object' || parsed === null || typeof parsed.xp !== 'number') {
      return null;
    }
    const defaults = createInitialState();
    return {
      ...defaults,
      ...parsed,
      skills: {
        ...defaults.skills,
        ...(parsed.skills ?? {}),
      },
    };
  } catch {
    return null;
  }
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLevelInfo(xp: number): { level: number; title: string; progressPct: number; nextXp: number } {
  const levels = [
    { min: 0, title: 'Academy Trialist' },
    { min: 100, title: 'Youth Squad Winger' },
    { min: 250, title: 'First Team Midfielder' },
    { min: 450, title: 'Star Striker' },
    { min: 700, title: 'Club Captain' },
    { min: 1000, title: 'Premier League Pro' },
    { min: 1400, title: 'Champions Legend' },
  ];
  let idx = 0;
  for (let i = 0; i < levels.length; i++) {
    if (xp >= levels[i].min) idx = i;
  }
  const current = levels[idx];
  const next = levels[idx + 1];
  if (!next) {
    return { level: idx + 1, title: current.title, progressPct: 100, nextXp: current.min };
  }
  const span = next.min - current.min;
  const pct = Math.min(100, Math.max(0, Math.round(((xp - current.min) / span) * 100)));
  return { level: idx + 1, title: current.title, progressPct: pct, nextXp: next.min };
}
