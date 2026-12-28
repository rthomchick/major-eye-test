// The top of a results card, the same on Test result and My results: what the picks point to, the interest code, the eye meter and the lean bars
import { app } from '../app-words.ts';
import { FocusMeter, InlineMessage, InterestCode, LeanMeters, RxSummary } from '../carotte.js';
import type { combinedView, testResultView } from './view.ts';

type View = ReturnType<typeof testResultView> | NonNullable<ReturnType<typeof combinedView>>;

export default function Lead({ view, ring }: { view: View; ring?: 'scroll' }) {
  const note = (
    <>
      {app('interest.typesIntro')} {app('results.codeOrder')} <a href="/how-it-works#results">{app('results.moreCodes')}</a>
    </>
  );
  return (
    <>
      <RxSummary label={view.pointTo} headline={view.headline} ring={ring}>{view.summary}</RxSummary>
      <div className="results-cols results-lead">
        <div>
          <InterestCode intro={view.codeIntro} letters={view.letters} info={note} />
          {view.fewFields && <div className="results-few"><InlineMessage kind="info">{view.fewFields}</InlineMessage></div>}
          <FocusMeter level={view.eye.level}><b>{view.eye.read}</b> {view.eye.text}</FocusMeter>
        </div>
        <LeanMeters title={app('results.leanTitle')} rows={view.lean} note={view.leanNote} />
      </div>
    </>
  ); // prettier-ignore
}

/** “Talk it over”, with the same two questions for every student */
export const Talk = ({ level: Title }: { level: 'h3' | 'h4' }) => (
  <div className="results-talk">
    <Title className="ct-subhead">{app('results.talkTitle')}</Title>
    <ol>
      <li>{app('results.talkWeek')}</li>
      <li>{app('results.talkClasses')}</li>
    </ol>
  </div>
);
