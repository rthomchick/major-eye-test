// The test itself: the round count, the question, the lenses and the controls. Its majors come from the shared rules, and a finished test is
// saved by the history module. Nothing is saved until the end.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import catalog from 'virtual:catalog';
import { app } from '../app-words.ts';
import { Button, ConfirmButton, GameHead, InlineMessage } from '../carotte.js';
import type { SavedTest, Setup } from '../history.ts';
import { homeWith } from '../home/message.ts';
import { readLink, toLink } from '../setup-link.ts';
import { rules, student } from '../student.ts';
import { numbersFrom, type TestState } from '../test-rules/index.ts';
import Lenses from './Lenses.tsx';
import { isPaused, pauseTest, pauseWhenAway, pickClock } from './pause.ts';
import { keyMeans, testView } from './view.ts';
import { say } from './words.ts';

// Before the page can be pressed, as in home/Setup.tsx
const useBeforePresses = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const anySeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
const begin = (setup: Setup, tests: SavedTest[], seed: number) =>
  rules.startTest({ saved: tests.map((t) => t.rounds), rounds: setup.rounds, fields: setup.fields, random: numbersFrom(seed) });

const ROOM = 12; // px, between the Cancel test button and the feedback bar
/** Scrolls the page, at once, if any of this is off the screen or under the feedback bar. Says whether the page moved. */
const bringIntoView = (part: HTMLElement) => {
  const { top, bottom } = part.getBoundingClientRect();
  const end = Math.min(innerHeight, document.querySelector('.site-feedback')?.getBoundingClientRect().top ?? innerHeight);
  if (top >= 0 && bottom <= end) return false;
  const was = scrollY;
  window.scrollBy({ top: bottom > end ? bottom + ROOM - end : top - ROOM, behavior: 'instant' });
  return scrollY !== was;
};

type Props = {
  /** Field names, by code, in order */
  fields: Record<string, string>;
  /** A first visit's setup. The server draws a test with it, unseen, so nothing moves when the real one starts. */
  usual: Setup;
  /** Only for private state pages: the same majors every time, and the gold badge held still */
  staged?: { seed: number; holdBadge?: boolean };
};
type Play = { setup: Setup; tests: SavedTest[]; state: TestState };

export default function Game({ fields, usual, staged }: Props) {
  const [play, setPlay] = useState<Play>(() => ({ setup: usual, tests: [], state: begin(usual, [], 1) }));
  const [ready, setReady] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [armed, setArmed] = useState(false);
  // Always the latest, so two quick presses never both count for the same round
  const now = useRef(play);
  const clock = useRef<ReturnType<typeof pickClock>>();
  const leaving = useRef(false);
  const cancelBox = useRef<HTMLSpanElement>(null);

  const show = (next: Play) => {
    now.current = next;
    setPlay(next);
    setArmed(false);
    clock.current?.restart();
  };
  // Takes the test's place in the browser's history, so Back goes to Home and not to a test that's over
  const leave = (address: string) => {
    leaving.current = true;
    location.replace(address);
  };
  const finish = ({ rounds }: TestState) => {
    const saved = student().saveTest({ setup: now.current.setup, rounds });
    if (saved.saved) return leave(`/my-results/test-${saved.number}`);
    leaving.current = true;
    setBlocked(true);
  };
  const go = (state: TestState) => {
    if (leaving.current || state === now.current.state) return;
    if (state.over) finish(state);
    else show({ ...now.current, state });
  };
  const pick = (side: 'a' | 'b') => go(rules.pick(now.current.state, side, clock.current!.read()));
  const undo = () => go(rules.undo(now.current.state));
  // A setup that came from a counselor's link goes back to Home, for the rest of this visit
  const counselors = () => (readLink(location.hash, Object.keys(fields)) ? toLink(now.current.setup) : undefined);
  // The first press asks, if there are picks to lose. ConfirmButton times it.
  const cancel = (pressed: boolean) => {
    if (leaving.current) return;
    if (!now.current.state.rounds.length) return pressed ? leave(homeWith(undefined, counselors())) : undefined;
    setArmed(pressed);
  };

  // On a small laptop, the button can be under the feedback bar. A press of Esc counts only if its message was already in view.
  const escape = () => {
    const button = cancelBox.current!.querySelector('button')!;
    const asking = button.dataset.armed;
    if (asking && bringIntoView(button)) return;
    flushSync(() => button.click()); // draws the message now, because it can be on a different line from the button
    if (!asking && now.current.state.rounds.length) bringIntoView(button);
  };

  useBeforePresses(() => {
    const saved = student();
    if (!saved.canSave()) return setBlocked(true);
    const { rounds, fields: chosen, showDescriptions } = saved.settings();
    const setup = { rounds, fields: chosen, showDescriptions, ...readLink(location.hash, Object.keys(fields)) };
    const tests = saved.tests();
    clock.current = pickClock();
    show({ setup, tests, state: begin(setup, tests, staged?.seed ?? anySeed()) });
    setReady(true);

    // The checks pause a private state page with this, the way the feedback sheet will
    if (staged) window.pauseTest = pauseTest;
    const stopLooking = pauseWhenAway();
    const onKey = (e: KeyboardEvent) => {
      const means = keyMeans(e);
      if (!means || isPaused() || e.defaultPrevented || (e.target as Element).closest?.('input, textarea, select, [contenteditable], dialog, [role="dialog"]')) return;
      e.preventDefault();
      if (means === 'cancel') escape();
      else if (means === 'undo') undo();
      else pick(means);
    };
    // The browser asks “Leave site?” only when there are picks to lose
    const onLeave = (e: BeforeUnloadEvent) => {
      if (!leaving.current && now.current.state.rounds.length) e.preventDefault();
    };
    // Back can bring the page back as it was. A test that was left is gone, so start again.
    const onBack = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      leaving.current = true;
      location.reload();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('beforeunload', onLeave);
    window.addEventListener('pageshow', onBack);
    return () => {
      stopLooking();
      clock.current?.stop();
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('beforeunload', onLeave);
      window.removeEventListener('pageshow', onBack);
    };
  }, []);

  const question = <h1 className="test-question">{say('question')}</h1>;
  if (blocked)
    return (
      <div className="test-message only-with-scripts">
        {question}
        <InlineMessage kind="error">{app('common.storageBlocked')}</InlineMessage>
      </div>
    );
  const { setup, state } = play;
  const view = testView({ ...play, majors: catalog });
  return (
    <div className="test-play only-with-scripts" data-ready={ready || undefined}>
      <GameHead round={view.round} total={view.total} hint={view.hint} />
      {question}
      <Lenses key={String(ready)} state={state} showDescriptions={setup.showDescriptions} note={view.note} fields={fields} onPick={pick} holdBadge={staged?.holdBadge} />
      <div className="test-controls">
        <span ref={cancelBox} onBlur={() => armed && setArmed(false)}>
          <ConfirmButton label={say('cancel')} armedLabel={view.discard} armed={armed} onArmedChange={cancel} onConfirm={() => leave(homeWith('canceled', counselors()))} />
        </span>
        <Button variant="secondary" disabled={!view.canUndo} onClick={undo}>{say('undo')}</Button>
        {view.canFinish && <Button onClick={() => go(rules.stop(now.current.state))}>{say('seeResults')}</Button>}
      </div>
      <p className="test-keys">{say('keys')}</p>
    </div>
  );
}
