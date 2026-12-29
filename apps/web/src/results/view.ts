// Works out what Test result and My results say about saved tests. Every code, share, field and rank comes from the shared scoring module; this
// only puts them into words and in order. TestResult.tsx and MyResults.tsx draw it.
import { app } from '../app-words.ts';
import type { SavedTest } from '../history.ts';
import type { testRules } from '../test-rules/index.ts';
import type { Count, InterestCode, Round, Summary } from '../test-rules/scoring.ts';
import { listOf, startCase } from '../words.ts';
import { mine, say } from './words.ts';

export type InterestType = { name: string; definition: string; shortPhrase: string };
/** Names by ID, and each interest type by its letter */
export type Names = { fields: Record<string, string>; types: Record<string, InterestType> };
type Major = { id: string; name: string; nameInSentence: string; hasGuide: boolean };
type Asked = {
  /** Every saved test, oldest first */
  tests: SavedTest[];
  majors: Major[];
  rules: ReturnType<typeof testRules>;
  names: Names;
};

const SHORT = 15; // picks. A test with fewer is a short one
const UNLOCKS = 3; // tests
const MOST = { picked: 6, explore: 3, recent: 5, fields: 5 };
const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const dayAndYear = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const on = (test: SavedTest) => new Date(test.finished);
const link = (major: string) => `/majors/${major}`;
const seenIn = (rounds: Round[]) => new Set(rounds.flatMap((r) => [r.a, r.b])).size;
const picksAndSeen = (rounds: Round[]) => `${app('results.picks', { number: rounds.length })}, ${app('results.seen', { number: seenIn(rounds) })}`;
/** “Beat 4 majors in a row”. One win isn't a run. */
const beat = (run: number) => (run > 1 ? app('lens.beatMany', { number: run }) : undefined);

/** “Hands-on work and figuring things out”, from the first two letters. Every pick adds two types, so there are always two. */
const headline = ([first, second]: string[], types: Names['types']) => startCase(app('results.themes', { first: types[first].shortPhrase, second: types[second].shortPhrase }));

const letters = ({ letters, tossUp }: InterestCode, types: Names['types']) =>
  letters.map((letter, i) => ({ letter, name: types[letter].name, gloss: types[letter].definition, tossUp: tossUp && i === 2 }));

/** One bar for each type that came up, strongest first. The code's own letters keep the code's order. */
function lean(rounds: Round[], code: InterestCode, { rules, names }: Asked) {
  const shares = rules.shape(rounds);
  const place = (type: string) => (code.letters.includes(type) ? code.letters.indexOf(type) : code.letters.length);
  return Object.entries(code.types as Record<string, Count>)
    .filter(([, c]) => c.showings)
    .sort(([x, a], [y, b]) => shares[y] - shares[x] || place(x) - place(y) || b.picks - a.picks)
    .map(([type]) => ({ label: names.types[type].name, value: Math.round(shares[type] * 100), top: code.letters.includes(type) }));
}

/** Early, clearer or sharp, by the number of tests, and what comes after it */
const eye = (tests: number, more: string) => {
  const level = tests >= 4 ? 3 : tests >= 2 ? 2 : 1;
  return { level: level as 1 | 2 | 3, read: app(['results.early', 'results.clearer', 'results.sharp'][level - 1]), text: more };
};
const testsIn = (number: number, more?: string) => [app('results.testsIn', { number }), more].filter(Boolean).join(' ');
const cameBack = (majors: string[]) => app('results.cameBack', { majors: listOf(majors) });
const fewFields = (asked: Asked, fields: string[]) => (asked.rules.tooFewFields(fields) ? app('results.fewFields') : undefined);
const find = (majors: Major[]) => {
  const byId = new Map(majors.map((m) => [m.id, m]));
  return (id: string) => byId.get(id)!;
};

export function testResultView(test: SavedTest, asked: Asked) {
  const { tests, rules, names } = asked;
  const { rounds, setup } = test;
  const major = find(asked.majors);
  const code = rules.interestCode(rounds);
  const runs = rules.longestRuns(rounds);
  const most = rules.majorsPicked(rounds);
  const fields = rules.fieldList(rounds);
  const explore = most.slice(0, MOST.explore).map((m) => major(m.major));
  const total = tests.length;
  const after =
    total === 1 ? (rounds.length < SHORT ? say('shortFirst', { number: rounds.length }) : say('firstLook')) : testsIn(total, total < UNLOCKS ? app('unlock.one') : say('seeCombined'));

  return {
    back: total === 1 ? app('common.myResults') : say('allResults', { number: total }),
    meta: [dayAndYear.format(on(test)), picksAndSeen(rounds), setup.fields.length === Object.keys(names.fields).length ? app('results.allFields') : app('common.fields', { number: setup.fields.length })],
    pointTo: say('pointTo'),
    headline: headline(code.letters, names.types),
    summary: leaned(rules.summary(rounds), rules.standoutFields(rounds)),
    codeIntro: say(code.letters.length === 3 ? 'codeThree' : 'codeFewer'),
    letters: letters(code, names.types),
    fewFields: fewFields(asked, setup.fields),
    eye: eye(total, after),
    lean: lean(rounds, code, asked),
    leanNote: app('results.neutral'),
    picked: most.slice(0, MOST.picked).map((m) => ({ name: major(m.major).name, href: link(m.major), detail: beat(runs.get(m.major)!), count: app('picks.times', { number: m.picks }) })),
    fields: fields
      .filter((f) => f.picks)
      .map((f) => ({ field: names.fields[f.field], picked: f.picks, shown: f.showings, label: f.picks === 1 && f.showings === 1 ? say('seenOnce') : undefined })),
    unpicked: fields.filter((f) => !f.picks).map((f) => names.fields[f.field]).join('; '), // prettier-ignore
    explore: explore.map((m) => ({ name: m.name, href: link(m.id), line: app(m.hasGuide ? 'map.read' : 'map.see') })),
    exploreText: explore.some((m) => m.hasGuide) ? say('exploreText') : undefined,
  };

  /** The fields that stand out, then the majors the student kept picking. With no major picked twice, one sentence takes the place of both. */
  function leaned({ twice, majors }: Summary, stand: string[]) {
    const inText = majors.map((id) => major(id).nameInSentence);
    if (!twice) return say('pickedOnce', { majors: listOf(inText) });
    const [field, both] = stand.map((f) => names.fields[f]);
    return [both ? app('results.twoFields', { fields: `${field}; ${both}` }) : field && app('results.oneField', { field }), cameBack(inText)].filter(Boolean).join(' ');
  }
}

/** Whether to show “Combined results unlocked”: the newest of exactly three tests, unless the student has seen the note */
export const showsUnlock = (test: SavedTest, tests: SavedTest[], seen: boolean) => tests.length === UNLOCKS && tests.at(-1)!.number === test.number && !seen;

/** One card for each saved test, newest first */
export function historyView({ tests, rules, names, majors }: Asked) {
  const major = find(majors);
  return tests
    .map((test, i) => {
      const code = rules.interestCode(test.rounds);
      const [{ major: most }] = rules.majorsPicked(test.rounds);
      return {
        number: test.number,
        date: day.format(on(test)),
        latest: i === tests.length - 1,
        headline: headline(code.letters, names.types),
        pickedMost: major(most).name,
        pickedHref: link(most),
        stats: picksAndSeen(test.rounds),
        code: code.letters.join(''),
        toss: code.tossUp ? [2] : [],
        href: `/my-results/test-${test.number}`,
      };
    })
    .reverse();
}

/** The combined card. Nothing before the third test. */
export function combinedView(asked: Asked) {
  const { tests, rules, names } = asked;
  if (tests.length < UNLOCKS) return undefined;
  const major = find(asked.majors);
  const number = tests.length;
  const each = tests.map((t) => t.rounds);
  const all = each.flat();
  const code = rules.interestCode(all);
  const stable = rules.stableLetters(each);
  const newest = tests.slice().reverse();
  const perTest = newest.map((t) => new Map(rules.fieldList(t.rounds).map((f) => [f.field, { picked: f.picks, shown: f.showings }])));
  const [field, both] = rules.standoutFields(all).map((f) => names.fields[f]);
  const kept = rules.combinedSummary(each);
  const keptNames = kept.majors.map((id) => major(id).nameInSentence);
  const [first, last] = [on(tests[0]), on(tests.at(-1)!)];
  const sameYear = first.getFullYear() === last.getFullYear();
  const lastDay = dayAndYear.format(last);
  // “Dec 20, 2026” when every test was on one day
  const dates = dayAndYear.format(first) === lastDay ? lastDay : mine('dates', { first: (sameYear ? day : dayAndYear).format(first), last: lastDay });

  return {
    meta: [`${mine('tests', { number })}, ${app('results.picks', { number: all.length })}`, dates],
    pointTo: mine('pointTo'),
    headline: headline(code.letters, names.types),
    // With no major picked twice in all the tests, the sentence about majors is the same one Test result uses
    summary: [
      both ? mine('twoFields', { number, fields: `${field}; ${both}` }) : field && mine('oneField', { number, field }),
      kept.twice ? cameBack(keptNames) : say('pickedOnce', { majors: listOf(keptNames) }),
    ].filter(Boolean).join(' '), // prettier-ignore
    codeIntro: mine(code.letters.length === 3 ? 'codeThree' : 'codeFewer'),
    letters: letters(code, names.types).map((l, i) => ({ ...l, detail: mine('topThree', { count: stable[i].tests, number }), stable: stable[i].stable })),
    fewFields: fewFields(asked, [...new Set(tests.flatMap((t) => t.setup.fields))]),
    eye: eye(number, testsIn(number, stable[0].stable && stable[1].stable ? mine('steady') : undefined)),
    lean: lean(all, code, asked),
    leanNote: mine('neutral'),
    top: rules.topMajors(each).map((m) => ({ name: major(m.major).name, href: link(m.major), detail: [mine('pickedIn', { number: m.tests }), m.longestRun > 1 && `${beat(m.longestRun)}.`].filter(Boolean).join(' ') })),
    recent: rules.recentPicks(tests, MOST.recent).map((m) => ({
      name: major(m.major).name,
      href: link(m.major),
      times: m.picks,
      detail: m.longestRun > 1 ? app('recent.beatIn', { number: m.longestRun, test: m.test, date: day.format(on(tests.find((t) => t.number === m.test)!)) }) : undefined,
    })),
    seen: seenIn(all),
    total: asked.majors.length,
    tests: newest.map((t) => t.number),
    /** Every field that came up, most picked first */
    fields: rules.fieldList(all).map((f) => ({ field: names.fields[f.field], total: `${f.picks}/${f.showings}`, cells: perTest.map((t) => t.get(f.field) ?? null) })),
  };
}
/** How many fields show before “Show all” */
export const FIELDS_FIRST = MOST.fields;
