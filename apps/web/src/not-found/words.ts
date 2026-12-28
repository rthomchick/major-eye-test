// Page not found's own words, from data/pages/not-found.json: say('title')
import page from '../../../../data/pages/not-found.json' with { type: 'json' };
import { wordsFrom } from '../words.ts';

export const say = wordsFrom(page.text, 'pages/not-found.json');
export const { tabTitle } = page;
