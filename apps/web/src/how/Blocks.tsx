// The text of a section or an answer: paragraphs, bullets and the highlighted box, with **bold** and *italic*.
import type { Block } from './view.ts';

const italics = (words: string) => words.split(/\*(.+?)\*/).map((s, i) => (i % 2 ? <em key={i}>{s}</em> : s));
const Words = ({ children }: { children: string }) => <>{children.split(/\*\*(.+?)\*\*/).map((s, i) => (i % 2 ? <b key={i}>{italics(s)}</b> : italics(s)))}</>;

export default function Blocks({ text }: { text: Block[] }) {
  return (
    <>
      {text.map((b, i) =>
        'bullets' in b ? (
          <ul key={i}>{b.bullets.map((line) => <li key={line}><Words>{line}</Words></li>)}</ul>
        ) : 'highlight' in b ? (
          <div key={i} className="ct-prose__card"><p><Words>{b.highlight}</Words></p></div>
        ) : (
          <p key={i}><Words>{b.paragraph}</Words></p>
        ),
      )}
    </>
  ); // prettier-ignore
}
