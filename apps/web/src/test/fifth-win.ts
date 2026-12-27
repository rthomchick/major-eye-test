// Which major just won five in a row, from the shared matchup rules. It never looks at clicks, keys or timing.
import type { TestState } from '../test-rules/index.ts';

/** `was` is the state on screen, and `now` the one replacing it. Undefined unless `now` is one pick after `was`, so also after Undo. */
export const fifthWin = (was: TestState | undefined, now: TestState) => (was && now.before === was && now.out.length > was.out.length ? now.out.at(-1) : undefined);
