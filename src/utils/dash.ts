// Lightweight event bus so Dash the mascot can react to game moments.
// Has no imports, so audio.ts can call it without creating a cycle.

export type DashMood = 'cheer' | 'oops' | 'celebrate';

export interface DashEvent {
  mood: DashMood;
  text: string;
}

const LINES: Record<DashMood, string[]> = {
  cheer: ['Goal! Brilliant!', 'Yes! You got it!', 'Top striker!', 'Nailed it!'],
  oops: ['So close! Have another go.', 'Nearly! Try the next one.', 'Good try, keep going!'],
  celebrate: ['Amazing! New reward!', 'Superstar! Well done!', 'Level up! Fantastic!'],
};

export function dashReact(mood: DashMood): void {
  if (typeof window === 'undefined') return;
  const options = LINES[mood];
  const text = options[Math.floor(Math.random() * options.length)];
  window.dispatchEvent(new CustomEvent<DashEvent>('dash-react', { detail: { mood, text } }));
}
