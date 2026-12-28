// The note under the question and the two lenses, for one round of a test.
import { useEffect, useRef } from 'react';
import catalog from 'virtual:catalog';
import { GameNote, Phoropter } from '../carotte.js';
import type { TestState } from '../test-rules/index.ts';
import { fifthWin } from './fifth-win.ts';
import { say } from './words.ts';

export type Note = 'playoff' | 'familiar';
// How many lines each note takes on a phone. Carotte makes the lenses smaller to fit it.
const LINES = { playoff: 1, familiar: 2 } as const;
const majors = new Map(catalog.map((m) => [m.id, m]));

type Props = {
  /** A test that isn't over */
  state: TestState;
  showDescriptions: boolean;
  note?: Note;
  /** Field names, by code */
  fields: Record<string, string>;
  onPick: (side: 'a' | 'b') => void;
  /** Only for a private state page: holds the gold “5 in a row” still over the lens that won, so there's time to look at it */
  holdBadge?: boolean;
};

export default function Lenses({ state, showDescriptions, note, fields, onPick, holdBadge }: Props) {
  // Only the draw that brings the new majors names the one that won five
  const shown = useRef<TestState>();
  const won = fifthWin(shown.current, state);
  useEffect(() => {
    shown.current = state;
  }, [state]);

  const last = state.rounds.at(-1);
  const stayed = last && state.streak > 0 ? last[last.pick] : undefined;
  const held = (side: 'a' | 'b') => holdBadge && state.streak === 0 && last?.pick === side && state.out.includes(last[side]) ? { retiredPop: 5 } : {};
  const lens = (id: string) => {
    const { name, testDescription, field } = majors.get(id)!;
    return { name, description: testDescription, field: fields[field], kept: id === stayed ? state.streak : false };
  };
  return (
    <>
      {note && <GameNote>{say(note)}</GameNote>}
      <Phoropter
        a={{ ...lens(state.a!), ...held('a') }}
        b={{ ...lens(state.b!), ...held('b') }}
        showDescriptions={showDescriptions}
        retired={won && majors.get(won)!.name}
        round={state.rounds.length + 1}
        newMajorText={say.template('newMajor')}
        noteLines={note && LINES[note]}
        onPick={(side) => onPick(side === 'A' ? 'a' : 'b')}
      />
    </>
  );
}
