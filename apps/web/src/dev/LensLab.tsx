// The private /dev/lenses page: the Test page's lenses, playing a real test with the shared rules. scripts/check-lenses.ts drives it.
import { useEffect, useRef, useState } from 'react';
import catalog from 'virtual:catalog';
import { Phoropter } from '../carotte.js';
import { rules } from '../student.ts';
import { numbersFrom, type Round, type TestState } from '../test-rules/index.ts';
import Lenses, { type Note } from '../test/Lenses.tsx';

type Start = { saved?: Round[][]; rounds?: number; seed?: number };
type Pair = { a: string; b: string; kept?: number; showDescriptions?: boolean };
export type Lab = {
  /** Starts a test */
  play: (start: Start) => void;
  /** The test on screen */
  state: () => TestState;
  undo: () => void;
  note: (note?: Note) => void;
  /** Shows any two majors, with no test. `kept` puts a badge on both. */
  show: (pair: Pair) => void;
};
declare global {
  interface Window {
    lab?: Lab;
  }
}

const start = ({ saved = [], rounds = 25, seed = 1 }: Start) => rules.startTest({ saved, rounds, fields: [...new Set(catalog.map((m) => m.field))], random: numbersFrom(seed) });

export default function LensLab({ fields }: { fields: Record<string, string> }) {
  const [state, setState] = useState(() => start({}));
  const [note, setNote] = useState<Note>();
  const [pair, setPair] = useState<Pair>();
  const now = useRef(state);
  now.current = state;
  const pick = (side: 'a' | 'b') => {
    const next = rules.pick(now.current, side, 1000);
    setState(next.over ? start({}) : next);
  };
  const undo = () => setState(rules.undo(now.current));

  useEffect(() => {
    window.lab = {
      play: (s) => (setPair(undefined), setState(start(s))),
      state: () => now.current,
      undo,
      note: setNote,
      show: setPair,
    };
    const onKey = (e: KeyboardEvent) => {
      const side = ({ a: 'a', ArrowLeft: 'a', b: 'b', ArrowRight: 'b' } as const)[e.key];
      if (side) pick(side);
      if (e.key === 'z') undo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!pair) return <Lenses state={state} showDescriptions note={note} fields={fields} onPick={pick} />;
  const lens = (id: string) => {
    const m = catalog.find((x) => x.id === id)!;
    return { name: m.name, description: m.testDescription, field: fields[m.field], kept: pair.kept };
  };
  return <Phoropter a={lens(pair.a)} b={lens(pair.b)} showDescriptions={pair.showDescriptions} />;
}
