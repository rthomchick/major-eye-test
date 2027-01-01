// Tests what the Major page works out: its figures, set answers, sources, colleges and the student's match. How it looks is checked elsewhere.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import us from '../packages/carotte/components/us-map.mjs';
import { readCatalog } from '../apps/web/integrations/catalog.mjs';
import { photoFiles } from '../apps/web/integrations/photo-files.mjs';
import { filtered, NO_FILTERS, schoolRow, sorted } from '../apps/web/src/major/colleges.ts';
import { amount, bannerGrowth, compared, ease, lastYear, money, signed } from '../apps/web/src/major/figures.ts';
import { placeOnMap } from '../apps/web/src/major/place-on-map.ts';
import { relatedMap } from '../apps/web/src/major/related.ts';
import { resultFor } from '../apps/web/src/major/result.ts';
import { embedded, majorView } from '../apps/web/src/major/view.ts';
import { ownPhoto } from '../apps/web/src/photos.ts';
import { wordsFrom } from '../apps/web/src/words.ts';
import { testRules } from '../apps/web/src/test-rules/index.ts';
import { aiAnswer } from '../schema/ai-answer.ts';
import { history, sampleContent } from './helpers/content.mjs';
let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Major page ', what, ok ? '' : JSON.stringify(saw)?.slice(0, 600));
};
const same = (what, saw, want) => is(what, JSON.stringify(saw) === JSON.stringify(want), saw);
const refuses = (what, why, run) => {
  let said = 'nothing';
  try {
    run();
  } catch (e) {
    said = e.message;
  }
  is(what, why.test(said), said);
};
/** The page for one major, after changing a copy of the samples */
const page = (id, change = () => {}) => {
  const c = sampleContent();
  change(c);
  return majorView(id, c);
};
const words = (parts) => parts.filter((p) => typeof p === 'string').join('');
const jobsOf = (c) => c.guides.geology.careers.jobs.map((j) => c.jobFigures[j.job]);
const fed = (c) => c.outcomeFigures.newYorkFed.find((g) => g.id === c.majors.geology.outcomeGroups.newYorkFed);

// Words
const say = wordsFrom([{ id: 'x', text: '{number} colleges', one: '1 college' }, { id: 'y', text: 'Hi {name}' }], 'a list');
same('text fills in its blanks', [say('x', { number: 1234 }), say('x', { number: 1 }), say('y', { name: 'Ada' })], ['1,234 colleges', '1 college', 'Hi Ada']);
refuses('a name that isn’t in the list stops the build', /no text named “z” in a list/, () => say('z'));
refuses('a blank with nothing to fill it stops the build', /needs a value for \{name\}/, () => say('y'));

// Figures
same('growth is a whole percent with its sign', [5.4, -5.5, 0.3, -0.4, 0].map(signed), ['+5%', '−6%', '0%', '0%', '0%']);
same('the banner says Steady within 2% either way', [2.4, -2.4, 2.6, -31].map(bannerGrowth), ['Steady', 'Steady', '+3%', '−31%']);
same('growth is compared by the numbers students see', [compared(3.4, 3.1), compared(3.6, 3.1), compared(2.4, 3.1)], ['about average', 'above average', 'below average']);
same('shares get the right words', [4, 5, 44, 45, 49, 50, 51, 59, 60].map(amount), [undefined, 'about 1 in 10', 'about 4 in 10', 'nearly half of', 'nearly half of', 'half of', 'more than half of', 'more than half of', 'most']);
same('finding a job is “about as easily” within half a point', [ease(4.7, 4.2), ease(3.7, 4.2), ease(3.6, 4.2), ease(4.8, 4.2)], ['about as easily as most', 'about as easily as most', 'more easily than most', 'less easily than most']);
same('pay is in whole dollars a year, or dollars and cents an hour', [money(90000), money(24.5, 'hour')], ['$90,000', '$24.50']);
same('a span of years ends where it says', [lastYear('2025-35'), lastYear('2018-19'), lastYear('2025')], ['2035', '2019', '2025']);

// The AI answer
const job = (growth, aiRating) => ({ growth, aiRating });
same(
  'each set AI answer comes from the ratings and the growth',
  [[], [job(-2.4, 'High'), job(3, 'Low')], [job(-3, 'High'), job(3, 'Low')], [job(-3, 'High'), job(-4, 'Low')], [job(-3, 'Low'), job(-3, 'Moderate')], [job(-3, 'High'), job(-9, 'Very high')]].map(aiAnswer),
  [null, 'probablyNot', 'dependsSomeShrink', 'dependsRatings', 'tooSoon', 'might'],
);

// A finished guide
const geology = page('geology');
const everyPart = JSON.stringify(geology).replaceAll('More than {pay}', ''); // Carotte fills in that one
is('a finished guide has every section', Object.keys(geology.guide).join() === 'like,fit,careers,ready,summary');
is('no spot or letter marker is left in the text', !/\{[a-z]|\[[a-z]\]/.test(everyPart), everyPart.match(/.{30}(\{[a-z]|\[[a-z]\]).{30}/)?.[0]);
const numbers = [...new Set([...everyPart.matchAll(/(?<=[[,])(\d{1,2})(?=[,\]])/g)].map((m) => +m[1]))];
is('every source marker has an entry in the list', geology.sources.length > 5 && numbers.every((x) => x >= 1 && x <= Math.max(geology.sources.length, 5)), [numbers, geology.sources.length]);
is('sources are listed once each', new Set(geology.sources.map((s) => s.href)).size === geology.sources.length, geology.sources);
is('a source with no date says so', page('geology', (c) => (c.sources['onet-vocational-interests'].date = 'none')).sources.some((s) => /, no date$/.test(s.org)));
is('the interest bars go strongest first', geology.guide.fit.rows.every((r, i, a) => !i || a[i - 1].step >= r.step), geology.guide.fit.rows);
same('a video takes the place of the quick facts', [!!geology.guide.like.video, geology.guide.like.quickFacts], [true, undefined]);
is('with no video there are three quick facts', page('geology', (c) => delete c.guides.geology.whatItsLike.video).guide.like.quickFacts.length === 3);
is('first-year courses are also in the last high school step', /^Typical first-year courses: /.test(geology.guide.ready.routes['high-school'].steps.at(-1).items.at(-1)[0]));
same('YouTube and Vimeo links become players that set no cookies', [embedded('https://www.youtube.com/watch?v=abcdefghijk'), embedded('https://youtu.be/abcdefghijk'), embedded('https://vimeo.com/123')], ['https://www.youtube-nocookie.com/embed/abcdefghijk', 'https://www.youtube-nocookie.com/embed/abcdefghijk', 'https://player.vimeo.com/video/123']);

// What hides when something is missing
const careers = (change) => page('geology', change).guide.careers;
let less = careers((c) => delete fed(c).inCollegeJobs);
is('a missing outcome figure takes its card and sentence with it', less.outlook.length === 2 && !/need a college degree/.test(less.headline), less);
const agesIn = (change) => careers(change).outlookNote.match(/(Recent graduates|Adults) are ages \d+ to \d+\./g) ?? [];
const { inCollegeJobs: young, graduateDegree: older } = sampleContent().outcomeFigures.whoWasCounted;
const [recentAges, adultAges] = [`Recent graduates are ages ${young}.`, `Adults are ages ${older}.`];
same('each age note shows with its own figure', [agesIn(() => {}), agesIn((c) => delete fed(c).graduateDegree), agesIn((c) => delete fed(c).inCollegeJobs)], [[recentAges, adultAges], [recentAges], [adultAges]]);
is('with both figures, the note ends the way it always has', careers(() => {}).outlookNote.endsWith(` ${recentAges} ${adultAges}`), careers(() => {}).outlookNote);
is('with neither figure, no ages show', !agesIn((c) => { delete fed(c).inCollegeJobs; delete fed(c).graduateDegree; }).length);
less = careers((c) => delete c.majors.geology.outcomeGroups);
is('with no outcome figures, only the heading is left', !less.outlook.length && !less.headline && !less.outlookNote && !less.hired && less.paths.length === 4, less);
is('a share under 5% keeps its card but gets no sentence', careers((c) => (fed(c).graduateDegree = 4)).headline.split('.').length === 2);
is('a job with no rating says Not rated, and the rest still answer', (() => { const x = careers((c) => delete jobsOf(c)[0].aiRating); return x.ai && x.ai.rows[0].level === undefined && words(x.paths[0].facts.at(-1)[1]) === 'Not rated'; })()); // prettier-ignore
{
  // The table has two sources: one for the AI ratings, and one for job growth, which is the same as the growth figure's under Common career paths
  const { ai, paths } = geology.guide.careers;
  const growth = paths[0].facts[2][1].at(-1);
  is('the AI table’s job growth has its own source', typeof growth === 'number' && ai.growthCite === growth && ai.cite !== growth, [ai.cite, ai.growthCite, growth]);
}
is('with no ratings, the AI part goes', !careers((c) => jobsOf(c).forEach((j) => delete j.aiRating)).ai);
less = careers((c) => jobsOf(c).forEach((j) => (j.growth = -9)));
is('new data that changes the answer hides the text written for the old one', less.ai.answer !== geology.guide.careers.ai.answer && geology.guide.careers.ai.changes && !less.ai.changes, less.ai);
is('a job with no pay range, or no employers, still shows', (() => { const x = careers((c) => { const f = jobsOf(c)[0]; delete f.pay.low; delete f.pay.high; delete f.whoHires; }).paths[0]; return x.salary.low === undefined && x.salary.median > 0 && !x.hires && !x.hiresCite; })()); // prettier-ignore
{
  const NOTE = 'Pay, growth and the AI rating are for a wider group of jobs that includes this one. No pay range or employers are published for this job alone.';
  const first = (change = () => {}) => careers((c) => { c.guides.geology.careers.jobs[0] = { job: 'tour-guide' }; change(c); }).paths[0]; // prettier-ignore
  const wide = first();
  is('a job that’s only in a wider group shows typical pay, growth and the AI rating', wide.salary.median > 0 && /^\+\d+%/.test(words(wide.facts[2][1])) && /compared with other jobs/.test(words(wide.facts.at(-1)[1])), wide);
  is('and no pay range and no employers', wide.salary.low === undefined && wide.salary.high === undefined && !wide.hires && !wide.hiresCite, wide);
  same('and its note says so', wide.payNote, NOTE);
  same('with mostly self-employed workers too, both notes show', first((c) => (c.jobs['tour-guide'].mostlySelfEmployed = true)).payNote, `Pay covers employees only, not people who work for themselves. ${NOTE}`);
  same('no other sample job has the note', ['geology', 'italian'].flatMap((m) => page(m).guide.careers.paths).filter((p) => p.payNote?.includes(NOTE)).length, 0);
}
is('a job above the government’s cap says so in a sentence', /earn more than \$/.test(words(page('geology', (c) => { jobsOf(c)[0].pay.median.moreThan = true; }).guide.careers.paths[0].line)), geology.guide.careers.paths[0].line); // prettier-ignore

// The banner
const banner = (change) => page('geology', change).stats.map((s) => s.label);
same('the banner has three figures', banner(), ['Colleges offering it', 'Graduates per year', 'Growth since 2019']);
const small = (c) => (c.majorFigures.geology.graduates['2018-19'] = 60);
same('under 100 graduates, growth waits for Richard’s yes', [banner(small).length, banner((c) => (small(c), (c.majors.geology.showGrowth = true))).length], [2, 3]);
same('a bigger major’s growth can be hidden, and its counts stay', banner((c) => (c.majors.geology.showGrowth = false)), ['Colleges offering it', 'Graduates per year']);
same('with no figures, the banner has none', banner((c) => delete c.majorFigures.geology), []);
is('a major with no photo or quote uses its field’s', (() => { const x = page('geology', (c) => { delete c.photos['major-geology']; delete c.quotes['major-geology']; }); return x.photo && x.guide.like.quote; })()); // prettier-ignore

// Photos wait for approval. Microbiology has no guide, Hydrology's is a draft and Geology's is published.
const waiting = (id) => (c) => { c.photos[`major-${id}`] = { ...c.photos['major-geology'], id: 'waiting0000', subject: `major-${id}`, approved: undefined }; }; // prettier-ignore
const shown = (id, change) => {
  const p = page(id, change).photo;
  return p && [p.image, p.credit];
};
const field = ['madeupfiel0', 'Example Person'];
same('a photo waiting for approval doesn’t show; the field’s photo and credit do', [shown('microbiology', waiting('microbiology')), shown('hydrology', waiting('hydrology'))], [field, field]);
same('a photo with an approval date shows, with no guide', shown('microbiology'), ['b5wbCTg4vUI', 'Guy Grandjean']);
same('a photo with no date shows once its guide is published', shown('geology', waiting('geology')), ['waiting0000', 'Valentin Lacoste']);
{
  const x = page('microbiology', (c) => (waiting('microbiology')(c), delete c.photos['field-SCI']));
  same('a waiting photo with no field photo leaves no photo and no credit', [x.photo, x.credits], [undefined, []]);
  const c = sampleContent();
  waiting('hydrology')(c);
  same('other pages get a major’s own approved photo, and never its field’s', [ownPhoto('microbiology', c)?.id, ownPhoto('hydrology', c), ownPhoto('italian', c)], ['b5wbCTg4vUI', undefined, undefined]);

  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'met-photo-files-'));
  fs.cpSync('fixtures', T, { recursive: true });
  const list = JSON.parse(fs.readFileSync(path.join(T, 'photos.json'), 'utf8'));
  const before = photoFiles(T);
  fs.writeFileSync(path.join(T, 'photos.json'), JSON.stringify(list.map((p) => (p.subject.startsWith('major-') ? { ...p, approved: undefined } : p))));
  const after = photoFiles(T);
  same('the site leaves out the file of a photo that’s waiting', [before.includes('b5wbCTg4vUI'), after.includes('b5wbCTg4vUI'), after.includes('U8Zq6oXjAr0')], [true, false, true]);
  fs.rmSync(T, { recursive: true });
}

// The printed summary
const summary = (id, change) => page(id, change).guide.summary;
{
  const s = summary('geology');
  same('the printed summary has the first three lines of each list', [s.loveIt, s.thinkTwice].map((l) => l.length), [3, 3]);
  is('and no source numbers or letters, because its source list isn’t on the paper', ![s.overview, s.howYouGetIn, ...Object.values(s.whatToDo)].some((t) => /\[\w\]|undefined/.test(t) || !t), s);
  same('its jobs have pay, growth and how much AI can do', [s.jobs[0], s.growthYear, s.checked], [{ name: 'Hydrologist', pay: '$90,000', growth: '+2%', ai: 'High' }, '2035', 'December 2026']);
  same('hourly pay says so, and a job with no rating does too', (({ pay, ai }) => [pay, ai])(summary('italian').jobs[0]), ['$28.00 an hour', 'Not rated']);
  same('it names where the figures come from, once each', s.sourcesLine, 'Job figures come from U.S. Bureau of Labor Statistics. College figures come from U.S. Department of Education.');
  same('with no college figures, it doesn’t name a source for them', summary('geology', (c) => delete c.majorFigures.geology).sourcesLine, 'Job figures come from U.S. Bureau of Labor Statistics.');
  is('with no jobs rated, it has no AI ratings', !summary('geology', (c) => jobsOf(c).forEach((j) => delete j.aiRating)).rated);
  same('pay above the government’s cap says so', summary('geology', (c) => (jobsOf(c)[0].pay.median = { amount: 239200, moreThan: true })).jobs[0].pay, 'More than $239,200');
  same('and so does hourly pay above the cap', summary('italian', (c) => (c.jobFigures.translator.pay.median = { amount: 115, moreThan: true })).jobs[0].pay, 'More than $115.00 an hour');
}

const jobPhotos = (change) => {
  const { careers } = page('geology', change).guide;
  return [careers.paths.map((p) => Boolean(p.image && p.alt)), careers.photoCredits];
};
same('two jobs have a photo and a description of it, and are credited', jobPhotos(), [[true, true, false, false], 'Photos on Unsplash: Example Photographer and Example Person']);
same('with no job photos, there are no credits', jobPhotos((c) => Object.keys(c.photos).forEach((k) => k.startsWith('job-') && delete c.photos[k])), [[false, false, false, false], undefined]);

// Under construction
const soon = page('microbiology');
is('a major with no guide has its description, colleges and sources', !soon.guide && soon.tagline.length > 10 && soon.apply.colleges.length > 5 && soon.sources.length > 0);
is('a draft guide doesn’t show', !page('hydrology').guide);
is('a switched-off major keeps its whole page', page('geology', (c) => (c.majors.geology.inTheTest = false)).guide.careers.paths.length === 4);
const none = page('motorsport-engineering').apply;
is('a major with no code says why, and links to the majors it’s within', /doesn’t count/.test(none.none[0]) && none.within[0].href === '/majors/mechanical-engineering', none);
const unreported = page('motorsport-engineering', (c) => (c.majors['motorsport-engineering'].federalCodes = { codes2020: ['99.9999'] }));
same('a major with a code that no college reports says that instead, and cites it after the year', unreported.apply.none, ['No colleges reported bachelor’s degrees in motorsport engineering in 2023–24.', 1, ' It’s usually offered within:']);
is('and that source is in the list', unreported.sources.length === 1 && page('motorsport-engineering').sources.length === 0, unreported.sources);
is('before the college data arrives, Where to apply is left out', page('geology', (c) => (c.majorColleges = {})).apply === undefined);
const live = JSON.parse(fs.readFileSync('data/majors.json', 'utf8'));
const real = { ...sampleContent(), majors: Object.fromEntries(live.map((m) => [m.id, m])), majorFigures: {}, guides: {}, majorColleges: {}, photos: {}, quotes: {}, fields: Object.fromEntries(JSON.parse(fs.readFileSync('data/fields.json', 'utf8')).map((f) => [f.id, f])) };
is(`all ${live.length} real majors have a page`, live.length === 290 && live.every((m) => majorView(m.id, real).name === m.name));

// Colleges
const list = geology.apply.colleges;
const names = (a) => a.map((c) => c.name);
is('colleges start with the most graduates, and withheld counts go last', sorted(list, 'graduates').every((c, i, a) => !i || (a[i - 1].graduates ?? 0) >= (c.graduates ?? 0)));
const made = [{ name: 'B', rate: 40 }, { name: 'A' }, { name: 'C', open: true }, { name: 'D', rate: 90 }, { name: 'E', rate: 99, closed: true }, { name: 'AB', tooFew: true }, { name: 'F', tooFew: true, open: true }];
same('highest admission rate starts with open admission and ends with unpublished rates and closed colleges', names(sorted(made, 'rate')), ['C', 'F', 'D', 'B', 'A', 'AB', 'E']);
same('A to Z', names(sorted(made, 'name')), ['A', 'AB', 'B', 'C', 'D', 'E', 'F']);
const from = { latitude: 40, longitude: -100 };
same('nearest first, and one with no place last', names(sorted([{ name: 'far', latitude: 45, longitude: -70 }, { name: 'nowhere' }, { name: 'near', latitude: 41, longitude: -99 }], 'near', from)), ['near', 'far', 'nowhere']);
is('filters narrow by state, type and size together', filtered(list, { ...NO_FILTERS, state: 'CA', types: ['public'] }).every((c) => c.state === 'CA' && c.type === 'public') && filtered(list, { ...NO_FILTERS, state: 'CA', types: ['private-for-profit'] }).length === 0);
const row = (more) => schoolRow({ id: 'x', name: 'X', city: 'Y', state: 'CA', type: 'public', size: '1000-4999', website: 'https://x.edu', graduates: 5, ...more });
same('a closed college is plain text and says so', [row({ closed: true, rate: 50 }).href, row({ closed: true, rate: 50 }).admission, row({ closed: true, rate: 50 }).admitted], [undefined, 'No longer open', undefined]);
same('a college shows its rate, open admission, or that the rate isn’t published', [row({ rate: 50 }).admitted, row({ open: true }).admission, row({}).admission], ['50%', 'Open admission', 'Admission rate not published']);
same('with too few applicants it says so, unless it has open admission or has closed', [{}, { open: true }, { closed: true }].map((x) => row({ tooFew: true, ...x }).admission), ['Too few applicants to show a rate', 'Open admission', 'No longer open']);
{
  const id = list.find((c) => !c.closed && c.rate != null).id;
  const after = (change) => page('geology', change).apply.colleges.find((c) => c.id === id);
  same('a college in closed-colleges.json is closed on the site, whatever the government’s list says', [after(() => {}).closed, after((c) => (c.closedColleges[id] = { id })).closed], [undefined, true]);
  same(
    'a corrected address wins over the government’s, and “none” leaves the name as plain text without closing the college',
    ['https://right.example.edu/', 'none'].map((website) => {
      const c = after((c) => (c.collegeWebsites[id] = { id, website }));
      return [schoolRow(c).href, c.closed, schoolRow(c).admitted === schoolRow(after(() => {})).admitted];
    }),
    [['https://right.example.edu/', null, true], [null, null, true]],
  );
  same('and any other college keeps the government’s address', after((c) => (c.collegeWebsites = {})).website, sampleContent().colleges[id].website);
  same('and one with too few applicants has no rate', (({ rate, tooFew }) => [rate, tooFew])(after((c) => (c.colleges[id].admissionRate = 'too-few-applicants'))), [undefined, true]);
}
const NEW_CODES = ['jewelry-and-metalsmithing', 'theatre-arts', 'risk-management-and-insurance', 'criminal-justice', 'computer-engineering', 'game-design-and-development', 'statistics'];
const liveFigures = Object.fromEntries(JSON.parse(fs.readFileSync('data/figures/majors.json', 'utf8')).map((m) => [m.id, m]));
const liveSources = Object.fromEntries(JSON.parse(fs.readFileSync('data/figures/sources.json', 'utf8')).map((s) => [s.id, s]));
const liveBanner = (id) => majorView(id, { ...real, majorFigures: liveFigures, sources: { ...real.sources, ...liveSources } }).stats.length;
same('the seven majors with a code that was new in 2020 show their counts and no growth', NEW_CODES.map(liveBanner), NEW_CODES.map(() => 2));
same('other real majors keep their growth, big or small', ['geology', 'paleontology'].map(liveBanner), [3, 3]);
same('a withheld count says Withheld', schoolRow({ ...made[0], type: 'public', size: 'x', city: '', state: '' }).grads, 'Withheld');

// Places on the map, against the boxes Carotte drew around each state
const PLACES = { WA: [47.61, -122.33], CA: [34.05, -118.24], TX: [31.5, -97.1], FL: [27.95, -82.46], ME: [44.8, -68.78], CO: [39.74, -104.99], MN: [44.98, -93.27], AK: [61.22, -149.9], HI: [21.31, -157.86] };
const off = Object.entries(PLACES).filter(([s, [latitude, longitude]]) => {
  const { x, y } = placeOnMap({ latitude, longitude });
  const [l, t, w, h] = us.states[s];
  return !(x >= l - 2 && x <= l + w + 2 && y >= t - 2 && y <= t + h + 2);
});
is('cities land inside their own states on Carotte’s map', !off.length, off.map(([s]) => [s, us.states[s]]));
same('Puerto Rico isn’t on the map', placeOnMap({ latitude: 18.4, longitude: -66.1 }), {});

// The student's match. The scoring itself is tested in scoring.mjs.
const catalog = readCatalog('fixtures');
const rules = testRules(live);
same('with no tests there’s no match', resultFor(['I', 'R'], [], rules), undefined);
for (const count of [1, 2, 3, 12]) {
  const tests = history(count);
  const used = count < 3 ? tests.slice(-1) : tests;
  const want = rules.interestCode(used.flatMap((t) => t.rounds)).letters;
  same(`with ${count} tests, the code is from ${count < 3 ? 'the latest' : 'all of them'}`, resultFor(['I', 'R'], tests, rules).letters, want);
}
const { letters } = resultFor([], history(1), rules);
const outside = ['R', 'I', 'A', 'S', 'E', 'C'].find((t) => !letters.includes(t));
same('shared types are counted, in the major’s order', [[letters[1], letters[0]], [outside, letters[0]], [outside, outside]].map((t) => resultFor(t, history(1), rules).shared), [[letters[1], letters[0]], [letters[0]], []]);

// The map of related majors
const content = sampleContent();
const mapFor = relatedMap(
  [...catalog, ...readCatalog('data').filter((m) => !catalog.some((x) => x.id === m.id))],
  { fields: Object.fromEntries(Object.values(content.fields).map((f) => [f.id, f.name])), types: Object.fromEntries(Object.values(content.interestTypes).map((t) => [t.id, t.name])) },
);
const map = mapFor('geology', 'geology', ['I', 'R', 'A']);
same('eight majors on the inner ring and twelve on the outer', [map.inner.length, map.outer.length], [8, 12]);
is('a guide’s hand-picked majors come first and show their reason', map.inner.slice(0, 3).map((m) => m.id).join() === 'hydrology,mechanical-engineering,microbiology' && map.inner.slice(0, 3).every((m) => /^Made-up reason/.test(m.why[0])), map.inner);
is('every other major shows why it’s there', [...map.inner, ...map.outer].every((m) => m.why.length > 0), [...map.inner, ...map.outer].filter((m) => !m.why.length));
is('each outer major hangs off an inner one', map.outer.every((m) => m.parent >= 0 && m.parent < 8));
is('majors that share both types with the student are marked', map.inner.every((m) => m.fit === catalog.concat(live).find((x) => x.id === m.id).interestTypes.every((t) => 'IRA'.includes(t))));
is('centered on another major, the map isn’t home', !mapFor('biology', 'geology').center.home && map.center.home);
console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
