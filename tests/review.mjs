// Tests what the private review page works out, on made-up files: which checker's result goes with which claim, what the reviewer has to
// act on, and that nothing is lost on the way.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { addressOf, reader, reviewable, whatIs } from '../apps/web/src/dev/review/read.ts';
import { reviewView, webAddress } from '../apps/web/src/dev/review/view.ts';
import { current, placeOf } from '../apps/web/src/dev/review/match.ts';
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'met-review-'));
process.on('exit', () => fs.rmSync(T, { recursive: true, force: true }));
let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Review   ', what, ok ? '' : JSON.stringify(saw)?.slice(0, 700));
};
const folders = { data: T, research: path.join(T, 'research') };
const change = (f, fn) => {
  const o = JSON.parse(fs.readFileSync(path.join(T, f), 'utf8'));
  fs.writeFileSync(path.join(T, f), JSON.stringify(fn(o) ?? o, null, 2));
};
const remove = (f) => fs.rmSync(path.join(T, f), { recursive: true, force: true });
/** The page for one guide or job, after a change to fresh samples */
const page = (kind, id, breakIt = () => {}) => {
  fs.rmSync(T, { recursive: true, force: true });
  fs.cpSync('fixtures', T, { recursive: true });
  breakIt();
  return reviewView(kind, id, reader(folders, id), folders);
};
const G = 'guides/geology.json',
  REPORT = 'research/majors/geology/report.json';
const claim = (v, label) => v.claims.find((c) => c.label === label);
const titles = (v) => v.alerts.map((a) => a.title).join(' ');
const words = (lines) => lines.map((l) => l.map((p) => p.text).join('')).join(' ');

// ---------- Nothing gets lost ----------
const v = page('guide', 'geology');
const shown = [...[...v.claims, ...v.rest].map((b) => `${b.label} ${words(b.lines)}`), ...[...v.sliders, ...v.scores].map((e) => `${words(e.text)} ${e.reason}`)].join('\n').replace(/\s+/g, ' ');
const written = [];
const collect = (o, key = '') => {
  if (typeof o === 'string') {
    if (!['pair', 'job', 'major', 'for', 'link', 'writtenFor'].includes(key)) written.push(o);
  } else if (o && typeof o === 'object') for (const [k, x] of Object.entries(o)) if (k !== 'proof') collect(x, Array.isArray(o) ? key : k);
};
const { status, lastChecked, signOff, reviewerNotes, ...text } = JSON.parse(fs.readFileSync(path.join(T, G), 'utf8'));
collect(text);
const lost = written.filter((t) => !shown.includes(t.replace(/\{[^}]+\}.*$/, '').replace(/\s+/g, ' ').trim()));
is(`every one of the guide’s ${written.length} pieces of text is on the page`, !lost.length && written.length > 100, lost);
const saidOn = (x) => [...x.claims.flatMap((c) => [...c.proofs.flatMap((p) => p.said), ...c.other]), ...x.rest.flatMap((c) => c.other), ...[...x.sliders, ...x.scores].flatMap((e) => e.said)].length;
is('every fact has its source, link and passage', v.claims.every((c) => c.proofs.every((p) => p.source?.link && p.passage)), v.claims);

// ---------- Which result goes where ----------
const results = (label) => claim(v, label).proofs.map((p) => p.said.map((s) => s.result).join('+')).join();
is('a supported claim says so', results('Overview') === 'supported', results('Overview'));
is('two sources for one fact each get their own result', results('“At work” tags') === 'supported,supported', results('“At work” tags'));
is('a recheck replaces the older result', results('First-year courses') === 'supported' && !v.problems.some((p) => /First-year/.test(p.where)), claim(v, 'First-year courses'));
is('a numbered result lands on its own item, and not on the ones beside it', results('What colleges look for, 2') === 'writing-problem' && results('What colleges look for, 1') === 'supported', v.claims);
is('a problem with a slider shows beside that slider', v.sliders[0].said.length === 1 && v.sliders.slice(1).every((s) => !s.said.length), v.sliders);
is('a result with an unclear place is still listed as a problem', v.problems.some((p) => p.where === 'the last part' && !p.anchor), v.problems);
is('a claim the checker skipped is listed', v.noResult.some((x) => /What colleges look for, 3/.test(x.label)), v.noResult);
const vague = page('guide', 'geology', () => change(REPORT, (r) => void r.rounds[1].results.push({ where: 'somewhere', claim: 'Made-up claim from nowhere', source: 'example-survey', result: 'supported', why: 'Made-up reason.' })));
is('a supported result that fits nowhere gets its own list', vague.unplaced.length === 1 && saidOn(vague) === saidOn(v), vague.unplaced);
const find = (where, claim, source, places) => placeOf({ where, claim, source, result: 'supported', why: '', round: 1 }, places)?.place;
const two = ['One tip.', 'Another tip.'].map((w, i) => ({ path: `getReady.tips.${i + 1}`, words: w, sources: [] }));
is('a result that could belong to two places isn’t guessed', find('getReady.tips', 'Words that are in neither', 'x', two) === undefined);
is('the same words in two places: the number decides, counting from 1', find('getReady.tips 2', 'Same tip.', 'x', two.map((p) => ({ ...p, words: 'Same tip.' }))) === 1);
is('and with no number to decide, neither is picked', find('getReady.tips', 'Same tip.', 'x', two.map((p) => ({ ...p, words: 'Same tip.' }))) === undefined);
is('straight quotes and a missing marker don’t stop a match', find('overview', "You'll study rocks", 'x', [{ path: 'whatItsLike.overview', words: 'You’ll study rocks.[a]', sources: [{ source: 'x', letter: 'a' }] }]) === 0);

// ---------- What the reviewer has to act on ----------
is('a claim Claude couldn’t check comes with its link and passage', v.unchecked.length === 1 && v.unchecked[0].source.link === 'https://example.org/survey' && !!v.unchecked[0].passage, v.unchecked);
is('the drafter’s note about that same claim isn’t shown twice', v.notes.length === 1 && v.notes[0].about === 'Hours in the field', v.notes);
const other = page('guide', 'geology', () => change(G, (g) => void (g.reviewerNotes[0].note = 'Made-up note about https://example.org/somewhere-else')));
is('but a note about anything else stays', other.notes.length === 2, other.notes);
const forgot = page('guide', 'geology', () => change(REPORT, (r) => void r.rounds[1].results.splice(1, 1)));
is('a problem that the recheck forgot is still a problem', forgot.problems.some((p) => /look for, 2/.test(p.where)), forgot.problems);

// ---------- Text that changed since ----------
const edited = page('guide', 'geology', () => change(G, (g) => void (g.whatItsLike.overview.text = 'Made-up new overview.[a]')));
is('an edit after the report is announced', /changed after the checker’s last report/.test(titles(edited)) && /changed after it was signed/.test(titles(edited)), edited.alerts);
is('and the old “supported” no longer counts for the new words', claim(edited, 'Overview').proofs[0].said.every((s) => s.read) && edited.noResult.some((x) => /Overview/.test(x.label)), claim(edited, 'Overview'));
is('nothing changed: no warnings', !v.alerts.length, v.alerts);
const older = current([{ round: 1, results: [{ where: 'overview a', claim: 'Old words', source: 'x', result: 'writing-problem' }] }, { round: 2, results: [{ where: 'overview a', claim: 'New words', source: 'x', result: 'supported' }] }], [{ path: 'whatItsLike.overview', words: 'New words', sources: [] }]);
is('a fixed sentence replaces the problem it had', older.length === 1 && older[0].result === 'supported', older);
const left = current([{ round: 1, results: [{ where: 'overview a', claim: 'Old words', source: 'x', result: 'source-problem' }] }, { round: 2, results: [] }], [{ path: 'whatItsLike.overview', words: 'New words', sources: [] }]);
is('a problem stays until a recheck covers it, even once its words are gone', left.length === 1 && left[0].result === 'source-problem', left);

// ---------- Figures, the photo and suggestions ----------
const line = v.rest.find((b) => /Hydrologist/.test(b.label));
is('a marked spot shows its figure', line.lines[0].some((p) => p.kind === 'figure' && /^\$[\d,]+$/.test(p.text)) && !words(line.lines).includes('{'), line);
const noFigures = page('guide', 'geology', () => remove('figures/jobs.json'));
is('a figure that isn’t there yet says so', words(noFigures.rest.find((b) => /Hydrologist/.test(b.label)).lines).includes('[median pay for Hydrologist: no figure yet]'), noFigures.rest);
is('the photo comes with the reason it was picked', v.photo.id === 'U8Zq6oXjAr0' && !!v.photoReason.why, v.photo);
is('quotes and videos come with their reasons, and quotes with the checker’s result', v.quotes.map((q) => q.checked.result).join() === 'supported,source-problem' && !!v.videos[0].why, v.quotes);
is('every slider and score has its reason', v.sliders.length === 5 && v.scores.length === 6 && [...v.sliders, ...v.scores].every((e) => e.reason && e.step), v.sliders);
const summary = page('guide', 'geology', () => change('research/majors/geology/evidence.json', (e) => void Object.assign(e.facts[1], { passage: 'Made-up passage.' })));
is('a passage Claude may not have copied exactly is marked', claim(summary, 'What AI changes').proofs[0].unsure && !claim(summary, 'Overview').proofs[0].unsure, claim(summary, 'What AI changes'));

// ---------- Drafts, jobs and missing files ----------
const draft = page('guide', 'hydrology');
is('a draft that stopped says why, and that it hasn’t been checked', /stopped/.test(titles(draft)) && /no checker’s report/.test(titles(draft)) && /isn’t ready/.test(draft.status), draft.alerts);
const starter = page('guide', 'hydrology', () => change('guides/hydrology.json', ({ status, lastChecked, careers }) => ({ status, lastChecked, careers })));
is('a starter guide opens, with nothing in it yet', !starter.claims.length && starter.jobs.length === 2, starter);
const job = page('job', 'geological-technician');
is('a job shows its text, results, notes and yes-or-no answers', job.claims.length === 2 && job.unchecked.length === 1 && job.notes.length === 1 && job.facts.length === 3 && /Waiting/.test(job.status), job);
const unreadable = page('guide', 'geology', () => fs.writeFileSync(path.join(T, REPORT), '{'));
is('a file that can’t be read is named', unreadable.unreadable.includes('research/majors/geology/report.json'), unreadable.unreadable);
const broken = page('guide', 'geology', () => fs.writeFileSync(path.join(T, G), '{'));
is('a guide that can’t be read is named too, with no guess about changed text', broken.unreadable.includes('data/guides/geology.json') && !/changed/.test(titles(broken)), [broken.unreadable, broken.alerts]);
page('guide', 'geology', () => fs.copyFileSync(path.join(T, 'jobs/hydrologist.json'), path.join(T, 'jobs/geology.json')));
is('a guide and a job with one ID each get an address', whatIs('geology', folders).kind === 'guide' && addressOf('job', 'geology', folders) === '/dev/review/job-geology' && whatIs('job-geology', folders).kind === 'job');
is('an unknown ID, or one with a path in it, opens nothing', !whatIs('nothing', folders) && !whatIs('../majors', folders));
is('every guide and job has a page', reviewable(folders).guides.length >= 3 && reviewable(folders).jobs.length >= 7);

// ---------- Links ----------
is('only ordinary web addresses can be pressed', webAddress('https://example.org/survey') === 'https://example.org/survey' && ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\nscript:alert(1)', 'data:text/html,x', 'file:///etc', 'example.org', '', undefined].every((x) => webAddress(x) === undefined));
const drawn = fs.readFileSync('apps/web/src/dev/review/ReviewPage.astro', 'utf8');
const unchecked = [...drawn.matchAll(/href=\{([^}]*)/g)].map((m) => m[1]).filter((x) => !x.startsWith('`#') && !['j.href', 'v.twin'].includes(x));
is('every link to another site is checked first', !unchecked.length && drawn.includes('<WebLink'), unchecked);

console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
