/**
 * Randomises the order of a question's answer options (and keeps `correctIndex`
 * pointing at the right one), so the correct answer isn't always in the same slot.
 * Questions without options (e.g. comma-tap) are returned unchanged.
 */
export function shuffleChoices<T extends { options?: string[]; correctIndex?: number }>(q: T): T {
  if (!q.options || q.correctIndex === undefined) return q;
  const correct = q.options[q.correctIndex];
  const options = [...q.options].sort(() => Math.random() - 0.5);
  return { ...q, options, correctIndex: options.indexOf(correct) };
}
