// The student's saved tests and settings. This is the only file that reads or writes them, so if accounts arrive later, only this changes.
// Everything stays in the browser. schema/records.ts holds the format and its rules.
import { FORMAT, addTest, lastNumber, readSettings, readTests, savedTest } from '../../../schema/records.ts';
import type { Round } from './test-rules/scoring.ts';

export type Rounds = number | 'until-done';
export type Setup = {
  rounds: Rounds;
  fields: string[];
  showDescriptions: boolean;
};
export type SavedTest = {
  number: number;
  finished: string;
  setup: Setup;
  rounds: Round[];
};
export type Settings = Setup & {
  route: 'high-school' | 'community-college';
  unlockSeen: boolean;
  testerCode?: string;
  browserId?: string;
};
export type SaveResult = { saved: true; number: number } | { saved: false; why: 'storage' | 'not-valid' };
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const TESTS = 'met:sessions';
const SETTINGS = 'met:settings';

export type HistoryParts = {
  storage: () => Store; // a function, because some browsers refuse even to hand it over
  now: () => Date;
  newId: () => string;
  majors: { id: string }[];
};

// Text that isn't JSON counts as nothing
const parse = (raw: string | null | undefined) => {
  try {
    return JSON.parse(raw ?? 'null');
  } catch {
    return null;
  }
};

export function openHistory({ storage, now, newId, majors }: HistoryParts) {
  const known = new Set(majors.map((m) => m.id));

  // null means nothing is saved. undefined means there may be something this code can't read, so nothing may be written over it:
  // the browser refused, or a later version of the app saved it.
  const read = (key: string) => {
    let raw: string | null;
    try {
      raw = storage().getItem(key);
    } catch {
      return undefined;
    }
    return parse(raw)?.format > FORMAT ? undefined : raw;
  };
  // Says whether it worked. When it doesn't, the browser keeps what was there before.
  const change = (how: (store: Store) => void) => {
    try {
      how(storage());
      return true;
    } catch {
      return false;
    }
  };
  const write = (key: string, value: object) => change((s) => s.setItem(key, JSON.stringify({ format: FORMAT, ...value })));

  // Oldest first. Skips damaged tests, and any with a major that isn't in the catalog at all.
  const tests = (): SavedTest[] =>
    readTests(read(TESTS) ?? null).filter((t: SavedTest) => t.rounds.every((r) => known.has(r.a) && known.has(r.b)));

  // Numbers and saves a finished test. If storage is full, the oldest tests make room.
  function saveTest(test: { setup: Setup; rounds: Round[] }): SaveResult {
    const raw = read(TESTS);
    if (raw === undefined) return { saved: false, why: 'storage' };
    const rounds = test.rounds.map((r) => ({ ...r, ms: Math.max(0, Math.round(r.ms)) })); // browsers can time in fractions
    const all: SavedTest[] = addTest(readTests(raw), { ...test, rounds, finished: now().toISOString() }, lastNumber(raw));
    const { number } = all[all.length - 1];
    if (!savedTest.safeParse(all[all.length - 1]).success) return { saved: false, why: 'not-valid' };
    for (let oldest = 0; oldest < all.length; oldest++) if (write(TESTS, { tests: all.slice(oldest) })) return { saved: true, number };
    return { saved: false, why: 'storage' };
  }

  const settings = () => structuredClone(readSettings(parse(read(SETTINGS)))) as Settings;

  // Saves the settings given and keeps the rest. Refuses all of them if one isn't allowed, such as a counselor link's 20 rounds.
  function saveSettings(changes: Partial<Settings>) {
    const next = { ...settings(), ...changes };
    const allowed = JSON.stringify(readSettings(next)) === JSON.stringify(next);
    return allowed && read(SETTINGS) !== undefined && write(SETTINGS, next);
  }

  // The random ID that goes with feedback. It's made the first time it's needed.
  function browserId() {
    const id = settings().browserId ?? newId();
    saveSettings({ browserId: id });
    return id;
  }

  // Deletes every test, resets the setup and the "Combined results unlocked" message, and forgets the tester code and the browser's random ID.
  // Only the route stays. Feedback that's waiting to send isn't here: feedback/waiting.ts clears it.
  function deleteAll() {
    if (!change((s) => s.removeItem(TESTS))) return false;
    const { rounds, fields, showDescriptions, unlockSeen } = readSettings(null) as Settings;
    return saveSettings({ rounds, fields, showDescriptions, unlockSeen, testerCode: undefined, browserId: undefined });
  }

  // Whether the browser lets the app save anything. Leaves everything exactly as it was: it saves the same thing again,
  // which works even when storage is full.
  function canSave() {
    const [savedTests, savedSettings] = [read(TESTS), read(SETTINGS)];
    if (savedTests === undefined || savedSettings === undefined) return false;
    return change((s) => {
      if (savedTests !== null) s.setItem(TESTS, savedTests);
      else if (savedSettings !== null) s.setItem(SETTINGS, savedSettings);
      else {
        s.setItem(SETTINGS, JSON.stringify({ format: FORMAT }));
        s.removeItem(SETTINGS);
      }
    });
  }

  return {
    tests,
    test: (number: number) => tests().find((t) => t.number === number),
    saveTest,
    settings,
    saveSettings,
    browserId,
    deleteAll,
    canSave,
  };
}

// Private state pages show made-up tests. They put this on the page, so their tests stay in memory and never mix with real ones.
export const madeUpStore = (tests: unknown[]) => (tests.length ? { [TESTS]: JSON.stringify({ format: 1, tests }) } : {});
declare global {
  interface Window {
    madeUpStore?: Store;
  }
}

// The history in this student's browser
export const browserHistory = (majors: { id: string }[]) =>
  openHistory({
    storage: () => window.madeUpStore ?? window.localStorage,
    now: () => new Date(),
    newId: () => crypto.randomUUID(),
    majors,
  });
