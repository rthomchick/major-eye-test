import { React, useState, useEffect, useRef, useId, cx, Icon, formatFact, useDrawIn, usePhone, useAwake, isAuto } from './shared.jsx';
import { Badge } from './results.jsx';
import { ChipGroup, Chip } from './actions.jsx';
import { say, fill } from './text.jsx';

/** A numbered source marker, [5], that jumps to the source list. */
export function Cite({ n, onClick, className }) {
  // A real link, so it still goes to its source with JavaScript off (Dec 30)
  return <sup className={cx('ct-cite', className)}><a href={`#source-${n}`} aria-label={say('cite.source', { number: n })} onClick={onClick ? (e) => { e.preventDefault(); onClick(n); } : undefined}><span>[{n}]</span></a></sup>;
}

// “Photo: Name on Unsplash”, with a link on the name (the photographer's page) and on “Unsplash” (the photo's page).
function PhotoCredit({ credit, creditHref, photoHref }) {
  const on = say('banner.onUnsplash'), at = on.indexOf('Unsplash');
  const site = !photoHref ? on : at < 0 ? <a href={photoHref}>{on}</a> : <>{on.slice(0, at)}<a href={photoHref}>Unsplash</a>{on.slice(at + 8)}</>;
  return <>{say('banner.photo')} {creditHref ? <a href={creditHref}>{credit}</a> : credit} {site}</>;
}

/** The top of a major guide: name, one-line pitch, three figures and a photo with a gold edge. */
export function MajorBanner({ name, lede, stats = [], photo, layout, className }) {
  // A fact without a number is left out; counts of 1,000 or more read compact ("3.7k"); minus signs are true minus signs.
  const facts = stats.map((s) => ({ ...s, value: formatFact(s.value) })).filter((s) => s.value);
  return (
    <section className={cx('ct-banner', isAuto(layout) ? 'ct-banner--auto' : layout === 'phone' && 'ct-banner--phone', className)}>
      <div className="ct-banner__text">
        <h1 style={{ '--word': Math.max(...String(name || ' ').split(/[\s-]+/).map((w) => w.length), 1) }}>{name}</h1>
        {lede ? <p className="ct-banner__lede">{lede}</p> : null}
        {facts.length ? <div className="ct-banner__stats">{facts.map((s) => <div key={s.label} className="ct-stat"><span>{s.label}</span><b>{s.value}</b></div>)}</div> : null}
      </div>
      {photo ? (
        <figure className="ct-banner__fig">
          <div className="ct-banner__photo">{photo.src ? <img src={photo.src} alt={photo.alt || ''} /> : null}<i /></div>
          {photo.credit ? <figcaption><PhotoCredit {...photo} /></figcaption> : null}
        </figure>
      ) : null}
    </section>
  );
}

/** A short quote from someone in the field, with a gold rule and who said it. */
export function PullQuote({ quote, children, className }) {
  return (
    <figure className={cx('ct-quote', className)}>
      <blockquote>“{quote}”</blockquote>
      {children ? <figcaption>{children}</figcaption> : null}
    </figure>
  );
}

/** A video in a 16:9 frame. Nothing loads from the video's own site until the student presses Play; then its player, with
 * its captions and full screen, takes the frame's place (Dec 24). `src` is the address that the site gives for embedding. */
export function VideoFrame({ src, still, title, credit, note, className }) {
  const [on, setOn] = useState(false), player = useRef(null);
  useEffect(() => { if (on && player.current) player.current.focus(); }, [on]);
  return (
    <figure className={cx('ct-video', className)}>
      <div className="ct-video__frame">
        {on && src ? (
          <iframe ref={player} src={`${src}${src.includes('?') ? '&' : '?'}autoplay=1`} title={title} allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen />
        ) : (
          <>
            {still ? <img src={still} alt="" /> : null}
            <button type="button" className="ct-video__play" aria-label={title ? `${say('video.play')}: ${title}` : say('video.play')} onClick={() => setOn(true)}><Icon name="play" size={28} /></button>
          </>
        )}
      </div>
      {title ? <figcaption><b>{title}</b>{credit ? <span>{credit}</span> : null}</figcaption> : null}
      {note ? <p className="ct-video__note">{note}</p> : null}
    </figure>
  );
}

/** Short facts in white cards, used beside the overview when a major has no video. */
export function QuickFacts({ items = [], className }) {
  return (
    <div className={cx('ct-quickfacts', className)}>
      {items.map((it) => <div key={it.title} className="ct-quickfacts__card"><h3>{it.title}</h3><p>{it.text}</p></div>)}
    </div>
  );
}

/** A white card of tags: what studying or working in the field is like. */
export function TagCard({ title, tags = [], className }) {
  return (
    <div className={cx('ct-tagcard', className)}>
      {title ? <h4>{title}</h4> : null}
      <ul>{tags.map((t) => <li key={t}>{t}</li>)}</ul>
    </div>
  );
}

/** Where a major sits between two ends, such as Indoors and Outdoors. Positions are our estimates, on five steps.
 * `step` is 1 (all the way left) to 5 (all the way right). `value`, 0 to 100, draws an exact position instead. Either way
 * a screen reader hears one of five readings, never a percentage (Dec 24). */
const sliderWords = (step, r) => (step === 3 ? say('spectrum.middle', { left: r.left, right: r.right })
  : say(step === 1 || step === 5 ? 'spectrum.far' : 'spectrum.some', { side: step < 3 ? r.left : r.right }));
export function Spectrum({ rows: list = [], note, className }) {
  const rows = list.map((r) => ({ ...r, value: r.step ? (r.step - 1) * 25 : r.value, step: r.step || Math.round(r.value / 25) + 1 }));
  const draw = useDrawIn();
  return (
    <div className={cx('ct-spectrum', className)} ref={draw}>
      {rows.map((r, n) => (
        <div key={r.left} className="ct-spectrum__row" style={{ '--i': n }}>
          <span className="ct-spectrum__l">{r.left}</span>
          <div className="ct-spectrum__track" role="img" aria-label={sliderWords(r.step, r)}><span className="ct-spectrum__ticks" /><i style={{ left: `${r.value}%` }} /></div>
          <span>{r.right}</span>
          {r.note ? <p className="ct-spectrum__note">{r.note}</p> : null}
        </div>
      ))}
      {note ? <p className="ct-note">{note}</p> : null}
    </div>
  );
}

/** A day in the life: times down the left and a line of rings. Desktop can lay it out across. */
export function DayTimeline({ title, note, items = [], layout, className }) {
  // Builds in once, the first time it scrolls into view (Dec 18): the line travels from the first stop
  // to the last, and each ring, time and text arrive as it reaches them.
  const draw = useDrawIn();
  return (
    <div className={cx('ct-day', isAuto(layout) ? 'ct-day--auto' : (layout === 'horizontal' || layout === 'desktop') && 'ct-day--across', className)} ref={draw}>
      {title ? <p className="ct-day__t">{title}</p> : null}
      {note ? <p className="ct-day__n">{note}</p> : null}
      <ol style={{ '--n': items.length }}>
        {items.map((it, n) => (
          <li key={it.time + it.title} style={{ '--i': n }}><time>{it.time}</time><span className="ct-day__dot" aria-hidden="true" /><div><b>{it.title}</b><span>{it.text}</span></div></li>
        ))}
      </ol>
    </div>
  );
}

/** How a major lines up with the six interest types, with “you” on the student’s own types.
 * `step` is our estimate, 1 to 5. `value`, 0 to 100, draws an exact length instead; the reading is still out of 5 (Dec 24). */
export function FitBars({ rows: list = [], className }) {
  const rows = list.map((r) => ({ ...r, value: r.step ? r.step * 20 : r.value, step: r.step || Math.max(1, Math.ceil(r.value / 20)) }));
  const draw = useDrawIn();
  return (
    <ul className={cx('ct-fitbars', className)} ref={draw}>
      {rows.map((r, n) => (
        <li key={r.type} style={{ '--i': n }}>
          <div className="ct-fitbars__n">{r.type}{r.you ? <Badge variant="you">{say('fit.you')}</Badge> : null}</div>
          <div className="ct-fitbars__bar" role="img" aria-label={say('fit.outOf', { value: r.step })}><i style={{ width: `${r.value}%` }} /></div>
          {r.text ? <p>{r.text}</p> : null}
        </li>
      ))}
    </ul>
  );
}

const RIASEC = ['R', 'I', 'A', 'S', 'E', 'C'];
/** The interest map: the major’s shape across the six types in navy, the student’s shape as a dashed gold line, inside a lens. */
export function InterestMap({ major = [], you, majorName = say('map.thisMajor'), majorInText, yourTypes = [], size = 380, label, className }) {
  const pid = useId().replace(/:/g, '');
  const c = 200, R = 118;
  const pt = (i, v) => { const a = (-90 + i * 60) * Math.PI / 180; return [c + R * v * Math.cos(a), c + R * v * Math.sin(a)]; };
  const poly = (vals) => vals.map((v, i) => pt(i, v).map((n) => n.toFixed(1)).join(',')).join(' ');
  const ring = (f) => poly([f, f, f, f, f, f]);
  const draw = useDrawIn();
  return (
    <figure className={cx('ct-imap', className)} ref={draw}>
      <div className="ct-imap__lens" style={{ width: size }} role="img" aria-label={label || say(you ? 'interestMap.labelWithYou' : 'interestMap.label', { major: majorInText || majorName })}>
        <svg viewBox="0 0 400 400" aria-hidden="true">
          <defs><radialGradient id={`g${pid}`} cx="35%" cy="30%" r="75%"><stop offset="0" className="ct-imap__glass1" /><stop offset="1" className="ct-imap__glass2" /></radialGradient></defs>
          <circle cx="200" cy="200" r="199" className="ct-imap__housing" />
          <circle cx="200" cy="200" r="176" className="ct-imap__rim" />
          <circle cx="200" cy="200" r="163" fill={`url(#g${pid})`} />
          {[1 / 3, 2 / 3, 1].map((f) => <polygon key={f} points={ring(f)} className="ct-imap__grid" />)}
          {RIASEC.map((_, i) => { const [x, y] = pt(i, 1); return <line key={i} x1="200" y1="200" x2={x} y2={y} className="ct-imap__spoke" />; })}
          {major.length ? <polygon points={poly(major)} className="ct-imap__major" /> : null}
          {major.map((v, i) => { const [x, y] = pt(i, v); return <circle key={i} cx={x} cy={y} r="4.5" className="ct-imap__pt" style={{ '--i': i }} />; })}
          {you ? <polygon points={poly(you)} className="ct-imap__you" /> : null}
          {RIASEC.map((L, i) => {
            const a = (-90 + i * 60) * Math.PI / 180; const x = c + 142 * Math.cos(a), y = c + 142 * Math.sin(a) + 6.8;
            const mine = yourTypes.includes(L);
            return <g key={L}>{mine ? <circle cx={x} cy={y - 6.8} r="17" className="ct-imap__disc" /> : null}<text x={x} y={y} textAnchor="middle" className={mine ? 'ct-imap__L is-mine' : 'ct-imap__L'}>{L}</text></g>;
          })}
        </svg>
      </div>
      <figcaption className="ct-imap__key"><span><i className="ct-imap__kmajor" />{majorName}</span>{you ? <span><i className="ct-imap__kyou" />{say('interestMap.you')}</span> : null}</figcaption>
    </figure>
  );
}

/** “You’ll probably love it if” with checks, or “Think twice if” with alerts. */
export function FitList({ variant = 'love', title, items = [], className }) {
  return (
    <div className={cx('ct-fitlist', `ct-fitlist--${variant}`, className)}>
      <h4>{title || (variant === 'love' ? say('fit.loveTitle') : say('fit.twiceTitle'))}</h4>
      <ul>{items.map((t) => <li key={t}><span className="ct-fitlist__mk" aria-hidden="true">{variant === 'love' ? <Icon name="check" size={15} strokeWidth={3} /> : '!'}</span>{t}</li>)}</ul>
    </div>
  );
}

/** Three figures at a glance, each with its source, and a caveat under them. */
export function KeyFigures({ figures = [], note, onCite, className }) {
  return (
    <section className={cx('ct-figures', className)} aria-label={say('figures.label')}>
      <ul>{figures.map((f) => <li key={f.label}><div className="ct-figures__v">{f.value}{f.cite ? <Cite n={f.cite} onClick={onCite} /> : null}</div><div className="ct-figures__k">{f.label}</div></li>)}</ul>
      {note ? <p className="ct-figures__note">{note}</p> : null}
    </section>
  );
}

/** Pay for a job: the median, the middle 80% of earners, and all U.S. jobs as a dashed line.
 * `hourly`: every amount is by the hour, with its own label and cents. `over`: 'high' or 'median' when that figure is above
 * the government's cap (a capped median means a capped top too); `overText` is the page's text for it, with {pay}. */
export function SalaryRange({ median, low, high, all, max, hourly = false, over, overText = 'More than {pay}', cite, onCite, big = true, showKey = true, className }) {
  const hasRange = low != null && high != null;
  const top = max || (hasRange ? high : median) * 1.05;
  const pc = (v) => Math.min(100, v / top * 100);
  const p = (v) => `${pc(v).toFixed(2)}%`;
  const $ = (v) => (hourly ? `$${Number(v).toFixed(2)}` : `$${Math.round(v).toLocaleString('en-US')}`);
  const more = (v) => fill(overText, { pay: $(v) }), inText = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const mid = over === 'median' ? more(median) : $(median), upTo = hasRange && (over ? inText(more(high)) : $(high));
  const label = [say('salary.readMedian', { median: inText(mid) }), hasRange ? say('salary.readRange', { low: $(low), high: upTo }) : say('salary.readNoRange'), all ? say('salary.readAll', { all: $(all) }) : ''].filter(Boolean).join(' ');
  const draw = useDrawIn();
  return (
    <div className={cx('ct-salary', big && 'ct-salary--big', className)} ref={draw}>
      <div className="ct-salary__v"><b>{mid}</b> {say(hourly ? 'salary.medianHourly' : 'salary.median')}{cite ? <Cite n={cite} onClick={onCite} /> : null}</div>
      <div className="ct-salary__bar" role="img" aria-label={label}>
        {all ? <i className="ct-salary__all" style={{ left: p(all) }} /> : null}
        {hasRange ? <i className="ct-salary__rng" style={{ left: p(low), width: `${((over ? 100 : pc(high)) - pc(low)).toFixed(2)}%` }} /> : null}
        <i className="ct-salary__med" style={{ left: p(median) }} />
      </div>
      <div className="ct-salary__s">{hasRange ? say('salary.range', { low: $(low), high: upTo }) : say('salary.noRange')}</div>
      {showKey ? <div className="ct-salary__key"><span><i className="ct-salary__kmed" />{say('salary.keyMedian')}</span>{hasRange ? <span><i className="ct-salary__krng" />{say('salary.keyRange')}</span> : null}{all ? <span><i className="ct-salary__kall" />{say('salary.keyAll', { all: $(all) })}</span> : null}</div> : null}
    </div>
  );
}

/** Who hires people in a job: industries with their share, as short bars. */
export function WhoHires({ rows = [], cite, onCite, className }) {
  const top = Math.max(...rows.map((r) => r.pct), 1);
  const draw = useDrawIn();
  return (
    <section className={cx('ct-hires', className)} ref={draw}>
      <h5 className="ct-h5">{say('careers.whoHires')}{cite ? <Cite n={cite} onClick={onCite} /> : null}</h5>
      {rows.map((r, n) => <div key={r.name} className="ct-hires__row" style={{ '--i': n }}><div className="ct-hires__l"><span>{r.name}</span><b>{r.pct}%</b></div><i style={{ width: `${Math.round(r.pct / top * 54)}%` }} /></div>)}
    </section>
  );
}

/** Common career paths as tabs. Each panel has a photo, what the job is, pay, how to start and who hires.
 * A path can carry the guide's own line about the job (`line`), a note under its pay (`payNote`) and source markers:
 * `descriptionCite`, `lineCite`, and a third entry in a fact, ['Growth', '+5%', 7]. With no photo, the panel closes up. */
export function CareerPaths({ paths = [], selected: selProp, onSelect, onCite, className }) {
  const [own, setOwn] = useState(0);
  const sel = selProp ?? own;
  const id = useId();
  const awake = useAwake();
  const mark = (n) => (n ? <Cite n={n} onClick={onCite} /> : null);
  const shown = paths.map((p, i) => ({ p, i })).filter((x) => !awake || x.i === sel);
  const key = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const n = (sel + (e.key === 'ArrowRight' ? 1 : paths.length - 1)) % paths.length;
    setOwn(n); onSelect && onSelect(n);
    const btn = document.getElementById(`${id}-t${n}`); if (btn) btn.focus({ preventScroll: true });
  };
  // When the tabs don't fit: fade the edge that has more, and slide the chosen tab fully into view.
  const list = useRef(null);
  const [more, setMore] = useState({ left: false, right: false });
  const measure = () => {
    const el = list.current; if (!el) return;
    const left = el.scrollLeft > 1, right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setMore((m) => (m.left === left && m.right === right ? m : { left, right }));
  };
  useEffect(() => {
    const el = list.current; if (!el) return undefined;
    measure();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(el);
    return () => { if (ro) ro.disconnect(); };
  }, [paths.length]);
  useEffect(() => {
    const el = list.current, tab = el && el.children[sel]; if (!tab) return;
    const fade = 40, start = tab.offsetLeft - el.offsetLeft, end = start + tab.offsetWidth;
    const hidden = (el.scrollLeft > 0 && start < el.scrollLeft + fade) || end > el.scrollLeft + el.clientWidth - fade;
    // Line the chosen tab up with the left edge, where tabs snap, so the next one peeks in on the right.
    const pl = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    const to = Math.min(Math.max(0, start - pl), el.scrollWidth - el.clientWidth);
    if (hidden && Math.abs(to - el.scrollLeft) > 1) {
      const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollTo({ left: to, behavior: still ? 'auto' : 'smooth' });
    }
  }, [sel]);
  return (
    <div className={cx('ct-paths', className)}>
      <div className={cx('ct-tabs-wrap', more.left && 'has-more-left', more.right && 'has-more-right')}>
      <div className="ct-tabs" role="tablist" aria-label={say('careers.tabs')} onKeyDown={key} ref={list} onScroll={measure}>
        {paths.map((x, i) => <button key={x.name} type="button" role="tab" id={`${id}-t${i}`} aria-selected={i === sel} aria-controls={`${id}-p`} tabIndex={i === sel ? 0 : -1} className={cx('ct-tab', i === sel && 'is-on')} onClick={() => { setOwn(i); onSelect && onSelect(i); }}>{x.name}</button>)}
      </div>
      </div>
      {/* The page is built with every career in it, so it can all be read with JavaScript off: the styles then
          hide the tabs and show the panels one after another, each under its career's name. Once the scripts
          run, only the chosen career stays, in one panel whose bars slide when another tab is picked. */}
      {shown.map(({ p, i }) => (
      <div key={i === sel ? 'chosen' : p.name} className={cx('ct-paths__panel', !p.image && 'is-plain')} role="tabpanel" id={i === sel ? `${id}-p` : undefined} aria-labelledby={`${id}-t${i}`} tabIndex={0} hidden={i !== sel}>
        {awake ? null : <h4 className="ct-paths__name">{p.name}</h4>}
        {p.image ? <img className="ct-paths__img" src={p.image} alt={p.alt || ''} loading={i === sel ? undefined : 'lazy'} /> : null}
        <div className="ct-paths__main">
          {p.description ? <p className="ct-paths__desc">{p.description}{mark(p.descriptionCite)}</p> : null}
          {p.line ? <p className="ct-paths__desc">{p.line}{mark(p.lineCite)}</p> : null}
          {p.salary ? <SalaryRange {...p.salary} onCite={onCite} /> : null}
          {p.payNote ? <p className="ct-paths__paynote">{p.payNote}</p> : null}
          <div className="ct-paths__cols">
            <section><h5 className="ct-h5">{say('careers.gettingStarted')}</h5><dl className="ct-facts">{(p.facts || []).map(([k, v, cite]) => <div key={k}><dt>{k}</dt><dd>{v}{mark(cite)}</dd></div>)}</dl></section>
            {p.hires ? <WhoHires rows={p.hires} cite={p.hiresCite} onCite={onCite} /> : null}
          </div>
        </div>
      </div>
      ))}
    </div>
  );
}

const aiLevel = (n) => (n >= 1 && n <= 4 ? say(`ai.level${n}`) : '');
/** Will AI take my job: each career’s growth and how much of its work AI can do, as four squares and words.
 * A job with no `level` shows `notRated`, the page's text for it, and no squares. */
export function AIExposureTable({ rows = [], year, cite, growthCite, onCite, notRated = 'Not rated', className }) {
  const draw = useDrawIn();
  return (
    <div className={cx('ct-aitable', className)} ref={draw}>
      <div className="ct-aitable__head"><span>{say('ai.career')}</span><span>{say(year ? 'ai.growth' : 'ai.growthNoYear', { year })}{growthCite ? <Cite n={growthCite} onClick={onCite} /> : null}</span><span>{say('ai.exposure')}{cite ? <Cite n={cite} onClick={onCite} /> : null}</span></div>
      <ul>
        {rows.map((r, n) => (
          <li key={r.career} style={{ '--i': n }}>
            <span className="ct-aitable__c">{r.career}</span>
            <span className="ct-aitable__g"><b>{r.growth}</b></span>
            {aiLevel(r.level) ? <span className="ct-aitable__x">
              <span className="ct-meter4" role="img" aria-label={say('ai.readLevel', { level: aiLevel(r.level), number: r.level })}>{[1, 2, 3, 4].map((n) => <i key={n} className={n <= r.level ? 'is-on' : undefined} style={{ '--j': n - 1 }} />)}</span>
              <span><b>{aiLevel(r.level)}.</b> {r.text}</span>
            </span> : <span className="ct-aitable__x is-unrated">{notRated}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Steps from now to a goal along a line: “arrow” ends in an arrowhead (Careers); “track” ends in a highlighted destination (Get ready). */
export function Pathway({ steps = [], variant = 'arrow', className }) {
  return (
    <ol className={cx('ct-path', `ct-path--${variant}`, className)} style={{ '--n': steps.length }}>
      {steps.map((s, i) => (
        <li key={s.title} className={cx('ct-path__step', s.dest && 'is-dest')}>
          <span className="ct-path__dot" aria-hidden="true" />
          {s.dest && s.destLabel ? <span className="ct-path__starts">{s.destLabel}</span> : null}
          <p className="ct-path__when">{s.when}</p>
          <h4 className="ct-path__h">{s.title}</h4>
          {Array.isArray(s.items) ? <ul className="ct-path__items">{s.items.map((t, n) => <li key={n}>{t}</li>)}</ul> : <div className="ct-path__body">{s.body}</div>}
        </li>
      ))}
    </ol>
  );
}

/** One big number with a sentence beside it, in an outlined box. */
export function StatCallout({ value, cite, onCite, children, className }) {
  return <p className={cx('ct-callout', className)}><b>{value}{cite ? <Cite n={cite} onClick={onCite} /> : null}</b><span>{children}</span></p>;
}

/** A tinted band that suggests talking it over, with Copy link and Print.
 * `status` shows beside the buttons and is read aloud: “Link copied.” Pass '' until then. */
export function ShareBand({ children = 'Talk it over with a family member, a counselor or someone else you trust.', onCopy, onPrint, status, className }) {
  return (
    <div className={cx('ct-share', className)}>
      <p>{children}</p>
      <div className="ct-share__btns"><button type="button" className="ct-btn ct-btn--secondary ct-btn--sm" onClick={onCopy}>{say('share.copy')}</button><button type="button" className="ct-btn ct-btn--text ct-btn--sm" onClick={onPrint}>{say('share.print')}</button>{status != null ? <span className={status ? 'ct-share__status' : 'ct-sr'} role="status">{status}</span> : null}</div>
    </div>
  );
}

/** The top of Get ready: how you get into the major in one sentence, what to do on the selected route, and what colleges look for.
 * Each item can carry a source marker (cite), and so can the answer, the summary and where to check. */
export function GetReadyHero({ major, answer, answerCite, summary, summaryCite, check, checkCite, traits = [], onCite, className }) {
  const mark = (n) => (n ? <Cite n={n} onClick={onCite} /> : null);
  return (
    <section className={cx('ct-ready', className)} aria-label={say('ready.label')}>
      <div>
        <h2 className="ct-ready__h">{say('ready.title', { major })}</h2>
        {answer ? <p className="ct-ready__ans">{answer}{mark(answerCite)}</p> : null}
        {summary ? <p className="ct-ready__sum">{summary}{mark(summaryCite)}</p> : null}
        {check ? <p className="ct-ready__foot"><b>{say('ready.varies')}</b> {check}{mark(checkCite)}</p> : null}
      </div>
      {traits.length ? (
        <section className="ct-ready__prof" aria-label={say('ready.lookFor')}>
          <h3>{say('ready.lookFor')}</h3>
          <ul>{traits.map((t) => <li key={t.title}><div className="ct-ready__tn">{t.title}</div><div className="ct-ready__tl">{t.text}{t.cite ? <Cite n={t.cite} onClick={onCite} /> : null}</div></li>)}</ul>
        </section>
      ) : null}
    </section>
  );
}

/** What to do in high school, grouped by how much it matters. Checkmarks are saved on the device. */
export function Checklist({ title = 'Checklist', groups = [], checked = {}, onToggle, foot, className }) {
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const done = Object.values(checked).filter(Boolean).length;
  return (
    <section className={cx('ct-checklist', className)}>
      <div className="ct-checklist__head"><h3>{title}</h3><span className="ct-checklist__count" aria-live="polite">{done ? say('checklist.done', { done, total }) : ''}</span></div>
      {groups.map((g) => (
        <div key={g.tier} className="ct-checklist__group">
          <div className="ct-checklist__tier"><div><b>{g.tier}</b><span className="ct-checklist__n">{g.items.length}</span></div>{g.note ? <p>{g.note}</p> : null}</div>
          <div className="ct-checklist__items">
            {g.items.map((it) => {
              const on = !!checked[it.name];
              return (
                <button key={it.name} type="button" role="checkbox" aria-checked={on} className={cx('ct-checklist__item', on && 'is-on')} onClick={() => onToggle && onToggle(it.name, !on)}>
                  <span className="ct-checklist__box" aria-hidden="true"><Icon name="check" size={14} strokeWidth={3} /></span>
                  <span className="ct-checklist__b"><span className="ct-checklist__name">{it.name}{it.kind ? <span className="ct-checklist__kind">{it.kind}</span> : null}</span>{it.why ? <span className="ct-checklist__why">{it.why}</span> : null}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {foot ? <div className="ct-checklist__foot">{foot}<span>{say('checklist.saved')}</span></div> : null}
    </section>
  );
}

// A button-shaped menu: the browser's own list, laid over a drawn button, so it works by keyboard, by touch and read aloud.
function ToolMenu({ label, value, options = [], onChange }) {
  const cur = options.find((o) => o.value === value) || options[0] || { label: '' };
  return (
    <label className="ct-toolbtn ct-toolbtn--menu">
      <span className="ct-toolbtn__l">{label}</span><b aria-hidden="true">{cur.label}</b><Icon name="chevron-down" size={16} />
      <select value={value} onChange={(e) => onChange && onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

const TYPES = ['public', 'nonprofit', 'forprofit'];
/** The college map: a dot for each college, sized by graduates and colored by type, with the first five numbered like the list.
 * It repeats the list for people who can see and point at it, so to a screen reader it's one picture with a label. */
export function CollegeMap({ schools = [], outlines, zoom, label, typeLabels = [], keyLabel, off, selected, onSelect, className }) {
  const svg = useRef(null);
  const phone = usePhone();
  const pin = phone ? 40 : 28, num = phone ? 50 : 33; // numbers stay 14px or more as the map shrinks
  const [over, setOver] = useState(null);
  if (!outlines) return null;
  const all = schools.map((s, i) => ({ ...s, n: i + 1, id: s.id ?? s.name })).filter((s) => s.x != null && s.y != null);
  const count = (s) => (typeof s.grads === 'number' ? s.grads : 0);
  const top = Math.max(1, ...all.map(count));
  // One state: its box with some room around it, in the shape of the whole map.
  const box = zoom && outlines.states[zoom];
  let view = [0, 0, 975, 610];
  if (box) {
    const w = Math.max((box[2] - box[0]) * 1.2, (box[3] - box[1]) * 1.2 * 975 / 610, 90), hgt = w * 610 / 975;
    view = [(box[0] + box[2] - w) / 2, (box[1] + box[3] - hgt) / 2, w, hgt];
  }
  // Dots, pins and lines keep their size on the screen when the map zooms in.
  const k = view[2] / 975;
  const r = (s) => (3 + 9 * Math.sqrt(count(s) / top)) * (box ? k * 1.5 : 1);
  const dots = [...all].sort((a, b) => count(b) - count(a) || a.n - b.n), pins = all.filter((s) => s.n <= 5);
  const lit = all.find((s) => s.id === (over ?? selected));
  // Dots are small and close together, so a press goes to the nearest one within a fingertip.
  const near = (e) => {
    const el = svg.current; if (!el) return null;
    const b = el.getBoundingClientRect(), x = view[0] + (e.clientX - b.left) / b.width * view[2], y = view[1] + (e.clientY - b.top) / b.height * view[3];
    let best = null, d = 22 * view[2] / b.width;
    all.forEach((s) => { const far = Math.hypot(s.x - x, s.y - y) - r(s); if (far < d) { d = far; best = s; } });
    return best;
  };
  const pct = (s) => ({ left: `${(s.x - view[0]) / view[2] * 100}%`, top: `${(s.y - view[1]) / view[3] * 100}%` });
  return (
    <div className={cx('ct-cmap', className)}>
      <div className="ct-cmap__box">
        <svg ref={svg} viewBox={view.map((v) => +v.toFixed(1)).join(' ')} role="img" aria-label={label} className={lit ? 'has-lit' : undefined}
          onPointerMove={(e) => { if (e.pointerType === 'mouse') { const s = near(e); setOver(s ? s.id : null); } }} onPointerLeave={() => setOver(null)}
          onClick={(e) => { const s = near(e); if (onSelect) onSelect(s ? s.id : null); }}>
          <path className="ct-cmap__land" d={outlines.nation} /><path className="ct-cmap__lines" d={outlines.borders} />
          {dots.map((s) => <circle key={s.id} cx={s.x} cy={s.y} r={r(s)} className={cx('ct-cmap__dot', `is-${TYPES.includes(s.type) ? s.type : 'public'}`)} style={{ strokeWidth: 1.2 * k }} />)}
          {pins.map((s) => <g key={s.id} className="ct-cmap__pin"><circle cx={s.x} cy={s.y} r={pin * k} style={{ strokeWidth: 4 * k }} /><text x={s.x} y={s.y} dy=".35em" textAnchor="middle" style={{ fontSize: num * k }}>{s.n}</text></g>)}
          {lit ? <circle cx={lit.x} cy={lit.y} r={Math.max(r(lit), lit.n <= 5 ? pin * k : 0) + 7 * k} className="ct-cmap__ring" style={{ strokeWidth: 5 * k }} /> : null}
        </svg>
        {lit ? <span className={cx('ct-cmap__tip', parseFloat(pct(lit).left) > 65 ? 'is-left' : parseFloat(pct(lit).left) < 35 && 'is-right')} aria-hidden="true" style={pct(lit)}>{lit.name}</span> : null}
      </div>
      {typeLabels.length || keyLabel ? <div className="ct-cmap__key">{typeLabels.map((t, i) => <span key={t}><i className={`is-${TYPES[i]}`} />{t}</span>)}{keyLabel ? <span className="ct-cmap__size">{keyLabel}</span> : null}</div> : null}
      {off ? <p className="ct-cmap__off">{off}</p> : null}
    </div>
  );
}

/** Where to apply: a sort and filter bar, numbered colleges and their map (Dec 24). The app sorts and filters; this shows it.
 * - `sort`, `state`: { value, options: [{ value, label }], onChange }. `near`: { on, onChange }.
 * - `filters`: [{ label, options: [{ value, label }], on: [values], onChange(value) }], behind More filters. `onClear` adds Clear filters.
 * - A college: { id, name, href, place, grads, admitted, admission, type, x, y }. `admitted` is a rate, “85%”, and makes a sentence.
 *   `admission` replaces it with your words: “Open admission”, “No longer open”. No href: a plain name.
 * - `fold`: how many show before `moreLabel` is pressed. Pass them all, so the whole list is in the page.
 * - `message` takes the list's place while there is nothing to list; `note` goes under it; `status` is only read aloud.
 * - `map`: { outlines, zoom, label, typeLabels, keyLabel, off }. Pointing at a college or a dot lights up the other one. */
export function SchoolList({ schools = [], sort, state, near, filters = [], onClear, sortLabel = 'Most graduates in this major', stateLabel = 'All states', fold, open = false, moreLabel, onMore, message, note, status, map, children, className }) {
  const [more, setMore] = useState(false), [picked, setPicked] = useState(null), [over, setOver] = useState(null);
  const fid = useId(), list = useRef(null);
  const id = (s) => s.id ?? s.name;
  const folded = (s, i) => fold != null && !open && i >= fold && id(s) !== picked;
  // A dot was pressed: bring its college into view, without moving the page more than it has to.
  useEffect(() => {
    const el = picked != null && list.current && list.current.querySelector('.is-picked');
    if (el) el.scrollIntoView({ block: 'nearest', behavior: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [picked]);
  const active = filters.some((f) => (f.on || []).length);
  const still = (label, value) => <button type="button" className="ct-toolbtn"><span className="ct-toolbtn__l">{label}</span><b>{value}</b><Icon name="chevron-down" size={16} /></button>;
  const side = map ? <CollegeMap {...map} schools={schools} selected={over ?? picked} onSelect={setPicked} /> : children;
  return (
    <div className={cx('ct-schools', className)}>
      <div className="ct-schools__bar">
        <div className="ct-schools__grp">
          {sort ? <ToolMenu label={say('schools.sortBy')} {...sort} /> : still(say('schools.sortBy'), sortLabel)}
          {state ? <ToolMenu label={say('schools.state')} {...state} /> : still(say('schools.state'), stateLabel)}
        </div>
        <div className="ct-schools__grp">
          <button type="button" className="ct-toolbtn" aria-pressed={near ? !!near.on : undefined} onClick={near ? () => near.onChange && near.onChange(!near.on) : undefined}><Icon name="pin" size={18} /><b>{say('schools.nearMe')}</b></button>
          <button type="button" className={cx('ct-toolbtn', active && 'is-on')} aria-expanded={filters.length ? more : undefined} aria-controls={filters.length ? fid : undefined} onClick={() => setMore(!more)}><Icon name="filters" size={18} /><b>{say('schools.moreFilters')}</b></button>
        </div>
        {filters.length ? (
          <div className="ct-schools__filters" id={fid} hidden={!more}>
            {filters.map((f) => <ChipGroup key={f.label} label={f.label}>{f.options.map((o) => <Chip key={o.value} selected={(f.on || []).includes(o.value)} onClick={() => f.onChange && f.onChange(o.value)}>{o.label.charAt(0).toUpperCase() + o.label.slice(1)}</Chip>)}</ChipGroup>)}
          </div>
        ) : null}
        {onClear ? <button type="button" className="ct-textbtn ct-schools__clear" onClick={onClear}>{say('common.clearFilters')}</button> : null}
      </div>
      <p className="ct-sr" role="status">{status}</p>
      <div className={cx('ct-schools__body', !side && 'is-listonly', map && open && 'is-long')}>
        <div className="ct-schools__col">
        {message ? <div className="ct-schools__msg">{message}</div> : null}
        {schools.length ? <ol className="ct-schools__list" ref={list}>
          {schools.map((s, i) => (
            <li key={id(s)} className={cx(folded(s, i) && 'is-folded', picked === id(s) && 'is-picked') || undefined}
              {...(map ? { onMouseEnter: () => setOver(id(s)), onMouseLeave: () => setOver(null), onFocus: () => setOver(id(s)), onBlur: () => setOver(null) } : null)}>
              <span className="ct-schools__num">{i + 1}</span>
              <div>{s.href ? <a className="ct-schools__name" href={s.href}>{s.name}</a> : <span className="ct-schools__name is-plain">{s.name}</span>}<div className="ct-schools__meta">{s.place}</div></div>
              <div className="ct-schools__stat"><div className="ct-schools__n">{typeof s.grads === 'number' ? s.grads.toLocaleString('en-US') : s.grads}</div><div className="ct-schools__sm">{say('schools.graduates', { number: s.grads })}{s.admission || s.admitted ? <><br />{s.admission || say('schools.admitted', { rate: s.admitted })}</> : null}</div></div>
            </li>
          ))}
        </ol> : null}
        {note ? <p className="ct-schools__note">{note}</p> : null}
        {moreLabel ? <div className="ct-schools__more"><button type="button" className="ct-btn ct-btn--secondary" aria-expanded={fold != null ? open : undefined} onClick={onMore}>{moreLabel}</button></div> : null}
        </div>
        {side ? <div className="ct-schools__map">{side}</div> : null}
      </div>
    </div>
  );
}

/** The map of related majors: the major in the middle, closest relatives on the inner ring, the next step out on the outer ring. */
// Splits a long map label into two lines at the space nearest its middle, so outer-ring names stay clear of the map's edge.
function wrap2(name, max) {
  if (name.length <= max || name.indexOf(' ') < 0) return [name];
  const mid = name.length / 2; let best = -1;
  for (let i = 0; i < name.length; i++) if (name[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return [name.slice(0, best), name.slice(best + 1)];
}
// Each major has a `name` for labels and titles, and `inText` for sentences, where most names are lowercase: “related to geology”.
// `level` is the heading level of the map's title; the names inside follow it.
const inText = (m) => m.inText || m.name;
function wrapTo(name, max) {
  const lines = [];
  name.split(' ').forEach((w) => { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length <= max) lines[lines.length - 1] = l + ' ' + w; else lines.push(w); });
  return lines;
}
// The outer ring's places. Down each side, the next one is far enough along for its name and a 44px target,
// and none is right at the top or bottom, where names would sit side by side. So names and circles never touch.
function ringPlaces(r) {
  const side = [];
  for (let a = 0.26; a <= Math.PI - 0.26; a += 0.01) {
    const last = side[side.length - 1];
    if (last === undefined || (r * (Math.cos(last) - Math.cos(a)) >= 47 && 2 * r * Math.sin((a - last) / 2) >= 52)) side.push(a);
  }
  return [...side, ...side.map((a) => 2 * Math.PI - a).reverse()].map((a) => a - Math.PI / 2);
}
// Puts each major in a place of its own, in the same order around the ring, as near as it can to the angle it wants.
function placeOnRing(list, r) {
  const places = ringPlaces(r), n = places.length, turn = 2 * Math.PI;
  const nodes = [...list].sort((a, b) => a.a - b.a);
  if (!nodes.length || nodes.length > n) return nodes;
  const at = (k) => places[((k % n) + n) % n] + Math.floor(k / n) * turn;
  let best = null;
  for (let start = -n; start < n; start++) {
    // row[j]: the cheapest way to place the majors so far, with the last one at start + j
    let row = Array.from({ length: n }, (_, j) => ({ cost: j ? Infinity : (at(start) - nodes[0].a) ** 2, path: [start] }));
    for (let m = 1; m < nodes.length; m++) {
      let before = { cost: Infinity, path: [] };
      row = row.map((_, j) => {
        const now = before;
        if (row[j].cost < before.cost) before = row[j];
        return { cost: now.cost + (at(start + j) - nodes[m].a) ** 2, path: [...now.path, start + j] };
      });
    }
    row.forEach((x) => { if (!best || x.cost < best.cost) best = x; });
  }
  return nodes.map((o, m) => ({ ...o, a: at(best.path[m]) }));
}
export function MajorMap({ center, level = 2, inner = [], outer = [], yourCode, selected: selProp, onSelect, onCenter, onBack, backLabel, legendOpen = false, layout, className }) {
  const phone = usePhone(layout, '(max-width: 860px)');
  const H1 = `h${level}`, H2 = `h${level + 1}`, H3 = `h${level + 2}`;
  const [own, setOwn] = useState(null);
  // A new major in the middle starts with nothing selected.
  useEffect(() => { setOwn(null); }, [center && center.name]);
  const [legend, setLegend] = useState(!!legendOpen);
  const sel = selProp !== undefined ? selProp : own;
  const pick = (n) => { setOwn(n); onSelect && onSelect(n); };
  const draw = useDrawIn();
  // Once the map has been centered somewhere else, links, names and newly arrived majors
  // wait for the majors that stay to glide to their new places (data-moved in the CSS).
  const lastCenter = useRef(center && center.name), moved = useRef(false);
  if (center && lastCenter.current !== center.name) { lastCenter.current = center.name; moved.current = true; }
  const W = 860, H = 620, R2 = 262;
  // Phones: a tall oval drawn at the screen's own size, so names are 14px or more and each has room.
  const cx0 = phone ? 160 : 430, cy0 = phone ? 250 : 312, R1 = 150, RX = phone ? 102 : R1, RY = phone ? 210 : R1;
  const ang = (i, n) => (-90 + (360 / n) * i) * Math.PI / 180;
  const pos = (a, r) => [cx0 + r * Math.cos(a), cy0 + r * Math.sin(a)];
  const innerPts = inner.map((m, i) => ({ ...m, a: ang(i, inner.length), xy: [cx0 + RX * Math.cos(ang(i, inner.length)), cy0 + RY * Math.sin(ang(i, inner.length))], r: 11 + (m.size ?? 0.6) * 7, i: i + 1 }));
  const kids = {}; outer.forEach((o) => { (kids[o.parent] = kids[o.parent] || []).push(o); });
  // Each one wants to sit beside its relative, and takes the nearest free place on the ring.
  const wanted = [];
  Object.keys(kids).forEach((pi) => { const p = innerPts[pi]; if (p) kids[pi].forEach((o, k) => wanted.push({ ...o, a: p.a + (k - (kids[pi].length - 1) / 2) * 0.26, r: 6.5, from: p.xy, i: inner.length + 1 + Number(pi) })); });
  const outerPts = phone ? [] : placeOnRing(wanted, R2).map((o) => ({ ...o, xy: pos(o.a, R2) }));
  const centerR = 34;
  const all = [{ ...center, xy: [cx0, cy0], r: centerR, isCenter: true, i: 0 }, ...innerPts, ...outerPts];
  const cur = all.find((n) => n.name === sel) || all[0];
  const parentOf = (n) => (n.from ? innerPts.find((p) => p.xy === n.from) : null);
  const onKey = (e) => { if (e.key === 'Escape' && sel) { e.stopPropagation(); pick(null); } };
  // Each major is placed with a translate, so when the map is centered somewhere else the
  // majors that stay glide to their new places. Sizes are set as styles too, so they ease.
  const C = (r, cls, dx = 0, dy = 0) => <circle cx={dx} cy={dy} r={r} className={cls} style={{ r: `${r}px`, cx: `${dx}px`, cy: `${dy}px` }} />;
  const hit = (n) => (n.from ? 26 : Math.max(n.r + 10, phone ? 22.5 : 30)); // 44px or more to press
  const node = (n) => {
    const [x, y] = n.xy; const on = sel === n.name;
    const at = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    return (
      // The major in the middle is a button only while another major is selected: it goes back to the middle major.
      <g key={n.name} className={cx('ct-mmap__node', n.isCenter && 'is-center', n.isCenter && sel && 'is-back', on && 'is-sel')} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} style={{ transform: at, '--i': n.i }} tabIndex={n.isCenter && !sel ? undefined : 0} role={n.isCenter && !sel ? undefined : 'button'} aria-label={n.isCenter ? (sel ? say('map.backTo', { major: n.name }) : undefined) : n.guide || n.fit ? say(n.guide ? (n.fit ? 'map.hasGuideFit' : 'map.hasGuide') : 'map.isFit', { major: n.name }) : n.name} aria-pressed={n.isCenter ? undefined : on}
        onClick={() => pick(n.isCenter || on ? null : n.name)} onKeyDown={(e) => { if ((!n.isCenter || sel) && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(n.isCenter || on ? null : n.name); } }}>
        <g className="ct-mmap__pop">
          {C(hit(n), 'ct-mmap__hit')}
          {n.fit ? C(n.r + 5, 'ct-mmap__fit') : null}
          {C(n.r + 4, 'ct-mmap__ring')}
          {C(n.r, 'ct-mmap__dot')}
          {n.guide ? C(3.6, 'ct-mmap__gd', n.r * 0.72, -n.r * 0.72) : null}
        </g>
      </g>
    );
  };
  // Phone names: lines of up to 14 characters, kept inside the drawing. A name that would take five lines or more gets lines of up to 16.
  const isLong = (n) => wrapTo(n.name, 14).length > 4;
  const phoneLines = (n) => wrapTo(n.name, isLong(n) ? 16 : 14);
  const isTall = (n) => n.i === 1 && phoneLines(n).length > 3;
  const lift = innerPts.some(isTall) ? 16 * phoneLines(innerPts[0]).length + 6 : 0;
  const phoneLabel = (n) => {
    const [x, y] = n.xy, lines = phoneLines(n);
    const half = Math.max(...lines.map((t) => t.length)) * (n.isCenter ? 4.4 : 4);
    // A long name on the left or right also moves 8 away from the middle, clear of the circle next to it.
    const aside = isLong(n) ? 8 * Math.sign(Math.round(x - cx0)) : 0;
    const tx = Math.min(Math.max(x + aside, half + 2), 318 - half);
    // A name of four lines at the top goes above its circle, clear of the names on either side.
    const ty = isTall(n) ? y - n.r - 10 - 16 * (lines.length - 1) : y + n.r + (n.isCenter ? (lines.length > 2 ? 64 : 50) : 18);
    return <text key={`l${center.name}|${n.name}`} x={tx} y={ty} textAnchor="middle" className={cx('ct-mmap__lab', n.isCenter ? 'is-center' : 'is-inner')} style={{ '--i': n.i }}>{lines.map((t, i) => <tspan key={i} x={tx} dy={i ? 16 : 0}>{t}</tspan>)}</text>;
  };
  const last = innerPts.reduce((m, n) => Math.max(m, n.xy[1] + n.r + 18 + 16 * phoneLines(n).length), 0);
  const label = (n) => {
    if (phone) return phoneLabel(n);
    const [x, y] = n.xy; const cls = cx('ct-mmap__lab', n.isCenter && 'is-center', !n.isCenter && !n.from && 'is-inner', n.from && 'is-outer');
    const st = { '--i': n.i }; const k = `l${center.name}|${n.name}`;
    if (n.isCenter) return <text key={k} x={x} y={y + n.r + 50} textAnchor="middle" className={cls} style={st}>{n.name}</text>;
    if (n.from) {
      const c = Math.cos(n.a); const anchor = c > 0.25 ? 'start' : c < -0.25 ? 'end' : 'middle';
      const dx = anchor === 'start' ? 13 : anchor === 'end' ? -13 : 0; const dy = anchor === 'middle' ? (Math.sin(n.a) > 0 ? 22 : -14) : 5;
      const two = wrap2(n.name, 16), room = (anchor === 'start' ? W - x : x) - 13, lines = two.some((t) => t.length * 8 > room) ? wrapTo(n.name, 19) : two; // a third line, if two would run off the edge
      const extra = (lines.length - 1) * 16;
      const y0 = anchor === 'middle' ? (Math.sin(n.a) > 0 ? y + dy : y + dy - extra) : y + dy - extra / 2;
      return <text key={k} x={x + dx} y={y0} textAnchor={anchor} className={cls} style={st}>{lines.map((t, i) => <tspan key={i} x={x + dx} dy={i ? '1.15em' : 0}>{t}</tspan>)}</text>;
    }
    const lines = wrap2(n.name, 16);
    return <text key={k} x={x} y={y + n.r + 18} textAnchor="middle" className={cls} style={st}>{lines.map((t, i) => <tspan key={i} x={x} dy={i ? '1.15em' : 0}>{t}</tspan>)}</text>;
  };
  return (
    <div className={cx('ct-mmap', phone && 'ct-mmap--phone', className)} onKeyDown={onKey}>
      <div className="ct-mmap__bar"><H1>{say('map.title', { major: inText(center) })}</H1></div>
      <div className="ct-mmap__box" ref={draw}>
        {/* On phones only the inner ring shows, and the drawing is redrawn as a tall oval so names stay readable. */}
        <svg onClick={(e) => { if (sel && !e.target.closest('.ct-mmap__node')) pick(null); }} viewBox={phone ? `0 ${10 - lift} 320 ${Math.ceil(last) + lift}` : `0 0 ${W} ${H}`} role="group" aria-label={say('map.label', { major: inText(center) })} data-moved={moved.current ? '' : undefined}>
          {phone ? null : <circle cx={cx0} cy={cy0} r={R2} className="ct-mmap__orbit" />}
          <ellipse cx={cx0} cy={cy0} rx={RX} ry={RY} className="ct-mmap__orbit is-inner" />
          <circle cx={cx0} cy={cy0} r={centerR + 30} className="ct-mmap__halo" />
          {/* Links are keyed by the major in the middle: after a move they are drawn again from the middle out. */}
          {innerPts.map((n) => <line key={`e${center.name}|${n.name}`} x1={cx0} y1={cy0} x2={n.xy[0]} y2={n.xy[1]} pathLength="1" style={{ '--i': n.i }} className={cx('ct-mmap__edge is-inner', (sel === n.name) && 'is-hot')} />)}
          {outerPts.map((n) => <line key={`e${center.name}|${n.name}`} x1={n.from[0]} y1={n.from[1]} x2={n.xy[0]} y2={n.xy[1]} pathLength="1" style={{ '--i': n.i }} className={cx('ct-mmap__edge', sel === n.name && 'is-hot')} />)}
          {all.map(node)}
          {all.map(label)}
        </svg>
        {/* Reset clears the selection and, when the map is centered away from the guide's own major, goes back to it. No separate Back button (Dec 18). */}
        <button type="button" className="ct-mmap__reset" aria-label={center.home === false && onBack && backLabel ? say('map.resetTo', { label: `${backLabel.charAt(0).toLowerCase()}${backLabel.slice(1)}` }) : undefined}
          onClick={() => { pick(null); if (center.home === false && onBack) onBack(); }}><Icon name="reset" size={16} />{say('map.reset')}</button>
        <div className="ct-mmap__legend">
          {legend ? (
            <div className="ct-mmap__legp" role="group" aria-label={say('map.legendLabel')}>
              <ul>
                <li><i className="ct-mmap__lk-size" />{say('map.legendSize')}</li>
                <li><i className="ct-mmap__lk-guide" />{say('map.legendGuide')}</li>
                {phone ? null : <li><i className="ct-mmap__lk-outer" />{say('map.legendOuter')}</li>}
                {yourCode ? <li><i className="ct-mmap__lk-fit" />{say('map.legendFit', { code: yourCode })}</li> : null}
              </ul>
            </div>
          ) : null}
          <button type="button" className="ct-mmap__legb" aria-expanded={legend} onClick={() => setLegend(!legend)}><Icon name="info" size={16} />{say('map.legend')}<Icon name={legend ? 'chevron-down' : 'chevron-up'} size={16} /></button>
        </div>
      </div>
      <aside className="ct-mmap__side" aria-live="polite">
        {cur.isCenter ? null : <button type="button" className="ct-mmap__x" aria-label={say('map.close', { major: inText(center) })} onClick={() => pick(null)}><Icon name="close" size={18} /></button>}
        <p className="ct-mmap__k">{cur.isCenter ? (center.home === false ? say('map.centeredOn') : say('map.thisMajor')) : say('map.relatedTo', { major: inText(center) })}</p>
        <H2 className="ct-mmap__nm">{cur.name}</H2>
        {cur.field ? <p className="ct-mmap__fld">{cur.field}</p> : null}
        {cur.description ? <p className="ct-mmap__ds">{cur.description}</p> : null}
        {!cur.isCenter && cur.why && cur.why.length ? <>
          <H3 className="ct-mmap__rh">{say('map.howRelates', { major: inText(center) })}</H3>
          <ul className="ct-mmap__why">{cur.why.map((w) => <li key={w}>{w}</li>)}</ul>
          {parentOf(cur) ? <p className="ct-mmap__via">{say('map.through', { major: inText(parentOf(cur)) })}</p> : null}
        </> : null}
        {cur.code || cur.math ? <dl className="ct-mmap__facts">{cur.code ? <div><dt>{say('map.code')}</dt><dd>{cur.code}</dd></div> : null}{cur.math ? <div><dt>{say('map.math')}</dt><dd>{cur.math}</dd></div> : null}</dl> : null}
        {cur.isCenter && center.home !== false ? <p className="ct-mmap__hint">{say('map.hint', { major: inText(center) })}</p> : (
          <div className="ct-mmap__acts">
            {!cur.isCenter && onCenter ? <button type="button" className="ct-btn ct-btn--secondary ct-btn--sm ct-btn--block" onClick={() => onCenter(cur.name)}>{say('map.center')}</button> : null}
            {cur.href ? <a className="ct-btn ct-btn--primary ct-btn--sm ct-btn--block" href={cur.href}>{cur.guide ? say('map.read') : say('map.see')}</a> : null}
          </div>
        )}
        {cur.isCenter && center.home === false ? <p className="ct-mmap__hint">{say('map.hint', { major: inText(center) })}</p> : null}
      </aside>
    </div>
  );
}

/** Ask about a major: a question box on the dark panel, with suggested questions. */
export function AskPanel({ major, suggestions = [], onAsk, busy = false, busyText = 'Looking through this guide…', className }) {
  const [q, setQ] = useState('');
  const send = (text) => { if (text.trim() && onAsk) onAsk(text.trim()); };
  return (
    <section className={cx('ct-ask', className)} aria-label={say('ask.title', { major })} aria-busy={busy || undefined}>
      <h2>{say('ask.title', { major })}</h2>
      <p className="ct-ask__sub">{say('ask.sub')}</p>
      <form className="ct-ask__form" onSubmit={(e) => { e.preventDefault(); send(q); }}>
        <input type="text" maxLength={300} placeholder={say('ask.placeholder', { major })} aria-label={say('ask.question')} value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="submit">{say('ask.send')}</button>
      </form>
      {/* While an answer is on its way, a status line pulses (duration-pulse). Under reduced motion it holds still. */}
      {busy ? <p className="ct-ask__busy" role="status">{busyText}</p> : null}
      {suggestions.length ? <div className="ct-ask__suggest">{suggestions.map((s) => <button key={s} type="button" onClick={() => { setQ(s); send(s); }}>{s}</button>)}</div> : null}
    </section>
  );
}

/** The numbered sources at the end of a guide, folded by default. `credits` are the page's photos, listed after them without
 * numbers: [{ credit, creditHref, photoHref }]. */
export function SourceList({ sources = [], credits = [], open: openProp, onToggle, className }) {
  const [own, setOwn] = useState(false);
  const open = openProp ?? own;
  const id = useId();
  return (
    <section className={cx('ct-sources', className)}>
      <button type="button" className={cx('ct-sources__acc', open && 'is-open')} aria-expanded={open} aria-controls={id} onClick={() => { setOwn(!open); onToggle && onToggle(!open); }}>
        <span className="ct-sources__t"><h2>{say('sources.title')}</h2>{sources.length ? <span>{sources.length}</span> : null}</span><Icon name="chevron-down" size={22} />
      </button>
      {/* With JavaScript off, the list already shows and a button would do nothing, so the styles swap in this heading (Dec 30) */}
      <div className="ct-sources__still"><div className="ct-sources__t"><h2>{say('sources.title')}</h2>{sources.length ? <span>{sources.length}</span> : null}</div></div>
      <ol className="ct-sources__list" id={id} hidden={!open}>{sources.map((s, i) => <li key={i} id={`source-${i + 1}`}><a href={s.href}>{s.title}</a>{s.org ? ` (${s.org})` : ''}</li>)}</ol>
      {credits.length ? <ul className="ct-sources__list ct-sources__credits" hidden={!open}>{credits.map((c, i) => <li key={i}><PhotoCredit {...c} /></li>)}</ul> : null}
    </section>
  );
}
