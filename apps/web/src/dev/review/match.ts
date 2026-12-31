// Puts each of the checker's results beside the text it's about. The checker writes where a claim is in its own words, such as
// “getReady.tips 2”, so this compares the place, the words and the source. A result that could belong to two places stays unmatched:
// the page lists it by itself, because a result beside the wrong claim would mislead the reviewer.
export type Finding = { where: string; claim: string; source?: string; result: string; why: string; sendTo?: string; round: number };
export type Place = { path: string; words: string; sources: { source: string; letter?: string }[] };
export type Match = { finding: Finding; place: number; /** The checker's sentence is still there, word for word */ same: boolean };

/** Text without source markers, curly quotes, extra spaces or an ending, so small differences don't matter */
export const plain = (s: string) =>
  String(s ?? '')
    .replace(/\[[a-z]\]/g, '')
    .replace(/[“”"]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?]+$/, '')
    .toLowerCase();
/** The claim is in the text, word for word */
const quotes = (place: Place, claim: string) => !!plain(claim) && plain(place.words).includes(plain(claim));
/** Or the text is in the claim, when the checker copied more than one field. Only safe once the place fits too, because some text is short. */
const says = (place: Place, claim: string) => quotes(place, claim) || (!!plain(place.words) && plain(claim).includes(plain(place.words)));
const steps = (where: string) =>
  String(where ?? '')
    .toLowerCase()
    .split(/[^a-z0-9-]+/)
    .filter(Boolean);
const isNumber = (s: string) => /^\d+$/.test(s);
const within = (a: string[], b: string[]) => a.length > 0 && ` ${b.join(' ')} `.includes(` ${a.join(' ')} `);

/** The source letter at the end of “careers.whatAiChanges a” */
const letterOf = (where: string) => String(where ?? '').match(/(?:^|[\s.[(])([a-z])[\])]?$/)?.[1];

function near(finding: Finding, place: Place): boolean {
  const own = steps(place.path).filter((s) => !isNumber(s));
  const all = steps(finding.where).filter((s) => !isNumber(s));
  const letter = letterOf(finding.where);
  return [all, letter ? all.slice(0, -1) : all].some((w) => within(w, own) || within(own, w));
}

/** The place a finding is about, or undefined if it isn't clear */
export function placeOf(finding: Finding, places: Place[]): Match | undefined {
  const every = places.map((p, i) => ({ p, i }));
  type Some = typeof every;
  // Each rule only narrows the choice. One that would leave nothing is skipped.
  const narrow = (some: Some, rule: (p: Place) => boolean) => {
    const left = some.filter(({ p }) => rule(p));
    return left.length ? left : some;
  };
  const settle = (some: Some, same: boolean): Match | undefined => {
    let left = narrow(some, (p) => plain(p.words) === plain(finding.claim));
    left = narrow(left, (p) => p.sources.some((s) => s.source === finding.source));
    const number = steps(finding.where).filter(isNumber).at(-1);
    if (same && number) left = narrow(left, (p) => steps(p.path).filter(isNumber).at(-1) === number); // the first is 1, as in the check script
    return left.length === 1 ? { finding, place: left[0].i, same } : undefined;
  };
  const close = every.filter(({ p }) => near(finding, p));
  const worded = close.filter(({ p }) => says(p, finding.claim));
  if (worded.length) return settle(worded, true);
  // The words changed since, or the checker described the problem and didn't quote the text
  if (close.length === 1) return { finding, place: close[0].i, same: false };
  if (close.length) return undefined;
  const anywhere = plain(finding.claim).length >= 20 ? every.filter(({ p }) => quotes(p, finding.claim)) : [];
  return anywhere.length ? settle(anywhere, true) : undefined;
}

/** Which of a place's sources a finding is about */
export const sourcesFor = (finding: Finding, place: Place): number[] => {
  const some = place.sources.map((s, i) => ({ ...s, i })).filter((s) => s.source === finding.source);
  const own = some.filter((s) => s.letter && s.letter === letterOf(finding.where));
  return (own.length ? own : some).map((s) => s.i);
};

/** What the checker thinks now. A recheck covers only what was wrong or changed, so older results still count until a newer one replaces them. */
export function current(rounds: any[], places: Place[]): Finding[] {
  const kept: Finding[] = [];
  const all = [...(rounds ?? [])].map((r, i) => ({ round: r.round ?? i + 1, results: r.results ?? [] })).sort((a, b) => b.round - a.round);
  for (const { round, results } of all) {
    const newer = [...kept];
    for (const r of results) {
      const old: Finding = { ...r, round };
      const stillThere = places.some((p) => quotes(p, old.claim));
      const replaced = newer.some((n) => {
        const [sameClaim, sameWhere] = [plain(n.claim) === plain(old.claim), steps(n.where).join() === steps(old.where).join()];
        return (sameClaim && (n.source === old.source || sameWhere)) || (sameWhere && !stillThere);
      });
      // An older “supported” for words that are gone says nothing any more. One from the last round stays, and the page says which words it read.
      if (!replaced && (stillThere || old.result !== 'supported' || round === all[0].round)) kept.push(old);
    }
  }
  return kept;
}
