// Pauses the test: its keys stop working, and the clock that times each pick stands still. Anything on the page can pause it, such as the
// feedback sheet: const resume = pauseTest(), then resume() when it closes. The test goes on once everything that paused it is done.
const holds = new Set<object>();
const watching = new Set<() => void>();
const tell = () => watching.forEach((f) => f());

export function pauseTest() {
  const hold = {};
  holds.add(hold);
  tell();
  return () => {
    if (holds.delete(hold)) tell();
  };
}
export const isPaused = () => holds.size > 0;

/** Times a pick in milliseconds, without the pauses. Starts at once. */
export function pickClock(now: () => number = () => performance.now()) {
  let ran = 0;
  let since: number | undefined;
  const read = () => ran + (since === undefined ? 0 : now() - since);
  const follow = () => {
    ran = read();
    since = isPaused() ? undefined : now();
  };
  const restart = () => {
    ran = 0;
    since = isPaused() ? undefined : now();
  };
  watching.add(follow);
  restart();
  return { read, restart, stop: () => void watching.delete(follow) };
}

/** Pauses while the student is in another tab or another app. Gives back a way to stop looking. */
export function pauseWhenAway() {
  let resume: (() => void) | undefined;
  const away = () => (resume ??= pauseTest());
  const back = () => {
    if (document.hidden) return;
    resume?.();
    resume = undefined;
  };
  const look = () => (document.hidden ? away() : back());
  look();
  document.addEventListener('visibilitychange', look);
  window.addEventListener('blur', away);
  window.addEventListener('focus', back);
  return () => {
    document.removeEventListener('visibilitychange', look);
    window.removeEventListener('blur', away);
    window.removeEventListener('focus', back);
    resume?.();
  };
}
