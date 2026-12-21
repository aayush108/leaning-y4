import type { PlayerState, RewardItem } from '../types';

const BASE_REWARD_ITEMS: RewardItem[] = [
  {
    id: 'kit-emerald',
    category: 'kit',
    name: 'Emerald Home Kit',
    icon: '👕',
    value: '#16a34a',
    cost: 0,
    description: 'Classic turf-green Striker Academy jersey.',
  },
  {
    id: 'kit-royal',
    category: 'kit',
    name: 'Royal Blue Away Kit',
    icon: '👕',
    value: '#2563eb',
    cost: 25,
    description: 'Electric away colours for tough cup ties.',
  },
  {
    id: 'kit-crimson',
    category: 'kit',
    name: 'Crimson Blaze Kit',
    icon: '👕',
    value: '#dc2626',
    cost: 35,
    description: 'Fierce red striker strip.',
  },
  {
    id: 'kit-gold',
    category: 'kit',
    name: 'Champions Gold Kit',
    icon: '👕',
    value: '#d97706',
    cost: 60,
    description: 'Unlocked by true cup-winning scholars!',
  },
  {
    id: 'mascot-fox',
    category: 'mascot',
    name: 'Dash the Fox',
    icon: '🦊',
    value: '🦊',
    cost: 0,
    description: 'Quick-thinking academy winger.',
  },
  {
    id: 'mascot-lion',
    category: 'mascot',
    name: 'Leo the Lion',
    icon: '🦁',
    value: '🦁',
    cost: 30,
    description: 'Fearless Three-Lions captain.',
  },
  {
    id: 'mascot-falcon',
    category: 'mascot',
    name: 'Bolt the Falcon',
    icon: '🦅',
    value: '🦅',
    cost: 45,
    description: 'Sharp-eyed Reading Detective scout.',
  },
  {
    id: 'mascot-dragon',
    category: 'mascot',
    name: 'Spark the Dragon',
    icon: '🐉',
    value: '🐉',
    cost: 70,
    description: 'Powers the Stadium Science Lab!',
  },
  {
    id: 'stadium-training',
    category: 'stadium',
    name: 'Academy Grass Pitch',
    icon: '🏟️',
    value: 'Academy Grass Pitch',
    cost: 0,
    description: 'Your starting local training ground.',
  },
  {
    id: 'stadium-floodlit',
    category: 'stadium',
    name: 'Floodlit Bowl',
    icon: '💡',
    value: 'Floodlit Bowl',
    cost: 40,
    description: 'Twin towering floodlights for evening kick-offs!',
  },
  {
    id: 'stadium-wembley',
    category: 'stadium',
    name: 'Grand National Arena',
    icon: '🏆',
    value: 'Grand National Arena',
    cost: 90,
    description: '90,000 cheering fans under the iconic arch!',
  },
  { id: 'kit-purple', category: 'kit', name: 'Galaxy Purple Kit', icon: '👕', value: '#7c3aed', cost: 30, description: 'Out-of-this-world cosmic colours!' },
  { id: 'kit-pink', category: 'kit', name: 'Bubblegum Pink Kit', icon: '👕', value: '#ec4899', cost: 30, description: 'Bright, bold and super speedy.' },
  { id: 'kit-orange', category: 'kit', name: 'Sunset Orange Kit', icon: '👕', value: '#ea580c', cost: 40, description: 'Glows like a summer evening match.' },
  { id: 'kit-teal', category: 'kit', name: 'Ocean Teal Kit', icon: '👕', value: '#0d9488', cost: 40, description: 'Cool as a splash in the sea.' },
  { id: 'mascot-panda', category: 'mascot', name: 'Bamboo the Panda', icon: '🐼', value: '🐼', cost: 35, description: 'Calm, cuddly and brilliant at goalkeeping.' },
  { id: 'mascot-unicorn', category: 'mascot', name: 'Sparkle the Unicorn', icon: '🦄', value: '🦄', cost: 55, description: 'Leaves a rainbow trail on the pitch!' },
  { id: 'mascot-robot', category: 'mascot', name: 'Beep the Robot', icon: '🤖', value: '🤖', cost: 60, description: 'Computes the perfect pass every time.' },
  { id: 'mascot-shark', category: 'mascot', name: 'Chomp the Shark', icon: '🦈', value: '🦈', cost: 65, description: 'Hungry for goals!' },
  { id: 'mascot-octopus', category: 'mascot', name: 'Ollie the Octopus', icon: '🐙', value: '🐙', cost: 50, description: 'Eight arms means eight tackles.' },
  { id: 'stadium-moon', category: 'stadium', name: 'Moon Base Arena', icon: '🌙', value: 'Moon Base Arena', cost: 110, description: 'Play in low gravity. Every kick goes miles!' },
  { id: 'stadium-beach', category: 'stadium', name: 'Sunny Beach Pitch', icon: '🏖️', value: 'Sunny Beach Pitch', cost: 75, description: 'Sand, sun and seagulls cheering.' },
  { id: 'stadium-jungle', category: 'stadium', name: 'Jungle Cup Ground', icon: '🌴', value: 'Jungle Cup Ground', cost: 100, description: 'Parrots and monkeys in the stands!' },
];

const CATEGORY_ORDER: Record<RewardItem['category'], number> = { kit: 0, mascot: 1, stadium: 2 };
/** Kits, then mascots, then stadiums; cheapest first within each group. */
export const REWARD_ITEMS: RewardItem[] = [...BASE_REWARD_ITEMS].sort(
  (a, b) => CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category] || a.cost - b.cost
);

export interface BadgeDef {
  id: string;
  name: string;
  icon: string;
  desc: string;
}

export const BADGE_DEFS: BadgeDef[] = [
  { id: 'first-goal', name: 'First Goal', icon: '⚽', desc: 'Score your very first goal in any drill.' },
  { id: 'hat-trick', name: 'Hat-Trick Hero', icon: '🎩', desc: 'Reach a 3-answer pass streak in a row.' },
  { id: 'comma-captain', name: 'Comma Captain', icon: '✍️', desc: 'Complete a Free-Kick Grammar drill.' },
  { id: 'spelling-striker', name: 'Penalty Ace', icon: '🥅', desc: 'Complete a Word Vault spelling round.' },
  { id: 'var-detective', name: 'VAR Detective', icon: '🔍', desc: 'Solve a Reading Mystery file.' },
  { id: 'press-box', name: 'Match Reporter', icon: '📰', desc: 'Publish a Matchday Chronicle.' },
  { id: 'science-spark', name: 'Lab Explorer', icon: '⚡', desc: 'Complete any Stadium Science Lab mission.' },
  { id: 'ten-goals', name: 'Golden Boot', icon: '🥾', desc: 'Score 10+ total career goals.' },
  { id: 'maths-wizard', name: 'Maths Wizard', icon: '🧙', desc: 'Finish a Maths round.' },
  { id: 'times-table-titan', name: 'Times Table Titan', icon: '⚡', desc: 'Finish a Penalty Shootout Sprint.' },
  { id: 'world-traveller', name: 'World Traveller', icon: '🌍', desc: 'Finish a Geography round.' },
  { id: 'perfect-round', name: 'Perfect Round', icon: '💯', desc: 'Get every question right in a round.' },
  { id: 'streak-5', name: 'On Fire!', icon: '🔥', desc: 'Get 5 answers right in a row.' },
  { id: 'streak-10', name: 'Unstoppable', icon: '🚀', desc: 'Get 10 answers right in a row.' },
  { id: 'fifty-goals', name: 'Goal Machine', icon: '🎯', desc: 'Score 50 career goals.' },
  { id: 'hundred-goals', name: 'Century Club', icon: '👑', desc: 'Score 100 career goals.' },
  { id: 'coin-collector', name: 'Coin Collector', icon: '🪙', desc: 'Hold 200 Match Coins at once.' },
  { id: 'fact-finder', name: 'Fact Finder', icon: '💡', desc: 'Collect 10 fun facts.' },
  { id: 'fact-master', name: 'Fact Master', icon: '🧠', desc: 'Collect 40 fun facts.' },
  { id: 'all-rounder', name: 'All-Rounder', icon: '🌈', desc: 'Play English, Maths, Geography and Science.' },
  { id: 'level-3', name: 'Rising Star', icon: '⭐', desc: 'Reach level 3.' },
  { id: 'level-5', name: 'Club Captain', icon: '🏅', desc: 'Reach level 5.' },
  { id: 'shopper', name: 'Locker Shopper', icon: '🛍️', desc: 'Unlock your first reward in the Locker Room.' },
];

const ENGLISH_SKILLS = [
  'fronted-adverbials', 'direct-speech', 'apostrophes', 'standard-english', 'expanded-clauses',
  'year34-spelling', 'homophones', 'prefixes-suffixes', 'reading-comprehension', 'writing-composition',
] as const;
const SCIENCE_SKILLS = ['electricity', 'states-of-matter', 'sound', 'animals-humans', 'living-things'] as const;

/** Badges that depend on overall progress rather than on a specific game. */
export function getAutoBadges(p: PlayerState, level: number): string[] {
  const played = (ids: readonly string[]) => ids.some((id) => (p.skills[id as keyof PlayerState['skills']]?.attempts ?? 0) > 0);
  const out: string[] = [];
  if (p.goals >= 1) out.push('first-goal');
  if (p.bestStreak >= 3) out.push('hat-trick');
  if (p.bestStreak >= 5) out.push('streak-5');
  if (p.bestStreak >= 10) out.push('streak-10');
  if (p.goals >= 10) out.push('ten-goals');
  if (p.goals >= 50) out.push('fifty-goals');
  if (p.goals >= 100) out.push('hundred-goals');
  if (p.coins >= 200) out.push('coin-collector');
  if (p.collectedFacts.length >= 10) out.push('fact-finder');
  if (p.collectedFacts.length >= 40) out.push('fact-master');
  if (level >= 3) out.push('level-3');
  if (level >= 5) out.push('level-5');
  if (p.unlockedItems.length > 3) out.push('shopper');
  if (played(ENGLISH_SKILLS) && played(['maths']) && played(['geography']) && played(SCIENCE_SKILLS)) out.push('all-rounder');
  return out;
}
