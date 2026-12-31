import { React, useId, cx, Icon } from './shared.jsx';

/** The "On this page" menu of a long page. The current section gets a bold label and a bar on its left edge. */
export function PageToc({ title = 'On this page', sections = [], current, onSelect, className }) {
  return (
    <nav className={cx('ct-toc', className)} aria-label={title}>
      <p className="ct-toc__title">{title}</p>
      <ol>
        {sections.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} className={cx(s.id === current && 'is-current')} aria-current={s.id === current ? 'true' : undefined}
              onClick={(e) => { if (onSelect) { e.preventDefault(); onSelect(s.id); } }}>{s.label}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** A question that opens in place to show its answer. Any number can be open at once. */
export function Question({ question, open = false, onToggle, children, className }) {
  const id = useId();
  return (
    <div className={cx('ct-question', open && 'is-open', className)}>
      <h3 className="ct-question__q">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => onToggle && onToggle(!open)}>
          <span>{question}</span><Icon name="chevron-down" size={20} />
        </button>
        {/* With JavaScript off, the answer already shows and a button would do nothing, so the styles swap in plain words (Dec 30) */}
        <span className="ct-question__still">{question}</span>
      </h3>
      <div className="ct-question__a" id={id} hidden={!open}>{children}</div>
    </div>
  );
}

/** Running text for guide pages: section headings with a rule, paragraphs, lists, key tables, a highlighted card and a small note. */
export function Prose({ as: Tag = 'div', children, className, ...rest }) {
  return <Tag className={cx('ct-prose', className)} {...rest}>{children}</Tag>;
}

/** A screenshot of an app page: in a browser frame on desktop, in a phone frame on phones. Leads a section of a guide page. */
// Give `phone` ({ src, width, height }) as well, and the styles show the picture that fits the screen.
// Only that one is downloaded.
export function Screenshot({ src, alt = '', device = 'desktop', width, height, phone, caption, className }) {
  if (phone) {
    return (
      <>
        <Screenshot src={src} alt={alt} width={width} height={height} caption={caption} className={cx('ct-only-wide', className)} />
        <Screenshot {...phone} alt={alt} device="phone" caption={caption} className={cx('ct-only-phone', className)} />
      </>
    );
  }
  return (
    <figure className={cx('ct-shot', `ct-shot--${device}`, className)}>
      <div className="ct-shot__frame">
        {device === 'desktop' ? <div className="ct-shot__bar" aria-hidden="true"><span /><span /><span /></div> : null}
        <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
