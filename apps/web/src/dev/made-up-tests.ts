// Plays tests for a made-up student, for the private states that no history in fixtures/ shows. The shared test rules choose every major, so
// a made-up test is always one that a student could really have.
import type { Rounds, SavedTest } from '../history.ts';
import { numbersFrom, type Major, type testRules } from '../test-rules/index.ts';

const DAYS = 5; // between tests
const LAST = Date.UTC(2026, 11, 20, 20);

export type MadeUpTest = {
  seed: number;
  rounds: Rounds;
  /** Picks before the student presses See my results. Without it, they go on to the last round. */
  picks?: number;
  /** All of them, unless it says */
  fields?: string[];
  /** What the student goes by: interest types, most liked first, such as “ISR”. Or they always pick the major that just came, or the one that was there. */
  likes: string;
  /** How often they pick the other one, from 0 to 1 */
  whims?: number;
};

/** Plays these tests, one after another, after any the student already has */
export function play(made: MadeUpTest[], rules: ReturnType<typeof testRules>, majors: Major[], earlier: SavedTest[] = []): SavedTest[] {
  const byId = new Map(majors.map((m) => [m.id, m]));
  const tests = [...earlier];
  for (const { seed, rounds, picks = Infinity, fields = [...new Set(majors.map((m) => m.field))], likes, whims = 0 } of made) {
    const luck = numbersFrom(seed + 1000);
    const liking = (id: string) => byId.get(id)!.interestTypes.reduce((sum, type) => sum + (likes.includes(type) ? likes.length - likes.indexOf(type) : 0), 0);
    let state = rules.startTest({ saved: tests.map((t) => t.rounds), rounds, fields, random: numbersFrom(seed) });
    while (!state.over && state.rounds.length < picks) {
      const n = state.rounds.length;
      const last = state.rounds.at(-1);
      const old = !last || state.a === last[last.pick] ? 'a' : 'b';
      const gap = liking(state.a!) - liking(state.b!) || luck(n * 2) - 0.5;
      const liked = likes === 'the newest' ? (old === 'a' ? 'b' : 'a') : likes === 'the first' ? old : gap > 0 ? 'a' : 'b';
      const side = luck(n * 2 + 1) < whims ? (liked === 'a' ? 'b' : 'a') : liked;
      state = rules.pick(state, side, 2500);
    }
    const finished = new Date(LAST - (earlier.length + made.length - tests.length - 1) * DAYS * 86_400_000).toISOString();
    tests.push({ number: tests.length + 1, finished, setup: { rounds, fields, showDescriptions: true }, rounds: state.rounds });
  }
  return tests;
}
