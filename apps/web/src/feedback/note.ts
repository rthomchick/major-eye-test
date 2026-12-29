// Works out a feedback note: the answers, and what goes with them. schema/records.ts holds its fields and their rules, and nothing else is sent.
import { feedbackSent, readSettings } from '../../../../schema/records.ts';

export type Answers = {
  closerLook?: number;
  newMajor?: string;
  easyToUse?: number;
  mostUseful?: string;
  recommend?: number;
  whereNow?: string;
  comment?: string;
};
/** Where the sheet was opened */
export type Place = { page: string; guide?: string; section?: string };
export type Note = { id: string; answers: Answers; testerCode?: string; device: string; testsTaken: number; interestCode?: string; browserId: string } & Place;

export const LONGEST_COMMENT = 1500; // characters. The schema has the same limit.
export const LONGEST_CODE = 24;

const PAGES = new Map([['/', 'home'], ['/feedback', 'feedback'], ['/test', 'test'], ['/my-results', 'my-results'], ['/majors', 'browse-majors'], ['/how-it-works', 'how-it-works']]); // prettier-ignore

/** The page to record, from its address. A page whose address can't tell says so itself, in `data-feedback-page` on its <main>, and that wins. */
export function placeOf(address: string, { says, section }: { says?: string; section?: string } = {}): Place {
  if (says) return { page: says };
  const at = address.toLowerCase().replace(/\/+$/, '') || '/';
  const guide = at.match(/^\/majors\/([^/]+)$/)?.[1];
  if (guide) return { page: 'major', guide, ...(section && { section }) };
  // Any other address isn't a page of this site
  return { page: PAGES.get(at) ?? (/^\/my-results\/test-\d+$/.test(at) ? 'test-result' : 'page-not-found') };
}

/** A finger is the main way to point at a phone or a tablet, and a phone is narrower than 600px, where the phone layout starts. */
export const deviceOf = ({ touch, width, height }: { touch: boolean; width: number; height: number }) => (!touch ? 'computer' : Math.min(width, height) < 600 ? 'phone' : 'tablet');

/** Leaves out questions with no answer, and a comment of only spaces */
export const answered = (all: Answers): Answers =>
  Object.fromEntries(Object.entries({ ...all, comment: all.comment?.trim() }).filter(([, v]) => v !== undefined && v !== ''));
export const hasAnswer = (all: Answers) => Object.keys(answered(all)).length > 0;

/** The schema's own rule for tester codes */
export const isCode = (code: string) => readSettings({ testerCode: code }).testerCode === code;
/** The tester code in an address, such as /feedback?t=T07. One with a wrong character doesn't count. */
export const codeIn = (search: string) => {
  const code = new URLSearchParams(search).get('t');
  return code && isCode(code) ? code : undefined;
};

/** The whole note, or undefined if the schema refuses it */
export const makeNote = (parts: Omit<Note, 'testerCode'> & { testerCode?: string }): Note | undefined => {
  const all = Object.fromEntries(Object.entries({ ...parts, answers: answered(parts.answers), testerCode: parts.testerCode || undefined }).filter(([, v]) => v !== undefined));
  const checked = feedbackSent.safeParse(all);
  return checked.success ? (checked.data as Note) : undefined;
};

/** Keeps a comment to its limit. What's over comes out right before the cursor, where it was typed or pasted, so nothing else is lost. */
export function fits(comment: string, cursor: number) {
  const over = [...comment].length - LONGEST_COMMENT;
  if (over <= 0) return { comment, cursor };
  const before = [...comment.slice(0, cursor)].slice(0, -over).join('');
  return { comment: before + comment.slice(cursor), cursor: before.length };
}
