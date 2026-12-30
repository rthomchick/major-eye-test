import { React, useState, useEffect, useRef, useId, cx, Icon, isAuto } from './shared.jsx';
import { Button } from './actions.jsx';
import { Badge } from './results.jsx';
import { say } from './text.jsx';

/** One major from Recent picks: its photo, its name as a link, and its streak. With no photo, it's a plain card (Dec 24). */
export function PickCard({ image, alt = '', name, href = '#', stat, className }) {
  return (
    <article className={cx('ct-pickcard', className)}>
      {image ? <img className="ct-pickcard__img" src={image} alt={alt} /> : null}
      <a className="ct-pickcard__name" href={href}>{name}</a>
      {stat ? <p className="ct-pickcard__stat">{stat}</p> : null}
    </article>
  );
}

/** The test the picks after it came from, at the start of Recent picks. */
export function PickTestCard({ number, date, headline, href = '#', onView, className }) {
  return (
    <div className={cx('ct-picktest', className)}>
      <div className="ct-picktest__top"><b>{say('browse.testNumber', { number })}</b>, {date}</div>
      <p className="ct-picktest__h">{headline}</p>
      <div className="ct-picktest__act"><a href={href} aria-label={say('browse.viewTestResults', { number })} onClick={onView}>{say('common.viewResults')}</a></div>
    </div>
  );
}

/** A field in Browse majors: its name and count, its majors in three columns, and Show all when it is folded short.
 * A major with guide: false gets a quiet “Under construction” label beside its name (Dec 22). */
// With no layout, the styles choose, and one `open` covers both: closed, a wide screen shows the first `fold`
// majors with Show all, and a phone shows only the field's name. Pass every major; the rest stay in the page,
// so the browser's search and a reader with JavaScript off can reach them.
export function FieldGroup({ id, title, countLabel, majors = [], fold, moreLabel, onMore, layout, open = false, onToggle, className }) {
  const auto = isAuto(layout), phone = layout === 'phone';
  const folds = auto && fold != null && majors.length > fold;
  const name = <>{title}{countLabel ? <><span className="ct-sr">{', '}</span><small>{countLabel}</small></> : null}</>;
  const list = (
    <div className="ct-fieldgroup__list">
      {majors.map((m, i) => (
        <a key={m.id || m.name} className={cx('ct-fieldgroup__major', folds && i >= fold && 'is-folded')} href={m.href || '#'}>
          {m.guide === false ? <span className="ct-fieldgroup__nm"><b>{m.name}</b>{"\u00a0 "}<Badge variant="quiet">{say('browse.underConstruction')}</Badge></span> : <b>{m.name}</b>}
          {m.desc ? <small>{m.desc}</small> : null}
        </a>
      ))}
    </div>
  );
  const more = moreLabel && !(folds && open) ? (
    <button type="button" className={cx('ct-textbtn', 'ct-fieldgroup__more', auto && 'ct-only-wide')} onClick={onMore || (onToggle ? () => onToggle(true) : undefined)}>{moreLabel}</button>
  ) : null;
  return (
    <section className={cx('ct-fieldgroup', auto && 'ct-fieldgroup--auto', phone && 'ct-fieldgroup--phone', (auto || phone) && open && 'is-open', className)} id={id} aria-label={title}>
      <h2 className="ct-fieldgroup__h">
        {phone ? null : auto ? <span className="ct-fieldgroup__wide">{name}</span> : name}
        {auto || phone ? (
          <button type="button" aria-expanded={open} onClick={() => onToggle && onToggle(!open)}>
            <span>{name}</span><Icon name="chevron-down" size={18} />
          </button>
        ) : null}
      </h2>
      {phone && !open ? null : list}
      {phone ? null : more}
    </section>
  );
}

/** Jump to a field: a select-style button that opens a list of fields with their counts. Arrow keys move, Enter chooses, Esc closes. */
export function JumpMenu({ label = 'Jump to a field', placeholder = 'Choose a field', options = [], open: openProp, onOpenChange, highlighted: hiProp, onSelect, className }) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const setOpen = (o) => { if (onOpenChange) onOpenChange(o); if (openProp === undefined) setOpenState(o); };
  const [hiState, setHi] = useState(-1);
  const hi = hiState >= 0 ? hiState : (hiProp != null ? options.findIndex((o) => o.value === hiProp) : -1);
  const bid = useId(), lid = useId(), ref = useRef(null);
  useEffect(() => {
    if (!open) { setHi(-1); return undefined; }
    const off = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', off);
    return () => document.removeEventListener('pointerdown', off);
  }, [open]);
  // The keyboard's choice stays on the screen. A pointer only marks what's already there.
  const byKey = useRef(false);
  useEffect(() => {
    if (!open || hi < 0 || !byKey.current) return;
    const el = document.getElementById(`${lid}-${hi}`);
    if (el) el.scrollIntoView({ block: 'nearest' });
  }, [open, hi]);
  const choose = (o) => { setOpen(false); if (onSelect) onSelect(o.value); };
  const onKey = (e) => {
    byKey.current = true;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) { setOpen(true); return; }
      const d = e.key === 'ArrowDown' ? 1 : -1;
      setHi(Math.max(0, Math.min(options.length - 1, (hi < 0 ? (d > 0 ? -1 : options.length) : hi) + d)));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (open && hi >= 0) choose(options[hi]); else setOpen(!open);
    } else if (e.key === 'Escape' && open) { e.preventDefault(); setOpen(false); }
  };
  return (
    <div className={cx('ct-jump', open && 'is-open', className)} ref={ref}>
      <span className="ct-label" id={`${bid}-l`}>{label}</span>
      <button type="button" className="ct-jump__btn" id={bid} role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={lid}
        aria-labelledby={`${bid}-l`} aria-activedescendant={open && hi >= 0 ? `${lid}-${hi}` : undefined}
        onClick={() => setOpen(!open)} onKeyDown={onKey} onBlur={() => { if (open) setOpen(false); }}>
        <span>{placeholder}</span><Icon name={open ? 'chevron-up' : 'chevron-down'} size={18} />
      </button>
      {open ? (
        <div className="ct-jump__list" role="listbox" id={lid} aria-label={label}>
          {options.map((o, i) => (
            <div key={o.value} id={`${lid}-${i}`} role="option" aria-selected={i === hi} className={cx(i === hi && 'is-hi')}
              onMouseEnter={() => { byKey.current = false; setHi(i); }} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(o)}>
              <span>{o.label}</span>{o.count != null ? <span className="ct-jump__n">{o.count}</span> : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** The first-visit band on Browse majors that points to the test. It sits where Recent picks goes once a test is saved. */
export function TestPromo({ title, text, actionLabel = say('common.takeTest'), href, onAction, note, bleed = true, className }) {
  const hid = useId();
  return (
    <section className={cx('ct-promo', bleed && 'ct-promo--bleed', className)} aria-labelledby={hid}>
      <div className="ct-promo__text">
        <h2 className="ct-promo__h" id={hid}>{title}</h2>
        {text ? <p className="ct-promo__p">{text}</p> : null}
      </div>
      <div className="ct-promo__act">
        <Button className="ct-promo__btn" block href={href} onClick={onAction}>{actionLabel}</Button>
        {note ? <span className="ct-promo__note">{note}</span> : null}
      </div>
    </section>
  );
}
