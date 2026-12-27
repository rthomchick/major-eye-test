// Written text with its source markers. shell/cites.ts makes the markers work.
import { Fragment } from 'react';
import { Cite } from '../carotte.js';
import type { Cited as Parts } from './view.ts';

export default function Cited({ parts }: { parts: Parts }) {
  return <>{parts.map((part, i) => <Fragment key={i}>{typeof part === 'number' ? <Cite n={part} /> : part}</Fragment>)}</>;
}
