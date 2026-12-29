// Records the app keeps. They aren't files: saved tests and settings stay in the student's browser, feedback notes go in the server's table.
import { z } from 'zod';
import { FIELDS, id } from './shared.ts';
export const FORMAT = 1; // go up by one when the saved format changes, and keep reading the old one
const time = z.iso.datetime('isn’t a full date and time');
const fields = z
  .array(z.enum(FIELDS))
  .min(1)
  .refine((a) => new Set(a).size === a.length, 'has a field twice');
const testerCode = z.string().regex(/^[A-Za-z0-9_-]{1,24}$/, 'can only use letters, numbers, hyphens and underscores');

const round = z
  .strictObject({ a: id, b: id, pick: z.enum(['a', 'b']), ms: z.int().nonnegative() })
  .refine((r) => r.a !== r.b, 'has the same major in both lenses');
export const savedTest = z
  .strictObject({
    number: z.int().positive(), // the test's only ID, used in its address
    finished: time,
    setup: z.strictObject({ rounds: z.union([z.int().positive(), z.literal('until-done')]), fields, showDescriptions: z.boolean() }),
    rounds: z.array(round).min(3, 'has fewer than 3 picks'),
  })
  .refine((t) => t.setup.rounds === 'until-done' || t.rounds.length <= t.setup.rounds, 'has more picks than rounds');

// A damaged test is skipped and the rest are kept.
export function readTests(raw: string | null) {
  let saved: any;
  try {
    saved = JSON.parse(raw ?? 'null');
  } catch {
    return [];
  }
  return saved?.format === FORMAT && Array.isArray(saved.tests) ? saved.tests.filter((t: unknown) => savedTest.safeParse(t).success) : [];
}
// The highest number in use, counting damaged tests whose number can still be read
export function lastNumber(raw: string | null): number {
  try {
    const { tests } = JSON.parse(raw ?? 'null');
    return Math.max(0, ...tests.map((t: any) => t?.number).filter((n: any) => Number.isSafeInteger(n) && n < Number.MAX_SAFE_INTEGER));
  } catch {
    return 0;
  }
}
// Numbers never go back, and only the newest 50 tests are kept.
export const addTest = (tests: any[], test: any, last = 0) =>
  [...tests, { ...test, number: Math.max(last, ...tests.map((t) => t.number)) + 1 }].slice(-50);

const settings: Record<string, [any, any]> = {
  rounds: [z.union([z.literal(15), z.literal(25), z.literal(40), z.literal('until-done')]), 25],
  fields: [fields, FIELDS],
  showDescriptions: [z.boolean(), true],
  route: [z.enum(['high-school', 'community-college']), 'high-school'],
  unlockSeen: [z.boolean(), false],
  testerCode: [testerCode, undefined],
  browserId: [z.uuid(), undefined],
};
// Each missing or damaged setting falls back by itself. With no browserId, the app makes a new one.
export const readSettings = (saved: any) =>
  Object.fromEntries(
    Object.entries(settings).map(([k, [rule, fallback]]) => {
      const r = rule.safeParse(saved?.[k]);
      return [k, r.success ? r.data : fallback];
    }),
  );

const scale = z.int().min(1, 'has to be 1 to 5').max(5, 'has to be 1 to 5');
const answers = z
  .strictObject({
    closerLook: scale.optional(),
    newMajor: z.enum(['yes', 'no', 'not-sure']).optional(),
    easyToUse: scale.optional(),
    mostUseful: z.enum(['the-test', 'my-results', 'what-its-like', 'who-it-fits', 'careers', 'get-ready', 'not-sure']).optional(),
    recommend: scale.optional(),
    whereNow: z.enum(['high-school', 'community-college', 'four-year-college', 'working-or-break', 'something-else']).optional(),
    // The student's own words, so any character is fine. The rule for the site's text would refuse a lone { or }.
    comment: z
      .string()
      .refine((v) => v.trim().length > 0, 'is empty')
      .refine((v) => [...v].length <= 1500, 'is over 1,500 characters')
      .optional(),
  })
  .refine((a) => Object.keys(a).length > 0, 'has no answers');
const note = {
  id: z.uuid('isn’t a note ID'),
  answers,
  testerCode: testerCode.optional(),
  page: z.enum(['home', 'test', 'test-result', 'my-results', 'browse-majors', 'major', 'how-it-works', 'feedback', 'page-not-found']),
  guide: id.optional(),
  section: z.enum(['what-its-like', 'who-it-fits', 'careers', 'get-ready']).optional(),
  device: z.enum(['phone', 'tablet', 'computer']),
  testsTaken: z.int().nonnegative(),
  interestCode: z
    .string()
    .regex(/^(?!.*(.).*\1)[RIASEC]{2,3}$/, 'isn’t an interest code')
    .optional(),
  browserId: z.uuid('isn’t a browser ID'),
};
const sense = (s: any) =>
  s
    .refine((n: any) => !n.guide || n.page === 'major', { path: ['guide'], message: 'is only for a major’s page' })
    .refine((n: any) => !n.section || n.guide, { path: ['section'], message: 'needs its guide' })
    .refine((n: any) => !n.interestCode || n.testsTaken > 0, { path: ['interestCode'], message: 'can’t be there before the first test' });
export const feedbackSent = sense(z.strictObject(note)); // what the browser sends
export const feedbackNote = sense(z.strictObject({ ...note, sent: time })); // what the server stores; it adds the date itself
