// Puts each of the checker's results beside the text it's about. The checker writes where a claim is in its own words, such as
// “getReady.tips 2”, so this compares the place, the words and the source. A result that could belong to two places stays unmatched:
// the page lists it by itself, because a result beside the wrong claim would mislead the reviewer.
export type Finding = { where: string; claim: string; source?: string; result: string; why: string; sendTo?: string; round: number };
export type Place = { path: string; words: string; /** Each one, when the text is a list */ items?: string[]; sources: { source: string; letter?: string }[] };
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
/** “careers.jobs 2 a” is careers, jobs, 2 and a. The checker leaves out “line”, which is in the file's name for a job's line. */
const steps = (where: string) =>
  String(where ?? '')
    .toLowerCase()
    .split(/[^a-z0-9-]+/)
    .filter((s) => s && s !== 'line');
/** The checker may name two sources in one result, as “bls-registered-nurses, ana-nursing-clinicals” */
const from = (finding: Finding, source: string) => String(finding.source ?? '').split(/[,;]\s*/).includes(source);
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

// ---------- The same claim in the checker's own shorthand ----------
/** Words only, so “AI’s work.[c]” is “ai's work”. “Is” and “are” count as one word, because joining two sentences changes it. */
const wordsOf = (s: string) => (plain(s).match(/[\p{L}\p{N}{}$%]+(?:'\p{L}+)*/gu) ?? []).map((w) => (w === 'is' ? 'are' : w));
const has = (all: string[], some: string[]) => within(some, all);
/** “(first college)”, which the checker adds when two sources prove one sentence */
const withoutAside = (claim: string) => String(claim ?? '').replace(/\s*\((?:first|second|third|fourth|fifth) \w+\)(?=[.\s]*$)/i, '');
const LIMITS = /^(not|no|never|none|nor|neither|without|only|except|unless|but|cannot|.+n't)$/;
const AND = /^(and|or)$/;
/** Words that say nothing by themselves, so a claim can have them when the text doesn't */
const SMALL = /^(a|an|the|it|it's|are|this|that|and|or)$/;
const sentences = (s: string) => s.split(/(?<=[.!?:])\s+|(?<=[.!?:](?:\[[a-z]\])+)\s+/).map(wordsOf).filter((x) => x.length);

/**
 * One sentence can join two claims: “Lawyers and consultants still need to check AI’s work.” This finds one of them in it, and gives the
 * words that belong to the other. Undefined means it isn't there. Words can be passed over only next to an “and” or “or”. Right after one,
 * the claim can repeat a word from before it: “others elementary education” is “others require elementary education”.
 */
function joined(claim: string[], sentence: string[]): string[] | undefined {
  if (sentence.some((w) => LIMITS.test(w) && !claim.includes(w))) return undefined;
  const start = sentence.indexOf(claim[0]);
  if (start < 0) return undefined;
  const left = sentence.slice(0, start);
  let at = start;
  let jumped = start > 0 && AND.test(sentence[start - 1]);
  for (const word of claim) {
    const next = sentence.indexOf(word, at);
    const passed = next < 0 ? [] : sentence.slice(at, next);
    if (next >= 0 && (!passed.length || AND.test(passed[0]) || AND.test(passed.at(-1)!))) {
      left.push(...passed);
      at = next + 1;
      if (passed.length) jumped = AND.test(passed.at(-1)!);
    } else if (!jumped || AND.test(word) || !sentence.slice(0, at).includes(word)) return undefined;
  }
  return [...left, ...sentence.slice(at)].filter((w) => !AND.test(w));
}

/** How a claim fits the text. `exact` is the same words. `others` are words that another result has to cover. `short` means the text has words that the checker left out. */
type Fit = { exact?: boolean; others?: string[]; short?: boolean };
const listed = (claim: string) => withoutAside(claim).split(/[,;]\s*/).map(wordsOf).filter((x) => x.length);

function fit(place: Place, said: string): Fit | undefined {
  const claim = withoutAside(said);
  if (quotes(place, claim)) return { exact: true };
  const mine = wordsOf(claim);
  if (!mine.length) return undefined;
  if (place.items) {
    const items = place.items.map(wordsOf);
    // “Philosophy or ethics” can be two courses
    const found = (part: string[]) => items.some((x) => has(x, part));
    const all = listed(claim).every((part) => found(part) || part.join(' ').split(/ (?:and|or) /).every((x) => found(x.split(' '))));
    return all ? { exact: listed(claim).every((part) => items.some((x) => x.join() === part.join())) } : undefined;
  }
  for (const s of sentences(place.words)) {
    const others = joined(mine, s);
    if (others) return { others };
  }
  // “Job shadowing: Indiana University suggests it.” One part is a whole sentence of the text, and the text has the other part's few words too.
  const every = sentences(place.words);
  const big = (words: string[]) => words.filter((w) => !SMALL.test(w));
  const holds = (s: string[], part: string[]) => has(big(s), big(part)) && !s.some((w) => LIMITS.test(w) && !mine.includes(w));
  const parts = claim.split(/:\s+|,\s+and\s+/).map(wordsOf).filter((x) => x.length);
  const whole = parts.find((x) => x.length > 2 && every.some((s) => s.join() === x.join()));
  if (whole && parts.every((x) => x === whole || !big(x).length || (big(x).length < 4 && every.some((s) => holds(s, x))))) return {};
  // “a minor (a smaller second subject)”. A figure or a limit in brackets is a claim, not an explanation.
  const bare = place.words.replace(/\s*\(([^()]*)\)/g, (b, inside) => (/[\d{}]/.test(inside) || wordsOf(inside).some((w) => LIMITS.test(w)) ? b : ''));
  return has(wordsOf(bare), mine) && !has(wordsOf(place.words), mine) ? { short: true } : undefined;
}
/** The claim is still in the text, in the same words or in the checker's shorthand for them */
const stillIn = (finding: Finding, place: Place) => quotes(place, finding.claim) || (near(finding, place) && !!fit(place, finding.claim));

/**
 * Whether the checker's results leave any of a place's text or sources out. `found` has each result and which sources it's about. `unchanged`
 * is true if the whole text is what the checker read last. Only then can words that the checker left out count as checked.
 */
export function hasGap(place: Place, found: { finding: Finding; sources: number[] }[], unchanged: boolean): boolean {
  const good = found.filter(({ finding }) => finding.result === 'supported').map((f) => ({ ...f, fit: fit(place, f.finding.claim), said: wordsOf(withoutAside(f.finding.claim)) }));
  const said = new Set(good.filter((g) => g.fit).flatMap((g) => g.said));
  // Each of a list's items, and a list that the checker copied in order but with a shorter name for some
  const items = (place.items ?? []).map(wordsOf);
  const shorter = (claim: string) => {
    const parts = listed(claim);
    return unchanged && parts.length === items.length && parts.every((p, i) => has(items[i], p));
  };
  const counts = (g: (typeof good)[number]) =>
    says(place, g.finding.claim) || (!!g.fit && (unchanged || !g.fit.short) && (g.fit.others ?? []).every((w) => said.has(w)));
  const problems = found.filter(({ finding }) => finding.result !== 'supported');
  const ok = [...good.filter(counts), ...problems];
  const named = (item: string[]) => ok.some(({ finding }) => has(wordsOf(finding.claim), item) || shorter(finding.claim));
  return place.sources.some((_, i) => !ok.some((f) => f.sources.includes(i))) || (place.sources.length > 0 && items.some((x) => !named(x)));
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
    left = narrow(left, (p) => p.sources.some((s) => from(finding, s.source)));
    const number = steps(finding.where).filter(isNumber).at(-1);
    if (same && number) left = narrow(left, (p) => steps(p.path).filter(isNumber).at(-1) === number); // the first is 1, as in the check script
    return left.length === 1 ? { finding, place: left[0].i, same } : undefined;
  };
  const close = every.filter(({ p }) => near(finding, p));
  const worded = close.filter(({ p }) => says(p, finding.claim));
  if (worded.length) return settle(worded, true);
  const short = close.filter(({ p }) => fit(p, finding.claim));
  if (short.length) {
    const match = settle(short, true);
    return match && { ...match, same: !!fit(places[match.place], finding.claim)?.exact };
  }
  // The words changed since, or the checker described the problem and didn't quote the text
  if (close.length === 1) return { finding, place: close[0].i, same: false };
  if (close.length) return undefined;
  const anywhere = plain(finding.claim).length >= 20 ? every.filter(({ p }) => quotes(p, finding.claim)) : [];
  return anywhere.length ? settle(anywhere, true) : undefined;
}

/** The letters right after a claim's words in the text. The checker's own letter can be older than the text. */
function lettersAfter(place: Place, claim: string): string[] {
  const marks = String(place.words).split(/((?:\[[a-z]\])+)/);
  const found = marks.flatMap((text, i) => {
    if (i % 2 || !marks[i + 1]) return [];
    return has(wordsOf(sentenceEnd(text)), wordsOf(claim)) ? [marks[i + 1]] : [];
  });
  return found.length === 1 ? [...found[0].matchAll(/[a-z]/g)].map((m) => m[0]) : [];
}
const sentenceEnd = (text: string) => text.replace(/[.!?]\s*$/, '').split(/[.!?]\s+/).at(-1) ?? '';

/** Which of a place's sources a finding is about */
export const sourcesFor = (finding: Finding, place: Place): number[] => {
  const some = place.sources.map((s, i) => ({ ...s, i })).filter((s) => from(finding, s.source));
  const after = some.filter((s) => s.letter && lettersAfter(place, withoutAside(finding.claim)).includes(s.letter));
  const own = (after.length ? after : some).filter((s) => s.letter && s.letter === letterOf(finding.where));
  return (own.length ? own : after.length ? after : some).map((s) => s.i);
};

// ---------- What the checker thinks now ----------
const isProblem = (f: Finding) => f.result !== 'supported';
const sameClaim = (a: Finding, b: Finding) => plain(a.claim) === plain(b.claim);
const sameWhere = (a: Finding, b: Finding) => steps(a.where).join() === steps(b.where).join();
const sameSource = (a: Finding, b: Finding) => a.source === b.source;
/** The checker starts its reason with this when a result solves an earlier problem. “Fixed in part” doesn't count. */
const saysFixed = (f: Finding) => {
  const first = String(f.why ?? '').split(/[.:](?:\s|$)/)[0];
  return !isProblem(f) && /^(fixed|fixes|this fixes|the round \d+ problem is fixed|added since round|new item, and it fixes)\b/i.test(first) && !/\b(part|partly|half|not|only|but|except|still)\b/i.test(first);
};
/** “careers.jobs 1, 2 and 3” is one problem in three places. Its claim may have a part for each. */
function oneByOne(f: Finding): Finding[] {
  const [, field, numbers] = String(f.where ?? '').match(/^(.*?)\s(\d+(?:,? (?:and )?\d+)+)/) ?? [];
  if (!numbers) return [f];
  const each = numbers.match(/\d+/g)!;
  const parts = f.claim.split(/;\s*/);
  return each.map((n, i) => ({ ...f, where: `${field} ${n}`, claim: parts.length === each.length ? parts[i] : f.claim }));
}

/** Whether a newer result takes the place of an older one. `older` is everything from the older round. If it isn't clear, the answer is no. */
function replaces(newer: Finding, old: Finding, older: Finding[], places: Place[]): boolean {
  const [claim, where, source] = [sameClaim(newer, old), sameWhere(newer, old), sameSource(newer, old)];
  if (claim && (source || where)) return true;
  // A problem with a whole field or item, and an answer that names one sentence of it: “howYouGetIn” and “howYouGetIn c”
  const letter = letterOf(old.where);
  const inside = ` ${steps(newer.where).join(' ')} `.startsWith(` ${steps(String(old.where).replace(/\(.*?\)/g, '')).join(' ')} `);
  if (!where && (!inside || letter)) return false;
  const gone = !places.some((p) => stillIn(old, p));
  // It says “Fixed”, and not about some other problem
  const fixes = saysFixed(newer) && !older.some((o) => o !== old && isProblem(o) && !sameClaim(o, old) && (sameWhere(o, newer) || sameClaim(o, newer)));
  // Words that were never in the text are gone from the start, so that alone doesn't show that anything was done about them
  if (where && gone && (letter || source || fixes)) return !/^left out\b/i.test(old.claim) || fixes;
  if (!isProblem(old) || isProblem(newer) || letter || !inside) return false;
  return (source && gone && fixes) || ((source || old.source === 'none') && has(wordsOf(newer.claim), wordsOf(old.claim)));
}

/** What the checker thinks now. A recheck covers only what was wrong or changed, so older results still count until a newer one replaces them. */
export function current(rounds: any[], places: Place[]): Finding[] {
  const kept: Finding[] = [];
  const seen: Finding[] = []; // every newer result. One that isn't kept, because its words are gone, can still have solved a problem.
  const all = [...(rounds ?? [])].map((r, i) => ({ round: r.round ?? i + 1, results: r.results ?? [] })).sort((a, b) => b.round - a.round);
  for (const { round, results } of all) {
    const newer = [...seen];
    const these: Finding[] = results.map((r: any) => ({ ...r, round }));
    for (const old of these) {
      const replaced = oneByOne(old).every((o) => newer.some((n) => replaces(n, o, these.filter((t) => t !== old), places)));
      // An older “supported” for words that are gone says nothing any more. One from the last round stays, and the page says which words it read.
      if (!replaced && (isProblem(old) || round === all[0].round || places.some((p) => stillIn(old, p)))) kept.push(old);
      seen.push(old);
    }
  }
  return kept;
}
