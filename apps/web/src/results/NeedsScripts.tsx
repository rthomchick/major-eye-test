// What a results page shows with JavaScript off. Only the browser has the student's tests, so there's nothing else to show.
import { app } from '../app-words.ts';
import { InlineMessage } from '../carotte.js';

export default function NeedsScripts({ title }: { title: string }) {
  return (
    <div className="results-message only-without-scripts">
      <h1 className="ct-type-page-title">{title}</h1>
      <InlineMessage kind="info">{app('common.needsScripts')}</InlineMessage>
    </div>
  );
}
