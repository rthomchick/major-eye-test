import { React, useState, useEffect, useRef, cx, Icon, StateIcon } from './shared.jsx';
import { Button, ErrorMark, FieldErrorText } from './actions.jsx';
import { say } from './text.jsx';

/** A short confirmation that floats above the feedback bar. Success only. */
export function Toast({ children, visible = true, inline = false, className }) {
  // Keep the words on screen while the toast fades out (duration-base), then
  // take them out so the live region announces them afresh next time.
  const [leaving, setLeaving] = useState(false);
  const was = useRef(visible);
  useEffect(() => {
    if (was.current && !visible) {
      const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!still) {
        setLeaving(true);
        const t = setTimeout(() => setLeaving(false), 250);
        was.current = visible;
        return () => clearTimeout(t);
      }
    }
    if (visible) setLeaving(false);
    was.current = visible;
  }, [visible]);
  return (
    <div className={cx('ct-toast', visible && 'ct-toast--visible', inline && 'ct-toast--inline', className)} role="status" aria-live="polite">
      {visible || leaving ? <><StateIcon kind="success" size={20} /><span aria-hidden={visible ? undefined : 'true'}>{children}</span></> : null}
    </div>
  );
}

/** A message in the page: error, success, info or warning. Color, icon and words together. */
export function InlineMessage({ kind = 'info', title, children, action, className }) {
  return (
    <div className={cx('ct-msg', `ct-msg--${kind}`, className)} role={kind === 'error' ? 'alert' : 'status'}>
      <StateIcon kind={kind} size={20} />
      <p className="ct-msg__text">{title ? <b>{title}</b> : null}{title && children ? ' ' : null}{children}</p>
      {action ? <button type="button" className="ct-msg__action" onClick={action.onClick}>{action.label}</button> : null}
    </div>
  );
}

/** The line under a field that says what to fix. */
export function FieldError({ id, children }) {
  return <FieldErrorText id={id}>{children}</FieldErrorText>;
}

/**
 * A button that needs two presses for anything that can't be undone.
 * The first press arms it: the label changes and turns red. The second press confirms.
 * It disarms after a few seconds or when focus leaves.
 */
export function ConfirmButton({ label, armedLabel, onConfirm, armed: armedProp, onArmedChange, timeout = 4000, className }) {
  const [armedState, setArmed] = useState(false);
  const armed = armedProp ?? armedState;
  const timer = useRef(null);
  const set = (v) => { onArmedChange ? onArmedChange(v) : setArmed(v); };
  useEffect(() => () => clearTimeout(timer.current), []);
  const press = () => {
    if (!armed) {
      set(true);
      clearTimeout(timer.current);
      if (timeout) timer.current = setTimeout(() => set(false), timeout);
    } else {
      clearTimeout(timer.current); set(false);
      onConfirm && onConfirm();
    }
  };
  return (
    <button type="button" className={cx('ct-confirm', armed && 'ct-confirm--armed', className)} data-armed={armed ? '1' : undefined}
      onClick={press} onBlur={() => armed && armedProp == null && set(false)}>
      {armed ? <StateIcon kind="error" size={18} /> : null}
      <span aria-live="polite">{armed ? armedLabel : label}</span>
    </button>
  );
}

/**
 * The feedback form, grown up out of the feedback bar into a sheet over the page.
 * Pass the questions as children. `contained` keeps it inside its parent (for previews).
 * Two ways out (Dec 19): the close button, Esc and a click on the dimmed page call onClose, which
 * keeps the answers; Cancel calls onCancel, which clears them (it falls back to onClose).
 * `sent` shows the thank-you. `waiting` shows the same small sheet for answers saved to send later (Dec 24).
 * `dataHref` adds the privacy lines after the questions, with their link to the data statement.
 */
const SHEET_FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
export function FeedbackSheet({
  open = true, title = say('feedback.title'), intro = say('feedback.intro'),
  children, status, statusKind, canSend = false, sending = false, sent = false, waiting = false, dataHref, onClose, onCancel, onSend,
  doneTitle = say(waiting ? 'feedback.waitingTitle' : 'feedback.sentTitle'), doneText = say(waiting ? 'feedback.waitingText' : 'feedback.sentText'), doneAction = say('feedback.backToPage'),
  contained = false, height, className,
}) {
  // On close the sheet sinks back into the footer (duration-base, ease-exit)
  // before it goes; under reduced motion it goes at once.
  const [leaving, setLeaving] = useState(false);
  const was = useRef(open);
  useEffect(() => {
    if (was.current && !open) {
      was.current = open;
      const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!still) {
        setLeaving(true);
        const t = setTimeout(() => setLeaving(false), 250);
        return () => clearTimeout(t);
      }
    }
    if (open) setLeaving(false);
    was.current = open;
  }, [open]);
  // Keyboard (Dec 19). When the sheet opens, focus moves into it and stays there: Tab and Shift+Tab
  // wrap at its ends. When it closes, focus goes back to whatever opened it (Give feedback).
  // A sheet that is already open when it mounts (state boards, previews) leaves focus alone.
  const sheet = useRef(null), opener = useRef(null), mounted = useRef(false), close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    if (open) {
      opener.current = document.activeElement;
      if (sheet.current) sheet.current.focus({ preventScroll: true });
    } else if (opener.current) {
      const el = opener.current; opener.current = null;
      if (el.focus && document.contains(el)) el.focus({ preventScroll: true });
    }
  }, [open]);
  // When the form gives way to a closing message, focus moves to the message, so it's read aloud and the
  // keyboard stays in the sheet (Dec 24).
  const done = sent || waiting, doneHead = useRef(null), wasDone = useRef(done);
  useEffect(() => {
    if (done && !wasDone.current && open && doneHead.current) doneHead.current.focus({ preventScroll: true });
    wasDone.current = done;
  }, [done]);
  // Esc closes the sheet wherever focus is, and keeps the answers.
  useEffect(() => {
    if (!open || contained) return undefined;
    const onKey = (e) => { if (e.key === 'Escape' && close.current) close.current(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, contained]);
  const trap = (e) => {
    if (e.key !== 'Tab' || e.ctrlKey || e.metaKey || !sheet.current) return;
    // Every step is made here, not only at the ends. Safari's Tab key skips buttons and links, so it never
    // lands on the last one, and it used to go past it and out of the sheet (Dec 30).
    e.preventDefault();
    // Skips what's locked while a note sends. Keeps its place on a choice that was just cleared, which isn't a stop of its own.
    const here = document.activeElement;
    const els = [...sheet.current.querySelectorAll(SHEET_FOCUSABLE)].filter((el) => (el.tabIndex >= 0 || el === here) && !el.matches(':disabled') && el.getClientRects().length);
    if (!els.length) return;
    const at = els.indexOf(here), z = els.length - 1;
    const next = els[e.shiftKey ? (at <= 0 ? z : at - 1) : (at === z ? 0 : at + 1)];
    // As the browser's own Tab does: show the outline, and select what's in a one-line box
    next.focus({ focusVisible: true });
    if (next.matches('input')) next.select();
  };
  if (!open && !leaving) return null;
  return (
    <div className={cx('ct-sheetwrap', contained && 'ct-sheetwrap--contained', !open && 'is-leaving', className)} aria-hidden={open ? undefined : 'true'} onKeyDown={trap}>
      <div className="ct-sheet__scrim" aria-hidden="true" onClick={onClose} />
      <section ref={sheet} tabIndex={-1} className={cx('ct-sheet', done && 'is-sent')} role="dialog" aria-modal="true" aria-labelledby="ct-sheet-title" style={height ? { height } : undefined}>
        {done ? (
          <div className="ct-sheet__done">
            <h2 id="ct-sheet-title" ref={doneHead} tabIndex={-1} aria-describedby="ct-sheet-done">{doneTitle}</h2>
            <p id="ct-sheet-done">{doneText}</p>
            <p><Button onClick={onClose}>{doneAction}</Button></p>
          </div>
        ) : (
          <form className="ct-sheet__form" onSubmit={(e) => { e.preventDefault(); if (canSend && !sending && onSend) onSend(); }}>
            <div className="ct-sheet__head">
              <div className="ct-sheet__in ct-sheet__headin">
                <div>
                  <h2 id="ct-sheet-title">{title}</h2>
                  {intro ? <p className="ct-sheet__intro">{intro}</p> : null}
                </div>
                <button type="button" className="ct-iconbtn ct-iconbtn--plain ct-sheet__close" aria-label={say('feedback.close')} onClick={onClose}><Icon name="close" size={24} /></button>
              </div>
            </div>
            <div className="ct-sheet__body" tabIndex={0} aria-label={say('feedback.questions')}>
              <div className="ct-sheet__in ct-sheet__bodyin">
                {children}
                {dataHref ? (
                  <div className="ct-sheet__privacy">
                    <p>{say('feedback.privacy')}</p>
                    <p>{say('feedback.alsoSent')}</p>
                    <p>{say('feedback.use')} <a className="ct-link" href={dataHref}>{say('feedback.dataLink')}</a></p>
                  </div>
                ) : null}
              </div>
            </div>
            <div className="ct-sheet__foot">
              <div className="ct-sheet__in ct-sheet__footin">
                <p className={cx('ct-sheet__status', statusKind && `ct-sheet__status--${statusKind}`)} role="status">{status && statusKind === 'error' ? <ErrorMark /> : null}{status}</p>
                <div className="ct-sheet__actions">
                  <Button variant="text" onClick={onCancel || onClose}>{say('feedback.cancel')}</Button>
                  <button type="submit" className="ct-btn ct-btn--primary ct-btn--sheet" disabled={!canSend} aria-disabled={!canSend || sending || undefined}>
                    {sending ? say('feedback.sending') : say('feedback.send')}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

/** Gray blocks in the shape of content that is still loading. A soft shimmer sweeps across them; under reduced motion they hold still. */
const PH_W = ['100%', '94%', '72%', '86%', '60%'];
export function Placeholder({ lines = 3, height, label = 'Loading', className }) {
  return (
    <div className={cx('ct-ph', className)} role="status" aria-label={label}>
      {height
        ? <span className="ct-ph__b" style={{ height }} />
        : Array.from({ length: lines }, (_, i) => <span key={i} className="ct-ph__l" style={{ width: i === lines - 1 && lines > 1 ? '58%' : PH_W[i % PH_W.length] }} />)}
    </div>
  );
}
