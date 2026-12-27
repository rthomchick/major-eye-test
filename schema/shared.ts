import { z } from 'zod';
export const FIELDS = ['SCI', 'CMP', 'ENG', 'HLTH', 'BUS', 'SOC', 'HUM', 'ARTS', 'EDU', 'AGR'];
export const TYPES = ['R', 'I', 'A', 'S', 'E', 'C'];
export const JOB_SPOTS = ['median pay', 'low pay', 'high pay', 'growth', 'growth in words', 'openings', 'jobs today', 'AI rating'];
export const APP_SPOTS = [
  'major',
  'majors',
  'field',
  'fields',
  'number',
  'job',
  'group',
  'tests',
  'rounds',
  'code',
  'year',
  'first',
  'second',
  'test',
  'date',
  'address',
];
export const AI_ANSWERS = ['probablyNot', 'dependsSomeShrink', 'dependsRatings', 'tooSoon', 'might'];
const closed = (v: string) => !/[{}]/.test(v.replace(/\{[^{}]+\}/g, ''));
export const spots = (v: string) => [...v.matchAll(/\{([^{}]+)\}/g)].map((m) => m[1]);
export const letters = (v: string) => [...v.matchAll(/\[([a-z])\]/g)].map((m) => m[1]);
export const text = z
  .string()
  .refine((v) => v.trim().length > 0, 'is empty')
  .refine(closed, 'has a curly bracket that isn’t closed');
export const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'isn’t a valid ID');
export const idOrNone = z.union([z.literal('none'), id]);
export const day = z.iso.date('isn’t a full date');
export const link = z.url({ protocol: /^https?$/, error: 'isn’t a full link' });
export const percent = z.number().min(0).max(100);
export const proof = z.strictObject({ source: id, passage: text });
export const proofList = z.array(proof).min(1);
const byLetter = z.record(z.string().regex(/^[a-z]$/), proof);
export const lettersMatch = (v: any, c: any) => {
  const inText = letters(v.text),
    given = Object.keys(v.proof ?? {});
  inText.filter((x) => !given.includes(x)).forEach((x) => c.addIssue({ code: 'custom', message: `[${x}] has no proof` }));
  given.filter((x) => !inText.includes(x)).forEach((x) => c.addIssue({ code: 'custom', message: `proof ${x} isn’t used in the text` }));
};
export const sourced = z
  .strictObject({ text, proof: byLetter.refine((r) => Object.keys(r).length > 0, 'is empty') })
  .superRefine(lettersMatch);
export const advice = z.strictObject({ text, proof: byLetter.optional() }).superRefine(lettersMatch);
export const optionalProof = byLetter.optional();
const mark = z.string().regex(/^[0-9a-f]{12}$/, 'isn’t a fingerprint');
export const stamp = z.strictObject({ name: text, date: day, version: mark });
// A guide's sign-off also covers the major's own photo, if it has one. A typo fix can't, so a new photo always needs a new sign-off.
export const guideSignOff = stamp.extend({ photo: mark.optional() });
// Someone who can sign off guides and jobs. Claude can't be one.
export const reviewer = z.strictObject({ name: text.refine((v) => !/claude/i.test(v), 'can’t be Claude'), added: day });
export const unique = (get: (x: any) => any, what: string) => (list: any[], c: any) => {
  const seen = list.map(get);
  [...new Set(seen.filter((x, i) => seen.indexOf(x) !== i))].forEach((x) =>
    c.addIssue({ code: 'custom', message: `${what} ${x} is listed twice` }),
  );
};
