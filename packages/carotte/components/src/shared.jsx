// Carotte components share React and a few helpers. Nothing here touches the browser while the file
// loads or while a component draws, so a server can turn any component into HTML (Dec 24).
import React from 'react';
export { React };
export const { useState, useEffect, useRef, useId } = React;
// React warns about layout effects on a server, where none run. There, use the plain kind.
export const useLayoutEffect = typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

// True when the reader asked for reduced motion. Script motion checks this and skips to the end.
// Call it from an effect or a handler. While drawing, use useMotion() instead.
export const stillMotion = () => typeof window === 'undefined' || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

// False on the server and in the first drawing, then true before anything is painted, unless the
// reader asked for reduced motion. For decoration that only shows with motion, such as glints.
export function useMotion() {
  const [on, setOn] = useState(false);
  useLayoutEffect(() => { if (!stillMotion()) setOn(true); }, []);
  return on;
}

// False on the server and in the first drawing, true from then on. For things that are in the page only
// so they can be read before the scripts run, or without them.
export function useAwake() {
  const [awake, setAwake] = useState(false);
  useLayoutEffect(() => { setAwake(true); }, []);
  return awake;
}

// True when this component's HTML came from the server and React is only waking it up.
const never = () => () => {};
function useFromServer() {
  const waking = React.useSyncExternalStore ? React.useSyncExternalStore(never, () => false, () => true) : false;
  return useRef(waking).current;
}

// The one phone rule: 600px wide and under. The styles use the same number (see bundle.css).
// Most components need only the styles; this is for a drawing that can't be done twice, like MajorMap.
export const PHONE = '(max-width: 600px)';
export function usePhone(layout, query = PHONE) {
  const auto = isAuto(layout);
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    if (!auto || !window.matchMedia) return undefined;
    // Paper is narrower than most screens. Changing then would make the page longer after the browser has counted
    // its sheets, and the end of the page wouldn't print. So the screen's layout stays while it prints (Dec 30).
    const q = window.matchMedia(query), paper = window.matchMedia('print');
    const set = () => setNarrow(q.matches), follow = () => { if (!paper.matches) set(); };
    set(); q.addEventListener('change', follow);
    return () => q.removeEventListener('change', follow);
  }, [auto, query]);
  return auto ? narrow : layout === 'phone';
}
// No layout given: the screen decides. 'phone' and 'desktop' force one, for boards and previews.
export const isAuto = (layout) => layout == null || layout === 'auto';

// A short burst of gold glints (Motion step 3, duration-sparkle): a streak of 3 or more, a retirement,
// a finished test, and the Rx summary's reveal. Each point is [left %, top, delay ms, size px?, tone?]:
// top is px, or any CSS length as a string ('45%', 'calc(100% + 4px)'). With a size, the glint is
// centered on its point. Tone 1 and 2 pick the light and dark gold stops. Decorative; plays once when mounted.
export function Sparkle({ points, className }) {
  return (
    <span className={cx('ct-spark', className)} aria-hidden="true">
      {points.map(([x, y, d, sz, tone], i) => (
        <svg key={i} viewBox="0 0 16 16" data-t={tone || undefined}
          style={{ left: `${x}%`, top: typeof y === 'number' ? `${y}px` : y, '--d': `${d}ms`,
            ...(sz ? { width: sz, height: sz, marginLeft: -sz / 2, marginTop: -sz / 2 } : null) }}>
          <path d="M8 0c.6 4.6 2.8 7 8 8-5.2 1-7.4 3.4-8 8-.6-4.6-2.8-7-8-8 5.2-1 7.4-3.4 8-8z" />
        </svg>
      ))}
    </span>
  );
}

// Motion that waits to be seen starts when the thing is mostly in view (Rick, Dec 18): 40% of it
// showing, or enough of it to fill half the screen (for tall things like the map), held for 150ms
// so a quick scroll past doesn't use it up. Calls go() once; returns a cleanup.
export function whenMostlyInView(el, go) {
  let timer = null;
  const io = new IntersectionObserver((es) => {
    const e = es[es.length - 1];
    const vh = (e.rootBounds && e.rootBounds.height) || window.innerHeight;
    const ok = e.isIntersecting && (e.intersectionRatio >= 0.4 || e.intersectionRect.height >= vh * 0.5);
    if (ok && !timer) timer = setTimeout(() => { timer = null; io.disconnect(); go(); }, 150);
    else if (!ok && timer) { clearTimeout(timer); timer = null; }
  }, { rootMargin: '0px 0px -64px 0px', threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] });
  io.observe(el);
  return () => { io.disconnect(); if (timer) clearTimeout(timer); };
}

// A page drawn whole inside a frame that doesn't scroll (a States board on a canvas, a component
// card) shows its finished state: nothing there waits to scroll into view (Rick, Dec 18). The Motion
// card opts out with <html data-carotte-motion="always">. The app itself is never in a frame.
function framedAndWhole() {
  let framed = false;
  try { framed = window.self !== window.top; } catch (e) { framed = true; }
  const d = document.documentElement;
  if (!framed || d.getAttribute('data-carotte-motion') === 'always') return false;
  return d.scrollHeight <= window.innerHeight + 1;
}

// Charts draw in once, the first time they come into view (Motion step 2, Dec 18).
// Put the returned ref on the element that holds the marks. It sets data-draw="wait"
// before the first paint and "go" once the chart is mostly in view; the CSS does the
// rest. With reduced motion or no IntersectionObserver nothing is set and the chart
// simply appears finished; on a page that is drawn whole in a frame (a States board)
// it sets data-draw="still", which shows the finished state. Print draws it at once.
// A chart the reader could already see before the scripts ran stays finished, so it never blinks
// out and back in. So does a chart in a part that starts hidden, such as another career's panel.
export function useDrawIn() {
  const ref = useRef(null);
  const fromServer = useFromServer();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver !== 'function') return undefined;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (el.closest('[hidden]')) return undefined;
    if (fromServer) { const b = el.getBoundingClientRect(); if (b.top < window.innerHeight && b.bottom > 0) return undefined; }
    if (framedAndWhole()) { el.setAttribute('data-draw', 'still'); return undefined; }
    el.setAttribute('data-draw', 'wait');
    let stop = null;
    const go = () => { el.setAttribute('data-draw', 'go'); if (stop) stop(); window.removeEventListener('beforeprint', go); };
    stop = whenMostlyInView(el, go);
    window.addEventListener('beforeprint', go);
    return () => { stop(); window.removeEventListener('beforeprint', go); };
  }, []);
  return ref;
}

export const cx = (...parts) => parts.filter(Boolean).join(' ');

// Line icons in the current text color, 2px strokes. Filled discs for feedback states.
const PATHS = {
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  'chevron-down': <path d="M6 9l6 6 6-6" />,
  'chevron-left': <path d="M15 6l-6 6 6 6" />,
  'chevron-right': <path d="M9 6l6 6-6 6" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6" /><circle cx="12" cy="7.6" r="0.6" fill="currentColor" /></>,
  print: <><path d="M7 9V4h10v5" /><rect x="4" y="9" width="16" height="7" rx="2" /><path d="M7 14h10v6H7z" /></>,
  'chevron-up': <path d="M6 15l6-6 6 6" />,
  'arrow-right': <path d="M5 12h14M13 6l6 6-6 6" />,
  eye: <><path d="M1.5 12s3.8-7 10.5-7 10.5 7 10.5 7-3.8 7-10.5 7S1.5 12 1.5 12z" /><circle cx="12" cy="12" r="3.2" fill="currentColor" /></>,
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" />,
  expand: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  reset: <><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" /><path d="M4 4v4.5h4.5" /></>,
  pin: <><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  filters: <><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></>,
  check: <path d="M5 12.5l4.2 4.2L19 7" />,
};
export function Icon({ name, size = 20, strokeWidth = 2, title }) {
  return (
    <svg className="ct-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden={title ? undefined : 'true'} role={title ? 'img' : undefined}>
      {title ? <title>{title}</title> : null}
      {PATHS[name]}
    </svg>
  );
}

// Feedback state icons: a filled disc with a mark, or the warning sign. Shape carries the state, not color alone.
export function StateIcon({ kind, size = 20 }) {
  if (kind === 'warning') {
    return (
      <svg className="ct-state-icon ct-state-icon--warning" width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
        <path className="ct-warn-fill" d="M10 1.6L19.2 17.6H0.8z" strokeLinejoin="round" />
        <path d="M10 7.4v4.8" stroke="var(--feedback-warning-mark)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="10" cy="14.7" r="1.15" fill="var(--feedback-warning-mark)" />
      </svg>
    );
  }
  if (kind === 'info') {
    return (
      <svg className="ct-state-icon" width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor">
        <circle cx="10" cy="10" r="8.2" strokeWidth="1.8" />
        <circle cx="10" cy="6.2" r="1.25" fill="currentColor" stroke="none" />
        <path d="M10 9v5.4" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  const mark = kind === 'success'
    ? <path d="M5.8 10.4l2.8 2.8 5.6-6" fill="none" stroke="var(--ct-icon-knockout, #fff)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    : <path d="M6.6 6.6l6.8 6.8M13.4 6.6l-6.8 6.8" stroke="var(--ct-icon-knockout, #fff)" strokeWidth="2" strokeLinecap="round" />;
  return (
    <svg className="ct-state-icon" width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="currentColor" />
      {mark}
    </svg>
  );
}

/** Compact count for Fast Facts: 3,683 → "3.7k", 5,421 → "5.5k", 1,250,000 → "1.3M". One decimal at most, always rounded up, ".0" dropped; under 1,000 unchanged. */
export function compactNumber(n) {
  const a = Math.abs(Number(n)), sign = Number(n) < 0 ? '\u2212' : '';
  if (!isFinite(a)) return '';
  if (a < 1000) return sign + String(Math.round(a));
  const units = [[1e3, 'k'], [1e6, 'M'], [1e9, 'B']];
  for (let i = units.length - 1; i >= 0; i--) {
    const [d, u] = units[i];
    if (a < d) continue;
    const tenths = Math.ceil(a / (d / 10) - 1e-9);
    if (tenths >= 10000 && units[i + 1]) return sign + compactNumber(units[i + 1][0]).replace(/^\u2212/, '');
    const x = tenths / 10;
    return sign + (Number.isInteger(x) ? String(x) : x.toFixed(1)) + u;
  }
  return sign + String(a);
}

/** A Fast Facts value as shown: plain counts of 1,000 or more go compact, a leading hyphen becomes a true minus (U+2212), and anything else (\u201cSteady\u201d, \u201c+3%\u201d) passes through. Empty values come back null so the fact can be left out. */
export function formatFact(v) {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'number') return compactNumber(v);
  const t = String(v).trim();
  if (/^-?[\d,]+(\.\d+)?$/.test(t) && Math.abs(Number(t.replace(/,/g, ''))) >= 1000) return compactNumber(Number(t.replace(/,/g, '')));
  return t.replace(/^-(?=\d)/, '\u2212');
}
