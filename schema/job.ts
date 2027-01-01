import { z } from 'zod';
import { text, id, sourced, stamp, percent } from './shared.ts';
const blsCode = z.string().regex(/^\d\d-\d{4}$/, 'isn’t a BLS code');
export const job = z.strictObject({
  blsCode,
  name: text,
  description: sourced,
  howToStart: sourced.optional(),
  license: sourced,
  mostlySelfEmployed: z.boolean(),
  artOrDesign: z.boolean(),
  signOff: stamp.optional(),
  typoFix: stamp.optional(),
});
const money = z.strictObject({ amount: z.number().positive(), moreThan: z.literal(true).optional() });
export const jobFigures = z
  .strictObject({
    id,
    blsCode,
    blsName: text,
    pay: z
      .strictObject({ per: z.enum(['year', 'hour']), median: money, low: money.optional(), high: money.optional() })
      .refine((p) => !p.low === !p.high, 'has only one end of the range')
      .refine(
        (p) => !p.low || !p.high || (p.low.amount <= p.median.amount && p.median.amount <= p.high.amount),
        'has a median outside the range',
      ),
    degreeToStart: text,
    growth: z.number(),
    openings: z.int().nonnegative(),
    jobsToday: z.int().positive(),
    aiRating: z.enum(['Low', 'Moderate', 'High', 'Very high']).optional(),
    whoHires: z
      .array(z.strictObject({ employer: text, share: percent }))
      .min(1)
      .max(3)
      .refine((a) => a.every((x, i) => !i || a[i - 1].share >= x.share), 'isn’t largest first')
      .optional(),
    /** BLS has the job only as part of a wider group, so its figures are the group's */
    wideGroup: z.literal(true).optional(),
    sources: z.strictObject({ pay: id, outlook: id, aiRating: id.optional(), whoHires: id.optional() }),
  })
  .refine((f) => !f.wideGroup || (!f.pay.low && !f.pay.high && !f.whoHires), 'is part of a wider group, so it can’t have a pay range or employers');
export const employerName = z.strictObject({ blsName: text, name: text });
export const comparisons = z.strictObject({
  allJobs: z.strictObject({
    growth: z.number(),
    yearlyPay: z.number().positive(),
    hourlyPay: z.number().positive(),
    sources: z.strictObject({ pay: id, outlook: id }),
  }),
  allRecentGraduates: z.strictObject({ unemployment: percent, source: id }),
});
