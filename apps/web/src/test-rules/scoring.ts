// Scores saved tests. The rules are in docs/spec.md, under "Test rules", and shouldn't change without a new simulation run.
// The browser, the server and the simulation share this file, so it uses only what it's given: no screen, storage or clock.
import { FIELDS, TYPES } from '../../../../schema/shared.ts';

export type Major = {
  id: string;
  field: string;
  interestTypes: string[];
  inTheTest: boolean;
};
export type Round = { a: string; b: string; pick: 'a' | 'b'; ms: number };
export type Count = { picks: number; showings: number };
export type InterestCode = {
  letters: string[];
  tossUp: boolean;
  types: Record<string, Count>;
}; // the toss-up is always the third letter
export type Summary = { twice: boolean; majors: string[] }; // twice: each was picked at least twice

export const picked = (r: Round) => (r.pick === 'a' ? r.a : r.b);
export const passed = (r: Round) => (r.pick === 'a' ? r.b : r.a);

// Compares two pick rates without rounding them
const higherRate = (x: Count, y: Count) => y.picks * x.showings - x.picks * y.showings;
const add = (map: Map<string, number>, key: string) => map.set(key, (map.get(key) ?? 0) + 1);

export function scoringFor(majors: Major[]) {
  const catalog = new Map(majors.map((m) => [m.id, m]));
  const major = (id: string) => {
    const m = catalog.get(id);
    if (!m) throw new Error(`There’s no major with the ID ${id}`);
    return m;
  };
  const typesOf = (id: string) => major(id).interestTypes;

  function interestCode(rounds: Round[]): InterestCode {
    const types: Record<string, Count> = Object.fromEntries(TYPES.map((t) => [t, { picks: 0, showings: 0 }]));
    for (const r of rounds) {
      for (const id of [r.a, r.b]) for (const t of typesOf(id)) types[t].showings++;
      for (const t of typesOf(picked(r))) types[t].picks++;
    }
    // How many picked majors have each type as their main letter. Each major counts once, however often it was picked.
    const main = new Map<string, number>();
    for (const id of new Set(rounds.map(picked))) add(main, typesOf(id)[0]);
    // The sort keeps R, I, A, S, E, C order when everything else is tied
    const ranked = TYPES.filter((t) => types[t].picks > 0).sort(
      (x, y) => higherRate(types[x], types[y]) || types[y].picks - types[x].picks || (main.get(y) ?? 0) - (main.get(x) ?? 0),
    );
    const [third, fourth] = [types[ranked[2]], types[ranked[3]]];
    const tossUp = !!fourth && (fourth.picks + 1) * third.showings >= third.picks * fourth.showings;
    return { letters: ranked.slice(0, 3), tossUp, types };
  }

  // For each letter of the combined code: how many tests have it in their own code, and whether it's Stable
  function stableLetters(tests: Round[][]) {
    const { letters, tossUp } = interestCode(tests.flat());
    const codes = tests.map((t) => interestCode(t).letters);
    return letters.map((letter, place) => {
      const count = codes.filter((c) => c.includes(letter)).length;
      const stable = tests.length >= 3 && count * 4 >= tests.length * 3 && !(tossUp && place === 2);
      return { letter, tests: count, stable };
    });
  }

  // Every field that came up, in field-list order: most picks, then higher pick rate, then the app's field order
  function fieldList(rounds: Round[]) {
    const fields = new Map<string, Count & { field: string; majors: Set<string> }>();
    const at = (id: string) => {
      const { field } = major(id);
      if (!fields.has(field)) fields.set(field, { field, picks: 0, showings: 0, majors: new Set() });
      return fields.get(field)!;
    };
    for (const r of rounds) {
      for (const id of [r.a, r.b]) at(id).showings++;
      at(picked(r)).picks++;
      at(picked(r)).majors.add(picked(r));
    }
    return [...fields.values()]
      .sort((x, y) => y.picks - x.picks || higherRate(x, y) || FIELDS.indexOf(x.field) - FIELDS.indexOf(y.field))
      .map(({ majors, ...f }) => ({ ...f, majorsPicked: majors.size }));
  }

  // The fields that stand out, two at most
  const standoutFields = (rounds: Round[]) =>
    fieldList(rounds)
      .filter((f) => f.picks >= 3 && f.picks * 5 >= rounds.length && f.picks * 2 > f.showings && f.majorsPicked >= 2)
      .slice(0, 2)
      .map((f) => f.field);

  // Every major picked: most picks, then the one picked most recently
  function majorsPicked(rounds: Round[]) {
    const picks = new Map<string, number>();
    for (const r of rounds.slice().reverse()) add(picks, picked(r)); // newest first, and the sort keeps that order for ties
    return [...picks].map(([major, picks]) => ({ major, picks })).sort((x, y) => y.picks - x.picks);
  }

  const summarize = (inOrder: { major: string; picks: number }[]): Summary => {
    const twice = inOrder.filter((m) => m.picks >= 2);
    return {
      twice: twice.length > 0,
      majors: (twice.length ? twice : inOrder).slice(0, 3).map((m) => m.major),
    };
  };
  // The majors named in the summary sentence, on Test result and on My results
  const summary = (rounds: Round[]) => summarize(majorsPicked(rounds));
  const combinedSummary = (tests: Round[][]) => summarize(ranking(tests.flat()));

  // Every major picked, highest Bradley–Terry rating first. Beating a strong major counts for more.
  function ranking(rounds: Round[]) {
    const place = new Map<string, number>();
    for (const r of rounds) for (const id of [r.a, r.b]) if (!place.has(id)) place.set(id, place.size);
    const pairs = rounds.map((r) => [place.get(r.a)!, place.get(r.b)!]);
    const picks = majorsPicked(rounds);
    const wins = new Float64Array(place.size);
    for (const m of picks) wins[place.get(m.major)!] = m.picks;
    let ratings = new Float64Array(place.size).fill(1);
    for (let changed = true; changed;) {
      // One pretend win and one pretend loss against an average major rated 1
      const sums = ratings.map((x) => 2 / (x + 1));
      for (const [a, b] of pairs) {
        const share = 1 / (ratings[a] + ratings[b]);
        sums[a] += share;
        sums[b] += share;
      }
      const next = ratings.map((_, i) => (wins[i] + 1) / sums[i]);
      changed = next.some((x, i) => Math.abs(x - ratings[i]) > ratings[i] / 1e6);
      ratings = next;
    }
    const four = (x: number) => Math.round(x * 1e4);
    // Already in order of picks, then the most recent, so the sort keeps that for ratings that match to four decimals
    return picks.map((m) => ({ ...m, rating: ratings[place.get(m.major)!] })).sort((x, y) => four(y.rating) - four(x.rating));
  }

  // "Beat N majors in a row": each picked major's longest run of wins in one test
  function longestRuns(test: Round[]) {
    const longest = new Map<string, number>();
    let last = '',
      run = 0;
    for (const id of test.map(picked)) {
      run = id === last ? run + 1 : 1;
      last = id;
      longest.set(id, Math.max(run, longest.get(id) ?? 0));
    }
    return longest;
  }

  // "Your top majors", with how many tests each was picked in and its longest run in any one of them
  function topMajors(tests: Round[][]) {
    const runs = tests.map(longestRuns);
    return ranking(tests.flat())
      .slice(0, 5)
      .map((m) => {
        const own = runs.flatMap((r) => r.get(m.major) ?? []);
        return { ...m, tests: own.length, longestRun: Math.max(...own) };
      });
  }

  // "Recent picks": the newest test's majors, most picked first, then the test before it, and so on. Each major shows once,
  // with the picks and the run from the test that earned its place. Tests come in oldest first.
  function recentPicks(tests: { number: number; rounds: Round[] }[], most: number) {
    const shown = new Map<string, { major: string; test: number; picks: number; longestRun: number }>();
    for (const t of tests.slice().reverse()) {
      if (shown.size >= most) break;
      const runs = longestRuns(t.rounds);
      for (const m of majorsPicked(t.rounds))
        if (!shown.has(m.major))
          shown.set(m.major, {
            ...m,
            test: t.number,
            longestRun: runs.get(m.major)!,
          });
    }
    return [...shown.values()].slice(0, most);
  }

  // The middle decision time in one test
  function medianTime(test: Round[]) {
    const times = test.map((r) => r.ms).sort((x, y) => x - y);
    const half = times.length >> 1;
    return times.length % 2 ? times[half] : (times[half - 1] + times[half]) / 2;
  }

  // Majors passed on after more than 1.4 times the middle time in that test. Whole numbers keep exactly 1.4 from counting.
  function closeCalls(test: Round[]) {
    const limit = medianTime(test) * 14;
    return test.flatMap((r, round) => (r.ms * 10 > limit ? [{ round, major: passed(r) }] : []));
  }

  // A major's page uses the latest test after one or two tests, then every test from the third on
  const testsForMajorPage = <T>(tests: T[]) => (tests.length < 3 ? tests.slice(-1) : tests);

  // The student's shape on an interest map, from 0 at the center to 1 at the edge. A type that never came up sits halfway.
  const shape = (rounds: Round[]): Record<string, number> =>
    Object.fromEntries(Object.entries(interestCode(rounds).types).map(([t, c]) => [t, c.showings ? c.picks / c.showings : 0.5]));

  // The majors that get a "strong fit" ring
  const strongFits = (letters: string[]) => majors.filter((m) => m.interestTypes.every((t) => letters.includes(t))).map((m) => m.id);

  // Whether to show the note about too few fields. Switched-off majors don't count, because they never come up.
  const tooFewFields = (fields: string[]) => {
    const canComeUp = majors.filter((m) => m.inTheTest && fields.includes(m.field));
    return TYPES.some((t) => canComeUp.filter((m) => m.interestTypes.includes(t)).length < 5);
  };

  return {
    interestCode, stableLetters, fieldList, standoutFields, majorsPicked, summary, combinedSummary, ranking, longestRuns,
    topMajors, recentPicks, medianTime, closeCalls, testsForMajorPage, shape, strongFits, tooFewFields,
  }; // prettier-ignore
}
