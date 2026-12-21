export type Subject = 'english' | 'maths' | 'geography' | 'science';

export type SkillId =
  // English Year 4 areas
  | 'fronted-adverbials'
  | 'direct-speech'
  | 'apostrophes'
  | 'standard-english'
  | 'expanded-clauses'
  | 'year34-spelling'
  | 'homophones'
  | 'prefixes-suffixes'
  | 'reading-comprehension'
  | 'writing-composition'
  | 'geography'
  // Maths
  | 'maths'
  // Science Year 4 areas
  | 'electricity'
  | 'states-of-matter'
  | 'sound'
  | 'animals-humans'
  | 'living-things';

export type GameRoute =
  | 'home'
  | 'daily'
  | 'english-grammar'
  | 'english-spelling'
  | 'english-reading'
  | 'english-writing'
  | 'science-electricity'
  | 'science-matter'
  | 'science-sound'
  | 'science-animals'
  | 'science-habitats'
  | 'geography-world-cup'
  | 'maths-quiz'
  | 'maths-sprint'
  | 'facts'
  | 'locker'
  | 'parent';

export interface SkillProgress {
  attempts: number;
  correct: number;
}

export interface PlayerState {
  version: number;
  playerName: string;
  clubName: string;
  kitColor: string;
  crestEmoji: string;
  xp: number;
  coins: number;
  goals: number;
  streak: number;
  bestStreak: number;
  missionsCompleted: number;
  dailyCompletedDate: string | null;
  unlockedItems: string[];
  equippedMascot: string;
  equippedStadium: string;
  badges: string[];
  collectedFacts: string[];
  sprintBest: number | null;
  soundEnabled: boolean;
  musicEnabled: boolean;
  speechEnabled: boolean;
  parentPin: string;
  skills: Record<SkillId, SkillProgress>;
}

export interface SkillMeta {
  id: SkillId;
  subject: Subject;
  label: string;
  shortDesc: string;
}

export interface GrammarQuestion {
  id: string;
  skill: 'fronted-adverbials' | 'direct-speech' | 'apostrophes' | 'standard-english' | 'expanded-clauses';
  mode: 'comma-tap' | 'multiple-choice';
  prompt: string;
  /** For comma-tap: words array; user taps the gap index where a comma goes (after words[gapIndex]) */
  words?: string[];
  correctGapIndex?: number;
  /** For multiple-choice */
  sentence?: string;
  options?: string[];
  correctIndex?: number;
  coachTip: string;
}

export interface SpellingWordItem {
  id: string;
  word: string;
  clue: string;
  sentence: string;
  tip: string;
}

export interface HomophoneItem {
  id: string;
  sentenceBefore: string;
  sentenceAfter: string;
  options: [string, string] | [string, string, string];
  correct: string;
  tip: string;
}

export interface AffixItem {
  id: string;
  root: string;
  affix: string;
  kind: 'prefix' | 'suffix';
  result: string;
  meaningPrompt: string;
  distractors: string[];
  tip: string;
}

export interface ReadingQuestion {
  id: string;
  type: 'inference' | 'vocabulary' | 'retrieval' | 'prediction' | 'summary';
  question: string;
  /** Index of the sentence in passage.sentences that proves the answer (for detective tap!) */
  evidenceSentenceIndex?: number;
  options: string[];
  correctIndex: number;
  coachTip: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  category: string;
  sentences: string[];
  questions: ReadingQuestion[];
}

export interface ScienceQuizItem {
  id: string;
  skill: 'electricity' | 'states-of-matter' | 'sound' | 'animals-humans' | 'living-things';
  question: string;
  options: string[];
  correctIndex: number;
  coachTip: string;
}

export interface RewardItem {
  id: string;
  category: 'kit' | 'mascot' | 'stadium';
  name: string;
  icon: string;
  value: string;
  cost: number;
  description: string;
}
