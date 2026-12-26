// The text that appears on one page only. Each page has its own file in data/pages/.
import { z } from 'zod';
import { text } from './shared.ts';
import { appText } from './text.ts';
// The eight pages, and the fill-ins each one can use
export const PAGES: Record<string, string[]> = {
  home: ['fields', 'majors', 'number', 'total'],
  test: ['major', 'number', 'side'],
  'test-result': ['majors', 'number'],
  'my-results': ['count', 'field', 'fields', 'first', 'last', 'number'],
  'browse-majors': ['fields', 'number', 'search', 'total'],
  major: [
    'address',
    'adults',
    'all',
    'amount',
    'code',
    'colleges',
    'compared',
    'courses',
    'date',
    'ease',
    'field',
    'group',
    'growth',
    'jobs',
    'level',
    'major',
    'majorTypes',
    'names',
    'number',
    'pay',
    'recent',
    'sort',
    'tagline',
    'types',
    'year',
    'years',
  ],
  'how-it-works': [],
  'not-found': [],
};
const entry = appText.safeExtend({ id: z.string().regex(/^[a-z][A-Za-z0-9]*$/, 'has to be one word, like intro') });
export const page = z.strictObject({
  tabTitle: text,
  linkPreview: z.strictObject({ title: text, description: text }).optional(), // without one, the page uses Home's
  text: z.array(entry).min(1),
});
