// The Major page's own words, from data/pages/major.json: say('likeTitle', { major: 'geology' })
import page from '../../../../data/pages/major.json' with { type: 'json' };
import { wordsFrom } from '../words.ts';

export const say = wordsFrom(page.text, 'pages/major.json');
const heads = wordsFrom(
  [
    { id: 'tabTitle', text: page.tabTitle },
    { id: 'previewTitle', text: page.linkPreview.title },
    { id: 'previewDescription', text: page.linkPreview.description },
  ],
  'pages/major.json',
);
export { heads };
