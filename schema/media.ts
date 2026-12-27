import { z } from 'zod';
import { text, id, day, link, proof, FIELDS } from './shared.ts';
const about = (kinds: string[]) =>
  z
    .string()
    .regex(
      new RegExp(`^(${kinds.map((k) => (k === 'field' ? `field-(${FIELDS.join('|')})` : `${k}-[a-z0-9]+(-[a-z0-9]+)*`)).join('|')})$`),
      'isn’t a ' + kinds.join(', ') + ' ID',
    );
const point = z.strictObject({ x: percent100(), y: percent100() });
function percent100() {
  return z.number().min(0).max(100);
}
export const photo = z
  .strictObject({
    id: z.string().regex(/^[A-Za-z0-9_-]{11}$/, 'isn’t an Unsplash ID'),
    subject: about(['major', 'field', 'job']),
    page: link,
    photographer: z.strictObject({
      name: text,
      profile: z.string().regex(/^https:\/\/unsplash\.com\/@[\w-]+$/, 'isn’t an Unsplash profile'),
    }),
    cropCenter: point,
    downloaded: day,
    license: z.literal('Unsplash License', 'has to be “Unsplash License”'),
    approved: day.optional(), // without it, a major's photo waits for its guide's sign-off
    description: text.optional(),
  })
  .superRefine((p, c) => {
    if (p.subject.startsWith('field-') && !p.approved) c.addIssue({ code: 'custom', path: ['approved'], message: 'is missing' }); // no guide's sign-off covers it
    if (!p.page.startsWith('https://unsplash.com/photos/') || !p.page.endsWith(p.id))
      c.addIssue({ code: 'custom', path: ['page'], message: 'isn’t this photo’s Unsplash page' });
    if (p.subject.startsWith('job-') !== !!p.description)
      c.addIssue({ code: 'custom', path: ['description'], message: p.description ? 'is only for job photos' : 'is missing' });
  });
export const quote = z
  .strictObject({
    id: about(['major', 'field']),
    words: text.refine((v) => !/^[“"]|[”"]$/.test(v), 'has quotation marks; leave them off'),
    name: text,
    whoTheyAre: text,
    said: z.string().regex(/^\d{4}(-\d\d(-\d\d)?)?$/, 'needs at least the year'),
    setup: text,
    proof,
    extraClaim: z.strictObject({ text, proof }).optional(),
  })
  .refine((q) => q.setup.includes(q.said.slice(0, 4)), { path: ['setup'], message: 'doesn’t say the year' });
const KINDS = ['official', 'college', 'association', 'research', 'news', 'own-program', 'original'];
const covers = z.discriminatedUnion('area', [
  z.strictObject({ area: z.literal('country') }),
  z.strictObject({ area: z.enum(['state', 'college', 'other']), name: text }),
]);
export const source = z
  .strictObject({
    title: text,
    organization: text,
    link,
    kind: z.enum(KINDS),
    covers: covers.optional(),
    date: z.string().regex(/^(\d{4}(-\d\d){0,2}|none)$/, 'isn’t a date, a data year or "none"'),
    lastChecked: day,
  })
  .refine((s) => s.kind === 'original' || s.covers, { path: ['covers'], message: 'is missing' });
export const dataSource = z
  .strictObject({
    id,
    title: text,
    organization: text,
    link,
    kind: z.enum(KINDS),
    covers,
    dataYears: z.array(z.string().regex(/^\d{4}(-\d\d)?$/)).min(1),
    lastChecked: day,
    fileName: text.optional(),
    apiAddress: link.optional(),
    downloaded: day,
  })
  .refine((s) => !s.fileName !== !s.apiAddress, 'needs a file name or an API address, not both');
export const officialSource = z.strictObject({ organization: text, website: link, kind: z.enum(KINDS), useFor: z.array(text).min(1) });
