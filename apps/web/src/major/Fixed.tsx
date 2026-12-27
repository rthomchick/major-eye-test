// Parts of the guide that never change, so the browser gets no script for them. They're here only to carry source markers.
import { Pathway, QuickFacts } from '../carotte.js';
import Cited from './Cited.tsx';
import type { Guide } from './view.ts';

export const QuickFactCards = ({ facts }: { facts: NonNullable<Guide['like']['quickFacts']> }) => (
  <QuickFacts items={facts.map((f) => ({ title: f.title, text: <Cited parts={f.text} /> }))} />
);
export const FirstJob = ({ steps }: { steps: Guide['careers']['steps'] }) => (
  <Pathway variant="arrow" steps={steps.map((s) => ({ ...s, body: <Cited parts={s.body} /> }))} />
);
