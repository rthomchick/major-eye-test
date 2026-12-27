// How the Major page writes figures, and the words that depend on them. The rules are in docs/content-models.md and docs/spec.md.
import { say } from './words.ts';

const MINUS = '\u2212';
/** A whole percent with its sign: +5%, −3%, 0% */
export const signed = (n: number) => {
  const whole = Math.round(Math.abs(n));
  const sign = whole === 0 ? '' : n < 0 ? MINUS : '+';
  return sign + whole + '%';
};
/** The banner's growth. Within 2% either way it says so in a word. */
export const bannerGrowth = (n: number) => (Math.abs(Math.round(n)) <= 2 ? say('steady') : signed(n));

export const percent = (n: number) => n + '%';
/** Yearly pay in whole dollars, and hourly pay with cents */
export const money = (n: number, per: 'year' | 'hour' = 'year') => {
  const digits = per === 'hour' ? 2 : 0;
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
};

/** Growth in words, compared with all U.S. jobs. Uses the rounded numbers that students see. */
export function compared(growth: number, all: number) {
  const [own, usual] = [Math.round(growth), Math.round(all)];
  return say(own > usual ? 'growthAbove' : own < usual ? 'growthBelow' : 'growthAbout');
}

/** “about 3 in 10”, “nearly half of”… A share under 5% gets no words, and its sentence hides. */
export function amount(share: number): string | undefined {
  const p = Math.round(share);
  if (p < 5) return undefined;
  if (p <= 44) return say('amountTen', { number: String(Math.round(p / 10)) });
  if (p <= 49) return say('amountNearlyHalf');
  if (p === 50) return say('amountHalf');
  return say(p <= 59 ? 'amountMoreThanHalf' : 'amountMost');
}

/** How easily graduates find jobs, from their unemployment and that of all recent graduates */
export function ease(own: number, all: number) {
  const gap = Math.round((own - all) * 10) / 10; // to one decimal, as the figures are published
  if (Math.abs(gap) <= 0.5) return say('easeSame');
  return say(gap < 0 ? 'easeMore' : 'easeLess');
}

/** 2023-24 becomes 2023–24 */
export const yearRange = (y: string) => y.replace('-', '–');
/** The last year of 2025-35 is 2035. A single year is its own last year. */
export const lastYear = (y: string) => (y.length > 4 ? y.slice(0, 2) + y.slice(5) : y);
/** 2026-12-23 becomes December 2026 */
export const monthOf = (day: string) =>
  new Date(day + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
