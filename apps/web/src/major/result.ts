// What the student's tests say about one major. All the scoring comes from the shared scoring module; this only compares types.
import type { SavedTest } from '../history.ts';
import type { testRules } from '../test-rules/index.ts';

export type Result = {
  /** The student's interest code, strongest first. A toss-up third letter counts. */
  letters: string[];
  /** The major's own types that are also in the code, in the major's order */
  shared: string[];
  /** The student's shape on the interest map, by letter, from 0 to 1 */
  shape: Record<string, number>;
};

/** Nothing before the first test */
export function resultFor(interestTypes: string[], tests: SavedTest[], rules: ReturnType<typeof testRules>): Result | undefined {
  const rounds = rules.testsForMajorPage(tests).flatMap((t) => t.rounds);
  if (!rounds.length) return undefined;
  const { letters } = rules.interestCode(rounds);
  return { letters, shared: interestTypes.filter((t) => letters.includes(t)), shape: rules.shape(rounds) };
}
