// The feedback bar on every page, and the sheet it opens. What shows and when: docs/page-models/shared-parts.md, “Feedback”.
// Any link to /feedback with the attribute data-open-feedback opens the sheet over its own page.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { app } from '../app-words.ts';
import { Chip, ChipGroup, FeedbackBar, FeedbackSheet, RatingScale, TextField } from '../carotte.js';
import { rules, student } from '../student.ts';
import '../styles/feedback.css';
import { pauseTest } from '../test/pause.ts';
import { LONGEST_CODE, LONGEST_COMMENT, codeIn, deviceOf, fits, hasAnswer, isCode, makeNote, placeOf, type Answers, type Place } from './note.ts';
import { questions } from './questions.ts';
import { send, sendWaiting } from './send.ts';
import { waitingNotes } from './waiting.ts';

declare global {
  interface Window {
    /** Private state pages start with these on the sheet */
    madeUpAnswers?: Answers & { testerCode?: string };
  }
}
/** `asking` is the form. The others are what the last press of Send feedback did. */
type Stage = 'asking' | 'sending' | 'sent' | 'waiting' | 'failed';

const waiting = waitingNotes();

const here = (): Place =>
  placeOf(location.pathname, {
    says: document.querySelector<HTMLElement>('main[data-feedback-page]')?.dataset.feedbackPage,
    section: document.querySelector('[data-section-menu] [aria-current="true"]')?.getAttribute('href')?.slice(1),
  });
/** Where the sheet can go while a phone's keyboard is open. The keyboard covers the page and doesn't make it shorter, so the sheet would be under it. */
type Room = { top: number; height: number };
const KEYBOARD = 120; // px. Anything shorter is one of the browser's own bars.
const ABOVE = 96; // px. Carotte always leaves this much above the sheet, so its space starts that much higher, off the screen.
const roomAboveKeyboard = (): Room | undefined => {
  const seen = window.visualViewport;
  if (!seen || seen.scale > 1.01 || window.innerHeight - seen.height < KEYBOARD) return undefined; // zooming in makes it smaller too
  return { top: seen.offsetTop, height: seen.height };
};

export default function Feedback() {
  const [started, setStarted] = useState(false); // the sheet is drawn only in the browser, at the end of the page, so it covers the header
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<Stage>('asking');
  const [answers, setAnswers] = useState<Answers>({});
  const [remembered, setRemembered] = useState(''); // the tester code from a link
  const [code, setCode] = useState<string>(); // undefined until the student changes it
  const [badCode, setBadCode] = useState(false);
  const [room, setRoom] = useState<Room>();
  const place = useRef<Place>({ page: 'home' });
  const linkCode = useRef<string>(); // kept here too, in case the browser blocks saving it
  const isOpen = useRef(false);
  const unseen = useRef(false); // what sending did, if the sheet was closed by then
  const sending = useRef<{ id: string; stop: AbortController }>();
  const tried = useRef<{ id: string; what: string }>();
  const asks = useRef<HTMLFieldSetElement>(null); // the questions, which lock while a note sends
  const comment = useRef<{ box: HTMLTextAreaElement; cursor: number }>();

  const shownCode = code ?? remembered;
  const clear = () => {
    setAnswers({});
    setCode(undefined);
    setBadCode(false);
  };

  const openSheet = () => {
    place.current = here();
    setRemembered(linkCode.current ?? student().settings().testerCode ?? '');
    setBadCode(false);
    const news = unseen.current;
    unseen.current = false;
    setStage((s) => (s === 'sending' || news ? s : 'asking'));
    isOpen.current = true;
    setOpen(true);
  };
  // Every way out but Cancel: the answers stay until the page reloads
  const close = () => {
    isOpen.current = false;
    setOpen(false);
    // The student is on Home now, so its address is Home's, and a reload doesn't bring the sheet back
    if (placeOf(location.pathname).page === 'feedback') history.replaceState(history.state, '', '/');
  };
  const cancel = () => {
    if (sending.current) {
      sending.current.stop.abort();
      waiting.remove(sending.current.id);
      sending.current = undefined;
    }
    tried.current = undefined;
    unseen.current = false;
    setStage('asking');
    clear();
    close();
  };

  const sendFeedback = async () => {
    const testerCode = shownCode.trim();
    if (testerCode && !isCode(testerCode)) return setBadCode(true);
    setBadCode(false);
    const saved = student();
    const tests = saved.tests();
    const letters = tests.length ? rules.interestCode(rules.testsForMajorPage(tests).flatMap((t) => t.rounds)).letters.join('') : undefined;
    // The same answers keep the same ID when they're sent again. The first try may have arrived, with only its answer lost.
    const what = JSON.stringify([answers, testerCode, place.current]);
    if (tried.current?.what !== what) tried.current = { id: crypto.randomUUID(), what };
    const note = makeNote({
      id: tried.current.id,
      answers,
      testerCode,
      ...place.current,
      device: deviceOf({ touch: matchMedia('(pointer: coarse)').matches, width: screen.width, height: screen.height }),
      testsTaken: tests.length,
      interestCode: letters,
      browserId: saved.browserId(),
    });
    if (!note) return setStage('failed');

    // It waits in the browser from the start, so closing the page while it sends can't lose it
    const kept = waiting.add(note);
    const mine = (sending.current = { id: note.id, stop: new AbortController() });
    // A locked question can't keep the keyboard's place, so it moves on to Send feedback
    if (asks.current?.contains(document.activeElement)) asks.current.closest('form')?.querySelector<HTMLElement>('button[type=submit]')?.focus({ preventScroll: true });
    setStage('sending');
    const result = await send(note, mine.stop);
    if (sending.current !== mine) return; // canceled
    sending.current = undefined;
    unseen.current = !isOpen.current;
    if (result !== 'later') waiting.remove(note.id);
    if (result === 'sent' || (result === 'later' && kept)) {
      tried.current = undefined;
      clear();
      setStage(result === 'sent' ? 'sent' : 'waiting');
    } else setStage('failed');
  };

  useEffect(() => {
    linkCode.current = codeIn(location.search);
    const { testerCode, ...madeUp } = window.madeUpAnswers ?? {};
    setAnswers(madeUp);
    setCode(testerCode);
    setStarted(true);
    void sendWaiting(waiting);
  }, []);
  // A direct link. The sheet opens once it's on the page, so focus moves into it.
  useEffect(() => {
    if (started && placeOf(location.pathname).page === 'feedback') openSheet();
  }, [started]);

  // Presses anywhere on the page
  useEffect(() => {
    const press = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.('a');
      if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (link.matches('[data-open-feedback]')) {
        e.preventDefault();
        link.focus({ preventScroll: true }); // Safari doesn't by itself, and focus comes back here
        openSheet();
      }
      // “Your data”, on the page that has it: the sheet would stay over it
      else if (link.closest('.ct-sheet') && link.pathname === location.pathname) close();
    };
    document.addEventListener('click', press);
    return () => document.removeEventListener('click', press);
  }, []);

  // The test stands still while the sheet is open. It goes on a moment after, so the Esc that closes the sheet doesn't also cancel the test.
  useLayoutEffect(() => {
    if (!open) return;
    const resume = pauseTest();
    return () => void setTimeout(resume);
  }, [open]);

  useEffect(() => {
    if (!open) return setRoom(undefined);
    const look = () => setRoom(roomAboveKeyboard());
    look();
    window.visualViewport?.addEventListener('resize', look);
    window.visualViewport?.addEventListener('scroll', look);
    return () => {
      window.visualViewport?.removeEventListener('resize', look);
      window.visualViewport?.removeEventListener('scroll', look);
    };
  }, [open]);
  useLayoutEffect(() => {
    if (!room) return;
    const typing = document.activeElement;
    if (typing?.matches('.ct-sheet :is(input, textarea)')) typing.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [room]);

  const answer = (change: Answers) => setAnswers((all) => ({ ...all, ...change }));
  const write = (box: HTMLTextAreaElement, composing: boolean) => {
    // Some keyboards put a letter together in steps, and changing the box halfway would break it
    const kept = composing ? { comment: box.value, cursor: box.selectionStart } : fits(box.value, box.selectionStart);
    if (kept.comment !== box.value) comment.current = { box, cursor: kept.cursor };
    answer({ comment: kept.comment });
  };
  useLayoutEffect(() => {
    if (!comment.current) return;
    const { box, cursor } = comment.current;
    comment.current = undefined;
    box.setSelectionRange(cursor, cursor);
  });
  const isFull = [...(answers.comment ?? '')].length >= LONGEST_COMMENT;

  const sheet = (
    <FeedbackSheet
      open={open}
      height={room && '100%'}
      canSend={hasAnswer(answers)}
      sending={stage === 'sending'}
      sent={stage === 'sent'}
      waiting={stage === 'waiting'}
      status={badCode ? app('feedback.testerCodeError') : stage === 'failed' ? app('feedback.failed') : undefined}
      statusKind="error"
      dataHref="/how-it-works#privacy"
      onClose={close}
      onCancel={cancel}
      onSend={sendFeedback}
    >
      <fieldset ref={asks} className="feedback-questions" role="presentation" disabled={stage === 'sending'}>
        {questions.map((q) => {
          if ('low' in q) return <RatingScale key={q.id} legend={q.label} value={answers[q.id]} onChange={(n) => answer({ [q.id]: n ?? undefined })} lowLabel={q.low} highLabel={q.high} />;
          if ('choices' in q)
            return (
              <ChipGroup key={q.id} label={q.label} mode="radio">
                {q.choices.map(([value, label]) => (
                  <Chip key={value} mode="radio" selected={answers[q.id] === value} onClick={() => answer({ [q.id]: answers[q.id] === value ? undefined : value })}>{label}</Chip>
                ))}
              </ChipGroup>
            ); // prettier-ignore
          return (
            <TextField
              key={q.id}
              label={q.label}
              multiline
              placeholder={app('feedback.commentExample')}
              value={answers.comment ?? ''}
              onChange={(e: any) => write(e.target, e.nativeEvent.isComposing)}
              onCompositionEnd={(e: any) => write(e.target, false)}
              status={isFull ? app('feedback.commentFull', { number: LONGEST_COMMENT }) : ''}
            />
          );
        })}
        <TextField
          label={app('feedback.testerCode')}
          placeholder={app('feedback.testerCodeExample')}
          value={shownCode}
          maxLength={LONGEST_CODE}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={badCode || undefined}
          onChange={(e) => {
            setCode(e.target.value);
            setBadCode(false);
          }}
        />
      </fieldset>
    </FeedbackSheet>
  );

  return (
    <>
      <FeedbackBar
        expanded={open}
        onGiveFeedback={() => {
          document.querySelector<HTMLElement>('.site-feedback button')?.focus({ preventScroll: true }); // for Safari, as above
          openSheet();
        }}
      />
      {started && createPortal(<div className={room && 'feedback-room'} style={room && { top: room.top - ABOVE, height: room.height + ABOVE }}>{sheet}</div>, document.body)}
    </>
  );
}
