// The test rules, in one module for the browser, the server and the simulation. Import them from here.
import { matchupsFor } from './matchups.ts';
import { scoringFor, type Major } from './scoring.ts';

export { numbersFrom } from './matchups.ts';
export type { Arrival, Kind, TestState } from './matchups.ts';
export type { InterestCode, Major, Round, Summary } from './scoring.ts';

export function testRules(majors: Major[]) {
  const scoring = scoringFor(majors);
  return { ...scoring, ...matchupsFor(majors, scoring) };
}
