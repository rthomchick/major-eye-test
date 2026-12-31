// The figure for a marked spot in written text, such as {hydrologist: median pay}, written as students see it.
import { compared, money, signed } from './figures.ts';
import { say } from './words.ts';

/** A job's pay. “More than” marks pay above the government's cap. */
export const jobPay = (amounts: { amount: number; moreThan?: true }, per: 'year' | 'hour') => {
  const pay = money(amounts.amount, per);
  const over = say('payOver', { pay });
  return amounts.moreThan ? over.charAt(0).toLowerCase() + over.slice(1) : pay;
};

/** Undefined if there's no such spot, or no figures for the job. `f` is one job's figures, and `comparisons` has all U.S. jobs. */
export function spotValue(name: string, f: any, comparisons: any): string | undefined {
  const values: Record<string, () => string> = {
    'median pay': () => jobPay(f.pay.median, f.pay.per),
    'low pay': () => jobPay(f.pay.low, f.pay.per),
    'high pay': () => jobPay(f.pay.high, f.pay.per),
    growth: () => signed(f.growth),
    'growth in words': () => compared(f.growth, comparisons.allJobs.growth),
    openings: () => f.openings.toLocaleString('en-US'),
    'jobs today': () => f.jobsToday.toLocaleString('en-US'),
    'AI rating': () => f.aiRating,
  };
  return f && Object.hasOwn(values, name) ? values[name]() : undefined;
}
