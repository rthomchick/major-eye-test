import { React, useId, cx } from './shared.jsx';
import { Button, Chip, SegmentedControl, Checkbox } from './actions.jsx';
import { say } from './text.jsx';

const CHART_LINES = ['MAJOR', 'EYE TEST', 'WHICH COLLEGE MAJOR', 'LOOKS MORE INTERESTING TO YOU', 'A OR B'];

/** The Home page's eye chart: five lines that shrink like a Snellen chart. Decorative type, read out as one label.
 * `heading` makes it the page's main heading, as on Home. */
export function EyeChart({ lines = CHART_LINES, label = 'Major Eye Test: which college major looks more interesting to you, A or B?', heading = false, className }) {
  const Tag = heading ? 'h1' : 'div';
  return (
    <Tag className={cx('ct-eyechart', className)} role={heading ? undefined : 'img'} aria-label={label}>
      {lines.slice(0, 5).map((t, i) => <span key={i} className={`ct-eyechart__l${i + 1}`} aria-hidden="true">{t}</span>)}
    </Tag>
  );
}

/** The test you're about to start, in one line, with Adjust to open the options. Adjust turns into Done while they're open. */
export function StartCard({ label = 'Your test', summary, open = false, onToggle, controls, className }) {
  return (
    <div className={cx('ct-startcard', className)}>
      <div className="ct-startcard__sum"><span className="ct-startcard__label">{label}</span><b>{summary}</b></div>
      <Button variant="secondary" aria-expanded={open} aria-controls={controls} onClick={() => onToggle && onToggle(!open)}>{open ? say('start.done') : say('start.adjust')}</Button>
    </div>
  );
}

const ROUNDS = [15, 25, 40, { value: 0, label: 'Until done' }];
const PRESETS = [['all', 'options.all'], ['stem', 'options.stem'], ['nonstem', 'options.notStem']];

/**
 * The options under Adjust: how many rounds, which fields (with their major counts and three presets),
 * a scope line that counts majors in play, and the description switch.
 * `fields`: [{ id, label, count, on }]. 0 rounds means Until done.
 */
export function TestOptions({ id, rounds = 25, roundOptions = ROUNDS, onRounds, fields = [], onField, onPreset, scope, scopeNote, showDescriptions = true, onShowDescriptions, className }) {
  const fid = useId();
  return (
    <div className={cx('ct-options', className)} id={id}>
      <div className="ct-options__field">
        <SegmentedControl label={say('options.rounds')} options={roundOptions} value={rounds} onChange={(v) => onRounds && onRounds(v)} />
      </div>
      <div className="ct-options__field">
        <div className="ct-options__head">
          <span className="ct-label" id={fid}>{say('options.fields')}</span>
          <span className="ct-options__presets">
            {PRESETS.map(([k, l]) => <button key={k} type="button" onClick={() => onPreset && onPreset(k)}>{say(l)}</button>)}
          </span>
        </div>
        <div className="ct-chips" role="group" aria-labelledby={fid}>
          {fields.map((f) => <Chip key={f.id} selected={!!f.on} count={f.count} onClick={() => onField && onField(f.id)}>{f.label}</Chip>)}
        </div>
        {scope ? <p className="ct-options__scope" aria-live="polite">{scope}{scopeNote ? <> <span className="ct-options__note">{scopeNote}</span></> : null}</p> : null}
      </div>
      <div className="ct-options__field">
        <Checkbox label={say('options.descriptions')} checked={showDescriptions} onChange={(v) => onShowDescriptions && onShowDescriptions(v)} />
      </div>
    </div>
  );
}
