// Notes that are waiting to send, in this browser. Each has its own place in storage, by its ID. Two open tabs can add and remove notes at the
// same moment without writing over each other, which one shared list couldn't promise. Private state pages keep theirs in memory.
import { feedbackSent } from '../../../../schema/records.ts';
import type { Note } from './note.ts';

const START = 'met:feedback:';
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> & Partial<Pick<Storage, 'key' | 'length'>>;
// This is the one place besides history.ts that uses the browser's storage. It never touches saved tests or settings.
const browser = (): Store => (window.madeUpStore as Store | undefined) ?? window.localStorage;

export function waitingNotes(storage = browser) {
  const here = new Set<string>(); // the made-up store can't list what's in it, so this page's own notes are remembered
  const ids = (store: Store) =>
    store.key ? Array.from({ length: store.length! }, (_, i) => store.key!(i)!).filter((k) => k?.startsWith(START)).map((k) => k.slice(START.length)) : [...here]; // prettier-ignore
  return {
    /** Says whether the browser kept it */
    add(note: Note) {
      try {
        storage().setItem(START + note.id, JSON.stringify(note));
        here.add(note.id);
        return true;
      } catch {
        return false;
      }
    },
    remove(id: string) {
      try {
        storage().removeItem(START + id);
        here.delete(id);
      } catch {
        // The browser refuses, so it stays. If it's sent again, the server knows its ID.
      }
    },
    /** For Delete all my tests. Takes damaged ones too. */
    removeAll() {
      try {
        const store = storage();
        for (const id of ids(store)) store.removeItem(START + id);
        here.clear();
      } catch {
        // The browser refuses, so they stay
      }
    },
    /** Skips one that's damaged */
    all(): Note[] {
      try {
        const store = storage();
        return ids(store).flatMap((id) => {
          try {
            const note = feedbackSent.safeParse(JSON.parse(store.getItem(START + id) ?? 'null'));
            return note.success && note.data.id === id ? [note.data as Note] : [];
          } catch {
            return [];
          }
        });
      } catch {
        return [];
      }
    },
  };
}
