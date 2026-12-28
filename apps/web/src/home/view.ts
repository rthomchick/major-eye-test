// Works out what Home says about a setup: the card, the options and whether the test can start. Setup.tsx draws it.
import { app } from '../app-words.ts';
import type { SavedTest, Setup } from '../history.ts';
import { sameSetup } from '../setup-link.ts';
import { say } from './words.ts';

export type Field = { id: string; name: string; stem: boolean };
type Asked = {
  setup: Setup;
  /** Oldest first */
  tests: SavedTest[];
  /** The setup came from a counselor's link */
  linked: boolean;
  /** A counselor's own number of rounds, which joins the buttons */
  extraRounds?: number;
  /** In order */
  fields: Field[];
  majors: { id: string; field: string; inTheTest: boolean }[];
};
const ROUNDS = [15, 25, 40];
const SECONDS = 7; // a round
const FEW = 18; // new majors

export function homeView({ setup, tests, linked, extraRounds, fields, majors }: Asked) {
  const inTest = majors.filter((m) => m.inTheTest);
  const total = inTest.length;
  const chosen = inTest.filter((m) => setup.fields.includes(m.field));
  const seen = new Set(tests.flatMap((t) => t.rounds.flatMap((r) => [r.a, r.b])));
  const unseen = chosen.filter((m) => !seen.has(m.id)).length;
  const every = setup.fields.length === fields.length;
  const last = tests.at(-1);
  const open = setup.rounds === 'until-done';
  const number = setup.rounds as number; // only used when it isn't open

  const some = { fields: app('common.fields', { number: setup.fields.length }), majors: app('common.majors', { number: chosen.length }) };
  const summary = every ? (open ? say('summaryAllOpen', { total }) : say('summaryAll', { number, total })) : open ? say('summaryFieldsOpen', some) : say('summaryFields', { number, ...some });
  const news = !tests.length ? '' : ' ' + (unseen ? say('unseen', { number: unseen }) : say('seenAll'));
  const rounds = [...new Set([...ROUNDS, ...(extraRounds ? [extraRounds] : [])])].sort((a, b) => a - b);

  return {
    label: !linked && last && sameSetup(setup, last.setup) ? say('sameAsLast') : say('yourTest'),
    summary,
    time: open ? say('noTime') : say('time', { number: Math.max(1, Math.round((number * SECONDS) / 60)) }),
    canStart: setup.fields.length > 0,
    roundOptions: [...rounds, { value: 0, label: say('untilDone') }],
    fields: fields.map(({ id, name }) => ({ id, label: name, count: inTest.filter((m) => m.field === id).length, on: setup.fields.includes(id) })),
    scope: chosen.length ? say('included', { number: chosen.length, total }) + news : say('noFields'),
    scopeNote: chosen.length && !every && unseen < FEW ? say('addField') : undefined,
  };
}
