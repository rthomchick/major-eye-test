// Sends notes to the server, and sends the waiting ones again when the student comes back
import type { Note } from './note.ts';
import type { waitingNotes } from './waiting.ts';

const PATIENCE = 20_000; // ms. The server needs up to 16 seconds when Notion doesn't answer.
/** `sent` is only when the server says that Notion has it. `refused` means it could never be saved. `later` means try again. */
export type Sent = 'sent' | 'refused' | 'later';

export async function send(note: Note, stop = new AbortController()): Promise<Sent> {
  const late = setTimeout(() => stop.abort(), PATIENCE);
  try {
    const answer = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(note),
      referrerPolicy: 'no-referrer', // the address can have a tester code in it
      keepalive: true, // goes on if the student leaves the page
      signal: stop.signal,
    });
    if ([400, 413, 415].includes(answer.status)) return 'refused';
    // A Wi-Fi sign-in page can answer in the server's place, so a good status alone isn't enough
    return answer.ok && (await answer.json()).saved === true ? 'sent' : 'later';
  } catch {
    return 'later';
  } finally {
    clearTimeout(late);
  }
}

/** One at a time, with the same IDs, so a note that did arrive isn't saved twice */
export async function sendWaiting(waiting: ReturnType<typeof waitingNotes>) {
  for (const note of waiting.all()) if ((await send(note)) !== 'later') waiting.remove(note.id);
}
