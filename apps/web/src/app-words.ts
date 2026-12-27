// The words that every page shares, from data/app-text.json: app('common.takeTest')
import appText from '../../../data/app-text.json' with { type: 'json' };
import { wordsFrom } from './words.ts';

export const app = wordsFrom(appText, 'app-text.json');
