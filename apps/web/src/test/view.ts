// Works out what the Test page says around the lenses, for one round. Game.tsx draws it.
import type { SavedTest, Setup } from '../history.ts';
import { picked } from '../test-rules/scoring.ts';
import type { TestState } from '../test-rules/index.ts';
import type { Note } from './Lenses.tsx';
import { say } from './words.ts';

const ENOUGH = 3; // picks, before there's a result to see

type Asked = { state: TestState; setup: Setup; tests: SavedTest[]; majors: { id: string; field: string }[] };

export function testView({ state, setup, tests, majors }: Asked) {
  const picks = state.rounds.length;
  const inFields = new Set(majors.filter((m) => setup.fields.includes(m.field)).map((m) => m.id));
  const familiar = picks < ENOUGH && tests.some((t) => t.rounds.some((r) => inFields.has(picked(r))));
  // In a playoff, every round brings a playoff major
  const playoff = state.arrivals.at(-1)?.kind === 'playoff';
  return {
    round: picks + 1,
    total: setup.rounds === 'until-done' ? 0 : setup.rounds, // Carotte shows 0 as “until done”
    hint: picks < ENOUGH ? say('pickMore', { number: ENOUGH - picks }) : undefined,
    note: (playoff ? 'playoff' : familiar ? 'familiar' : undefined) as Note | undefined,
    canUndo: picks > 0,
    canFinish: picks >= ENOUGH,
    discard: picks ? say('discard', { number: picks }) : '',
  };
}

const KEYS = new Map([['a', 'a'], ['arrowleft', 'a'], ['b', 'b'], ['arrowright', 'b'], ['z', 'undo'], ['escape', 'cancel']] as const); // prettier-ignore
type Press = Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'repeat'>;
/** What a key does in the test. Nothing for a shortcut, such as Ctrl+Z, or for a key that's held down. */
export const keyMeans = ({ key, ctrlKey, metaKey, altKey, repeat }: Press) => (ctrlKey || metaKey || altKey || repeat ? undefined : KEYS.get(key.toLowerCase() as 'a'));
