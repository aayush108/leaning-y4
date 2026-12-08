import type { RewardItem } from '../types';

export const REWARD_ITEMS: RewardItem[] = [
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
];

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
];
