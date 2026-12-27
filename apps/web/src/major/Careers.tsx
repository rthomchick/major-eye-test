// The career paths, with their source markers
import type { ReactNode } from 'react';
import { CareerPaths } from '../carotte.js';
import Cited from './Cited.tsx';
import type { Guide } from './view.ts';

export default function Careers({ paths, images }: { paths: Guide['careers']['paths']; images: Record<string, string> }) {
  return (
    <CareerPaths
      paths={paths.map((p) => ({
        ...p,
        image: p.image && images[p.image],
        description: <Cited parts={p.description} />,
        line: p.line && <Cited parts={p.line} />,
        facts: p.facts.map(([label, value]): [string, ReactNode] => [label, <Cited parts={value} />]),
      }))}
    />
  );
}
