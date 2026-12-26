import { React, cx, useState, useRef, useLayoutEffect, stillMotion, isAuto, Sparkle as Glints } from './shared.jsx';
import { Wordmark } from './navigation.jsx';
import { say, fill } from './text.jsx';

/** The top of the test: wordmark, round count and the progress bar. total 0 means “until I’m done”. */
export function GameHead({ round, total = 25, hint, layout, className }) {
  const auto = isAuto(layout), phone = layout === 'phone';
  // The bar counts picks made, so round 1 starts empty and the last round sits one pick short of full.
  const pct = total ? Math.min(100, Math.round((Math.max(0, round - 1) / total) * 100)) : null;
  return (
    <div className={cx('ct-gamehead', auto && 'ct-gamehead--auto', phone && 'ct-gamehead--phone', className)}>
      <div className="ct-gamehead__row">
        {phone ? null : <Wordmark size="test" className={auto ? 'ct-only-wide' : undefined} />}
        <span className="ct-gamehead__countwrap">
          <span className="ct-gamehead__count">{total ? say('test.roundOf', { round, total }) : <>{say('test.round', { round })}{phone || auto ? <span className={auto ? 'ct-only-phone' : undefined} aria-label={` ${say('test.untilDone')}`}> {say('test.ofNoEnd')}</span> : null}</>}</span>
          {hint ? <span className="ct-gamehead__hint">{hint}</span> : null}
        </span>
      </div>
      <div className="ct-progress" role="progressbar" aria-label={say('test.rounds')} aria-valuemin={0} aria-valuemax={total || undefined} aria-valuenow={round}>
        {pct != null ? <i style={{ width: `${pct}%` }} /> : <i className="ct-progress__open" />}
      </div>
    </div>
  );
}

/** A note between the question and the phoropter: playoff rounds, a repeat. */
export function GameNote({ children, className }) {
  return <p className={cx('ct-gamenote', className)}>{children}</p>;
}

/** One lens of the phoropter: a major to pick. */
// Motion step 3 (Dec 18), the eye-exam feel: a new major turns in like a lens being dialed in
// (from -70° and blurred to sharp, duration-turn); the major it replaces dims and turns away
// (duration-base, ease-exit) on a copy that can't be clicked; a kept major clicks into focus
// (duration-fast); and a streak of 3 or more, or a retirement, gets a short gold sparkle.
// None of it holds up the next pick: the button is live the whole time. Reduced motion: none of it.
const SPARKS = [[-14, -10, 0], [104, -14, 70], [-8, 22, 140], [110, 18, 210]];
const POP_SPARKS = [[-12, -14, 220], [104, -18, 280], [-16, 34, 340], [108, 30, 400], [46, -30, 460], [30, 62, 520], [72, 60, 580]];
const Sparkle = ({ className }) => <Glints points={SPARKS} className={cx('ct-lens__spark', className)} />;
// The badge's words: “Beat 1 major”, then “Beat 3 majors in a row”. Phones say “3 in a row”,
// because the bottom of a round lens is too narrow for the long form (Dec 18).
const keptWords = (kept, short) => (typeof kept === 'number' && kept > 1 ? say(short ? 'lens.inARow' : 'lens.beatMany', { number: kept }) : say('lens.beatOne'));
function LensFace({ side, name, field, description, kept, showDescription, layout }) {
  const desc = showDescription && description;
  return (
    <>
      <span className="ct-lens__tag">{side}</span>
      <span className="ct-lens__name">{name}</span>
      {/* The field only shows when descriptions are off: with a description it repeats what the
          description says, and it costs a line the long names need (Dec 18). */}
      {field && !desc ? <span className="ct-lens__field">{field}</span> : null}
      {desc ? <span className="ct-lens__desc">{description}</span> : null}
      {kept ? <span className="ct-lens__kept">{isAuto(layout)
        ? <><span className="ct-lens__long">{keptWords(kept, false)}</span><span className="ct-lens__short">{keptWords(kept, true)}</span></>
        : keptWords(kept, layout === 'phone')}</span> : null}
    </>
  );
}
export function Lens({ side = 'A', name, field, description, kept = false, showDescription = true, layout, retiring = false, retiredPop, onPick, className }) {
  const label = `${side}: ${name}.${showDescription && description ? ` ${description}` : field ? ` ${field}.` : ''}${kept ? ` ${keptWords(kept, false)}.` : ''}`;
  const n = typeof kept === 'number' ? kept : kept ? 1 : 0;
  // A name over 28 characters usually runs to three lines; the description then gets two.
  const long = typeof name === 'string' && name.length > 28;
  // What changed since the last render decides the motion: a new major turns in; the same major
  // with a higher count was just picked, so it clicks into focus. The choice sticks until the next change.
  const last = useRef(null), mode = useRef({ m: 'turn', spark: false }), seq = useRef(0);
  const prev = last.current;
  let { m, spark } = mode.current;
  if (!prev || prev.name !== name) { m = 'turn'; spark = false; }
  else if (n !== prev.n) { m = 'snap'; spark = n > prev.n && n >= 3; }
  const changed = !prev || prev.name !== name || n !== prev.n;
  const key = changed && prev ? seq.current + 1 : seq.current;
  const [ghost, setGhost] = useState(null);
  const timer = useRef(0);
  useLayoutEffect(() => {
    const p = last.current;
    mode.current = { m, spark }; seq.current = key;
    last.current = { name, field, description, kept, n, showDescription };
    if (p && p.name !== name && !stillMotion()) {
      clearTimeout(timer.current);
      setGhost({ ...p, id: key, retired: retiring });
      timer.current = setTimeout(() => setGhost(null), retiring ? 1300 : 400);
    }
  }, [name, n]);
  useLayoutEffect(() => () => clearTimeout(timer.current), []);
  const sparkle = spark && !stillMotion();
  return (
    <button type="button" className={cx('ct-lens', `ct-lens--${side.toLowerCase()}`, isAuto(layout) ? 'ct-lens--auto' : layout === 'phone' && 'ct-lens--phone', long && 'is-long', className)} data-side={side} aria-label={label} onClick={() => onPick && onPick(side)}>
      {ghost ? (
        <span key={`g${ghost.id}`} className={cx('ct-lens__ghost', ghost.retired && 'is-retired')} aria-hidden="true">
          {/* A retiring major's badge doesn't turn away with the rest: it pops up out of the lens,
              turns gold and sparkles ("5 in a row / Time for a new major"), then the next major turns in (Dec 18). */}
          <span className="ct-lens__content"><LensFace side={side} {...ghost} kept={ghost.retired ? 0 : ghost.kept} layout={layout} /></span>
          {ghost.retired ? (
            <span className="ct-lens__pop">
              <b>{say('lens.inARow', { number: ghost.n + 1 })}</b><span>{say('lens.newMajor')}</span>
              <Glints points={POP_SPARKS} className="ct-lens__popspark" />
            </span>
          ) : null}
        </span>
      ) : null}
      {/* retiredPop (a number) freezes the retirement pop at its peak over this lens, for state boards
          and screenshots: the moment a major retires after that many in a row. */}
      {retiredPop ? <span className="ct-lens__pop is-still" aria-hidden="true"><b>{say('lens.inARow', { number: retiredPop })}</b><span>{say('lens.newMajor')}</span></span> : null}
      <span key={key} className={cx('ct-lens__content', `is-${m}`, retiredPop && 'is-behind')}>
        <LensFace side={side} name={name} field={field} description={description} kept={kept} showDescription={showDescription} layout={layout} />
        {sparkle ? <Sparkle /> : null}
      </span>
    </button>
  );
}

/** The test’s signature object: the gunmetal housing with lens A and lens B. Phones stack them, A on top. */
// Retirement: a major kept `retireAt` times in a row leaves for good. Phoropter spots it two ways, so
// clicks and the A/B keys both count: the lens just clicked gets a new major, or both lenses change at
// once and one of them was a pick away from the cap. A screen reader hears it from a status line.
// The same line reads each new major: give `round` and `newMajorText`, the Test page's own text with
// {number}, {side} and {major} (Dec 24).
const keptN = (k) => (typeof k === 'number' ? k : k ? 1 : 0);
export function Phoropter({ a, b, showDescriptions = true, layout, retireAt = 5, round, newMajorText, onPick, className }) {
  const picked = useRef({ side: null, t: 0 });
  const pick = (side) => { picked.current = { side, t: Date.now() }; onPick && onPick(side); };
  const prev = useRef(null);
  const p = prev.current;
  const cur = { A: a || {}, B: b || {} };
  const both = !!p && p.A.name !== cur.A.name && p.B.name !== cur.B.name;
  const retiring = (S) => !!p && p[S].name !== cur[S].name
    && ((picked.current.side === S && Date.now() - picked.current.t < 1000) || (both && p[S].n >= retireAt - 1));
  const rA = retiring('A'), rB = retiring('B');
  const [msg, setMsg] = useState('');
  useLayoutEffect(() => {
    const was = prev.current;
    if (was) {
      const out = [rA || rB ? say('lens.retired', { major: (rA ? was.A : was.B).name, number: retireAt }) : null];
      if (newMajorText) ['A', 'B'].forEach((S) => { if (was[S].name !== cur[S].name) out.push(fill(newMajorText, { number: round, side: S, major: cur[S].name })); });
      const words = out.filter(Boolean).join(' ');
      if (words) setMsg(words);
    }
    prev.current = { A: { name: cur.A.name, n: keptN(cur.A.kept) }, B: { name: cur.B.name, n: keptN(cur.B.kept) } };
  }, [cur.A.name, cur.B.name, keptN(cur.A.kept), keptN(cur.B.kept)]);
  return (
    <div className={cx('ct-phoropter', isAuto(layout) ? 'ct-phoropter--auto' : layout === 'phone' && 'ct-phoropter--phone', className)}>
      <Lens side="A" {...a} showDescription={showDescriptions} layout={layout} retiring={rA} onPick={pick} />
      <Lens side="B" {...b} showDescription={showDescriptions} layout={layout} retiring={rB} onPick={pick} />
      <span className="ct-sr" role="status">{msg}</span>
    </div>
  );
}
