// Breaks the example one mistake at a time. Each mistake has to give exactly one stop, with the right message.
import os from 'os';
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
// GROUP=2/6 runs every sixth test, starting with the second. tests/all.mjs runs the groups side by side.
const [group, groups] = (process.env.GROUP ?? '1/1').split('/').map(Number);
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'met-broken-'));
process.on('exit', () => fs.rmSync(T, { recursive: true, force: true }));
let good = 0,
  bad = 0,
  all = 0,
  n = 0;
const J = (f) => JSON.parse(fs.readFileSync(path.join(T, f), 'utf8')),
  W = (f, o) => fs.writeFileSync(path.join(T, f), JSON.stringify(o, null, 2));
const ed = (f, fn) => () => {
    const o = J(f);
    W(f, fn(o) ?? o);
  },
  one = (f, id, fn) =>
    ed(f, (l) => {
      fn(l.find((x) => x.id === id));
    });
const sign = (f) => {
  const v = spawnSync('node', ['scripts/check.ts', '--data', T, '--fingerprint', f], { encoding: 'utf8' }).stdout.trim();
  const o = J(f);
  o.signOff.version = v;
  W(f, o);
};
const G = 'guides/geology.json',
  guide = (fn) => () => {
    ed(G, fn)();
    sign(G);
  };
export function run(area, label, breakIt, want, args = [], level = 'STOP') {
  if (all++ % groups !== group - 1) return;
  n++;
  fs.rmSync(T, { recursive: true, force: true });
  fs.cpSync(process.env.DATA ?? 'fixtures', T, { recursive: true });
  breakIt();
  const r = spawnSync('node', ['scripts/check.ts', '--data', T, ...args], { encoding: 'utf8' });
  const out = r.stdout.split('\n'),
    stops = out.filter((x) => x.startsWith('STOP')),
    hit = out.filter((x) => x.startsWith(level)).find((x) => want.test(x));
  const ok = hit && (level === 'STOP' ? stops.length === 1 && r.status === 1 : !stops.length && r.status === 0);
  ok ? good++ : bad++;
  console.log(
    ok ? '  ok ' : ' BAD ',
    area.padEnd(9),
    label.padEnd(40),
    (ok ? hit : stops.join(' || ') || r.stderr.slice(0, 300) || 'nothing found').slice(0, 190),
  );
}
const g0 = 'geology',
  BASE = ['--base', process.env.DATA ?? 'fixtures'];
run('Files', 'a file isn’t valid JSON', () => fs.writeFileSync(path.join(T, 'fields.json'), '[{'), /fields.json: isn’t readable/);
run('Files', 'a file is missing', () => fs.rmSync(path.join(T, 'fields.json')), /fields.json: the file is missing/);
run('Files', 'a later file is missing at launch', () => fs.rmSync(path.join(T, 'photos.json')), /photos.json: the file is missing/, [
  '--launch',
]);
run('Files', 'a later file that main has', () => fs.rmSync(path.join(T, 'photos.json')), /photos.json: was removed, but main has it/, BASE);
run('Files', 'a later file emptied', () => W('photos.json', []), /photos.json: is empty now/, BASE);
run(
  'Files',
  'a screenshot that main has',
  () => fs.rmSync(path.join(T, 'images/how-test-phone.webp')),
  /no image called how-test-phone/,
  BASE,
);
run('People', 'Claude as a reviewer', () => W('reviewers.json', [{ name: 'Claude', added: '2026-12-25' }]), /can’t be Claude/);
run('People', 'the reviewer list is missing', () => fs.rmSync(path.join(T, 'reviewers.json')), /reviewers.json: the file is missing/);
run(
  'Pages',
  'the tabled review page',
  () => W('pages/review.json', { tabTitle: 'Review', text: [{ id: 'a', kind: 'label', text: 'A', when: 'Always' }] }),
  /isn’t one of the pages/,
);
for (const d of ['nameInSentence', 'federalCodes', 'outcomeGroups']) {
  const cut = one('majors.json', g0, (m) => {
    delete m[d];
  });
  run('Major', `${d} missing at launch`, cut, new RegExp(`${d} is missing for 1 of 11`), ['--launch']);
  run('Major', `${d} that main has`, cut, new RegExp(`geology: ${d} was removed`), BASE);
}
run(
  'Major',
  'empty name in a sentence',
  one('majors.json', g0, (m) => {
    m.nameInSentence = ' ';
  }),
  /nameInSentence is empty/,
);
run(
  'Major',
  'unknown field',
  one('majors.json', g0, (m) => {
    m.matLevel = 2;
  }),
  /unknown field, matLevel/,
);
run(
  'Major',
  'test description of 51',
  one('majors.json', g0, (m) => {
    m.testDescription = 'x'.repeat(51);
  }),
  /51 characters; the limit is 50/,
);
run(
  'Major',
  'same interest type twice',
  one('majors.json', g0, (m) => {
    m.interestTypes = ['I', 'I'];
  }),
  /same type twice/,
);
run(
  'Major',
  'listed twice',
  ed('majors.json', (l) => {
    l.push(l.find((m) => m.id === 'italian'));
  }),
  /italian is listed twice/,
);
run(
  'Major',
  'no colleges, not offered within',
  one('majors.json', 'motorsport-engineering', (m) => {
    delete m.usuallyOfferedWithin;
  }),
  /usuallyOfferedWithin was removed/,
  BASE,
);
run(
  'Major',
  'offered within a missing major',
  one('majors.json', 'motorsport-engineering', (m) => {
    m.usuallyOfferedWithin = ['mech-eng'];
  }),
  /“mech-eng”, which doesn’t exist/,
);
run(
  'Major',
  'removed after testers start',
  ed('majors.json', (l) => l.filter((m) => m.id !== 'motorsport-engineering')),
  /motorsport-engineering was removed/,
  ['--base', process.env.DATA ?? 'fixtures', '--testers'],
);
run(
  'Major',
  'group from the wrong source',
  one('majors.json', g0, (m) => {
    m.outcomeGroups.newYorkFed = 'scorecard-geological-sciences';
  }),
  /comes from the other source/,
);
run(
  'Major',
  'small major, growth not decided',
  one('figures/majors.json', 'italian', (f) => {
    f.graduates['2018-19'] = 60;
  }),
  /showGrowth is required/,
);
run(
  'Lists',
  'five interest types',
  ed('interest-types.json', (l) => l.slice(0, 5)),
  /5 types, not 6/,
);
run(
  'Lists',
  'two fields in the same place',
  ed('fields.json', (l) => {
    l[1].order = 1;
  }),
  /1 is listed twice/,
);
run(
  'Lists',
  'pair clashes with a missing pair',
  ed('slider-pairs.json', (l) => {
    l[0].notWith = ['a-to-b'];
  }),
  /“a-to-b”, which doesn’t exist/,
);
run(
  'Guide',
  'published with a gap',
  guide((g) => {
    g.getReady.tips = [];
  }),
  /published, but getReady.tips is empty/,
);
run(
  'Guide',
  'edited after sign-off',
  ed(G, (g) => {
    g.tagline.text = 'Changed';
  }),
  /edited after sign-off/,
);
const NEW_PHOTO = /has a photo or crop that changed after sign-off, so it needs a new sign-off/;
const recrop = one('photos.json', 'U8Zq6oXjAr0', (p) => {
  p.cropCenter.y = 45;
});
run('Sign-off', 'the crop changed', recrop, NEW_PHOTO);
run(
  'Sign-off',
  'another photo',
  one('photos.json', 'U8Zq6oXjAr0', (p) => {
    p.id = 'another0000';
    p.page = 'https://unsplash.com/photos/made-up-another0000';
  }),
  NEW_PHOTO,
);
run('Sign-off', 'another picture under the same ID', () => fs.copyFileSync(path.join(T, 'images/b5wbCTg4vUI.webp'), path.join(T, 'images/U8Zq6oXjAr0.webp')), NEW_PHOTO);
run(
  'Sign-off',
  'a photo that the sign-off never covered',
  ed(G, (g) => {
    delete g.signOff.photo;
  }),
  NEW_PHOTO,
);
run(
  'Sign-off',
  'a typo fix can’t cover a new crop',
  () => {
    recrop();
    ed(G, (g) => {
      g.typoFix = { ...g.signOff };
      delete g.typoFix.photo;
    })();
  },
  NEW_PHOTO,
);
run(
  'Sign-off',
  'a typo fix that claims to cover the photo',
  ed(G, (g) => {
    g.typoFix = { ...g.signOff };
  }),
  /typoFix has an unknown field, photo/,
);
run(
  'Guide',
  'no sign-off',
  ed(G, (g) => {
    delete g.signOff;
  }),
  /published with no sign-off/,
);
run(
  'Guide',
  'signed by Claude',
  ed(G, (g) => {
    g.signOff.name = 'Claude';
  }),
  /Claude can’t sign off/,
);
run(
  'Guide',
  'letter with no proof',
  guide((g) => {
    g.whatItsLike.overview.text += ' More.[b]';
  }),
  /\[b\] has no proof/,
);
run(
  'Guide',
  'missing source',
  guide((g) => {
    g.tagline.proof = [{ source: 'gone', passage: 'x' }];
  }),
  /a source called “gone”/,
);
run(
  'Guide',
  'misspelled figure',
  guide((g) => {
    g.careers.jobs[0].line.text = 'Over {hydrologist: medain pay}.';
  }),
  /\{medain pay\} isn’t a figure/,
);
run(
  'Guide',
  'figure for a job not in the guide',
  guide((g) => {
    g.careers.jobs[0].line.text = 'Over {geological-technician: median pay}.';
  }),
  /isn’t in this guide/,
);
run(
  'Guide',
  'bracket not closed',
  guide((g) => {
    g.careers.jobs[0].line.text = 'Over {hydrologist: median pay.';
  }),
  /curly bracket/,
);
run(
  'Guide',
  'typed pay',
  guide((g) => {
    g.whoItFits.loveIt = ['You want to earn $90,000.'];
  }),
  /typed figure/,
);
run(
  'Guide',
  'straight apostrophe',
  guide((g) => {
    g.whoItFits.thinkTwice = ["You don't like mud."];
  }),
  /straight quote/,
);
run(
  'Guide',
  'long dash',
  guide((g) => {
    g.whoItFits.thinkTwice = ['Long days — outdoors.'];
  }),
  /long dash/,
);
run(
  'Guide',
  'math slider disagrees',
  guide((g) => {
    g.whatItsLike.sliders[1].step = 5;
  }),
  /math slider is 5/,
);
run(
  'Guide',
  'clashing sliders',
  guide((g) => {
    g.whatItsLike.sliders[4].pair = 'on-your-own-to-with-people-all-day';
  }),
  /can’t share a guide/,
);
run(
  'Guide',
  'another type outranks',
  guide((g) => {
    g.whoItFits.interestScores.A.score = 5;
  }),
  /A scores above/,
);
run(
  'Guide',
  'six jobs',
  guide((g) => {
    g.careers.jobs = Array(6)
      .fill(0)
      .map((_, i) => ({ job: 'j' + i }));
  }),
  /two to five/,
);
run(
  'Guide',
  'job that doesn’t exist',
  guide((g) => {
    g.careers.jobs[1].job = 'geologist';
  }),
  /“geologist”, which doesn’t exist/,
);
run(
  'Guide',
  'unapproved job in a live guide',
  guide((g) => {
    g.careers.jobs[1].job = 'geological-technician';
  }),
  /isn’t approved yet/,
);
run(
  'Guide',
  'time written as 9:30',
  guide((g) => {
    g.whatItsLike.dayInTheLife.stops[0].time = '9:30';
  }),
  /look like 9:30 am/,
);
run(
  'Guide',
  'tips for one route only',
  guide((g) => {
    g.getReady.tips[0].for = 'high-school';
  }),
  /none for the community-college route/,
);
run(
  'Guide',
  'file named for no major',
  () => fs.renameSync(path.join(T, 'guides/hydrology.json'), path.join(T, 'guides/hydrologie.json')),
  /“hydrologie”, which doesn’t exist/,
);
run(
  'Job',
  'no license text',
  ed('jobs/hydrologist.json', (j) => {
    delete j.license;
  }),
  /license is missing/,
);
run(
  'Job',
  'two jobs, one BLS code',
  () => {
    ed('jobs/geological-technician.json', (j) => {
      j.blsCode = '19-2043';
    })();
    one('figures/jobs.json', 'geological-technician', (f) => {
      f.blsCode = '19-2043';
    })();
  },
  /same BLS code as/,
);
run(
  'Job',
  'edited after sign-off',
  ed('jobs/hydrologist.json', (j) => {
    j.description.text = 'New.[a]';
  }),
  /edited after sign-off/,
);
run(
  'Job',
  'new employer name from BLS',
  one('figures/jobs.json', 'hydrologist', (f) => {
    f.whoHires[0].employer = 'Utilities';
  }),
  /“Utilities” has no plain name/,
);
run(
  'Job',
  'pay range with one end',
  one('figures/jobs.json', 'hydrologist', (f) => {
    delete f.pay.low;
  }),
  /only one end/,
);
run(
  'Job',
  'wider group with a pay range',
  one('figures/jobs.json', 'tour-guide', (f) => {
    Object.assign(f.pay, { low: { amount: 30000 }, high: { amount: 50000 } });
  }),
  /part of a wider group, so it can’t have a pay range or employers/,
);
run(
  'Job',
  'wider group with employers',
  one('figures/jobs.json', 'tour-guide', (f) => {
    f.whoHires = [{ employer: 'Made-up oil and gas companies', share: 20 }];
  }),
  /part of a wider group, so it can’t have a pay range or employers/,
);
run(
  'Job',
  'rating word BLS doesn’t use',
  one('figures/jobs.json', 'hydrologist', (f) => {
    f.aiRating = 'Medium';
  }),
  /can’t be "Medium"/,
);
run(
  'Job',
  'degree with no plain name',
  one('figures/jobs.json', 'hydrologist', (f) => {
    f.degreeToStart = 'Master’s degree';
  }),
  /no plain name in app-text/,
);
const LK = 'figures/major-colleges/hydrology.json'; // three colleges: 141, 7 and withheld
run(
  'College',
  'withheld count typed as 0',
  ed(LK, (l) => {
    l.colleges[2].graduates = 0;
  }),
  /above 0, or "withheld"/,
);
run(
  'College',
  'banner and list disagree',
  one('figures/majors.json', 'hydrology', (f) => {
    f.colleges = 4;
  }),
  /banner says 4 colleges, but the list has 3/,
);
run(
  'College',
  'graduates don’t add up',
  ed(LK, (l) => {
    l.colleges[0].graduates = 140;
  }),
  /adds up to 147/,
);
run(
  'College',
  'missing college',
  ed(LK, (l) => {
    l.colleges[0].college = '999009';
  }),
  /“999009”, which doesn’t exist/,
);
run(
  'College',
  'an admission rate in other words',
  ed('figures/colleges.json', (c) => {
    c.colleges[0].admissionRate = 'low';
  }),
  /isn’t a rate from 0 to 100/,
);
run(
  'Closed',
  'a college with no source',
  ed('closed-colleges.json', (l) => {
    l[0].sources = [];
  }),
  /sources is empty/,
);
run(
  'Closed',
  'a closing date in words',
  ed('closed-colleges.json', (l) => {
    l[0].closed = 'May 2026';
  }),
  /isn’t a full date, or a year and month/,
);
run(
  'Closed',
  'a college that closes much later',
  ed('closed-colleges.json', (l) => {
    l[0].closed = '2099-05';
  }),
  /Add it in its last month/,
);
run(
  'Address',
  'neither a link nor "none"',
  ed('college-websites.json', (l) => {
    l[0].website = 'www.example.edu';
  }),
  /isn’t a full link or "none"/,
);
run(
  'Address',
  'a corrected address with no source',
  ed('college-websites.json', (l) => {
    l[0].sources = [];
  }),
  /sources is empty/,
);
run('Address', 'a college listed twice', ed('college-websites.json', (l) => [...l, l[0]]), /999001 is listed twice/);
run('Address', 'the list is missing', () => fs.rmSync(path.join(T, 'college-websites.json')), /college-websites.json: the file is missing/);
run('Closed', 'the list is missing', () => fs.rmSync(path.join(T, 'closed-colleges.json')), /closed-colleges.json: the file is missing/);
run(
  'College',
  'no map position',
  ed('figures/colleges.json', (c) => {
    delete c.colleges[0].position;
  }),
  /position is missing/,
);
run(
  'Outcome',
  'figures for an unapproved group',
  ed('figures/outcome-groups.json', (f) => {
    f.newYorkFed.push({ id: 'nyfed-geography', unemployment: 4 });
  }),
  /“nyfed-geography”/,
);
run(
  'Outcome',
  'pay with no years',
  ed('figures/outcome-groups.json', (f) => {
    delete f.collegeScorecard[0].pay.yearsAfter;
  }),
  /yearsAfter is missing/,
);
run(
  'Outcome',
  'comparison from another table',
  ed('figures/comparisons.json', (c) => {
    c.allRecentGraduates.source = 'bls-pay';
  }),
  /same table as the majors/,
);
run(
  'Photo',
  'two photos for one major',
  ed('photos.json', (l) => {
    l[1].subject = 'major-geology';
  }),
  /major-geology is listed twice/,
);
run(
  'Photo',
  'page is another photo’s',
  ed('photos.json', (l) => {
    l[0].page = l[1].page;
  }),
  /isn’t this photo’s Unsplash page/,
);
run(
  'Photo',
  'a field photo with no approval date',
  ed('photos.json', (l) => {
    delete l.find((p) => p.subject === 'field-SCI').approved;
  }),
  /madeupfiel0: approved is missing/,
);
run(
  'Photo',
  'a field photo missing at launch',
  ed('photos.json', (l) => l.filter((p) => p.subject !== 'field-HUM')),
  /field-HUM before launch/,
  ['--launch'],
);
run(
  'Quote',
  'over 120 characters',
  ed('quotes.json', (l) => {
    l[0].words = 'a'.repeat(121);
  }),
  /121 characters; the limit is 120/,
);
run(
  'Quote',
  'source isn’t an original',
  ed('quotes.json', (l) => {
    l[0].proof.source = 'example-association';
  }),
  /isn’t marked as an original/,
);
run(
  'Source',
  'says nothing about what it covers',
  ed('sources/example-association.json', (s) => {
    delete s.covers;
  }),
  /covers is missing/,
);
run(
  'Source',
  'same page saved twice',
  () => W('sources/copy.json', { ...J('sources/example-association.json'), link: 'https://www.example.org/one/#top' }),
  /same page as/,
);
run(
  'Source',
  'data source with no file name',
  ed('figures/sources.json', (l) => {
    delete l[1].fileName;
  }),
  /file name or an API address/,
);
run(
  'App text',
  'an AI answer missing',
  ed('app-text.json', (l) => l.filter((a) => a.id !== 'aiNext.tooSoon')),
  /aiNext.tooSoon is missing/,
);
run(
  'App text',
  'spot nothing fills in',
  one('app-text.json', 'picks.times', (a) => {
    a.text = 'Picked {nubmer} times';
  }),
  /\{nubmer\}/,
);
run(
  'App text',
  'phone version on Carotte text',
  one('app-text.json', 'share.copy', (a) => {
    a.phone = 'Copy';
  }),
  /Carotte can’t use “phone”/,
);
run(
  'App text',
  'version for one on Carotte text is fine',
  one('app-text.json', 'browse.testNumber', (a) => {
    a.one = 'Test 1';
  }),
  /^0 to fix/,
  [],
  '0 to fix',
);
run(
  'App text',
  'version for one with a wrong fill-in',
  one('app-text.json', 'schools.graduates', (a) => {
    a.one = '{nubmer} graduate in this major';
  }),
  /Carotte can’t fill in \{nubmer\}/,
);
const PG = 'pages/home.json';
run('Pages', 'a page has no file', () => fs.rmSync(path.join(T, 'pages/test.json')), /pages\/test.json: the file is missing/);
run(
  'Pages',
  'a file that isn’t a page',
  () => fs.copyFileSync(path.join(T, PG), path.join(T, 'pages/hoem.json')),
  /isn’t one of the pages/,
);
run(
  'Pages',
  'the same ID twice',
  ed(PG, (p) => {
    p.text[1].id = p.text[2].id;
  }),
  /is listed twice/,
);
run(
  'Pages',
  'a misspelled fill-in',
  ed('pages/major.json', (p) => {
    p.text.find((e) => e.id === 'fitTitle').text = 'Is {mjaor} a good fit for you?';
  }),
  /nothing on this page fills in \{mjaor\}/,
);
run(
  'Pages',
  'another page’s fill-in',
  ed(PG, (p) => {
    p.text.find((e) => e.id === 'saved').text = 'Typical first-year courses: {courses}.';
  }),
  /nothing on this page fills in \{courses\}/,
);
run(
  'Pages',
  'an arrow in the text',
  ed('pages/test.json', (p) => {
    p.text.find((e) => e.id === 'keys').text = 'Keys: A or ←, B or →.';
  }),
  /pages\/test.json keys/,
);
run(
  'Pages',
  'a source marker with no source',
  ed('pages/major.json', (p) => {
    delete p.text.find((e) => e.id === 'fitIntro').proof;
  }),
  /\[a\] has no proof/,
);
run(
  'Photo',
  'two crop centers',
  ed('photos.json', (l) => {
    l[0].cropCenters = { desktop: l[0].cropCenter, phone: l[0].cropCenter };
  }),
  /cropCenters/,
);
run(
  'How it',
  'typed count of majors',
  ed('how-it-works.json', (h) => {
    h.sections[0].text[0].paragraph = 'All 290 majors.';
  }),
  /typed count of majors/,
);
run(
  'How it',
  'screenshot missing at launch',
  () => fs.rmSync(path.join(T, 'images/how-test-phone.webp')),
  /no image called how-test-phone/,
  ['--launch'],
);
run(
  'Limits',
  'limit typed as text',
  ed('character-limits.json', (l) => {
    l[2].limit = '50';
  }),
  /limit/,
);
run(
  'Guide',
  'typed pay in a related-major reason',
  guide((g) => {
    g.relatedMajors[0].reason = 'It pays 20% more.';
  }),
  /typed figure/,
);
run(
  'How it',
  'straight apostrophe',
  ed('how-it-works.json', (h) => {
    h.faqs[0].text = [{ paragraph: "It's a start." }];
  }),
  /straight quote/,
);
run(
  'Limits',
  'a limit not decided at launch',
  ed('character-limits.json', (l) => {
    l[2].status = 'proposed';
  }),
  /isn’t decided yet/,
  ['--launch'],
);
// Every saved limit has to stop the build, so a row with a mistyped field can't go unnoticed. The feedback form keeps its own two.
const LIMITS = JSON.parse(fs.readFileSync(path.join(process.env.DATA ?? 'fixtures', 'character-limits.json'), 'utf8')).filter((l) => !l.field.startsWith('feedback.'));
const HOME = { major: 'majors.json', quote: 'quotes.json', sliderPair: 'slider-pairs.json', job: 'jobs/hydrologist.json', guide: G };
const letters = (v) => [...v.replace(/\[[a-z]\]/g, '').replace(/^Made-up [a-z -]+\. /, '')].length;
// Finds the first place a field shows in, and changes it
const first = (o, [k, ...rest], fn) => {
  if (Array.isArray(o)) return first(o.find((x) => x[k] !== undefined), [k, ...rest], fn);
  const key = k === '*' ? Object.keys(o)[0] : k;
  if (rest.length) first(o[key], rest, fn);
  else o[key] = fn(o[key]);
};
const change = (field, fn) => {
  const [kind, ...steps] = field.split('.');
  ed(HOME[kind], (o) => first(o, steps, fn))();
  if (kind === 'guide' || kind === 'job') sign(HOME[kind]);
};
const longer = (v, n) => {
  if (Array.isArray(v)) return [...v.slice(0, -1), longer(v.at(-1), n)];
  if (typeof v !== 'string') return { ...v, text: longer(v.text, n) };
  return v + 'x'.repeat(Math.max(0, n - letters(v)));
};
const BY_SCHEMA = ['guide.whatItsLike.sliders', 'guide.careers.jobs', 'guide.careers.beforeFirstJob'];
const short = (f) => f.replace(/^guide\.(whatItsLike|whoItFits|careers|getReady)\./, '');
// A guide without the samples' mark is held to the fewest
const real = (g) => {
  g.getReady.tips[1].for = 'both';
  return JSON.parse(JSON.stringify(g).replaceAll('Made-up ', ''));
};
for (const { field, limit } of LIMITS.filter((l) => l.limit !== 'none'))
  run('Limits', `${short(field)} one over`, () => change(field, (v) => longer(v, limit + 1)), new RegExp(`is ${limit + 1} characters; the limit is ${limit}$`));
for (const { field, most } of LIMITS.filter((l) => l.most && !BY_SCHEMA.includes(l.field)))
  run(
    'Limits',
    `${short(field)}, too many`,
    () => {
      const others = J('majors.json').map((m) => m.id);
      change(field, (v) =>
        Array.from({ length: most + 1 }, (_, i) =>
          field === 'guide.relatedMajors'
            ? { ...v[0], major: others.filter((x) => x !== g0)[i] }
            : field === 'guide.getReady.tips'
              ? { ...v[1], for: 'high-school' }
              : field === 'major.usuallyOfferedWithin'
                ? others[i]
                : (v[i] ?? v[0]),
        ).concat(field === 'guide.getReady.tips' ? J(G).getReady.tips[0] : []),
      );
    },
    new RegExp(`has ${most + 1}; the most is ${most}$`),
  );
for (const { field, fewest } of LIMITS.filter((l) => l.fewest > 1 && !BY_SCHEMA.includes(l.field)))
  run(
    'Limits',
    `${short(field)}, too few`,
    () => {
      ed(G, real)();
      change(field, (v) => (field === 'guide.getReady.tips' ? v.slice(0, 2) : v.slice(0, fewest - 1)));
    },
    new RegExp(`is published, but .* has ${fewest - 1}; the fewest is ${fewest}$`),
  );
run('Files', 'a file isn’t a list', () => W('quotes.json', {}), /has to be a list/);
run(
  'Major',
  'under the wrong field',
  one('majors.json', g0, (m) => {
    m.field = 'GEO';
  }),
  /can’t be "GEO"/,
);
console.log('\nThese should only warn');
const V = [[], 'WARN'];
run(
  'Closed',
  'an ID that belongs to another college',
  ed('closed-colleges.json', (l) => {
    l[0].id = '999002';
  }),
  /Check the ID/,
  ...V,
);
run('Limits', 'every field right at its limit', () => LIMITS.filter((l) => l.limit !== 'none').forEach((l) => change(l.field, (v) => longer(v, l.limit))), /./, ...V);
const address = (fn) =>
  ed('college-websites.json', (l) => {
    fn(l[0]);
  });
run('Address', 'an ID that belongs to another college', address((c) => (c.id = '999002')), /Check the ID/, ...V);
// The yearly update saves nothing if the check stops, so a college that has left the government's list can only warn
run('Address', 'a college that left the government’s list', address((c) => (c.id = '999999')), /isn’t in the government’s list/, ...V);
run('Address', 'the government has the right one now', address((c) => (c.website = 'https://www.example.edu')), /has the same address/, ...V);
run(
  'Address',
  'a college that has closed',
  address((c) => Object.assign(c, { id: '999003', name: 'Example Closed College', website: 'none' })),
  /is closed, so its name has no link/,
  ...V,
);
run(
  'Pages',
  'words that are already in App text',
  ed(PG, (p) => {
    p.text.find((e) => e.id === 'start').text = 'Take the test';
  }),
  /same words are in app-text.json common.takeTest/,
  ...V,
);
run(
  'Guide',
  'yearly data flips the AI answer',
  ed('figures/jobs.json', (l) => {
    l.forEach((f) => {
      f.growth = -6;
      f.aiRating = 'High';
    });
  }),
  /now says “might”, so it’s hidden/,
  ...V,
);
run(
  'Major',
  'removed before testers',
  ed('majors.json', (l) => l.filter((m) => m.id !== 'motorsport-engineering')),
  /motorsport-engineering was removed/,
  ['--base', process.env.DATA ?? 'fixtures'],
  'WARN',
);
run(
  'Major',
  'two majors share a code',
  one('majors.json', 'italian', (m) => {
    m.federalCodes.codes2020 = ['99.0000'];
  }),
  /same federal codes/,
  ...V,
);
run(
  'Guide',
  'links to a switched-off major',
  one('majors.json', 'hydrology', (m) => {
    m.inTheTest = false;
  }),
  /switched off/,
  ...V,
);
run(
  'Source',
  'nothing uses it',
  () => W('sources/spare.json', { ...J('sources/example-association.json'), link: 'https://example.org/two' }),
  /nothing uses it/,
  ...V,
);
run(
  'Source',
  'last checked two years ago',
  ed('sources/example-association.json', (s) => {
    s.lastChecked = '2024-12-01';
  }),
  /over a year ago/,
  ...V,
);
run(
  'App text',
  'no version for one',
  one('app-text.json', 'picks.times', (a) => {
    delete a.one;
  }),
  /no version for one/,
  ...V,
);
run(
  'Guide',
  'sentence of 25 words',
  guide((g) => {
    const o = g.whatItsLike.overview;
    o.text = Array(26).fill('word').join(' ') + '.' + Object.keys(o.proof).map((k) => `[${k}]`).join('');
  }),
  /25 words or more/,
  ...V,
);
console.log('\nThese should only be listed as missing');
const L = [[], 'MISSING'];
for (const f of ['employer-names', 'official-sources', 'photos', 'quotes', 'figures/comparisons'])
  run(
    'Files',
    `${f} not there yet`,
    () => (
      f === 'employer-names'
        ? W(
            'figures/jobs.json',
            J('figures/jobs.json').map(({ whoHires, sources: { whoHires: x, ...sources }, ...r }) => ({ ...r, sources })),
          )
        : 0,
      fs.rmSync(path.join(T, f + '.json'))
    ),
    new RegExp(`${f}.json: the file is missing`),
    ...L,
  );
for (const d of ['nameInSentence', 'federalCodes', 'outcomeGroups'])
  run(
    'Major',
    `${d} not there yet`,
    one('majors.json', g0, (m) => {
      delete m[d];
    }),
    new RegExp(`${d} is missing for 1 of 11`),
    ...L,
  );
run(
  'Major',
  'offered within, not there yet',
  one('majors.json', 'motorsport-engineering', (m) => {
    delete m.usuallyOfferedWithin;
  }),
  /usuallyOfferedWithin.* is missing for 1 of 11/,
  ...L,
);
run(
  'How it',
  'a screenshot not there yet',
  () => fs.rmSync(path.join(T, 'images/how-test-phone.webp')),
  /no image called how-test-phone/,
  ...L,
);
// The starting point: only what the starter folder holds, plus the majors without their later details
run(
  'Start',
  'only the approved files',
  () => {
    for (const f of [
      'guides',
      'jobs',
      'figures',
      'images',
      'photos.json',
      'quotes.json',
      'employer-names.json',
      'outcome-groups.json',
      'official-sources.json',
      'sources/example-association.json',
      'sources/example-interview.json',
    ])
      fs.rmSync(path.join(T, f), { recursive: true });
    W(
      'majors.json',
      J('majors.json').map(({ nameInSentence, federalCodes, outcomeGroups, usuallyOfferedWithin, showGrowth, ...m }) => m),
    );
  },
  /federalCodes is missing for 11 of 11/,
  ...L,
);
run(
  'Start',
  'before stage 1 makes the majors',
  () => {
    for (const f of [
      'guides',
      'jobs',
      'figures',
      'images',
      'majors.json',
      'photos.json',
      'quotes.json',
      'employer-names.json',
      'outcome-groups.json',
      'official-sources.json',
      'sources/example-association.json',
      'sources/example-interview.json',
    ])
      fs.rmSync(path.join(T, f), { recursive: true });
  },
  /majors.json: the file is missing/,
  ...L,
);
process.exitCode = bad ? 1 : 0;
console.log(`\n${good} of ${n} came out right, ${bad} didn’t`);
