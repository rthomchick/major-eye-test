// Tests what the private review page works out, on made-up files: which checker's result goes with which claim, what the reviewer has to
// act on, and that nothing is lost on the way.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { addressOf, reader, reviewable, whatIs } from '../apps/web/src/dev/review/read.ts';
import { reviewView, webAddress } from '../apps/web/src/dev/review/view.ts';
import { current, placeOf } from '../apps/web/src/dev/review/match.ts';
import { fingerprint } from '../scripts/fingerprint.ts';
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

// ---------- False alarms, and the real gaps beside them ----------
// The wording comes from the checker's reports on Philosophy, Nursing, Music Education and their jobs. The sources are samples.
const [A, B, C] = ['example-association', 'example-university', 'example-survey'];
const passage = 'Made-up passage.';
const proofs = (...sources) => sources.map((source) => ({ source, passage }));
const lettered = (...sources) => Object.fromEntries(sources.map((source, i) => ['abcdef'[i], { source, passage }]));
/** One result: where, claim, source, and maybe a result and a reason */
const said = (where, claim, source, result = 'supported', why = 'Word for word on the page.') => ({ where, claim, source, result, why });
/** The page after the guide gets this text, the checker writes these rounds, and then maybe someone edits the guide */
const look = (set, rounds, edit) =>
  page('guide', 'geology', () => {
    change(G, set);
    const version = fingerprint(JSON.parse(fs.readFileSync(path.join(T, G), 'utf8')));
    change(REPORT, () => ({ version, rounds: rounds.map((results, i) => ({ round: i + 1, date: '2027-01-01', results, quotes: [] })) }));
    if (edit) change(G, edit);
  });
const listed = (x, label) => x.noResult.some((g) => g.label.endsWith(label));
const covered = (what, label, set, rounds) => {
  const x = look(set, rounds);
  is(`covered: ${what}`, !listed(x, label), x.noResult);
};
const gap = (what, label, set, rounds, edit) => {
  const x = look(set, rounds, edit);
  is(`still a gap: ${what}`, listed(x, label), x.noResult);
};

const courses = (...c) => (g) => void (g.whatItsLike.firstYearCourses = { courses: c, proof: proofs(A, B) });
const five = courses('Introduction to Philosophy', 'Ethics', 'Logic', 'English Composition', 'Math');
const plans = [said('whatItsLike.firstYearCourses', 'Introduction to Philosophy, Logic, Ethics', A), said('whatItsLike.firstYearCourses', 'Philosophy or ethics, English Composition, Math', B)];
covered('each source proves some of the courses', 'First-year courses', five, [plans, []]);
gap('a course that no result names', 'First-year courses', courses('Introduction to Philosophy', 'Ethics', 'Logic', 'English Composition', 'Math', 'Latin'), [plans, []]);
gap('a course that changed', 'First-year courses', courses('Political Philosophy', 'Ethics', 'Logic', 'English Composition', 'Math'), [plans, []]);
gap('a source with no result', 'First-year courses', five, [[said('whatItsLike.firstYearCourses', 'Introduction to Philosophy, Ethics, Logic, English Composition, Math', A)], []]);
const music = courses('Music Theory I', 'Class Piano I', 'Voice or instrument lessons', 'Band or choir');
const short = [A, B].map((x) => said('whatItsLike.firstYearCourses', 'Music Theory I, Class Piano I, lessons, band or choir', x));
covered('one course’s name is shortened', 'First-year courses', music, [short, []]);
gap('the shortened course was edited after the check', 'First-year courses', music, [short, []], (g) => void (g.whatItsLike.firstYearCourses.courses[2] = 'Group lessons'));

const college = (...tags) => (g) => void (g.whatItsLike.inCollege = { tags, proof: proofs(A, B) });
covered('tags numbered one by one, with “(first college)” added', '“In college” tags', college('Dense reading', 'Logic at some colleges'), [[said('whatItsLike.inCollege 1', 'Dense reading', A), said('whatItsLike.inCollege 2', 'Logic at some colleges (first college)', A), said('whatItsLike.inCollege 2', 'Logic at some colleges (second college)', B)], []]);
gap('a tag that no result names', '“In college” tags', college('Dense reading', 'Logic at some colleges', 'Small classes'), [[said('whatItsLike.inCollege 1', 'Dense reading', A), said('whatItsLike.inCollege 2', 'Logic at some colleges (second college)', B)], []]);
covered('several tags in one result', '“At work” tags', (g) => void (g.whatItsLike.atWork = { tags: ['Research and writing', 'Building arguments', 'Solving problems'], proof: proofs(A, B) }), [[said('whatItsLike.atWork', 'Research and writing; Building arguments', A), said('whatItsLike.atWork', 'Solving problems', B)], []]);
covered('two sources in one result', 'Overview', (g) => void (g.whatItsLike.overview = { text: 'Some programs limit how old your classes can be.[a][b]', proof: lettered(A, B) }), [[said('whatItsLike.overview', 'Some programs limit how old your classes can be.', `${A}, ${B}`)], []]);

const ai = (text, ...sources) => (g) => void Object.assign(g.careers.whatAiChanges, { text, proof: lettered(...sources) });
const check = [said('careers.whatAiChanges a', 'Lawyers still need to check AI’s work.', A), said('careers.whatAiChanges b', 'Consultants still need to check AI’s work.', B)];
covered('one sentence joins two results', 'What AI changes', ai('Lawyers and consultants still need to check AI’s work.[a][b]', A, B), [check, []]);
gap('half of a joined sentence has no result', 'What AI changes', ai('Lawyers and consultants still need to check AI’s work.[a]', A), [[check[0]], []]);
gap('the joined sentence now says the opposite', 'What AI changes', ai('Lawyers and consultants never still need to check AI’s work.[a][b]', A, B), [check, []]);
covered('“is” and “are” differ because the sentence was joined', 'What AI changes', ai('Evening shows and part-time work are common.[a][b]', A, B), [[said('careers.whatAiChanges a', 'Evening shows are common.', A), said('careers.whatAiChanges b', 'Part-time work is common.', B)], []]);
const states = [said('careers.whatAiChanges a', 'In public schools, many states require a major like math.', A), said('careers.whatAiChanges b', 'In public schools, others require elementary education.', B)];
covered('the second half leaves out a word that the first half has', 'What AI changes', ai('In public schools, many states require a major like math, and others elementary education.[a][b]', A, B), [states, []]);
gap('two halves that traded places', 'What AI changes', ai('Some colleges recommend logic and many require ethics.[a][b]', A, B), [[said('careers.whatAiChanges a', 'Some colleges require logic.', A), said('careers.whatAiChanges b', 'Many colleges recommend ethics.', B)], []]);
gap('the first half says “don’t”', 'What AI changes', ai('Some states don’t require a test and others a major.[a][b]', A, B), [[said('careers.whatAiChanges a', 'Some states don’t require a test.', A), said('careers.whatAiChanges b', 'Others require a major.', B)], []]);

const explained = ai('A second major, or a minor (a smaller second subject), may help.[a]', A);
const minor = [said('careers.whatAiChanges a', 'A second major, or a minor, may help.', A)];
covered('the checker left out an explanation in brackets', 'What AI changes', explained, [minor, []]);
gap('the words in brackets were added after the check', 'What AI changes', ai('A second major, or a minor, may help.[a]', A), [minor, []], (g) => void (g.careers.whatAiChanges.text = 'A second major, or a minor (free at most colleges), may help.[a]'));
gap('the words in brackets set a limit', 'What AI changes', ai('A second major, or a minor (but not in art), may help.[a]', A), [minor, []]);
const tip = (answer, question = 'Want to follow a course for free?') => (g) => void Object.assign(g.getReady.tips[0], { question, answer, proof: proofs(A) });
const tipLabel = /Tip 1,/;
const tipGap = (answer, claim, question) => look(tip(answer, question), [[said('getReady.tips 1', claim, A)], []]).noResult.some((g) => tipLabel.test(g.label));
is('covered: a whole sentence inside a longer claim', !tipGap('It has lecture notes. It doesn’t give college credit.', 'It’s free, and it doesn’t give college credit.'));
is('covered: a claim that starts with its subject and a colon', !tipGap('Ask about job shadowing, which means following someone at work. Indiana University suggests it.', 'Job shadowing: Indiana University suggests it.', 'No health classes?'));
is('still a gap: the sentence with its subject says “never”', tipGap('Never ask about job shadowing. Indiana University suggests it.', 'Job shadowing: Indiana University suggests it.'));
is('still a gap: the sentence lost the limit that the claim had', tipGap('You need a license.', 'In Texas you teach first, and you need a license.'));
const rules = (text) => look(ai(text, A), [[said('careers.whatAiChanges a', 'Rules vary by state: Ohio has a license for some jobs.', A)], []], (g) => void (g.careers.whatAiChanges.text = text.replace('Rules', 'Rules never')));
is('still a gap: “never” was added to half of a claim with a colon', listed(rules('Rules vary by state: Ohio has a license for some jobs.[a]'), 'What AI changes'));
const license = said('careers.whatAiChanges a', 'It usually takes tests and a background check. Rules vary by state.', A);
gap('“never” in one sentence of a longer claim', 'What AI changes', ai('It usually takes tests and a background check. Rules vary by state.[a]', A), [[license], []], (g) => void (g.careers.whatAiChanges.text = 'It never usually takes tests and a background check. Rules vary by state.[a]'));
gap('“never” right after the checker’s words', 'What AI changes', ai('Manages budgets never,[a] and staff.', A), [[said('careers.whatAiChanges a', 'Manages budgets,', A)], []]);
const step = (text) => (g) => void Object.assign(g.careers.beforeFirstJob[0], { title: 'Watch and help teach', text, proof: lettered(A) });
gap('a missing word that the title happens to have', 'Step 1 before your first job', step('Ask if you can a class or help teach.[a]'), [[said('careers.beforeFirstJob 1', 'Ask if you can watch a class or help teach.', A)], []]);
gap('words that changed more than that', 'What AI changes', ai('AI writes most legal documents.[a]', A), [[said('careers.whatAiChanges a', 'AI can sort and summarize legal documents.', A)], []]);

const jobLine = (text, ...sources) => (g) => void (g.careers.jobs[0].line = { text, proof: lettered(...sources) });
const twoFacts = jobLine('Figures cover many subjects.[a] Schools may lay off teachers.[b]', A, A);
covered('a letter that moved since the first round', 'Hydrologist', twoFacts, [[said('careers.jobs 1 a', 'Schools may lay off teachers.', A)], [said('careers.jobs 1 a', 'Figures cover many subjects.', A)]]);
const graduate = jobLine('Nurses get a license first,[a] then earn a master’s (graduate) degree.[b]', A, A);
covered('a job’s line that the checker names by its ID', 'Hydrologist', graduate, [[said('careers.jobs hydrologist a', 'Nurses get a license first', A), said('careers.jobs hydrologist b', 'then earn a master’s degree.', A)], []]);
gap('the same words, for another job', 'Hydrologist', graduate, [[said('careers.jobs hydrologist a', 'Nurses get a license first', A), said('careers.jobs geoscientist b', 'then earn a master’s degree.', A)], []]);
gap('a second fact from the same source with no result', 'Hydrologist', twoFacts, [[], [said('careers.jobs 1 a', 'Figures cover many subjects.', A)]]);

// Problems. Each one is from round 1, and round 2 may have solved it.
const entry = (text, ...sources) => (g) => void (g.getReady.howYouGetIn = { text, proof: lettered(...sources) });
const solved = (what, set, first, second) => {
  const x = look(set, [first, ...second]);
  is(`solved: ${what}`, !x.problems.length, x.problems);
};
const unsolved = (what, set, first, second, claim = first[0].claim) => {
  const x = look(set, [first, ...second]);
  is(`still a problem: ${what}`, x.problems.some((p) => p.claim === claim), x.problems);
};
const bad = 'writing-problem', FIXED = 'Fixed. The page says it word for word.'; // prettier-ignore
const choose = entry('Some colleges let any student choose it.[a][b] Others require classes.[c]', A, B, C);
solved('the sentence was reworded, and “(first college)” was added', choose, [said('getReady.howYouGetIn a', 'At some colleges, any student can choose it.', A, bad)], [[said('getReady.howYouGetIn a', 'Some colleges let any student choose it. (first college)', A)], []]);
solved('the same claim is supported now, and a later edit replaced it', choose, [said('whatItsLike.dayInTheLife times', '9 am, 10:30 am', A, 'source-problem')], [[said('whatItsLike.dayInTheLife times', '9 am, 10:30 am', A, 'supported', FIXED)], []]);
const leftOut = said('getReady.howYouGetIn', 'Left out: it can be harder to get into than the college itself.', A, bad);
const added = entry('Apply in high school.[a] It can be harder than getting into college.[b]', A, A);
solved('something left out was added', added, [leftOut], [[said('getReady.howYouGetIn b', 'It can be harder than getting into college.', A, 'supported', 'Added since round 1, so the hard fact is no longer left out.')]]);
unsolved('something left out, when the recheck only covers other text', added, [leftOut], [[said('getReady.howYouGetIn a', 'Apply in high school.', A), said('getReady.howYouGetIn', 'The whole line.', A)]]);
unsolved('something left out, when the recheck fixed a different problem', added, [leftOut, said('getReady.howYouGetIn a', 'Apply by March.', A, bad)], [[said('getReady.howYouGetIn a', 'Apply in high school.', A, 'supported', FIXED)]]);
unsolved('something left out, when the fix used another source', added, [leftOut], [[said('getReady.howYouGetIn b', 'It can be harder than getting into college.', B, 'supported', FIXED)]]);
unsolved('something left out, when the recheck found another problem there', added, [leftOut], [[said('getReady.howYouGetIn', 'The line doesn’t name a college.', A, bad)]]);
unsolved('a fix that’s only partly done', added, [leftOut], [[said('getReady.howYouGetIn b', 'It can be harder than getting into college.', A, 'supported', 'Fixed in part. The page is stronger.')]]);
const tagsNow = college('Lessons every year', 'Hours of weekly practice');
const both = said('whatItsLike.inCollege 1 and 2', 'Weekly lessons; Hours of weekly practice', B, bad);
const [one, second] = [said('whatItsLike.inCollege 1', 'Lessons every year', A, 'supported', FIXED), said('whatItsLike.inCollege 2', 'Hours of weekly practice', B)];
solved('one problem with two tags, and a result for each', tagsNow, [both], [[one, second]]);
unsolved('one problem with two tags, and a result for only one', tagsNow, [both], [[one]]);
const noSource = said('careers.jobs 1 (first sentence)', 'Figures cover many subjects.', 'none', 'source-problem');
solved('a claim with no source got one', twoFacts, [noSource], [[said('careers.jobs 1 a', 'Figures cover many subjects.', A)]]);
unsolved('a claim with no source, when another job’s line got one', twoFacts, [noSource], [[said('careers.jobs 2 a', 'Figures cover many subjects.', A)]]);
const pair = [said('getReady.howYouGetIn b', 'Some colleges let any student choose it. (second college)', B, 'source-problem'), said('getReady.howYouGetIn a', 'Some colleges let any student choose it. (first college)', A)];
unsolved('the second source for a fact, when only the first was rechecked', choose, pair, [[said('getReady.howYouGetIn a', 'Some colleges let any student choose it. (first college)', A, 'supported', FIXED)]]);
unsolved('a problem with one source for a tip, when a recheck covers the other', tip('It has lecture notes.'), [said('getReady.tips 1', 'It’s run by a college.', B, 'source-problem')], [[said('getReady.tips 1', 'It has lecture notes.', A)]]);
unsolved('a problem that came back in a later round', choose, [said('getReady.howYouGetIn c', 'Others require classes.', C, 'source-problem')], [[said('getReady.howYouGetIn c', 'Others require classes.', C, 'supported', FIXED)], [said('getReady.howYouGetIn c', 'Others require classes.', C, 'source-problem')]]);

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
