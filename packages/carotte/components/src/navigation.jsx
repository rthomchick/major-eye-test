import { React, useState, useEffect, useRef, cx, Icon, isAuto } from './shared.jsx';
import { Button } from './actions.jsx';
import { say } from './text.jsx';

/** MAJOR EYE TEST set in type. There is no logo file. With href it links home, and screen readers hear where it goes. */
export function Wordmark({ size = 'header', href, className }) {
  const inner = <>MAJOR <span className="ct-wordmark__small">EYE TEST</span></>;
  const cls = cx('ct-wordmark', `ct-wordmark--${size}`, className);
  return href ? <a className={cls} href={href} aria-label={say('header.home')}>{inner}</a> : <span className={cls}>{inner}</span>;
}

const NAV = [
  { id: 'test', href: '#' },
  { id: 'results', href: '#' },
  { id: 'browse', href: '#' },
  { id: 'help', href: '#' },
];
const NAV_TEXT = { test: 'common.takeTest', results: 'common.myResults', browse: 'common.browseMajors', help: 'common.howItWorks' };

/** The site header: links in a bar on desktop, a Menu button and panel on phones. */
// With no layout, the styles choose: the links in a row at 800px and wider, the Menu button below that
// (the one part of Carotte that doesn't switch at 600px). With JavaScript off, the links wrap under the title.
export function GlobalHeader({ layout, current, testsCount = 0, menuOpen, onMenuToggle, homeHref = '#', links = NAV, className }) {
  const [openState, setOpen] = useState(false);
  const open = menuOpen ?? openState;
  const toggle = () => (onMenuToggle ? onMenuToggle(!open) : setOpen(!open));
  // The open menu closes with its button, Esc, a link in it or a press anywhere else (Dec 24).
  const wrap = useRef(null), btn = useRef(null);
  useEffect(() => {
    if (!open || layout === 'desktop') return undefined;
    const onKey = (e) => { if (e.key === 'Escape') { toggle(); if (btn.current) btn.current.focus({ preventScroll: true }); } };
    const onPress = (e) => { if (wrap.current && !wrap.current.contains(e.target)) toggle(); };
    document.addEventListener('keydown', onKey); document.addEventListener('pointerdown', onPress);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onPress); };
  });
  // My results stays hidden until a first test is saved.
  const items = links
    .filter((l) => l.id !== 'results' || testsCount > 0)
    .map((l) => ({ ...l, label: l.id === 'results'
      ? (l.label ? `${l.label} (${testsCount})` : say('header.resultsCount', { number: testsCount }))
      : l.label || (NAV_TEXT[l.id] && say(NAV_TEXT[l.id])) }));
  const link = (l, row) => (
    <a key={l.id} href={l.href} onClick={row ? toggle : undefined} className={cx(row ? 'ct-header__row' : 'ct-header__link')} aria-current={l.id === current ? 'page' : undefined}>{l.label}</a>
  );
  const auto = isAuto(layout);
  if (auto || layout === 'phone') {
    return (
      <div ref={wrap} className={cx('ct-header-wrap', auto && 'ct-header-wrap--auto', className)}>
        <header className={cx('ct-header', auto ? 'ct-header--auto' : 'ct-header--phone')}><div className="ct-header__in ct-page">
          <Wordmark size={auto ? 'header' : 'phone'} href={homeHref} />
          {auto ? <nav className="ct-header__nav" aria-label={say('header.label')}>{items.map((l) => link(l, false))}</nav> : null}
          <button ref={btn} type="button" className="ct-header__menu" aria-expanded={open} aria-controls="ct-site-menu" aria-label={open ? say('header.closeMenu') : say('header.menu')} onClick={toggle}>
            <Icon name={open ? 'close' : 'menu'} size={22} strokeWidth={2.25} />{open ? say('header.close') : say('header.menu')}
          </button>
        </div></header>
        {open ? <nav id="ct-site-menu" className="ct-header__panel" aria-label={say('header.label')}>{items.map((l) => link(l, true))}</nav> : null}
      </div>
    );
  }
  return (
    <header className={cx('ct-header', className)}>
      <div className="ct-header__in ct-page">
        <Wordmark href={homeHref} />
        <nav className="ct-header__nav" aria-label={say('header.label')}>{items.map((l) => link(l, false))}</nav>
      </div>
    </header>
  );
}

/** Majors / field / major. Phones drop the field. Pinned, it loses its bottom border. */
export function Breadcrumb({ items, layout, pinned = false, className }) {
  const shown = layout === 'phone' && items.length > 2 ? [items[0], items[items.length - 1]] : items;
  const auto = isAuto(layout);
  return (
    <nav aria-label={say('breadcrumb.label')} className={cx('ct-crumb', auto && 'ct-crumb--auto', layout === 'phone' && 'ct-crumb--phone', pinned && 'ct-crumb--pinned', className)}>
      <ol>
        {shown.map((it, i) => {
          const last = i === shown.length - 1;
          const mid = auto && i > 0 && !last ? 'ct-only-wide' : undefined;
          return (
            <React.Fragment key={it.label}>
              {i > 0 ? <li className={cx('ct-crumb__sep', mid)} aria-hidden="true">/</li> : null}
              <li className={last ? 'ct-crumb__current' : mid} aria-current={last ? 'page' : undefined}>
                {last ? it.label : <a href={it.href || '#'}>{it.label}</a>}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

export const GUIDE_SECTIONS = [
  { id: 'like', label: 'What it’s like' },
  { id: 'fits', get label() { return say('sections.whoItFits'); } },
  { id: 'careers', get label() { return say('sections.careers'); } },
  { id: 'ready', label: 'Get ready' },
];

/** The section menu of a major guide. The marked link follows the section you are reading. */
export function SectionNav({ sections = GUIDE_SECTIONS, current, layout, onSelect, className }) {
  // Phones: when the links don't fit, fade the edge that has more, and slide the marked link fully into view (decided Dec 17).
  const auto = isAuto(layout), phone = layout !== 'desktop';
  const strip = useRef(null);
  const [more, setMore] = useState({ left: false, right: false });
  const measure = () => {
    const el = strip.current; if (!el || !phone) return;
    const left = el.scrollLeft > 1, right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setMore((m) => (m.left === left && m.right === right ? m : { left, right }));
  };
  useEffect(() => {
    const el = strip.current; if (!el || !phone) return undefined;
    measure();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(el);
    return () => { if (ro) ro.disconnect(); };
  }, [phone, sections.length]);
  useEffect(() => {
    const el = strip.current; if (!el || !phone || el.scrollWidth <= el.clientWidth) return;
    const i = sections.findIndex((s) => s.id === current), a = el.children[i]; if (!a) return;
    const fade = 32, start = a.offsetLeft - el.offsetLeft, end = start + a.offsetWidth;
    let to = null;
    if (start < el.scrollLeft + (el.scrollLeft > 0 ? fade : 0)) to = Math.max(0, start - fade);
    else if (end > el.scrollLeft + el.clientWidth - fade) to = Math.min(end + fade - el.clientWidth, el.scrollWidth - el.clientWidth);
    if (to !== null && Math.abs(to - el.scrollLeft) > 1) {
      const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollTo({ left: to, behavior: still ? 'auto' : 'smooth' });
    }
  }, [current, phone]);
  return (
    <nav aria-label={say('sections.label')} className={cx('ct-sectionnav', auto ? 'ct-sectionnav--auto' : phone && 'ct-sectionnav--phone', more.left && 'has-more-left', more.right && 'has-more-right', className)}>
      <div className="ct-sectionnav__in" ref={strip} onScroll={phone ? measure : undefined}>
        {sections.map((s) => (
          <a key={s.id} href={`#${s.id}`} aria-current={s.id === current ? 'true' : undefined}
            onClick={onSelect ? (e) => { e.preventDefault(); onSelect(s.id); } : undefined}>{s.label}</a>
        ))}
      </div>
    </nav>
  );
}

/** The feedback bar pinned to the foot of every page. Give feedback opens the feedback sheet. */
export function FeedbackBar({ layout, onGiveFeedback, expanded = false, className }) {
  const auto = isAuto(layout);
  const long = <><b>{say('feedbackBar.title')}</b> <span className="ct-fbbar__soft">{say('feedbackBar.text')}</span></>;
  return (
    <footer className={cx('ct-fbbar', className)} aria-label={say('feedbackBar.label')}>
      <div className={cx('ct-fbbar__in', auto && 'ct-fbbar__in--auto', layout === 'phone' && 'ct-fbbar__in--phone')}>
        <p className="ct-fbbar__msg">
          {auto
            ? <><span className="ct-only-wide">{long}</span><b className="ct-only-phone">{say('feedbackBar.short')}</b></>
            : layout === 'phone' ? <b>{say('feedbackBar.short')}</b> : long}
        </p>
        <Button variant="secondary" size="sm" aria-expanded={expanded} onClick={onGiveFeedback}>{say('feedbackBar.give')}</Button>
      </div>
    </footer>
  );
}
