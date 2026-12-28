// The Test page's own words, from data/pages/test.json: say('playoff')
import page from '../../../../data/pages/test.json' with { type: 'json' };
import { wordsFrom } from '../words.ts';

export const say = wordsFrom(page.text, 'pages/test.json');
export const { tabTitle } = page;
