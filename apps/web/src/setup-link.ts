// A test's setup, written as an address: rounds=20&areas=SCI,ENG,HLTH&desc=0. A counselor's link has it after the “?”. Home passes a
// counselor's setup to the test after the “#”, and a canceled test passes it back. That part stays in the browser, so it's never saved or sent.
import type { Setup } from './history.ts';

const FEWEST = 3; // a test needs three picks
const MOST = 100; // Richard, Dec 27

/** What an address asks for. A part that's wrong is left out, so the usual setup is used for it. Undefined if there's nothing to use. */
export function readLink(address: string, fieldIds: string[]): Partial<Setup> | undefined {
  const asked = new URLSearchParams(address.replace(/^[?#]/, ''));
  const setup: Partial<Setup> = {};
  const rounds = asked.get('rounds');
  if (rounds !== null && /^\d+$/.test(rounds)) {
    if (Number(rounds) === 0) setup.rounds = 'until-done';
    else if (Number(rounds) >= FEWEST && Number(rounds) <= MOST) setup.rounds = Number(rounds);
  }
  const areas = asked.get('areas')?.split(',');
  if (areas?.every((id) => fieldIds.includes(id))) setup.fields = fieldIds.filter((id) => areas.includes(id));
  const desc = asked.get('desc');
  if (desc === '0' || desc === '1') setup.showDescriptions = desc === '1';
  return Object.keys(setup).length ? setup : undefined;
}

export const toLink = ({ rounds, fields, showDescriptions }: Setup) => `rounds=${rounds === 'until-done' ? 0 : rounds}&areas=${fields.join()}&desc=${showDescriptions ? 1 : 0}`;

export const sameSetup = (a: Setup, b: Setup) =>
  a.rounds === b.rounds && a.showDescriptions === b.showDescriptions && a.fields.length === b.fields.length && a.fields.every((id) => b.fields.includes(id));
