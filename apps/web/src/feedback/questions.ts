// The questions on the feedback sheet, in order. The words are in data/app-text.json, and the answers' IDs are in schema/records.ts.
import { app } from '../app-words.ts';

type Scale = { id: 'closerLook' | 'easyToUse' | 'recommend'; low: string; high: string };
type Choice = { id: 'newMajor' | 'mostUseful' | 'whereNow'; choices: [value: string, label: string][] };
export type Question = { label: string } & (Scale | Choice | { id: 'comment' });

const scale = (id: Scale['id']): Question => ({ id, label: app(`feedback.${id}`), low: app(`feedback.${id}Low`), high: app(`feedback.${id}High`) });
const choice = (id: Choice['id'], choices: Record<string, string>): Question => ({ id, label: app(`feedback.${id}`), choices: Object.entries(choices).map(([value, words]) => [value, app(words)]) });

const inOrder: Question[] = [
  scale('closerLook'),
  choice('newMajor', { yes: 'feedback.newMajorYes', no: 'feedback.newMajorNo', 'not-sure': 'feedback.newMajorNotSure' }),
  scale('easyToUse'),
  choice('mostUseful', {
    'the-test': 'feedback.mostUsefulTest',
    'my-results': 'common.myResults',
    'what-its-like': 'feedback.mostUsefulLike',
    'who-it-fits': 'sections.whoItFits',
    careers: 'sections.careers',
    'get-ready': 'feedback.mostUsefulReady',
    'not-sure': 'feedback.mostUsefulNotSure',
  }),
  scale('recommend'),
  choice('whereNow', {
    'high-school': 'route.highSchool',
    'community-college': 'route.communityCollege',
    'four-year-college': 'feedback.whereNowFourYear',
    'working-or-break': 'feedback.whereNowWorking',
    'something-else': 'feedback.whereNowElse',
  }),
  { id: 'comment', label: app('feedback.comment') },
];
/** With their numbers, 1 to 7 */
export const questions: Question[] = inOrder.map((q, i) => ({ ...q, label: `${i + 1}. ${q.label}` }));
