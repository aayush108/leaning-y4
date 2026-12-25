import type { GameRoute, PlayerState } from '../types';

export interface JourneyStop {
  route: GameRoute;
  title: string;
  icon: string;
  /** Skill ids whose answers count towards this stop's stars. */
  skills: string[];
}

/** One season, played in order: each stadium unlocks after the one before has a star. */
export const JOURNEY: JourneyStop[] = [
  { route: 'english-grammar', title: 'Free-Kick Grammar', icon: '🥅', skills: ['fronted-adverbials', 'direct-speech', 'apostrophes', 'standard-english', 'expanded-clauses'] },
  { route: 'english-spelling', title: 'Spelling Test Shootout', icon: '🧤', skills: ['year34-spelling', 'homophones', 'prefixes-suffixes'] },
  { route: 'english-reading', title: 'VAR Scouting Reports', icon: '🔍', skills: ['reading-comprehension'] },
  { route: 'english-writing', title: 'Press Box Chronicle', icon: '📰', skills: ['writing-composition'] },
  { route: 'maths-quiz', title: 'Maths Match Day', icon: '🔢', skills: ['maths'] },
  { route: 'maths-sprint', title: 'Penalty Shootout', icon: '⚡', skills: ['maths'] },
  { route: 'geography-world-cup', title: 'World Cup Explorers', icon: '🗺️', skills: ['geography'] },
  { route: 'science-electricity', title: 'Floodlight Circuit Lab', icon: '💡', skills: ['electricity'] },
  { route: 'science-matter', title: 'Pitch Ice & Steam Lab', icon: '🧊', skills: ['states-of-matter'] },
  { route: 'science-sound', title: 'Stadium Roar Sound Lab', icon: '🥁', skills: ['sound'] },
  { route: 'science-animals', title: 'Half-Time Fuel Lab', icon: '🍊', skills: ['animals-humans'] },
  { route: 'science-habitats', title: 'Pitch-Side Nature Key', icon: '🌿', skills: ['living-things'] },
];

export interface JourneyState extends JourneyStop {
  stars: 0 | 1 | 2 | 3;
  unlocked: boolean;
}

type SkillTally = Record<string, { attempts: number; correct: number } | undefined>;

/**
 * Stars come from answer accuracy on the stop's skills:
 * 1 star after 3 answers, 2 stars at 70%+ over 8 answers, 3 stars at 90%+ over 12.
 */
function starsFor(p: PlayerState, stop: JourneyStop): 0 | 1 | 2 | 3 {
  const tally = p.skills as unknown as SkillTally;
  let attempts = 0;
  let correct = 0;
  for (const id of stop.skills) {
    const s = tally[id];
    if (s) {
      attempts += s.attempts;
      correct += s.correct;
    }
  }
  if (attempts < 3) return 0;
  const accuracy = correct / attempts;
  if (attempts >= 12 && accuracy >= 0.9) return 3;
  if (attempts >= 8 && accuracy >= 0.7) return 2;
  return 1;
}

export function journeyStates(p: PlayerState): JourneyState[] {
  const stars = JOURNEY.map((stop) => starsFor(p, stop));
  return JOURNEY.map((stop, i) => ({
    ...stop,
    stars: stars[i],
    unlocked: i === 0 || stars[i - 1] >= 1,
  }));
}
