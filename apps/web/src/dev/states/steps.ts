/** One thing a state needs done: press something, found by a selector and, if that isn't enough, its words. Or pick from a menu. */
export type Step = { press: string; saying?: string; /** Only on a screen narrower than this */ under?: number; /** Stops what it starts from timing out, so it's still there for the picture */ stays?: true } | { pick: string; value: string };
/** What shows once the page has started and every press has counted, found by a selector and its first words. `count` is how many there are, if it matters. */
export type Shown = { find: string; saying?: string; count?: number; /** Only on a screen narrower than this */ under?: number };
/** A state that presses something has to say what it should show, so a lost press can't go unnoticed. Any other state may. */
export type Acts = { steps: Step[]; shows: Shown[] } | { steps?: undefined; shows?: Shown[] };
declare global {
  interface Window {
    /** Set in Staged.astro: the parts React has drawn, and how many times it has drawn anything */
    reactDrew?: { parts: WeakSet<object>; times: number };
  }
}
