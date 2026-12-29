// What the server does with feedback: saves each note once, clears old ones every day, and knows whether it's working.
// Privacy: no answer, tester code or address goes in the log. Every line here is written out in full, and says nothing about a student.
import { feedbackNote } from '../../../../../schema/records.ts';
import { Trouble, type Note, type Notion } from './notion.ts';
import type { Times } from './settings.ts';

export const MOST_NOTES = 60; // from one address in an hour
const KEPT = 25 * 24 * 60 * 60 * 1000; // ms. Notion's Trash can keep a note up to 60 days more, and students are told 3 months.

type Parts = {
  /** Undefined while feedback is off */
  notion?: Notion;
  /** Why it's off */
  off?: string;
  times: Times;
  log?: (line: string) => void;
  now?: () => number;
};
export type Health = { working: true } | { working: false; why: 'off' | 'columns' | 'notes' | 'cleanup' };

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** A timer that never keeps the server running by itself */
const later = (ms: number, what: () => void) => {
  const timer = setTimeout(what, ms);
  timer.unref?.();
  return timer;
};
/** What went wrong, safe to log. A mistake in the code can quote an answer in its message, so only its name shows. */
export const safely = (e: unknown) => (e instanceof Trouble ? e.message : `a mistake in the server’s own code (${/^\w{1,30}$/.test((e as Error)?.name) ? (e as Error).name : 'no name'})`);

export function feedbackService({ notion, off, times, log = (line) => console.log(line), now = Date.now }: Parts) {
  // Only in memory, and only IDs, which are random
  const saving = new Map<string, Promise<boolean>>();
  const saved = new Set<string>();
  const addresses = new Map<string, number>();

  /** `note` is the ID of the last note that wasn't saved. Being able to read Notion doesn't end that trouble: only a saved note does. */
  const trouble: { note?: string; columns?: boolean; cleanup?: true } = {};
  const working = () => !off && !trouble.note && !trouble.columns && !trouble.cleanup;
  const change = (how: () => void) => {
    const before = working();
    how();
    if (!before && working()) log('Feedback is working again.');
  };

  // ---------- Notes ----------
  /** Says whether the note is new. If not, Notion had it already. */
  const store = async (note: Note) => {
    // A copy can come long after the first, or after a restart, so Notion is asked every time
    if ((await notion!.find(note.id)).length) return false;
    try {
      await notion!.add(note);
    } catch (e) {
      if (!(e instanceof Trouble) || e.kind !== 'no-answer') throw e;
      // It may have been saved, with only the answer lost
      await pause(times.look);
      if (!(await notion!.find(note.id).catch(() => [])).length) throw e;
    }
    return true;
  };
  const saveOnce = async (sent: Record<string, any>) => {
    try {
      const isNew = await store(feedbackNote.parse({ ...sent, sent: new Date(now()).toISOString() }) as Note);
      // A repeat of an older note doesn't show that Notion takes new ones
      if (isNew || trouble.note === sent.id) change(() => delete trouble.note);
      saved.add(sent.id);
      later(times.hour, () => saved.delete(sent.id));
      return true;
    } catch (e) {
      trouble.note = sent.id;
      log(`Feedback isn’t working: a note wasn’t saved. The reason: ${safely(e)}.`);
      soon();
      return false;
    }
  };
  /** Saves a note that the schema has checked. Says whether Notion has it. Two copies at once are saved once. */
  const save = (note: Record<string, any>): Promise<boolean> => {
    if (!notion) {
      log(`Feedback isn’t working: a note wasn’t saved. The reason: ${off}.`);
      return Promise.resolve(false);
    }
    if (saved.has(note.id)) return Promise.resolve(true);
    const running = saving.get(note.id) ?? saveOnce(note).finally(() => saving.delete(note.id));
    saving.set(note.id, running);
    return running;
  };

  /** Whether this address can send one more note this hour. Addresses are forgotten an hour after their note. */
  const allows = (address: string) => {
    const count = addresses.get(address) ?? 0;
    if (count >= MOST_NOTES) return false;
    addresses.set(address, count + 1);
    later(times.hour, () => {
      const left = addresses.get(address)! - 1;
      if (left) addresses.set(address, left);
      else addresses.delete(address);
    });
    return true;
  };

  // ---------- The daily cleanup ----------
  const cleanup = async () => {
    try {
      // A wrong column can keep new notes out, but it never keeps old ones in: students are promised that those go
      const wrong = await notion!.wrongColumns();
      change(() => (trouble.columns = wrong.length > 0));
      if (wrong.length) log(`Feedback isn’t working: Notion’s database needs these columns, with the right types: ${wrong.join(', ')}.`);
      const rows = await notion!.all(wrong);
      // The last note was saved after all, and only the answer was lost
      if (rows.some(({ id }) => id === trouble.note)) change(() => delete trouble.note);
      const seen = new Set<string>();
      const old = rows.filter(({ id, made }) => {
        // A copy of a note, saved because Notion was slow to say that it had the first. IDs are random, so only a copy can match.
        const copy = /^[0-9a-f-]{36}$/.test(id) && seen.has(id);
        seen.add(id);
        return copy || now() - made > KEPT;
      });
      let failed: unknown;
      let left = 0;
      for (const [i, { row }] of old.entries()) {
        if (i) await pause(times.gap);
        await notion!.trash(row).catch((e) => ((failed = e), left++));
      }
      if (old.length > left) log(`Feedback cleanup: ${old.length - left} moved to Trash.`);
      if (left) throw failed;
      change(() => delete trouble.cleanup);
      return true;
    } catch (e) {
      trouble.cleanup = true;
      log(`Feedback isn’t working: the daily cleanup failed. The reason: ${safely(e)}.`);
      return false;
    }
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  let due = Infinity;
  let running: Promise<unknown> | undefined;
  const plan = (ms: number) => {
    clearTimeout(timer);
    due = Date.now() + ms;
    timer = later(ms, run);
  };
  // Whatever happens in one cleanup, the next one is planned
  const run = () => {
    clearTimeout(timer);
    due = Infinity;
    running = cleanup().then(
      (worked) => plan(worked && working() ? times.day : times.again),
      () => plan(times.again),
    );
    return running;
  };
  /** After trouble with a note: looks again before the next day is up */
  const soon = () => {
    if (started && due !== Infinity && due > Date.now() + times.again) plan(times.again);
  };

  let started: Promise<unknown> | undefined;
  /** Starts the cleanup: now, then every day. Call it once, when the server starts. */
  const start = () => {
    if (started) return;
    if (!notion) {
      log(`Feedback isn’t working: ${off}.`);
      started = Promise.resolve();
    } else started = run();
  };

  const health = async (): Promise<Health> => {
    // Right after the server starts, it waits for the first look at Notion
    await Promise.race([started, pause(times.wait)]);
    if (off) return { working: false, why: 'off' };
    if (trouble.columns) return { working: false, why: 'columns' };
    if (trouble.note) return { working: false, why: 'notes' };
    if (trouble.cleanup) return { working: false, why: 'cleanup' };
    return { working: true };
  };

  return { save, allows, start, health, log };
}
