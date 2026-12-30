import { React, useState, useEffect, useLayoutEffect, useRef, useId, cx, Icon, useDrawIn, useMotion, Sparkle, stillMotion, whenMostlyInView } from './shared.jsx';
import { Button } from './actions.jsx';
import { say } from './text.jsx';

// Headings follow the results card (Dec 24). RxCard's `level` sets its title. What sits directly in the card is one
// level below it, and what sits in a section is one below the section's own title, so no level is skipped.
const Level = React.createContext({ section: 2, part: 3 });
const Subhead = ({ children }) => {
  const Tag = `h${Math.min(6, React.useContext(Level).part)}`;
  return <Tag className="ct-subhead">{children}</Tag>;
};

/** A small label: Stable, Latest, “you”, Commonly: Direct admission. */
export function Badge({ variant = 'solid', className, children }) {
  return <span className={cx('ct-badge', `ct-badge--${variant}`, className)}>{children}</span>;
}

/** An ⓘ button that opens a short note under a heading, such as “What is an interest code?”. */
export function InfoTip({ label = 'More information', open: openProp, onOpenChange, children, className }) {
  const [own, setOwn] = useState(false);
  const open = openProp ?? own;
  const set = (v) => { setOwn(v); onOpenChange && onOpenChange(v); };
  const id = useId();
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const key = (e) => { if (e.key !== 'Escape') return; if (ref.current && ref.current.contains(document.activeElement)) ref.current.querySelector('button').focus(); set(false); };
    const click = (e) => { if (ref.current && !ref.current.contains(e.target)) set(false); };
    document.addEventListener('keydown', key); document.addEventListener('pointerdown', click);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', click); };
  });
  return (
    <span className={cx('ct-infotip', className)} ref={ref}>
      <button type="button" className={cx('ct-infotip__btn', open && 'is-open')} aria-label={label} aria-expanded={open} aria-controls={id} onClick={() => set(!open)}>
        <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle className="ct-infotip__disc" cx="11" cy="11" r="9" strokeWidth="1.8" /><circle className="ct-infotip__dot" cx="11" cy="6.9" r="1.3" /><path className="ct-infotip__bar" d="M11 10v6" strokeWidth="2.1" strokeLinecap="round" /></svg>
      </button>
      {open ? <span className="ct-infotip__pop" id={id} role="note">{children}</span> : null}
    </span>
  );
}

/** The results card: Rx mark, title and test details, with the counselor handout as its footer.
 * `level` is the title's heading level: 1 on Test result, 2 on My results. The headings inside follow it. */
export function RxCard({ title = 'Test result', level = 1, meta = [], handout, className, children }) {
  const Title = `h${level}`;
  return (
    <Level.Provider value={{ section: level + 1, part: level + 1 }}>
    <article className={cx('ct-rx', className)} aria-label={title}>
      <header className="ct-rx__head">
        <div className="ct-rx__title"><span className="ct-rx__mark" aria-hidden="true">R<span>x</span></span><Title className="ct-rx__h">{title}</Title></div>
        {meta.length ? <div className="ct-rx__meta">{meta.map((m, i) => <div key={i}>{m}</div>)}</div> : null}
      </header>
      {children}
      {handout ? <div className="ct-rx__handout">{handout}</div> : null}
    </article>
    </Level.Provider>
  );
}

/** A section inside the results card, with the 2px rule above its heading. */
export function RxSection({ title, first = false, className, children }) {
  const { section } = React.useContext(Level), Title = `h${section}`;
  return (
    <section className={cx('ct-rxsec', first && 'ct-rxsec--first', className)}>
      {title ? <Title className="ct-rxsec__h">{title}</Title> : null}
      <Level.Provider value={{ section: section + 1, part: section + 1 }}>{children}</Level.Provider>
    </section>
  );
}

/** The headline of the results: what the picks point to, inside the gold rim. The rim turns slowly; it stops under reduced motion. */
// Results reveal (Motion step 3): the first time it comes into view, the words inside come into
// focus from a blur (duration-focus), and only then does the rim start to turn.
// Results reveal (Dec 18): the words come into focus, then fourteen gold glints in three tones
// and sizes twinkle around the rim and the rim swells once before it starts to turn. Plays once, the first
// time the box comes into view; never with reduced motion, in print or on the still version.
const RX_SPARKS = [
  [1, -4, 0, 30, 1], [9, -9, 150, 16], [24, -2, 300, 22, 2], [47, -8, 70, 16, 1], [66, -3, 400, 24], [84, -9, 200, 16, 2], [99, 0, 50, 26, 1],
  [100.5, '45%', 350, 20], [96, 'calc(100% - 2px)', 500, 30, 1], [78, 'calc(100% + 8px)', 600, 16], [55, 'calc(100% + 3px)', 450, 22, 2],
  [31, 'calc(100% + 9px)', 650, 16, 1], [12, 'calc(100% + 1px)', 400, 24], [0, '55%', 550, 20, 2],
];
// ring="scroll" (My results, Dec 18): the rim's swell, glints and turning wait for the reader's
// first scroll, and play once the box is in view after it. The words still come into focus on view.
function useRingAfterScroll(ref, on) {
  useEffect(() => {
    const el = ref.current;
    if (!on || !el || typeof IntersectionObserver !== 'function' || stillMotion() || el.getAttribute('data-draw') === 'still') return undefined;
    el.setAttribute('data-ring', 'wait');
    let scrolled = false, seen = false;
    const opts = { capture: true, passive: true };
    const tryGo = () => { if (scrolled && seen) { el.setAttribute('data-ring', 'go'); stop(); } };
    const onScroll = () => { scrolled = true; tryGo(); };
    const unwatch = whenMostlyInView(el, () => { seen = true; tryGo(); });
    const stop = () => { unwatch(); document.removeEventListener('scroll', onScroll, opts); };
    document.addEventListener('scroll', onScroll, opts);
    return stop;
  }, [on]);
}

export function RxSummary({ label = 'Your picks point to:', headline, children, still = false, ring = 'view', className }) {
  const draw = useDrawIn();
  const motion = useMotion();
  const spark = !still && motion;
  useRingAfterScroll(draw, spark && ring === 'scroll');
  return (
    <div className={cx('ct-rxsum', still && 'ct-rxsum--still', className)} ref={draw}>
      <div className="ct-rxsum__in">
        <p className="ct-rxsum__label">{label}</p>
        <p className="ct-rxsum__h">{headline}</p>
        {children ? <p className="ct-rxsum__text">{children}</p> : null}
      </div>
      {spark ? <Sparkle className="ct-rxsum__spark" points={RX_SPARKS} /> : null}
    </div>
  );
}

/** The three letters of an interest code, strongest first, each with its name and what it means. */
// Results reveal: the first time it comes into view, the letters rise into focus one at a time,
// strongest first, each followed by its name and what it means.
export function InterestCode({ letters = [], intro, info, infoOpen, onInfoOpenChange, className }) {
  const draw = useDrawIn();
  return (
    <div className={cx('ct-icode', className)} ref={draw}>
      <Subhead>{say('code.title')}{info ? <InfoTip label={say('code.what')} open={infoOpen} onOpenChange={onInfoOpenChange}>{info}</InfoTip> : null}</Subhead>
      {intro ? <p className="ct-note ct-icode__intro">{intro}</p> : null}
      <div className="ct-icode__letters">
        {letters.map((l, n) => (
          <div key={l.letter} className={cx('ct-icode__item', l.tossUp && 'is-tossup')} style={{ '--i': n }}>
            <div className="ct-icode__L" aria-hidden="true">{l.letter}</div>
            <div className="ct-icode__n">{l.name}{l.tossUp ? <span className="ct-icode__tag">{' '}<span>{say('code.tossUp')}</span></span> : null}</div>
            <div className="ct-icode__g">{l.gloss}</div>
            {/* Every column keeps all five rows, empty or not, so the rows line up across the three letters (Dec 18). */}
            <div className="ct-icode__st">{l.detail || null}</div>
            <div className="ct-icode__b">{l.stable ? <Badge>{say('code.stable')}</Badge> : null}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const FOCUS = [['focus.level1', 3], ['focus.level2', 1.2], ['focus.level3', 0]];
/** How sharp the read is: blurred, softer, sharp eyes for 1, 2–3 and 4+ tests. level is 1, 2 or 3. */
export function FocusMeter({ level = 3, children, className }) {
  // Results reveal (Dec 18): the current eye comes into focus from a heavy blur to its own level
  // (a 1-test eye stays soft), then its outline appears.
  const draw = useDrawIn();
  return (
    <div className={cx('ct-focus', className)} ref={draw}>
      <span className="ct-focus__eyes" aria-hidden="true">
        {FOCUS.map(([t, blur], i) => (
          <span key={t} className={cx('ct-focus__e', i + 1 === level && 'is-on')}>
            <b style={{ filter: blur ? `blur(${blur}px)` : 'none', '--blur': `${blur}px` }}><Icon name="eye" size={30} strokeWidth={2.4} /></b>{say(t)}
          </span>
        ))}
      </span>
      <p className="ct-focus__msg">{children}</p>
    </div>
  );
}

/** How the picks lean across the six interest types. The middle line is neutral; the top types are solid. */
export function LeanMeters({ title = say('results.leanTitle'), rows = [], note = say('results.neutral'), className }) {
  const draw = useDrawIn();
  const reading = (r) => {
    const words = say(r.value > 52 ? 'lean.more' : r.value < 48 ? 'lean.less' : 'lean.about', { type: r.label, value: r.value });
    return r.top ? say('lean.top', { reading: words }) : words;
  };
  return (
    <div className={cx('ct-lean', className)} ref={draw}>
      {title ? <Subhead>{title}</Subhead> : null}
      {rows.map((r, n) => (
        <div key={r.label} className="ct-lean__row" style={{ '--i': n }}>
          <span>{r.label}</span>
          <div className="ct-lean__bar" role="img" aria-label={reading(r)}>
            {/* Bars run both ways from the neutral middle: right means picked more than neutral, left means less (decided Dec 17). */}
            <i className={cx(r.top && 'is-top', r.value >= 50 ? 'is-more' : 'is-less')} style={r.value >= 50 ? { left: '50%', width: `${r.value - 50}%` } : { left: `${r.value}%`, width: `${50 - r.value}%` }} />
          </div>
          <span className="ct-lean__v" aria-hidden="true">{r.value}%</span>
        </div>
      ))}
      <div className="ct-lean__axis" aria-hidden="true"><span /><span className="ct-lean__ends"><span>{say('lean.axisLess')}</span><span>{say('lean.axisMore')}</span></span><span /></div>
      {note ? <p className="ct-note">{note}</p> : null}
    </div>
  );
}

/** The interest code of each test in a row, newest last, with the latest one filled. */
export function CodeStrip({ title = 'Your code, test by test', tests = [], earlier = 0, className }) {
  return (
    <div className={cx('ct-codestrip', className)}>
      {title ? <Subhead>{title}</Subhead> : null}
      <ol className="ct-codestrip__row">
        {earlier ? <li className="ct-codestrip__more">{say('codeStrip.earlier', { number: earlier })}</li> : null}
        {tests.map((t, i) => (
          <li key={i} className={cx(i === tests.length - 1 && 'is-latest')}><small>{t.date}</small><b>{t.code}</b></li>
        ))}
      </ol>
    </div>
  );
}

/** A list of majors with a count on the right: majors picked the most, or the ranked top majors.
 * `count` is words, such as “Picked 5 times”. `times` is a number: it shows as “5×” and is read as “Picked 5 times”. */
export function PickList({ title, note, items = [], ranked = false, className }) {
  return (
    <div className={cx('ct-picks', className)}>
      {title ? <Subhead>{title}</Subhead> : null}
      {note ? <p className="ct-note ct-picks__note">{note}</p> : null}
      <ol className={cx('ct-picks__list', ranked && 'is-ranked')}>
        {items.map((it, i) => (
          <li key={it.name} className="ct-picks__row">
            {ranked ? <span className="ct-picks__rk">{i + 1}</span> : null}
            <div className="ct-picks__main"><a className="ct-majorlink" href={it.href || '#'}>{it.name}</a>{it.detail ? <div className="ct-picks__d">{it.detail}</div> : null}</div>
            {it.times != null
              ? <span className="ct-picks__n"><span aria-hidden="true">{say('recent.times', { number: it.times })}</span><span className="ct-sr">{say('picks.times', { number: it.times })}</span></span>
              : it.count ? <span className="ct-picks__n">{it.count}</span> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Fields the student showed interest in: one dot each time a field showed up, filled when they picked it. */
export function FieldDots({ title = 'Fields you showed interest in', note = 'Each dot is one time a field showed up. Filled means you picked it.', rows = [], unpicked, max = 12, className }) {
  const draw = useDrawIn();
  return (
    <div className={cx('ct-fdots', className)} ref={draw}>
      {title ? <Subhead>{title}</Subhead> : null}
      {note ? <p className="ct-note ct-fdots__note">{note}</p> : null}
      <div className="ct-fdots__rows">
        {rows.map((r, n) => (
          <div key={r.field} style={{ '--i': n }}>
            <div className="ct-fdots__l"><span>{r.field}</span><span className="ct-fdots__c">{r.label ?? say('fields.count', { picked: r.picked, shown: r.shown })}</span></div>
            {r.shown > max
              // Past `max` dots, counting gets hard: a short bar shows the share instead, beside the same "8 of 20" count (decided Dec 17).
              ? <div className="ct-fdots__bar" aria-hidden="true"><i style={{ width: `${Math.round((r.picked / r.shown) * 100)}%` }} /></div>
              : <div className="ct-fdots__d" aria-hidden="true">{Array.from({ length: r.shown }, (_, i) => <i key={i} className={i < r.picked ? 'is-on' : undefined} style={{ '--j': i }} />)}</div>}
          </div>
        ))}
      </div>
      {unpicked ? <p className="ct-note ct-fdots__seen">{say('fields.unpicked', { fields: unpicked })}</p> : null}
    </div>
  );
}

/** A large link to a major’s guide: the name, a line under it and an arrow. */
export function GuideCard({ name, href = '#', line = say('map.read'), className }) {
  return (
    <a className={cx('ct-guidecard', className)} href={href} aria-label={line === say('map.read') ? say('guideCard.label', { major: name }) : `${name}. ${line}`}>
      <span className="ct-guidecard__t"><b>{name}</b><span>{line}</span></span>
      <Icon name="arrow-right" size={22} />
    </a>
  );
}

/** One past test in Recent tests: number and date, its headline, what was picked most and its code. */
export function TestCard({ number, date, latest = false, headline, pickedMost, pickedHref = '#', stats, code, toss = [], href, onView, className }) {
  return (
    <article className={cx('ct-testcard', className)} aria-label={say('testCard.label', { number, date })}>
      <div className="ct-testcard__top"><span><b>{say('testCard.number', { number })}</b>, {date}</span>{latest ? <Badge>{say('testCard.latest')}</Badge> : null}</div>
      <p className="ct-testcard__h">{headline}</p>
      <p className="ct-testcard__meta">{say('testCard.pickedMost')} <a href={pickedHref}>{pickedMost}</a><br />{stats}<br />{say('testCard.code')} <b className="ct-code" aria-hidden="true">{String(code).split('').map((l, i) => <span key={i} className={toss.includes(i) ? 'is-toss' : undefined}>{l}</span>)}</b><span className="ct-sr">{String(code).split('').join(' ')}{toss.map((i) => ` ${say('testCard.tossUp', { letter: String(code)[i] })}`).join('')}</span></p>
      <div className="ct-testcard__act">{href ? <a className="ct-textbtn" href={href} onClick={onView}>{say('common.viewResults')}</a> : <button type="button" className="ct-textbtn" onClick={onView}>{say('common.viewResults')}</button>}</div>
    </article>
  );
}

/** A row of cards that scrolls sideways, with round arrows at both ends. Recent tests and Recent picks use it. */
export function CardRow({ label, prevLabel = 'Back', nextLabel = 'More', startPage = 0, children, className }) {
  const ref = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const check = () => {
    const el = ref.current; if (!el) return;
    setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  };
  useLayoutEffect(() => { const el = ref.current; if (el && startPage) el.scrollLeft = startPage * (el.clientWidth - 60); check(); }, []);
  // The arrows and the tab stop are only there while there is something to scroll to (Dec 24).
  useEffect(() => {
    const el = ref.current; if (!el || typeof ResizeObserver !== 'function') return undefined;
    check();
    const ro = new ResizeObserver(check); ro.observe(el);
    return () => ro.disconnect();
  }, [React.Children.count(children)]);
  const go = (dir) => {
    const el = ref.current; if (!el) return;
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * (el.clientWidth - 60), behavior: still ? 'auto' : 'smooth' });
  };
  const scrolls = React.Children.count(children) > 1 && !(edge.start && edge.end);
  return (
    <div className={cx('ct-recent__wrap', !edge.end && 'has-more', !edge.start && 'has-less', className)}>
      {scrolls ? <button type="button" className="ct-recent__arrow ct-recent__arrow--prev" aria-label={prevLabel} disabled={edge.start} onClick={() => go(-1)}><Icon name="chevron-left" size={22} /></button> : null}
      <div className="ct-recent__row" role="list" aria-label={label} tabIndex={scrolls ? 0 : undefined} ref={ref} onScroll={check}>{React.Children.map(children, (c) => <div role="listitem">{c}</div>)}</div>
      {scrolls ? <button type="button" className="ct-recent__arrow ct-recent__arrow--next" aria-label={nextLabel} disabled={edge.end} onClick={() => go(1)}><Icon name="chevron-right" size={22} /></button> : null}
    </div>
  );
}

/** Recent tests as a row of cards that scrolls sideways, with round arrows at both ends. */
export function RecentTests({ title = 'Test history', count, takeHref, onTakeAnother, startPage = 0, children, className }) {
  const n = React.Children.count(children);
  return (
    <section className={cx('ct-recent', className)} aria-label={title}>
      <div className="ct-recent__head"><h2>{title} <span>({count ?? n})</span></h2>{takeHref ? <a className="ct-recent__new" href={takeHref} onClick={onTakeAnother}>{say('common.takeAnother')}</a> : onTakeAnother !== undefined ? <button type="button" className="ct-recent__new" onClick={onTakeAnother}>{say('common.takeAnother')}</button> : null}</div>
      <CardRow label={title} prevLabel={say('history.newer')} nextLabel={say('history.older')} startPage={startPage}>{children}</CardRow>
    </section>
  );
}

/** How much of the catalog the student has seen. */
export function ExploredMeter({ title = 'How much you’ve explored', seen, total, className }) {
  const pct = total ? Math.round((seen / total) * 100) : 0;
  const draw = useDrawIn();
  return (
    <div className={cx('ct-explored', className)} ref={draw}>
      {title ? <Subhead>{title}</Subhead> : null}
      <div className="ct-explored__row"><span>{say('explored.seen', { seen, total, percent: pct })}</span><div className="ct-progress" role="img" aria-label={say('explored.label', { percent: pct })}><i style={{ width: `${pct}%` }} /></div></div>
    </div>
  );
}

/** Your fields, test by test: a stronger color means picked more; a dashed box means the field didn’t come up. Five navy steps.
 * Each box shows its count on hover, tap or keyboard focus: Tab reaches the chart once, then the arrow keys move from box to box.
 * On paper it shows the first 12 tests it is given, at the width of the page. */
export function Heatmap({ title = 'Your fields, test by test', note, tests = [], rows = [], onShowAll, showAllLabel, expanded = false, className }) {
  // Five shades (decided Dec 17): seven sat too close together to tell apart.
  const bin = (v) => Math.max(1, Math.min(5, Math.ceil(v * 5)));
  // One tooltip for the whole chart, drawn outside the scrolling table so it never gets clipped.
  const wrap = useRef(null);
  const [tip, setTip] = useState(null);
  const place = (el, key, text) => {
    const w = wrap.current; if (!w) return;
    const a = w.getBoundingClientRect(), b = el.getBoundingClientRect();
    setTip({ key, text, x: b.left - a.left + b.width / 2, y: b.top - a.top });
  };
  const hide = () => setTip(null);
  // The box that Tab lands on: [row, test]. The arrow keys move it.
  const [spot, setSpot] = useState([0, 0]);
  const at = [Math.min(spot[0], rows.length - 1), Math.min(spot[1], tests.length - 1)];
  const onKey = (e) => {
    const step = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
    const cell = e.target.getAttribute && e.target.getAttribute('data-cell');
    if (!cell || (!step && e.key !== 'Home' && e.key !== 'End')) return;
    e.preventDefault();
    const [r, c] = cell.split('|').map(Number);
    const to = step ? [Math.max(0, Math.min(rows.length - 1, r + step[0])), Math.max(0, Math.min(tests.length - 1, c + step[1]))] : [r, e.key === 'Home' ? 0 : tests.length - 1];
    const next = wrap.current && wrap.current.querySelector(`[data-cell="${to.join('|')}"]`);
    if (next) next.focus();
  };
  const box = (c, i, n) => {
    const key = `${n}|${i}`, words = c ? say('heat.cell', { test: tests[i], picked: c.picked, shown: c.shown }) : say('heat.emptyLong');
    const show = (e) => place(e.currentTarget, key, words);
    return (
      <button type="button" data-cell={key} tabIndex={n === at[0] && i === at[1] ? 0 : -1}
        className={cx('ct-heat__c', c ? `ct-heat__c--${bin(c.picked / c.shown)}` : 'is-empty', tip && tip.key === key && 'is-tip')}
        onMouseEnter={show} onMouseLeave={hide} onClick={show} onBlur={hide} onFocus={(e) => { setSpot([n, i]); show(e); }}>
        <span className="ct-sr">{c ? say('heat.picked', { picked: c.picked, shown: c.shown }) : say('heat.empty')}</span>
      </button>
    );
  };
  // Scrolling moves the boxes: the tip goes, unless it belongs to the box that has focus.
  const onScroll = () => {
    const el = document.activeElement;
    if (tip && el && el.getAttribute('data-cell') === tip.key) place(el, tip.key, tip.text); else hide();
  };
  const old = (i) => (i >= 12 ? 'ct-heat__old' : undefined);
  const draw = useDrawIn();
  return (
    <div className={cx('ct-heat', className)} ref={wrap}>
      {title ? <Subhead>{title}</Subhead> : null}
      {note ? <p className="ct-note ct-heat__note">{note}</p> : null}
      <div className="ct-heat__key" aria-hidden="true">
        <span>{say('heat.less')}</span>{[1, 2, 3, 4, 5].map((n) => <i key={n} className={`ct-heat__c ct-heat__c--${n}`} />)}<span>{say('heat.more')}</span>
        <span className="ct-heat__none"><i className="ct-heat__c is-empty" />{say('heat.empty')}</span>
      </div>
      <div className="ct-heat__scroll" role="region" aria-label={title} onScroll={onScroll} onKeyDown={onKey} ref={draw}>
        <table className="ct-heat__grid" style={{ '--heat-tests': tests.length }}>
          <colgroup><col className="ct-heat__lc" />{tests.map((t, i) => <col key={t} className={old(i)} />)}<col className="ct-heat__ac" /></colgroup>
          <thead><tr><th scope="col" className="ct-heat__lh">{say('heat.test')}</th>{tests.map((t, i) => <th key={t} scope="col" className={old(i)}>{t}</th>)}<th scope="col" className="ct-heat__all">{say('heat.all')}</th></tr></thead>
          <tbody>
            {rows.map((r, n) => (
              <tr key={r.field}>
                <th scope="row" className="ct-heat__lh">{r.field}</th>
                {r.cells.map((c, i) => <td key={i} className={old(i)} style={{ '--i': i }}>{box(c, i, n)}</td>)}
                <td className="ct-heat__all">{r.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {tip ? <span className="ct-heat__tip" aria-hidden="true" style={{ left: tip.x, top: tip.y }}>{tip.text}</span> : null}
      {onShowAll ? <button type="button" className="ct-linkbtn" aria-expanded={expanded} onClick={onShowAll}>{showAllLabel || say('heat.showAll')}</button> : null}
    </div>
  );
}

/** The footer of a results card: bring it to a counselor, print it, sign and date it.
 * `address`: the site's address, for the line at the foot of a printed page. */
export function Handout({ title = say('results.handout'), printLabel = 'Print test result', onPrint, address, className }) {
  return (
    <div className={cx('ct-handout', className)}>
      <div className="ct-handout__top"><b>{title}</b><button type="button" className="ct-printlink" onClick={onPrint}><Icon name="print" size={18} />{printLabel}</button></div>
      <div className="ct-handout__sign" aria-hidden="true"><div><span /><small>{say('handout.reviewedWith')}</small></div><div><span /><small>{say('handout.date')}</small></div></div>
      {address ? <p className="ct-handout__foot ct-only-print">{say('results.printFoot', { address })}</p> : null}
    </div>
  );
}

/** Combined results unlocked (Dec 18): the note on Test result after the third test, the one that
 * unlocks My results' combined results. Its button gets the Test complete ring and glints, once, when
 * the note appears. Show it on that test result only, the first time. */
export function UnlockNote({ title = 'Combined results unlocked', children = '3 tests in. See what holds steady.', action = 'See combined results', href, onAction, celebrate = true, className }) {
  return (
    <section className={cx('ct-unlocknote', className)} aria-label={title}>
      <div className="ct-unlocknote__txt">
        <h2 className="ct-unlocknote__h">
          <svg className="ct-unlocknote__mark" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0c.6 4.6 2.8 7 8 8-5.2 1-7.4 3.4-8 8-.6-4.6-2.8-7-8-8 5.2-1 7.4-3.4 8-8z" /></svg>
          {title}
        </h2>
        {children ? <p>{children}</p> : null}
      </div>
      <Button className="ct-unlocknote__btn" href={href} onClick={onAction} sparkle={celebrate}>{action}</Button>
    </section>
  );
}

/** The band on My results before the third test: how many tests are left to unlock combined results. */
export function UnlockPanel({ testsTaken = 1, needed = 3, href, onTakeAnother, className }) {
  const left = Math.max(0, needed - testsTaken);
  const head = left === 1 ? say('unlock.one') : say('unlock.many', { number: left <= 4 ? say(`unlock.number${left}`) : left });
  return (
    <section className={cx('ct-unlock', className)} aria-label={say('unlock.label')}>
      <div className="ct-unlock__in">
        <h2>{head}</h2>
        <p>{say('unlock.text')}</p>
        <Button className="ct-unlock__btn" href={href} onClick={onTakeAnother}>{say('common.takeAnother')}</Button>
      </div>
    </section>
  );
}
