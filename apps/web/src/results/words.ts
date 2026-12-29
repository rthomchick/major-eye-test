// The words of the two results pages, from data/pages/: say('pointTo') for Test result, and mine('pointTo') for My results
import myResults from '../../../../data/pages/my-results.json' with { type: 'json' };
import testResult from '../../../../data/pages/test-result.json' with { type: 'json' };
import { wordsFrom } from '../words.ts';

export const say = wordsFrom(testResult.text, 'pages/test-result.json');
export const mine = wordsFrom(myResults.text, 'pages/my-results.json');
export const tabTitles = { result: testResult.tabTitle, mine: myResults.tabTitle };
