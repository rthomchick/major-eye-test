import { z } from 'zod';
import { text, id, proofList, optionalProof, lettersMatch } from './shared.ts';
export const appText = z
  .strictObject({
    id: z.string().regex(/^[a-z][A-Za-z0-9]*\.[a-z][A-Za-z0-9]*$/, 'has to look like salary.noRange'),
    kind: z.enum(['label', 'message', 'built-sentence', 'set-answer', 'guide-note', 'feedback-question', 'screen-reader']),
    text,
    when: text,
    one: text.optional(),
    phone: text.optional(),
    translatorNote: text.optional(),
    proof: optionalProof,
  })
  .superRefine(lettersMatch);
const pairs = (v: string, mark: string) => (v.split(mark).length - 1) % 2 === 0;
const inline = text
  .refine((v) => !/<[^>]+>/.test(v), 'has HTML in it')
  .refine((v) => pairs(v, '**') && pairs(v.replaceAll('**', ''), '*'), 'has bold or italic that isn’t closed');
const block = z.union(
  [z.strictObject({ paragraph: inline }), z.strictObject({ bullets: z.array(inline).min(1) }), z.strictObject({ highlight: inline })],
  'has to be a paragraph, bullets or highlight, with bold and italic closed',
);
const part = { id, title: text, text: z.array(block).min(1), order: z.int().positive(), shown: z.boolean(), proof: proofList.optional() };
const image = z.string().regex(/^[a-z0-9-]+\.(webp|png|jpg)$/);
export const howItWorks = z.strictObject({
  sections: z
    .array(z.strictObject({ ...part, screenshot: z.strictObject({ desktop: image, phone: image, description: text }).optional() }))
    .min(1),
  faqs: z.array(z.strictObject(part)).min(1),
});
export const characterLimit = z.strictObject({
  field: text,
  place: text,
  device: z.enum(['desktop', 'phone', 'both']),
  limit: z.union([z.int().positive(), z.literal('none')], 'has to be a number or "none"'),
  lines: z.int().positive().optional(),
  fewest: z.int().optional(),
  most: z.int().optional(),
  longestExample: text.optional(),
  ifTooLong: z.enum(['fails-the-check', 'wraps', 'cut-off', 'stops-accepting-text']),
  setBy: text.optional(),
  status: z.enum(['decided', 'proposed', 'open']),
  source: text.optional(),
});
