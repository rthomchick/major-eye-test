// How it works' own words, from data/pages/how-it-works.json: say('intro')
import page from '../../../../data/pages/how-it-works.json' with { type: 'json' };
import { wordsFrom } from '../words.ts';

export const say = wordsFrom(page.text, 'pages/how-it-works.json');
export const { tabTitle, linkPreview } = page;
