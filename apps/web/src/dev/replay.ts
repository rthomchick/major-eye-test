// Works out why each major came up in a saved test. A saved test keeps the picks but not the reasons, so this plays it again with the shared
// rules, and each time a rule leaves several majors, takes the one that really came. It stops if a major could never have come.
import type { SavedTest } from '../history.ts';
import type { Arrival, TestState, testRules } from '../test-rules/index.ts';

export function replay(rules: ReturnType<typeof testRules>, earlier: SavedTest[], test: SavedTest): { arrivals: Arrival[]; wrong?: string } {
  const chances: number[] = [];
  const start = () => rules.startTest({ saved: earlier.map((t) => t.rounds), rounds: test.setup.rounds, fields: test.setup.fields, random: (i) => chances[i] ?? 0 });
  const upTo = (picks: number) => test.rounds.slice(0, picks).reduce((s: TestState, r) => rules.pick(s, r.pick, r.ms), start());
  let known = 0;
  for (let n = 0; n < test.rounds.length; n++) {
    const { a, b } = test.rounds[n];
    // Each arrival decides what can come next, so they're settled one at a time
    for (let state = upTo(n); known < state.arrivals.length; state = upTo(n)) {
      const { choices, round } = state.arrivals[known];
      const came = [a, b].find((id) => choices.includes(id) && !state.arrivals.slice(0, known).some((x) => x.round === round && x.major === id));
      if (!came) return { arrivals: state.arrivals.slice(0, known), wrong: `Round ${n + 1} should have had one of these: ${choices.join(', ')}. It had ${a} and ${b}.` };
      chances[known++] = (choices.indexOf(came) + 0.5) / choices.length;
    }
    const now = upTo(n);
    if (now.a !== a || now.b !== b) return { arrivals: now.arrivals, wrong: `Round ${n + 1} should have been ${now.a} and ${now.b}. It was ${a} and ${b}.` };
  }
  return { arrivals: upTo(test.rounds.length - 1).arrivals };
}
