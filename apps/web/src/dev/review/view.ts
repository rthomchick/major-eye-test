// Works out everything the private review page shows for one guide or job. The page then only draws it.
// Drafts come here too, so any part can be missing.
import { link } from '../../../../../schema/shared.ts';
import { fingerprint, signed } from '../../../../../scripts/fingerprint.ts';
import { app } from '../../app-words.ts';
import { spotValue } from '../../major/spots.ts';
import { current, hasGap, placeOf, sourcesFor, plain, type Finding, type Place } from './match.ts';
import { addressOf, type Folders, type Reader } from './read.ts';

/** Text in pieces: plain words, a source letter, a figure the site fills in, or a figure that isn't there yet */
export type Piece = { kind: 'text' | 'letter' | 'figure' | 'no-figure'; text: string };
/** The address, if it's an ordinary web one. A “javascript:” link would run code when it's pressed. */
export const webAddress = (s: unknown): string | undefined => link.safeParse(s).data;

export type Source = { title: string; organization: string; link: string; about: string };
export type Said = { result: string; why: string; round: number; /** Only when it isn't word for word what the text says now */ read?: string };
export type Proof = { letter?: string; passage: string; source?: Source; sourceId: string; covers?: string; unsure: boolean; said: Said[] };
export type Block = { id: string; section: string; label: string; before?: string; lines: Piece[][]; list: boolean; link?: string; proofs: Proof[]; other: Said[] };
export type Estimate = { id: string; label: string; ends?: [string, string]; step?: number; own?: boolean; text: Piece[][]; reason: string; said: Said[] };
export type ToDo = { where: string; anchor?: string; claim: string; source?: Source; sourceId?: string; passage?: string; result: string; why: string };

export const RESULTS: Record<string, string> = {
  supported: 'Claude found it in the source',
  'source-problem': 'Problem with the source',
  'writing-problem': 'Problem with the text',
  'couldnt-check': 'Claude couldn’t open the source',
};
const KINDS: Record<string, string> = {
  official: 'Government or official', college: 'A college’s own page', association: 'Professional association', research: 'Published research',
  news: 'News', 'own-program': 'An organization’s page about its own program', original: 'Where it was first said or written',
}; // prettier-ignore
export const STATUS: Record<string, string> = { draft: 'Draft. It isn’t ready to sign yet.', 'ready-for-review': 'Ready for your review.', published: 'Published.' };

const sentence = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);
const list = (v: any): any[] => (Array.isArray(v) ? v : []);
/** 2026-12-23 becomes December 23, 2026, and 2026-12 becomes December 2026. A year stays as it is. */
export const dayOf = (day?: string) => {
  const [, , month, date] = day?.match(/^(\d{4})-(\d\d)(-\d\d)?$/) ?? [];
  return month ? new Date(`${day}${date ? '' : '-01'}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: date ? 'numeric' : undefined, year: 'numeric', timeZone: 'UTC' }) : day;
};

/** One part of a guide or job, before the checker's results are added. `path` is its place in the file, and the first of several is 1. */
type Part = { section: string; label: string; path: string; lines: string[]; proof?: any; list?: boolean; before?: string; link?: string };

function guideParts(g: any, r: Reader, jobName: (id: string) => string): Part[] {
  const [w, f, c, get] = [g.whatItsLike ?? {}, g.whoItFits ?? {}, g.careers ?? {}, g.getReady ?? {}];
  const parts: Part[] = [];
  const add = (section: string, label: string, path: string, lines: any[], more: Partial<Part> = {}) => {
    const written = lines.filter((l) => typeof l === 'string' && l.trim());
    if (written.length) parts.push({ section, label, path, lines: written, ...more });
  };
  const like = 'What it’s like', fits = 'Who it fits', careers = 'Careers', ready = 'Get ready', keep = 'Keep exploring'; // prettier-ignore
  add('Banner', 'Line under the major’s name', 'tagline', [g.tagline?.text], { proof: g.tagline?.proof });
  add(like, 'Overview', 'whatItsLike.overview', [w.overview?.text], { proof: w.overview?.proof });
  const quote = list(r.data('quotes.json')).find((q) => q.id === `major-${r.id}`);
  if (quote) {
    add(like, 'Quote', 'quote', [`“${quote.words}”`, `${quote.name}, ${quote.whoTheyAre}, ${quote.setup}`], { proof: [quote.proof] });
    if (quote.extraClaim) add(like, 'Quote, extra line', 'quote.extraClaim', [quote.extraClaim.text], { proof: [quote.extraClaim.proof] });
  }
  if (w.video) add(like, 'Video', 'whatItsLike.video', [w.video.title, w.video.madeBy], { link: w.video.link });
  add(like, 'First-year courses', 'whatItsLike.firstYearCourses', list(w.firstYearCourses?.courses), { proof: w.firstYearCourses?.proof, list: true });
  add(like, '“In college” tags', 'whatItsLike.inCollege', list(w.inCollege?.tags), { proof: w.inCollege?.proof, list: true });
  add(like, '“At work” tags', 'whatItsLike.atWork', list(w.atWork?.tags), { proof: w.atWork?.proof, list: true });
  add(like, 'A day in the life', 'whatItsLike.dayInTheLife', [w.dayInTheLife?.title, ...list(w.dayInTheLife?.stops).map((s) => `${s.time}, ${s.activity}: ${s.detail}`)]);
  add(fits, '“You’ll probably love it if”', 'whoItFits.loveIt', list(f.loveIt), { list: true });
  add(fits, '“Think twice if”', 'whoItFits.thinkTwice', list(f.thinkTwice), { list: true });
  list(c.jobs).forEach((j, i) => add(careers, `This major’s line about ${jobName(j.job)}`, `careers.jobs.${i + 1}.line.${j.job}`, [j.line?.text], { proof: j.line?.proof }));
  const ai = c.whatAiChanges;
  if (ai) add(careers, 'What AI changes', 'careers.whatAiChanges', [ai.text], { proof: ai.proof, before: ai.writtenFor && `${app(`aiAnswer.${ai.writtenFor}`)} ${app(`aiNext.${ai.writtenFor}`)}` });
  list(c.beforeFirstJob).forEach((s, i) => add(careers, `Step ${i + 1} before your first job`, `careers.beforeFirstJob.${i + 1}`, [`${s.when}: ${s.title}`, s.text], { proof: s.proof }));
  add(ready, 'How you get in', 'getReady.howYouGetIn', [get.howYouGetIn?.text], { proof: get.howYouGetIn?.proof });
  add(ready, 'Where to check', 'getReady.whereToCheck', [get.whereToCheck]);
  const [hs, cc] = ['high school', 'community college'];
  add(ready, `What to do, ${hs}`, 'getReady.whatToDo.highSchool', [get.whatToDo?.highSchool?.text], { proof: get.whatToDo?.highSchool?.proof });
  add(ready, `What to do, ${cc}`, 'getReady.whatToDo.communityCollege', [get.whatToDo?.communityCollege?.text], { proof: get.whatToDo?.communityCollege?.proof });
  for (const [who, says] of [['everyone', 'What colleges look for'], ['transfer', 'What colleges look for, transfer students']])
    list(get.collegesLookFor?.[who]).forEach((t, i) => add(ready, `${says}, ${i + 1}`, `getReady.collegesLookFor.${who}.${i + 1}`, [`${t.title}:`, t.text], { proof: t.proof }));
  for (const [route, says, steps] of [
    ['highSchool', hs, { grades9And10: 'grades 9 and 10', grade11: 'grade 11', grade12: 'grade 12', firstYearOfCollege: 'first year of college' }],
    ['communityCollege', cc, { atCommunityCollege: 'at community college', beforeTransfer: 'before transfer', afterTransfer: 'after transfer' }],
  ] as const)
    for (const [step, when] of Object.entries(steps)) {
      const s = get.pathway?.[route]?.[step];
      if (s) add(ready, `Pathway, ${says}: ${when}`, `getReady.pathway.${route}.${step}`, [s.title, ...list(s.items)]);
    }
  const whose: Record<string, string> = { 'high-school': hs, 'community-college': cc, both: 'both routes' };
  list(get.tips).forEach((t, i) => add(ready, `Tip ${i + 1}, ${whose[t.for] ?? t.for}`, `getReady.tips.${i + 1}`, [t.question, t.answer], { proof: t.proof }));
  const majors = Object.fromEntries(list(r.data('majors.json')).map((m) => [m.id, m.name]));
  list(g.relatedMajors).forEach((m, i) => add(keep, `Related major: ${majors[m.major] ?? m.major}`, `relatedMajors.${i + 1}.${m.major}`, [m.reason]));
  add(keep, 'Questions to ask', 'askQuestions', list(g.askQuestions), { list: true });
  return parts;
}

const jobParts = (j: any): Part[] =>
  [
    ['Description', 'description'],
    ['How to start', 'howToStart'],
    ['License', 'license'],
  ]
    .filter(([, k]) => j[k]?.text)
    .map(([label, k]) => ({ section: 'Job text', label, path: k, lines: [j[k].text], proof: j[k].proof }));

export function reviewView(kind: 'guide' | 'job', id: string, r: Reader, folders: Folders) {
  const isGuide = kind === 'guide';
  const written = r.data(`${kind}s/${id}.json`) ?? {};
  const major = isGuide ? list(r.data('majors.json')).find((m) => m.id === id) : undefined;
  const name: string = (isGuide ? major?.name : written.name) ?? id;
  const file = (f: string) => r.research(`${isGuide ? 'majors' : 'jobs'}/${id}/${f}.json`);
  const [evidence, report, suggestions, stopped, changes] = ['evidence', 'report', 'suggestions', 'stop', 'reviewer-changes'].map(file);

  // ---------- The text, with its figures ----------
  const jobs: Record<string, any> = {};
  const job = (x: string) => (jobs[x] ??= r.data(`jobs/${x}.json`));
  const figures = Object.fromEntries(list(r.data('figures/jobs.json')).map((f) => [f.id, f]));
  const comparisons = r.data('figures/comparisons.json');
  const pieces = (text: string): Piece[] =>
    text
      .split(/(\{[^{}]+\}|\[[a-z]\])/)
      .filter(Boolean)
      .map((t): Piece => {
        if (/^\[[a-z]\]$/.test(t)) return { kind: 'letter', text: t };
        if (!/^\{.+\}$/.test(t)) return { kind: 'text', text: t };
        const [spot, own] = t.slice(1, -1).split(': ').reverse();
        const about = own ?? (isGuide ? '' : id);
        const needsAll = spot === 'growth in words' && !comparisons;
        const value = needsAll ? undefined : spotValue(spot, figures[about], comparisons);
        return value === undefined ? { kind: 'no-figure', text: `[${spot}${own ? ` for ${job(own)?.name ?? own}` : ''}: no figure yet]` } : { kind: 'figure', text: value };
      });

  // ---------- Sources ----------
  const downloaded = Object.fromEntries(list(r.data('figures/sources.json')).map((s) => [s.id, s]));
  const source = (x?: string): Source | undefined => {
    const s = x && (r.data(`sources/${x}.json`) ?? downloaded[x]);
    if (!s) return undefined;
    const dated = !s.date || s.date === 'none' ? 'no date on the page' : `dated ${dayOf(s.date)}`;
    const area = s.covers?.area === 'country' ? 'covers the whole country' : s.covers?.name && `covers ${s.covers.name}`;
    return { title: s.title, organization: s.organization, link: s.link, about: [KINDS[s.kind] ?? s.kind, dated, area].filter(Boolean).join(', ') };
  };
  const facts = list(evidence?.facts);

  // ---------- The parts of the text, and the estimates ----------
  const parts = isGuide ? guideParts(written, r, (x) => job(x)?.name ?? x) : jobParts(written);
  const proofsOf = (proof: any): { letter?: string; source: string; passage: string }[] =>
    Array.isArray(proof) ? proof : Object.entries<any>(proof ?? {}).map(([letter, p]) => ({ letter, ...p }));
  const blocks: Block[] = parts.map((p, i) => ({
    id: `text-${i + 1}`,
    section: p.section,
    label: p.label,
    before: p.before,
    lines: p.lines.map(pieces),
    list: !!p.list,
    link: p.link,
    proofs: proofsOf(p.proof).map((x) => {
      const fact = facts.find((f) => f.source === x.source && f.passage === x.passage);
      return { letter: x.letter, passage: x.passage, source: source(x.source), sourceId: x.source, covers: fact?.covers, unsure: fact?.exactText === false, said: [] };
    }),
    other: [],
  }));
  const pairs = Object.fromEntries(list(r.data('slider-pairs.json')).map((p) => [p.id, p]));
  const types = Object.fromEntries(list(r.data('interest-types.json')).map((t) => [t.id, t]));
  const sliderList = isGuide ? list(written.whatItsLike?.sliders) : [];
  const sliders: Estimate[] = sliderList.map((s, i) => {
    const pair = pairs[s.pair];
    return { id: `slider-${i + 1}`, label: pair ? `${pair.left} to ${pair.right.toLowerCase()}` : s.pair, ends: pair && [pair.left, pair.right], step: s.step, text: [pieces(s.note ?? '')], reason: s.reason ?? '', said: [] };
  });
  const scored = isGuide ? Object.entries<any>(written.whoItFits?.interestScores ?? {}) : [];
  const scores: Estimate[] = scored.map(([t, s]) => ({
    id: `score-${t}`, label: types[t]?.name ?? t, step: s.score, own: !!major?.interestTypes?.includes(t), text: [pieces(s.sentence ?? '')], reason: s.reason ?? '', said: [],
  })); // prettier-ignore

  // ---------- The checker's results, each beside its text ----------
  const raw = (lines: string[]) => lines.join(lines.length > 1 && lines.every((l) => l.length < 40) ? ', ' : ' ');
  const places: Place[] = [
    ...parts.map((p) => ({ path: p.path, words: raw(p.lines), items: p.list ? p.lines : undefined, sources: proofsOf(p.proof) })),
    ...sliderList.map((s, i) => ({ path: `whatItsLike.sliders.${i + 1}.${s.pair}`, words: `${s.note} ${s.reason}`, sources: [] })),
    ...scored.map(([t, s]) => ({ path: `whoItFits.interestScores.${t}`, words: `${s.sentence} ${s.reason}`, sources: [] })),
  ];
  const estimates = [...sliders, ...scores];
  const findings: Finding[] = current(list(report?.rounds), places);
  const unplaced: ToDo[] = [];
  const unchecked: ToDo[] = [];
  const problems: ToDo[] = [];
  const found: { finding: Finding; sources: number[] }[][] = blocks.map(() => []);
  for (const finding of findings) {
    const match = placeOf(finding, places);
    const said: Said = { result: finding.result, why: finding.why, round: finding.round, read: match?.same ? undefined : finding.claim };
    const block = match && blocks[match.place];
    const estimate = match && estimates[match.place - blocks.length];
    const sources = block ? sourcesFor(finding, places[match.place]) : [];
    const proofs = block ? sources.map((i) => block.proofs[i]) : [];
    if (block) found[match.place].push({ finding, sources });
    if (proofs.length) proofs.forEach((p) => p.said.push(said));
    else if (block) block.other.push(said);
    else if (estimate) estimate.said.push(said);
    const todo: ToDo = {
      where: block ? `${block.section}: ${block.label}` : estimate ? estimate.label : finding.where,
      anchor: block?.id ?? estimate?.id,
      claim: finding.claim,
      source: source(finding.source),
      sourceId: finding.source,
      passage: proofs[0]?.passage,
      result: finding.result,
      why: finding.why,
    };
    if (finding.result === 'couldnt-check') unchecked.push(todo);
    else if (finding.result !== 'supported') problems.push(todo);
    // Problems are listed anyway, with the place as the checker wrote it
    else if (!match) unplaced.push(todo);
  }
  // The checker keeps quotes in a list of their own
  const rounds = list(report?.rounds);
  const quoteResult = (words: string) => rounds.flatMap((x) => list(x.quotes).map((q) => ({ ...q, round: x.round }))).filter((q) => plain(q.words) === plain(words)).at(-1);
  const onPage = list(r.data('quotes.json')).find((q) => q.id === `major-${id}`);
  const quoteChecked = onPage && quoteResult(onPage.words);
  if (isGuide && quoteChecked) {
    const at = parts.findIndex((p) => p.path === 'quote');
    const { result, why, round } = quoteChecked;
    blocks[at].proofs[0].said.push({ result, why, round });
    found[at].push({ finding: { where: 'quote', claim: onPage.words, result, why, round }, sources: [0] });
  }
  const claims = blocks.filter((b) => b.proofs.length);
  const now = fingerprint(written);
  /** Text or sources that the checker has said nothing about, or only about older words */
  const noResult = report ? claims.filter((b) => hasGap(places[blocks.indexOf(b)], found[blocks.indexOf(b)], report.version === now)).map((b) => ({ anchor: b.id, label: `${b.section}: ${b.label}` })) : [];

  // ---------- Notes ----------
  const allNotes: { about: string; note: string }[] = list(isGuide ? written.reviewerNotes : file('notes'));
  // The drafter repeats each claim that couldn't be checked as a note, with its link. The page already lists those claims, so each shows once.
  const repeated = (n: { about: string; note: string }) => /^not checked by claude/i.test(`${n.about} ${n.note}`.trim()) && unchecked.some((u) => u.source && n.note.includes(u.source.link));
  const notes = allNotes.filter((n) => !repeated(n));

  // ---------- Suggestions ----------
  const quotes = list(suggestions?.quotes).map((q) => ({ ...q, checked: quoteResult(q.words) as { result: string; why: string } | undefined }));
  const videos = list(suggestions?.videos) as { link: string; title: string; madeBy: string; why: string }[];

  // ---------- Where it stands ----------
  const alerts: { kind: 'error' | 'warning' | 'info'; title: string; text: string }[] = [];
  const alert = (k: 'error' | 'warning' | 'info', title: string, text: string) => alerts.push({ kind: k, title, text });
  if (stopped) alert('error', 'Work on this stopped.', [stopped.problem, `What would fix it: ${stopped.needs}`, `Who can fix it: ${stopped.who}`].map(sentence).join(' '));
  // A file that can't be read is named on its own. It says nothing about whether the text changed.
  const reads = !r.problems.includes(`data/${isGuide ? 'guides' : 'jobs'}/${id}.json`);
  if (!report) alert('warning', 'There’s no checker’s report yet.', 'Claude hasn’t checked these claims against their sources, so it isn’t ready to sign.');
  else if (reads && report.version !== now) alert('error', 'The text changed after the checker’s last report.', 'Some results below may be about older words. Ask for a recheck before you sign.');
  if (written.signOff && !signed(written)) alert('error', 'The text changed after it was signed.', 'It needs a new sign-off.');
  const twin = isGuide && r.data(`jobs/${id}.json`) ? addressOf('job', id, folders) : undefined;

  const ready = isGuide ? written.status !== 'draft' : true;
  const status: string = isGuide ? (STATUS[written.status] ?? 'It has no status.') : written.signOff ? 'Signed.' : 'Waiting for a sign-off.';
  const signature = written.signOff && `${written.signOff.name} signed it on ${dayOf(written.signOff.date)}.`;
  const usedBy = list(written.careers?.jobs).map(({ job: x }) => {
    const j = job(x);
    return { name: j?.name ?? x, href: j && addressOf('job', x, folders), says: !j ? 'has no text yet' : signed(j) ? 'signed' : j.signOff ? 'changed after it was signed' : 'waiting for a sign-off' };
  });
  const yesNo = (v: any) => (v === true ? 'Yes' : v === false ? 'No' : 'Not answered');
  const photo = isGuide ? list(r.data('photos.json')).find((p) => p.subject === `major-${id}`) : undefined;
  return {
    kind,
    id,
    name,
    status,
    ready,
    signature,
    checked: rounds.length ? dayOf(rounds.at(-1).date) : undefined,
    alerts,
    twin,
    jobs: usedBy,
    facts: isGuide ? [] : [['Government job code', written.blsCode ?? 'None'], ['Mostly self-employed', yesNo(written.mostlySelfEmployed)], ['Art or design job', yesNo(written.artOrDesign)]],
    unchecked,
    noResult,
    problems,
    unplaced,
    notes,
    changes: list(changes) as { where: string; change: string; by: string; date: string }[],
    claims,
    rest: blocks.filter((b) => !b.proofs.length),
    sliders,
    scores,
    photo: photo as any,
    photoReason: (suggestions?.photo && (!photo || suggestions.photo.id === photo.id) ? suggestions.photo : undefined) as any,
    tagline: written.tagline?.text as string | undefined,
    quotes,
    videos,
    gaps: list(evidence?.gaps) as { field: string; required?: boolean; needs: string; tried?: string[] }[],
    flags: list(evidence?.flags) as string[],
    unreadable: r.problems,
  };
}
export type ReviewView = ReturnType<typeof reviewView>;
