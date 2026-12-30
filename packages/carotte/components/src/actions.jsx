import { React, useId, cx, Icon, Sparkle, useMotion } from './shared.jsx';

/** Primary, secondary or text button. Renders a link when given href. */
// `sparkle` (Motion step 3): when it turns true, gold glints burst around the button once, to mark
// the one action that matters now (See my results, when the test is complete). Not under reduced motion.
const BTN_SPARKS = [[-5, -12, 0], [101, -14, 90], [20, 42, 180], [84, 44, 260], [48, -18, 340], [-3, 30, 420]];
export function Button({ variant = 'primary', size = 'md', block = false, href, disabled = false, sparkle = false, className, children, ...rest }) {
  const cls = cx('ct-btn', `ct-btn--${variant}`, size !== 'md' && `ct-btn--${size}`, block && 'ct-btn--block', sparkle && 'is-sparkle', className);
  const motion = useMotion();
  const glints = sparkle && motion ? <Sparkle points={BTN_SPARKS} className="ct-btn__spark" /> : null;
  if (href && !disabled) return <a className={cls} href={href} {...rest}>{children}{glints}</a>;
  return <button type="button" className={cls} disabled={disabled} aria-disabled={disabled || undefined} {...rest}>{children}{glints}</button>;
}

/** An inline link inside running text. */
export function Link({ href = '#', className, children, ...rest }) {
  return <a className={cx('ct-link', className)} href={href} {...rest}>{children}</a>;
}

/** A 44px button that shows only an icon. Always give it a label. */
export function IconButton({ icon, label, variant = 'plain', className, ...rest }) {
  return (
    <button type="button" className={cx('ct-iconbtn', `ct-iconbtn--${variant}`, className)} aria-label={label} {...rest}>
      <Icon name={icon} size={variant === 'round' ? 22 : 24} />
    </button>
  );
}

/** A pill that toggles (fields to include) or picks one of a set (feedback answers). */
export function Chip({ selected = false, count, mode = 'toggle', className, children, ...rest }) {
  const state = mode === 'radio' ? { role: 'radio', 'aria-checked': selected } : { 'aria-pressed': selected };
  return (
    <button type="button" className={cx('ct-chip', className)} {...state} {...rest}>
      {children}{count != null ? <span className="ct-chip__count">{count}</span> : null}
    </button>
  );
}

// The keys of a group where one answer is chosen: Tab reaches the group once, the arrow keys choose the
// next or previous answer, and Home and End the first or last. Pressing the chosen answer clears it.
function radioKeys(e) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!step && e.key !== 'Home' && e.key !== 'End') return;
  const all = [...e.currentTarget.querySelectorAll('[role="radio"]:not(:disabled)')], at = all.indexOf(document.activeElement);
  if (at < 0) return;
  e.preventDefault();
  const to = all[step ? (at + step + all.length) % all.length : e.key === 'Home' ? 0 : all.length - 1];
  to.focus();
  if (to.getAttribute('aria-checked') !== 'true') to.click();
}

/** A labeled row of chips. mode="radio" makes it a single-choice group. */
export function ChipGroup({ label, mode = 'toggle', children, className }) {
  const id = useId();
  const radio = mode === 'radio', list = React.Children.toArray(children);
  const stop = Math.max(0, list.findIndex((c) => c.props && c.props.selected));
  return (
    <div className={cx('ct-chipgroup', className)}>
      {label ? <div className="ct-label" id={id}>{label}</div> : null}
      <div className="ct-chips" role={radio ? 'radiogroup' : 'group'} aria-labelledby={label ? id : undefined} onKeyDown={radio ? radioKeys : undefined}>{radio ? list.map((c, i) => (c.props ? React.cloneElement(c, { tabIndex: i === stop ? 0 : -1 }) : c)) : children}</div>
    </div>
  );
}

/** One choice from a short set, drawn as joined segments: How many rounds.
 * `labelHidden` keeps the label for screen readers only. */
export function SegmentedControl({ label, labelHidden = false, options, value, onChange, variant = 'outline', className }) {
  const id = useId();
  return (
    <div className={cx('ct-segfield', className)}>
      {label ? <div className={labelHidden ? 'ct-sr' : 'ct-label'} id={id}>{label}</div> : null}
      <div className={cx('ct-seg', variant === 'quiet' ? 'ct-seg--quiet' : options.length > 4 && 'ct-seg--many')} role="group" aria-labelledby={label ? id : undefined}>
        {options.map((o) => {
          const opt = typeof o === 'object' ? o : { value: o, label: String(o) };
          return (
            <button key={opt.value} type="button" aria-pressed={opt.value === value} onClick={() => onChange && onChange(opt.value)}>
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** A labeled text input, search box or text area, with an optional hint or error.
 * `status`: a line under the box that is read aloud when it appears, such as a full comment. Pass '' until then. */
export function TextField({ label, hint, error, multiline = false, strong = false, width, status, id, className, ...rest }) {
  const auto = useId();
  const fid = id || auto;
  const describedBy = [hint && `${fid}-hint`, error && `${fid}-err`].filter(Boolean).join(' ') || undefined;
  const props = { id: fid, className: cx('ct-input', strong && 'ct-input--strong'), 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy, style: width ? { maxWidth: width } : undefined, ...rest };
  return (
    <div className={cx('ct-field', error && 'ct-field--error', className)}>
      {label ? <label className="ct-label" htmlFor={fid}>{label}</label> : null}
      {multiline ? <textarea rows={4} {...props} /> : <input type="text" {...props} />}
      {hint && !error ? <p className="ct-hint" id={`${fid}-hint`}>{hint}</p> : null}
      {error ? <FieldErrorText id={`${fid}-err`}>{error}</FieldErrorText> : null}
      {status != null ? <p className={status ? 'ct-hint' : 'ct-sr'} role="status">{status}</p> : null}
    </div>
  );
}

// The × that goes with every red error message.
export const ErrorMark = () => <svg className="ct-state-icon" width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="currentColor" /><path d="M6.6 6.6l6.8 6.8M13.4 6.6l-6.8 6.8" stroke="var(--surface-card)" strokeWidth="2" strokeLinecap="round" /></svg>;

// Used by TextField and exported as FieldError from feedback.jsx.
export function FieldErrorText({ id, children }) {
  return (
    <p className="ct-fielderror" id={id}>
      <ErrorMark />
      <span>{children}</span>
    </p>
  );
}

/** A labeled native select with a chevron: Jump to a field. */
export function Select({ label, options, value, placeholder, onChange, id, className, ...rest }) {
  const auto = useId();
  const sid = id || auto;
  return (
    <div className={cx('ct-field', className)}>
      {label ? <label className="ct-label" htmlFor={sid}>{label}</label> : null}
      <div className="ct-select">
        <select id={sid} className="ct-input ct-input--strong" value={value} onChange={(e) => onChange && onChange(e.target.value)} {...rest}>
          {placeholder ? <option value="">{placeholder}</option> : null}
          {options.map((o) => {
            const opt = typeof o === 'object' ? o : { value: o, label: String(o) };
            return <option key={opt.value} value={opt.value}>{opt.label}</option>;
          })}
        </select>
        <Icon name="chevron-down" size={18} />
      </div>
    </div>
  );
}

/** A checkbox with its label: Show a short description under each major. */
export function Checkbox({ label, checked, onChange, className, ...rest }) {
  return (
    <label className={cx('ct-check', className)}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange && onChange(e.target.checked)} {...rest} />
      <span>{label}</span>
    </label>
  );
}

/** A row of numbered pills for a rating, with words at both ends. Pressing the chosen number clears it: onChange gets null. */
export function RatingScale({ legend, min = 1, max = 5, value, onChange, lowLabel, highLabel, className }) {
  const steps = [];
  for (let n = min; n <= max; n++) steps.push(n);
  const wide = steps.length > 7, id = useId();
  const stop = steps.includes(value) ? value : min;
  return (
    <fieldset className={cx('ct-rating', wide && 'ct-rating--wide', className)} role="radiogroup" aria-labelledby={legend ? id : undefined} onKeyDown={radioKeys}>
      {legend ? <legend className="ct-label" id={id}>{legend}</legend> : null}
      <div className="ct-rating__steps" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(${wide ? 30 : 44}px, 1fr))` }}>
        {steps.map((n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} tabIndex={n === stop ? 0 : -1}
            aria-label={n === min && lowLabel ? `${n}, ${lowLabel}` : n === max && highLabel ? `${n}, ${highLabel}` : String(n)}
            onClick={() => onChange && onChange(n === value ? null : n)}>{n}</button>
        ))}
      </div>
      {lowLabel || highLabel ? <div className="ct-rating__ends" aria-hidden="true"><span>{lowLabel}</span><span>{highLabel}</span></div> : null}
    </fieldset>
  );
}
