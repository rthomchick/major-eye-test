// Where feedback notes go. It's decided once, when the server starts, from the server's own settings. Nothing a student sends can change it.
import type { Destination } from './notion.ts';

type Env = Record<string, string | undefined>;
/** `off` says why notes can't go anywhere, in words for the log */
export type Decided = { to: Destination; times?: Partial<Times>; off?: undefined } | { off: string; to?: undefined; times?: undefined };

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
export const TIMES = {
  /** Between cleanups */
  day: DAY,
  /** Until the next try, while feedback isn't working */
  again: 15 * MINUTE,
  /** How long an address counts toward the limit, and is remembered */
  hour: HOUR,
  /** How long Notion can take for one answer */
  wait: 5 * SECOND,
  /** Before looking whether a note arrived after all */
  look: SECOND,
  /** Between two notes going to Trash. Notion takes three requests a second, and students' notes need some of those. */
  gap: SECOND / 2,
};
export type Times = typeof TIMES;

// A server that only this computer can open has no students, so it never touches the real notes. That covers every check, even on a computer
// that has the real key in its settings. The live server has to have HOST set, to 0.0.0.0, or nobody can reach it.
const ONLY_HERE = /^(|localhost|127\..*|::1)$/i;

export function liveSettings(env: Env): Decided {
  const missing = ['NOTION_TOKEN', 'NOTION_DATABASE_ID'].filter((name) => !env[name]?.trim());
  if (missing.length) return { off: `${missing.join(' and ')} ${missing.length > 1 ? 'aren’t' : 'isn’t'} set` };
  if (ONLY_HERE.test(env.HOST?.trim() ?? '')) return { off: 'HOST lets only this computer in, so real notes are left alone' };
  return { to: { address: 'https://api.notion.com', token: env.NOTION_TOKEN!.trim(), database: env.NOTION_DATABASE_ID!.trim() } };
}

/** The sample site only knows a stand-in for Notion, on this computer. The checks start one, and can make a day last a second. */
export function sampleSettings(env: Env): Decided {
  if (!env.FEEDBACK_STAND_IN) return { off: 'the sample site has nowhere to send notes' };
  const { port, times } = JSON.parse(env.FEEDBACK_STAND_IN);
  return { to: { address: `http://127.0.0.1:${Number(port)}`, token: 'made-up-key', database: 'made-up-database' }, times };
}
