// Home's own words, from data/pages/home.json: say('start')
import page from '../../../../data/pages/home.json' with { type: 'json' };
import { wordsFrom } from '../words.ts';

export const say = wordsFrom(page.text, 'pages/home.json');
export const { tabTitle, linkPreview } = page;
