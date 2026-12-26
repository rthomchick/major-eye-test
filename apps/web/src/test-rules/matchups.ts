// Chooses the majors in a test. The rules are in docs/spec.md, under "Test rules", and shouldn't change without a new simulation run.
// Nothing here changes a state: each pick gives back a new one, and Undo goes back to the one before.
import { passed, picked, type Major, type Round, type scoringFor } from './scoring.ts';

// Why a major came up. "around" means nothing new was left, so it came around again.
export type Kind = 'playoff' | 'repeat favorite' | 'close call' | 'wildcard' | 'different' | 'cousin' | 'favorite' | 'around';
export type Arrival = { round: number; kind: Kind; major: string; choices: string[] }; // choices: every major the rule allowed
export type TestState = {
  a?: string; // the majors in the two lenses, until the test is over
  b?: string;
  streak: number; // wins in a row for the major that stayed
  rounds: Round[]; // every pick so far. These are what's saved.
  arrivals: Arrival[];
  turn: number; // how many turns have been taken: something different, a close cousin, a favorite, and around again
  out: string[]; // majors that won five in a row
  over?: 'last-round' | 'no-majors' | 'student';
  before?: TestState; // for Undo
  test: Test;
};
// "random" gives the number, from 0 up to 1, for each arrival: 0 for the first major, 1 for the second, and so on
type Options = { saved: Round[][]; rounds: number | 'until-done'; fields: string[]; random: (arrival: number) => number };
// What's settled when the test starts
type Test = Options & {
  inFields: Major[]; // the majors that can come up, in catalog order
  past: Round[]; // every saved round, oldest first
  testsSeen: Map<string, number>; // how many saved tests each major came up in
  lastSeen: Map<string, number>; // higher is more recent
  lastFaced: Map<string, number>; // the last round each two majors faced each other
  favorites: string[]; // picked in a saved test: fewest tests first, then the higher place in "Your top majors"
  closeCalls: string[]; // not seen since, most recent first
  playoff: string[]; // first to fourth, or empty
  opening: number; // rounds
};

const pair = (x: string, y: string) => (x < y ? `${x} ${y}` : `${y} ${x}`);
const add = (map: Map<string, number>, key: string, by = 1) => map.set(key, (map.get(key) ?? 0) + by);
// In the same round, the major the student passed on counts as seen longer ago
const seenAt = (round: number, wasPicked: boolean) => round * 2 + (wasPicked ? 1 : 0);
// Everything in the list with the lowest value
const lowest = <T>(list: T[], value: (x: T) => number) => {
  const values = list.map(value);
  const low = values.reduce((x, y) => Math.min(x, y), Infinity);
  return list.filter((_, i) => values[i] === low);
};

// Random numbers that are the same every time for the same seed, a whole number
export const numbersFrom = (seed: number) => (index: number) => {
  let x = (seed + Math.imul(index + 1, 0x6d2b79f5)) | 0;
  x = Math.imul(x ^ (x >>> 15), x | 1);
  x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
  return ((x ^ (x >>> 14)) >>> 0) / 2 ** 32;
};

export function matchupsFor(majors: Major[], scoring: ReturnType<typeof scoringFor>) {
  const catalog = new Map(majors.map((m) => [m.id, m]));
  const get = (id: string) => catalog.get(id)!;

  function startTest(options: Options): TestState {
    const { saved, rounds, fields } = options;
    const past = saved.flat();
    const inFields = majors.filter((m) => m.inTheTest && fields.includes(m.field));
    const allowed = new Set(inFields.map((m) => m.id));
    const testsSeen = new Map<string, number>();
    for (const t of saved) for (const id of new Set(t.flatMap((r) => [r.a, r.b]))) add(testsSeen, id);
    const lastSeen = new Map<string, number>();
    const lastFaced = new Map<string, number>();
    past.forEach((r, i) => {
      lastSeen.set(passed(r), seenAt(i, false)).set(picked(r), seenAt(i, true));
      lastFaced.set(pair(r.a, r.b), i);
    });

    const ranked = scoring.ranking(past).map((m) => m.major);
    const favorites = ranked.slice().sort((x, y) => testsSeen.get(x)! - testsSeen.get(y)!); // keeps the ranking's order for ties

    const closeCalls: string[] = [];
    let first = 0;
    for (const t of saved) {
      for (const c of scoring.closeCalls(t)) if (lastSeen.get(c.major) === seenAt(first + c.round, false)) closeCalls.unshift(c.major);
      first += t.length;
    }

    const playoff: string[] = [];
    if (saved.length >= 2 && rounds !== 'until-done' && rounds >= 15)
      for (const id of ranked)
        if (playoff.length < 4 && allowed.has(id) && !playoff.some((p) => lastFaced.has(pair(p, id)))) playoff.push(id);
    if (playoff.length < 4) playoff.length = 0;

    // 35% of the rounds, with halves rounded up. Whole numbers keep 35% exact.
    const opening = past.length >= 15 ? 0 : rounds === 'until-done' ? 9 : Math.floor((rounds * 35 + 50) / 100);
    const test = { ...options, inFields, past, testsSeen, lastSeen, lastFaced, favorites, closeCalls, playoff, opening };
    return deal({ streak: 0, rounds: [], arrivals: [], turn: 0, out: [], test });
  }

  // Every major the rules allow for the next arrival, and why. "facing" is the major it will face, if that's known yet.
  // "wonFive" is the major that just left after five wins in a row.
  function nextArrival(state: TestState, facing?: string, wonFive?: string): { kind: Kind; choices: string[]; turn: number } | undefined {
    const { test, out } = state;
    const round = state.rounds.length + 1;
    const number = state.arrivals.length + 1;
    const shown = new Set(state.arrivals.map((x) => x.major));
    const facedNow = new Set(state.rounds.map((r) => pair(r.a, r.b)));
    let { turn } = state;
    const found = (kind: Kind, choices: string[]) => ({ kind, choices, turn });

    // 1. Playoff: fourth and third, then second, then first
    const playoffRound = test.playoff.length && round - (test.rounds as number) + 3; // 1, 2 or 3
    if (playoffRound > 0) return found('playoff', [test.playoff[playoffRound === 1 ? (facing ? 2 : 3) : 3 - playoffRound]]);

    // Always true: in the chosen fields, still in the test, and not saved for the playoff
    const free = test.inFields.filter((m) => m.id !== facing && !out.includes(m.id) && !test.playoff.includes(m.id));
    const freeNow = (id: string) => !facing || !facedNow.has(pair(facing, id));
    const freeBefore = (id: string) => !facing || !test.lastFaced.has(pair(facing, id));
    const fresh = free.filter((m) => !shown.has(m.id) && !test.testsSeen.has(m.id));
    const ids = (list: Major[]) => list.map((m) => m.id);

    // 2. Repeat or wildcard, from the second test on. A playoff stands in for the first four repeats.
    if (test.saved.length && number % 5 === 0 && !(test.playoff.length && number <= 20)) {
      const canRepeat = (id: string) => free.some((m) => m.id === id) && !shown.has(id) && freeNow(id) && freeBefore(id);
      const closeCall = number % 10 === 0 && test.closeCalls.find(canRepeat);
      if (closeCall) return found('close call', [closeCall]);
      const favorite = test.favorites.find(canRepeat);
      if (favorite) return found('repeat favorite', [favorite]);
    }
    if (test.saved.length && number % 10 === 8 && fresh.length) return found('wildcard', ids(fresh));

    // 3 and 4. The opening, then turns
    if (fresh.length) {
      if (round > test.opening) {
        const kind = (['different', 'cousin', 'favorite'] as const)[turn++ % 3];
        const choices = kind === 'cousin' ? cousins(fresh, wonFive ?? facing) : kind === 'favorite' ? likely(state, fresh) : [];
        if (choices.length) return found(kind, ids(choices));
      }
      return found('different', ids(different(test, fresh, shown)));
    }

    // 5. Nothing new left: the major seen longest ago. If the winner has faced them all, the one it faced longest ago.
    const now = new Map<string, number>();
    state.rounds.forEach((r, i) =>
      now.set(passed(r), seenAt(test.past.length + i, false)).set(picked(r), seenAt(test.past.length + i, true)),
    );
    const left = ids(free).filter(freeNow);
    const notFaced = left.filter(freeBefore);
    const choices = notFaced.length
      ? lowest(notFaced, (id) => now.get(id) ?? test.lastSeen.get(id) ?? Infinity)
      : lowest(left, (id) => test.lastFaced.get(pair(facing!, id))!);
    return choices.length ? found('around', choices) : undefined;
  }

  // From the field seen least, the majors whose two types were seen least. Each major counts once for every test it came up in.
  function different(test: Test, fresh: Major[], shown: Set<string>) {
    const fields = new Map<string, number>();
    const types = new Map<string, number>();
    const count = (id: string, tests: number) => {
      add(fields, get(id).field, tests);
      for (const t of get(id).interestTypes) add(types, t, tests);
    };
    test.testsSeen.forEach((tests, id) => count(id, tests));
    shown.forEach((id) => count(id, 1));
    return lowest(
      lowest(fresh, (m) => fields.get(m.field) ?? 0),
      (m) => m.interestTypes.reduce((sum, t) => sum + (types.get(t) ?? 0), 0),
    );
  }

  // In the same field as the winner, sharing at least one type with it
  function cousins(fresh: Major[], winner?: string) {
    if (!winner) return [];
    const { field, interestTypes } = get(winner);
    return fresh.filter((m) => m.field === field && m.interestTypes.some((t) => interestTypes.includes(t)));
  }

  // Both types in the student's code so far, in one of the three fields they've picked most. If there are none, any field.
  function likely({ test, rounds }: TestState, fresh: Major[]) {
    const soFar = [...test.past, ...rounds];
    const { letters } = scoring.interestCode(soFar);
    const fits = fresh.filter((m) => m.interestTypes.every((t) => letters.includes(t)));
    const top = scoring.fieldList(soFar).filter((f) => f.picks > 0).slice(0, 3); // prettier-ignore
    const inTop = fits.filter((m) => top.some((f) => f.field === m.field));
    return inTop.length ? inTop : fits;
  }

  function arrive(state: TestState, facing?: string, wonFive?: string): TestState | undefined {
    const next = nextArrival(state, facing, wonFive);
    if (!next) return undefined;
    const { kind, choices, turn } = next;
    const major = choices[Math.floor(state.test.random(state.arrivals.length) * choices.length)];
    return { ...state, turn, arrivals: [...state.arrivals, { round: state.rounds.length + 1, kind, major, choices }] };
  }
  const newest = (state: TestState) => state.arrivals[state.arrivals.length - 1].major;

  // Fills the lenses for the next round. A lens that already holds a major keeps it.
  function deal(state: TestState, wonFive?: string): TestState {
    const over = (why: TestState['over']): TestState => ({ ...state, a: undefined, b: undefined, over: why });
    const { rounds, playoff } = state.test;
    if (state.rounds.length === rounds) return over('last-round');
    const startsPlayoff = playoff.length > 0 && state.rounds.length === (rounds as number) - 3;
    let { a, b } = startsPlayoff ? {} : (state as { a?: string; b?: string });
    let next: TestState | undefined = startsPlayoff ? { ...state, streak: 0 } : state;
    if (!a && !b) {
      next = arrive(next, undefined, wonFive);
      if (!next) return over('no-majors');
      a = newest(next);
    }
    next = arrive(next, a ?? b, wonFive);
    if (!next) return over('no-majors');
    return { ...next, a: a ?? newest(next), b: b ?? newest(next) };
  }

  // The student picks a lens. ms is how long it took.
  function pick(state: TestState, side: 'a' | 'b', ms: number): TestState {
    if (state.over) return state;
    const { a, b } = state as { a: string; b: string };
    const won = side === 'a' ? a : b;
    const last = state.rounds[state.rounds.length - 1];
    const streak = last && state.streak && picked(last) === won ? state.streak + 1 : 1;
    const next = { ...state, before: state, rounds: [...state.rounds, { a, b, pick: side, ms }] };
    if (streak === 5) return deal({ ...next, a: undefined, b: undefined, streak: 0, out: [...state.out, won] }, won);
    return deal({ ...next, streak, a: side === 'a' ? a : undefined, b: side === 'b' ? b : undefined });
  }

  // Goes back to how everything was before the last pick. In round 1 there's nothing to undo.
  const undo = (state: TestState) => state.before ?? state;

  // The student presses See my results, which needs at least three picks
  const stop = (state: TestState): TestState =>
    state.over || state.rounds.length < 3 ? state : { ...state, a: undefined, b: undefined, over: 'student', before: state };

  return { startTest, pick, undo, stop };
}
