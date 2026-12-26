import { z } from 'zod';
import { text, id, link, percent } from './shared.ts';
const TERRITORIES = ['PR', 'GU', 'VI', 'AS', 'MP', 'FM', 'MH', 'PW'];
const STATES =
  'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(
    ' ',
  );
const collegeId = z.string().regex(/^\d{6}$/, 'isn’t a federal college ID');
export const college = z
  .strictObject({
    id: collegeId,
    name: text,
    city: text,
    state: z.enum([...STATES, ...TERRITORIES], 'isn’t a state or territory'),
    position: z.strictObject({ latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180) }).optional(),
    type: z.enum(['public', 'private-nonprofit', 'private-for-profit']),
    size: z.enum(['under-1000', '1000-4999', '5000-9999', '10000-19999', '20000-plus', 'not-reported']),
    admissionRate: percent.optional(),
    openAdmission: z.union([z.boolean(), z.literal('not-reported')]),
    website: link.optional(),
    stillOpen: z.boolean(),
  })
  .refine((c) => TERRITORIES.includes(c.state) || c.position, { path: ['position'], message: 'is missing' });
export const colleges = z.strictObject({
  sources: z.strictObject({ directory: id, admissions: id, stillOpen: id }),
  colleges: z.array(college).min(1),
});
export const majorColleges = z.strictObject({
  source: id,
  colleges: z
    .array(
      z.strictObject({
        college: collegeId,
        graduates: z
          .union([z.int().nonnegative(), z.literal('withheld')])
          .refine((v) => v !== 0, 'has to be a number above 0, or "withheld"'),
      }),
    )
    .min(1),
});
export const outcomeGroup = z
  .strictObject({ id, from: z.enum(['college-scorecard', 'new-york-fed']), officialName: text, nameInSentence: text })
  .refine((g) => g.id.startsWith(g.from === 'new-york-fed' ? 'nyfed-' : 'scorecard-'), {
    path: ['id'],
    message: 'doesn’t match where the group comes from',
  });
export const outcomeFigures = z.strictObject({
  sources: z.strictObject({ collegeScorecard: id, newYorkFed: id }),
  whoWasCounted: z.strictObject({ pay: text, inCollegeJobs: text, graduateDegree: text, unemployment: text }),
  collegeScorecard: z.array(z.strictObject({ id, pay: z.strictObject({ amount: z.number().positive(), yearsAfter: z.int().positive() }) })),
  newYorkFed: z.array(
    z.strictObject({ id, inCollegeJobs: percent.optional(), graduateDegree: percent.optional(), unemployment: percent.optional() }),
  ),
});
export const usMap = z.partialRecord(z.enum(STATES), text); // one outline per state, as an SVG path
