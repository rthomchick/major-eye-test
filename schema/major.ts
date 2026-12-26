import { z } from 'zod';
import { FIELDS, TYPES, text, id, idOrNone, percent } from './shared.ts';
const code = z.string().regex(/^\d\d\.\d{4}$/, 'isn’t a federal code');
export const major = z.strictObject({
  id,
  name: text.refine((v) => !/ and /.test(v), 'uses “and”; names use “&”'),
  nameInSentence: text,
  field: z.enum(FIELDS),
  interestTypes: z
    .array(z.enum(TYPES))
    .length(2, 'needs exactly two')
    .refine((a) => a[0] !== a[1], 'has the same type twice'),
  mathLevel: z.union([z.literal(1), z.literal(2), z.literal(3)], 'has to be 1, 2 or 3'),
  testDescription: text,
  longerDescription: text,
  federalCodes: z.union(
    [z.literal('none'), z.strictObject({ codes2020: z.array(code).min(1), codes2010: z.union([z.literal('none'), z.array(code).min(1)]) })],
    'isn’t a set of federal codes or "none"',
  ),
  usuallyOfferedWithin: z.array(id).min(1).optional(),
  showGrowth: z.boolean().optional(),
  outcomeGroups: z.strictObject({ collegeScorecard: idOrNone, newYorkFed: idOrNone }),
  inTheTest: z.boolean(),
});
// Details that a later stage supplies. Until then the checker lists them as missing, and this looser rule lets the majors through Astro.
export const LATER_DETAILS = ['nameInSentence', 'federalCodes', 'outcomeGroups'] as const;
export const majorFile = major.partial({ nameInSentence: true, federalCodes: true, outcomeGroups: true });
export const majorFigures = z.strictObject({
  id,
  colleges: z.int().positive(),
  graduates: z.record(z.string().regex(/^\d{4}-\d\d$/), z.int().nonnegative()),
  growth: z.number().optional(),
  codesUsed: z.array(code).min(1),
  source: id,
});
export const field = z.strictObject({
  id: z.enum(FIELDS),
  name: text.refine((v) => !/ and /.test(v), 'uses “and”; names use “&”'),
  order: z.int().min(1).max(10),
  stem: z.boolean(),
});
export const interestType = z.strictObject({ id: z.enum(TYPES), name: text, definition: text, shortPhrase: text });
export const sliderPair = z.strictObject({ id, left: text, right: text, notWith: z.array(id).min(1).optional() });
