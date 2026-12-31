// Checks everything in data/ against the schema. Run it before every build: Astro alone doesn't stop on a missing record or a repeated ID.
//   node scripts/check.ts                      check everything; exits 1 if anything has to be fixed
//   --guide geology                            report on one guide: what to fix, what's still to write, what to look at
//   --changed majors.json,guides/geology.json  show warnings only for these files
//   --base <folder> [--testers]                compare with main's data. Losing a file or detail that main has stops the build.
//                                              Losing a major warns, and with --testers it stops the build too
//   --missing                                  name every major that a missing detail affects, not only the first few
//   --launch                                   the extra checks before launch. Anything still missing stops the build
//   --fingerprint guides/geology.json          print the version a reviewer signs
//   --photo-fingerprint geology                print the code for the major's own photo, which goes in the sign-off as “photo”
//   --data <folder>, --carotte <file>          use other locations
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import * as S from '../schema/shared.ts';
import * as M from '../schema/major.ts';
import { guide } from '../schema/guide.ts';
import * as J from '../schema/job.ts';
import * as C from '../schema/college.ts';
import * as P from '../schema/media.ts';
import * as X from '../schema/text.ts';
import { page, PAGES } from '../schema/pages.ts';
import { aiAnswer } from '../schema/ai-answer.ts';
const arg = (n: string) => {
    const i = process.argv.indexOf('--' + n);
    return i < 0 ? undefined : (process.argv[i + 1] ?? true);
  },
  has = (n: string) => process.argv.includes('--' + n);
const dir = String(arg('data') ?? 'data'),
  stops: string[] = [],
  warns: string[] = [],
  missing: string[] = [],
  gaps: Record<string, string[]> = {};
const stop = (w: string, m: string) => stops.push(`${w}: ${m}`),
  warn = (w: string, m: string) => warns.push(`${w}: ${m}`),
  miss = (w: string, m: string) => (has('launch') ? stops : missing).push(`${w}: ${m}`);
// Files that a later stage supplies. Until launch, they're listed as missing. Every other file has to be there from the start.
const LATER = new Set([
  'majors.json',
  'employer-names.json',
  'outcome-groups.json',
  'official-sources.json',
  'photos.json',
  'quotes.json',
  'figures/majors.json',
  'figures/jobs.json',
  'figures/colleges.json',
  'figures/comparisons.json',
  'figures/outcome-groups.json',
  'figures/sources.json',
]);
// What main has now, so nothing that's already filled in can be lost
const base = arg('base') ? String(arg('base')) : undefined,
  inBase = (f: string) => !!base && fs.existsSync(path.join(base, f)),
  baseRead = (f: string) => (inBase(f) ? JSON.parse(fs.readFileSync(path.join(base!, f), 'utf8')) : undefined);
const read = (f: string) => {
  try {
    const v = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (LATER.has(f) && Array.isArray(v) && !v.length && baseRead(f)?.length) stop(f, 'is empty now, but main has it filled in');
    return v;
  } catch (e: any) {
    if (e.code !== 'ENOENT') stop(f, 'isn’t readable JSON');
    else if (!LATER.has(f)) stop(f, 'the file is missing');
    else if (inBase(f)) stop(f, 'was removed, but main has it');
    else miss(f, 'the file is missing');
  }
};
const names = (d: string) =>
  fs.existsSync(path.join(dir, d))
    ? fs
        .readdirSync(path.join(dir, d))
        .filter((f) => f.endsWith('.json'))
        .map((f) => f.slice(0, -5))
    : [];
const at = (o: any, p: any[]) => p.reduce((a, k) => a?.[k], o);
const say = (i: any, o: any) => {
  const v = at(o, i.path);
  if (i.code === 'unrecognized_keys') return `has an unknown field, ${i.keys.join(', ')}`;
  if (v === undefined) return 'is missing';
  if (i.code === 'invalid_value' && /^Invalid/.test(i.message)) return `can’t be "${v}"`;
  if (i.code === 'too_small' && Array.isArray(v) && !v.length) return 'is empty';
  if (i.code === 'invalid_type') return `has to be a ${i.expected}`;
  return i.message;
};
const test = (w: string, schema: any, v: any) => {
  if (v === undefined) return false;
  const r = schema.safeParse(v);
  if (!r.success) r.error.issues.forEach((i: any) => stop(w, `${i.path.join('.') || 'record'} ${say(i, v)}`));
  return r.success;
};
const list = (f: string, schema: any) => {
  const v = read(f);
  if (v === undefined) return [];
  if (!Array.isArray(v)) {
    stop(f, 'has to be a list');
    return [];
  }
  v.forEach((x, i) => test(`${f} ${x?.id ?? x?.blsName ?? i + 1}`, schema, x));
  dup(f, v.map((x) => x?.id ?? x?.blsName).filter(Boolean));
  return v;
};
const dup = (w: string, a: any[]) => [...new Set(a.filter((x, i) => a.indexOf(x) !== i))].forEach((x) => stop(w, `${x} is listed twice`));
const folder = (d: string, schema?: any) =>
  Object.fromEntries(
    names(d)
      .map((n) => {
        const v = read(`${d}/${n}.json`);
        if (!S.id.safeParse(n).success) stop(`${d}/${n}.json`, 'the file name isn’t a valid ID');
        if (schema) test(`${d}/${n}.json`, schema, v);
        return [n, v];
      })
      .filter((x) => x[1]),
  );
export const fingerprint = (o: any) => {
  const { status, lastChecked, signOff, typoFix, reviewerNotes, ...rest } = o;
  return createHash('sha256').update(JSON.stringify(rest)).digest('hex').slice(0, 12);
};
if (arg('fingerprint')) {
  console.log(fingerprint(read(String(arg('fingerprint')))));
  process.exit();
}

/** Changes when a major's own photo, its crop center or the picture itself does. Undefined if it has no photo. */
const photoFingerprint = (id: string, photos: any[]) => {
  const p = photos.find((x) => x.subject === `major-${id}`);
  if (!p) return undefined;
  const picture = path.join(dir, 'images', p.id + '.webp');
  const hash = createHash('sha256').update(JSON.stringify([p.id, p.cropCenter?.x, p.cropCenter?.y]));
  if (fs.existsSync(picture)) hash.update(fs.readFileSync(picture));
  return hash.digest('hex').slice(0, 12);
};
if (arg('photo-fingerprint')) {
  console.log(photoFingerprint(String(arg('photo-fingerprint')), read('photos.json') ?? []) ?? 'This major has no photo of its own');
  process.exit();
}

// Carotte's own words, read from its source so there's no second copy to keep in step
const carotteFile = String(arg('carotte') ?? 'packages/carotte/components/src/text.jsx'),
  carotte: Record<string, string> = {};
if (!fs.existsSync(carotteFile)) stop(carotteFile, 'Carotte’s texts aren’t here; use --carotte');
else
  for (const m of fs
    .readFileSync(carotteFile, 'utf8')
    .split('const own')[0]
    .matchAll(/^\s+'([\w.]+)': (?:\{ text: )?'((?:\\'|[^'])*)'(?:,$|, one: )/gm))
    carotte[m[1]] = m[2].replace(/\\'/g, "'");

// 1. Each file by itself
const majors = list('majors.json', M.majorFile),
  majorFig = list('figures/majors.json', M.majorFigures),
  fields = list('fields.json', M.field),
  types = list('interest-types.json', M.interestType),
  pairs = list('slider-pairs.json', M.sliderPair);
const jobs = folder('jobs', J.job),
  jobFig = list('figures/jobs.json', J.jobFigures),
  employers = list('employer-names.json', J.employerName),
  comparisons = read('figures/comparisons.json');
test('figures/comparisons.json', J.comparisons, comparisons);
const collegeFile = read('figures/colleges.json'),
  colleges = collegeFile ?? { colleges: [] };
test('figures/colleges.json', C.colleges, collegeFile);
const closed = list('closed-colleges.json', C.closedCollege);
const websites = list('college-websites.json', C.collegeWebsite);
const links = folder('figures/major-colleges', C.majorColleges);
const groups = list('outcome-groups.json', C.outcomeGroup),
  groupFile = read('figures/outcome-groups.json'),
  groupFig = groupFile ?? { collegeScorecard: [], newYorkFed: [] };
test('figures/outcome-groups.json', C.outcomeFigures, groupFile);
const photos = list('photos.json', P.photo),
  quotes = list('quotes.json', P.quote),
  sources = folder('sources', P.source),
  dataSources = list('figures/sources.json', P.dataSource);
list('official-sources.json', P.officialSource);
const appText = list('app-text.json', X.appText),
  howFile = read('how-it-works.json'),
  how = howFile ?? { sections: [], faqs: [] };
test('how-it-works.json', X.howItWorks, howFile);
list('reviewers.json', S.reviewer);
const pageText = folder('pages', page);
Object.keys(PAGES)
  .filter((n) => !fs.existsSync(path.join(dir, `pages/${n}.json`)))
  .forEach((n) => stop(`pages/${n}.json`, 'the file is missing'));
Object.keys(pageText)
  .filter((n) => !PAGES[n])
  .forEach((n) => stop(`pages/${n}.json`, 'isn’t one of the pages'));
const limits = list('character-limits.json', X.characterLimit);
const guides = folder('guides');
for (const [n, g] of Object.entries<any>(guides)) {
  const r = guide.safeParse(g);
  gaps[n] = [];
  if (!r.success)
    for (const i of r.error.issues as any[]) {
      const v = at(g, i.path),
        m = `${i.path.join('.') || 'record'} ${say(i, g)}`;
      (v === undefined || i.message === 'is empty' || (i.code === 'too_small' && Array.isArray(v))
        ? gaps[n]
        : ({ push: (x: string) => stop(`guides/${n}.json`, x) } as any)
      ).push(m);
    }
}
// Details of a major that a later stage supplies
const some = (l: string[]) => (has('missing') || l.length <= 5 ? l.join(', ') : `${l.slice(0, 5).join(', ')} and ${l.length - 5} more`);
const lacks = (detail: string, l: string[]) => {
  if (l.length) miss('majors.json', `${detail} is missing for ${l.length} of ${majors.length} majors: ${some(l)}`);
};
const baseMajors = Object.fromEntries((baseRead('majors.json') ?? []).map((m: any) => [m.id, m]));
for (const d of M.LATER_DETAILS) {
  const without = majors.filter((m) => m[d] === undefined).map((m) => m.id),
    lost = without.filter((x) => baseMajors[x]?.[d] !== undefined);
  lost.forEach((x) => stop(`majors.json ${x}`, `${d} was removed, but main has it`));
  lacks(
    d,
    without.filter((x) => !lost.includes(x)),
  );
}

// 2. Between files. Only runs on files that are fine by themselves, so one mistake gives one message.
const first = [...stops]; // what has to be fixed before these can run
if (!first.length) {
  const by = (a: any[]) => Object.fromEntries(a.map((x) => [x.id, x])),
    mj = by(majors),
    mf = by(majorFig),
    jf = by(jobFig),
    gr = by(groups),
    ds = by(dataSources),
    src: any = { ...sources, ...ds };
  const need = (w: string, what: string, ok: any, x: string) => {
    if (!ok) stop(w, `points to ${what} “${x}”, which doesn’t exist`);
    return !!ok;
  };
  // sources: find every one that anything points to
  const used = new Set<string>();
  const walk = (w: string, o: any, k = '') => {
    if (typeof o === 'string') {
      if (k === 'source') {
        used.add(o);
        need(w, 'a source called', src[o], o);
      }
    } else if (o && typeof o === 'object')
      for (const [q, v] of Object.entries(o))
        q === 'sources' && v && !Array.isArray(v)
          ? Object.values<any>(v as any).forEach((s) => {
              if (typeof s === 'string') {
                used.add(s);
                need(w, 'a source called', src[s], s);
              }
            })
          : walk(w, v, Array.isArray(o) ? k : q);
  };
  Object.entries({
    'quotes.json': quotes,
    'app-text.json': appText,
    'how-it-works.json': how,
    'figures/majors.json': majorFig,
    'figures/jobs.json': jobFig,
    'figures/colleges.json': { sources: colleges.sources },
    'figures/outcome-groups.json': { sources: groupFig.sources },
    'figures/comparisons.json': comparisons,
  }).forEach(([w, o]) => walk(w, o));
  for (const [d, o] of [
    ['guides', guides],
    ['jobs', jobs],
    ['figures/major-colleges', links],
    ['pages', pageText],
  ] as any)
    for (const [n, v] of Object.entries(o)) walk(`${d}/${n}.json`, v);
  Object.keys(sources)
    .filter((k) => ds[k])
    .forEach((k) => stop(`sources/${k}.json`, 'has the same ID as a data source'));
  const clean = (l: string) =>
    l
      .replace(/^https?:\/\/(www\.)?/, '')
      .replace(/#.*$/, '')
      .replace(/\/$/, '');
  const pages = Object.entries<any>(sources).map(([k, s]) => [clean(s.link), k]);
  pages.forEach(([l, k], i) => {
    const first = pages.findIndex((p) => p[0] === l);
    if (first !== i) stop(`sources/${k}.json`, `is the same page as ${pages[first][1]}`);
  });
  for (const [k, s] of Object.entries<any>(sources)) {
    if (!used.has(k)) warn(`sources/${k}.json`, 'nothing uses it');
    if (s.kind === 'news') warn(`sources/${k}.json`, 'is news; use it only if nothing better covers this');
    if (Date.now() - +new Date(s.lastChecked) > 366 * 864e5) warn(`sources/${k}.json`, 'was last checked over a year ago');
  }
  // lists
  if (fields.length !== 10) stop('fields.json', `has ${fields.length} fields, not 10`);
  dup(
    'fields.json order',
    fields.map((f) => f.order),
  );
  if (types.length !== 6) stop('interest-types.json', `has ${types.length} types, not 6`);
  const pairIds = pairs.map((p) => p.id);
  pairs.forEach((p) => p.notWith?.forEach((x: string) => need(`slider-pairs.json ${p.id}`, 'a pair called', pairIds.includes(x), x)));
  // majors
  const codes: any = {},
    noColleges: string[] = [];
  for (const m of majors) {
    const w = `majors.json ${m.id}`,
      f = mf[m.id];
    if (majorFig.length && !f && !m.usuallyOfferedWithin) {
      if (baseMajors[m.id]?.usuallyOfferedWithin) stop(w, 'usuallyOfferedWithin was removed, but main has it');
      else noColleges.push(m.id);
    }
    (m.usuallyOfferedWithin ?? []).forEach((x: string) => {
      if (need(w, 'a major called', mj[x], x) && majorFig.length && !mf[x])
        stop(w, `is offered within ${x}, but no colleges report that either`);
    });
    if (f && f.graduates['2018-19'] < 100 && m.showGrowth === undefined)
      stop(w, 'had under 100 graduates in 2018–19, so showGrowth is required');
    for (const [k, from] of [
      ['collegeScorecard', 'college-scorecard'],
      ['newYorkFed', 'new-york-fed'],
    ]) {
      const x = m.outcomeGroups?.[k];
      if (x && x !== 'none' && need(w, 'an outcome group called', gr[x], x) && gr[x].from !== from)
        stop(w, `has ${x} under ${k}, but it comes from the other source`);
    }
    const key = JSON.stringify(m.federalCodes?.codes2020);
    if (key && codes[key]) warn(w, `has the same federal codes as ${codes[key]}`);
    if (key) codes[key] = m.id;
    const l = links[m.id];
    if (!f !== !l) stop(w, f ? 'has banner figures but no college list' : 'has a college list but no banner figures');
    if (f && l) {
      if (l.colleges.length !== f.colleges) stop(w, `the banner says ${f.colleges} colleges, but the list has ${l.colleges.length}`);
      const sum = l.colleges.reduce((a: number, c: any) => a + (c.graduates === 'withheld' ? 0 : c.graduates), 0),
        last = f.graduates['2023-24'];
      if (sum !== last) stop(w, `the banner says ${last} graduates, but the list adds up to ${sum}`);
    }
  }
  lacks('usuallyOfferedWithin, which a major needs when no colleges report it,', noColleges);
  majorFig.forEach((f) => need('figures/majors.json', 'a major called', mj[f.id], f.id));
  const cs = new Set(colleges.colleges.map((c: any) => c.id));
  dup(
    'figures/colleges.json',
    colleges.colleges.map((c: any) => c.id),
  );
  // A college on this list says “No longer open”, so one that's only planning to close has to wait
  const soon = new Date(Date.now() + 31 * 864e5).toISOString();
  for (const c of closed) {
    if (c.closed > soon) stop(`closed-colleges.json ${c.id}`, `closes on ${c.closed}. Add it in its last month, because its pages will say “No longer open” right away`);
    const known = colleges.colleges.find((x: any) => x.id === c.id);
    if (known && known.name !== c.name) warn(`closed-colleges.json ${c.id}`, `is called ${c.name} here, but ${known.name} in the government’s list. Check the ID`);
  }
  // These only warn. A college can leave the government's list, and that mustn't stop the yearly update.
  for (const w of websites) {
    const where = `college-websites.json ${w.id}`;
    const known = colleges.colleges.find((x: any) => x.id === w.id);
    if (!known) {
      if (collegeFile) warn(where, `isn’t in the government’s list. Check the ID, or remove it if ${w.name} has left the list`);
    } else if (known.name !== w.name) warn(where, `is called ${w.name} here, but ${known.name} in the government’s list. Check the ID`);
    else if (!known.stillOpen || closed.some((c) => c.id === w.id)) warn(where, `${w.name} is closed, so its name has no link. Remove it from this list`);
    else if ((known.website ?? 'none') === w.website) warn(where, `the government’s list has the same address for ${w.name} now. Remove it from this list`);
  }
  for (const [n, l] of Object.entries<any>(links)) {
    const w = `figures/major-colleges/${n}.json`;
    need(w, 'a major called', mj[n], n);
    dup(
      w,
      l.colleges.map((c: any) => c.college),
    );
    l.colleges.forEach((c: any) => need(w, 'a college', cs.has(c.college), c.college));
  }
  [...groupFig.collegeScorecard, ...groupFig.newYorkFed].forEach((g: any) =>
    need('figures/outcome-groups.json', 'a group called', gr[g.id], g.id),
  );
  if (comparisons && groupFile && comparisons.allRecentGraduates.source !== groupFig.sources.newYorkFed)
    stop('figures/comparisons.json', 'all recent graduates has to come from the same table as the majors');
  // jobs and marked spots
  const plain = new Set(employers.map((e) => e.blsName)),
    appIds = new Set(appText.map((a) => a.id)),
    degreeId = (d: string) =>
      'degree.' +
      d
        .toLowerCase()
        .replace(/['’]/g, '')
        .replace(/[^a-z]+(.)/g, (_, c) => c.toUpperCase());
  const value: any = {
    'median pay': (f: any) => f.pay.median,
    'low pay': (f: any) => f.pay.low,
    'high pay': (f: any) => f.pay.high,
    growth: (f: any) => f.growth,
    'growth in words': (f: any) => f.growth,
    openings: (f: any) => f.openings,
    'jobs today': (f: any) => f.jobsToday,
    'AI rating': (f: any) => f.aiRating,
  };
  const spot = (w: string, s: string, f: any) => {
    if (!S.JOB_SPOTS.includes(s)) stop(w, `{${s}} isn’t a figure`);
    else if (f && value[s](f) === undefined) stop(w, `{${s}} has no data for this job`);
  };
  const blsUsed: any = {},
    signed = (o: any) => [o.signOff?.version, o.typoFix?.version].includes(fingerprint(o));
  for (const [n, j] of Object.entries<any>(jobs)) {
    const w = `jobs/${n}.json`,
      f = jf[n];
    if (f && f.blsCode !== j.blsCode) stop(w, 'its figures are for a different BLS code');
    if (blsUsed[j.blsCode]) stop(w, `has the same BLS code as ${blsUsed[j.blsCode]}`);
    blsUsed[j.blsCode] = n;
    if (/claude/i.test(j.signOff?.name ?? '')) stop(w, 'Claude can’t sign off');
    if (j.signOff && !signed(j)) stop(w, 'was edited after sign-off');
    [j.description, j.howToStart, j.license].forEach((t) => S.spots(t?.text ?? '').forEach((s) => spot(w, s, f)));
    if (!Object.values<any>(guides).some((g) => g.careers?.jobs?.some((x: any) => x.job === n))) warn(w, 'no guide uses it');
  }
  for (const f of jobFig) {
    const w = `figures/jobs.json ${f.id}`;
    need(w, 'a job called', jobs[f.id], f.id);
    (f.whoHires ?? []).forEach((h: any) => {
      if (!plain.has(h.employer)) stop(w, `“${h.employer}” has no plain name in employer-names.json`);
    });
    if (!appIds.has(degreeId(f.degreeToStart)))
      stop(w, `“${f.degreeToStart}” has no plain name in app-text.json (${degreeId(f.degreeToStart)})`);
  }
  // app text and How it works
  S.AI_ANSWERS.forEach((a) =>
    ['aiAnswer', 'aiNext'].forEach((k) => {
      if (!appIds.has(`${k}.${a}`)) stop('app-text.json', `${k}.${a} is missing`);
    }),
  );
  for (const a of appText) {
    const w = `app-text.json ${a.id}`,
      own = carotte[a.id],
      all = [a.text, a.one, a.phone].filter(Boolean).flatMap(S.spots);
    if (own !== undefined) {
      all.filter((s) => !S.spots(own).includes(s)).forEach((s) => stop(w, `Carotte can’t fill in {${s}}`));
      ['phone', 'proof'].filter((k) => a[k]).forEach((k) => stop(w, `Carotte can’t use “${k}”`));
    } else {
      all.filter((s) => !S.APP_SPOTS.includes(s)).forEach((s) => stop(w, `nothing fills in {${s}}`));
      if (/\{number\} [a-z]+s\b/.test(a.text) && !a.one) warn(w, 'counts something but has no version for one');
    }
  }
  Object.keys(carotte)
    .filter((k) => !appIds.has(k))
    .forEach((k) => warn('app-text.json', `${k} is still using Carotte’s own words`));
  dup(
    'how-it-works.json',
    [...how.sections, ...how.faqs].map((s: any) => s.id),
  );
  // photos and quotes
  dup(
    'photos.json',
    photos.map((p) => p.subject),
  );
  for (const [w, s] of [...photos.map((p) => ['photos.json ' + p.id, p.subject]), ...quotes.map((q) => ['quotes.json ' + q.id, q.id])]) {
    const [, k, x] = s.match(/^(\w+?)-(.*)$/)!;
    if (k === 'major') need(w, 'a major called', mj[x], x);
    if (k === 'job') need(w, 'a job called', jobs[x], x);
  }
  quotes.forEach((q) => {
    if (src[q.proof.source] && src[q.proof.source].kind !== 'original')
      stop(`quotes.json ${q.id}`, 'its source isn’t marked as an original');
  });
  // character limits. A row names its field by its place in the file, such as guide.whoItFits.loveIt, and * stands for any name.
  const rows = limits.filter((l) => l.status === 'decided');
  const found = (o: any, steps: string[], at: string): [string, any][] => {
    if (Array.isArray(o) && steps.length) return o.flatMap((x, i) => found(x, steps, `${at}.${i + 1}`));
    if (o === undefined || o === null) return [];
    if (!steps.length) return [[at, o]];
    if (typeof o !== 'object') return [];
    const [k, ...rest] = steps;
    return (k === '*' ? Object.keys(o) : [k]).flatMap((x) => found(o[x], rest, at ? `${at}.${x}` : x));
  };
  // Source markers don't count, and neither does the "Made-up answer." that marks a sample. data/ can't have one.
  const letters = (v: string) => [...v.replace(/\[[a-z]\]/g, '').replace(/^Made-up [a-z -]+\. /, '')].length;
  // The schema stops these when there are too few or too many
  const COUNTED = ['guide.whatItsLike.sliders', 'guide.careers.jobs', 'guide.careers.beforeFirstJob'];
  // Text over a limit always stops the build. Too few of something is a gap, so a draft can go on.
  const fits = (kind: string, w: string, o: any, few: (m: string) => void = (m) => stop(w, m)) => {
    const over = new Map<string, [number, number]>();
    for (const l of rows.filter((x) => x.field.startsWith(kind + '.')))
      for (const [at, v] of found(o, l.field.split('.').slice(1), '')) {
        if (l.limit !== 'none')
          (Array.isArray(v) ? v.map((x, i) => [`${at}.${i + 1}`, x]) : [[at, typeof v === 'object' ? v.text : v]]).forEach(([x, t]: any) => {
            // The tightest limit wins when a field shows in several places
            if (typeof t === 'string' && letters(t) > l.limit) over.set(x, [letters(t), Math.min(l.limit, over.get(x)?.[1] ?? Infinity)]);
          });
        if (!Array.isArray(v) || COUNTED.includes(l.field)) continue;
        // Each route shows its own tips
        const lists: [string, any[]][] =
          l.field === 'guide.getReady.tips'
            ? ['high-school', 'community-college'].map((r) => [`${at} for ${r}`, v.filter((t: any) => t.for === r || t.for === 'both')])
            : [[at, v]];
        for (const [x, { length }] of lists) {
          if (l.most && length > l.most) stop(w, `${x} has ${length}; the most is ${l.most}`);
          // None at all is already a gap
          if (l.fewest && length && length < l.fewest) few(`${x} has ${length}; the fewest is ${l.fewest}`);
        }
      }
    over.forEach(([n, most], at) => stop(w, `${at} is ${n} characters; the limit is ${most}`));
  };
  majors.forEach((m) => fits('major', `majors.json ${m.id}`, m));
  quotes.forEach((q) => fits('quote', `quotes.json ${q.id}`, q));
  pairs.forEach((p) => fits('sliderPair', `slider-pairs.json ${p.id}`, p));
  Object.entries<any>(jobs).forEach(([n, j]) => fits('job', `jobs/${n}.json`, j));
  // wording
  const allNames = [...majors.flatMap((m) => [m.name, m.nameInSentence]), ...fields.map((f) => f.name)].filter(Boolean);
  const always: [string, RegExp][] = [
      ['a straight quote or apostrophe', /["']/],
      ['a long dash', /—/],
      ['an arrow or middle dot', /[→←↗·•]/],
    ],
    figure = /\d\s?%|\$\s?\d|\d[\d,.]*\s?(percent|thousand|million|billion)|\d{1,3},\d{3}/i;
  const wording = (w: string, v: string, typed: boolean) => {
    const t = v.replace(/\{[^{}]+\}/g, 'X').replace(/\[[a-z]\]/g, '');
    always.forEach(([n, r]) => {
      if (r.test(t)) stop(w, `has ${n}: “${v}”`);
    });
    if (!typed) return;
    if (figure.test(t)) stop(w, `has a typed figure: “${v}”`);
    else if (/\d/.test(t.replace(/\b(4-H|3D|2D)\b|\b\d+(st|nd|rd|th) grade/g, ''))) warn(w, `has a digit: “${v}”`);
    if (/\b(two|three|four|five|six|seven|eight|nine|ten|half|dozen)\b/i.test(t)) warn(w, `has a number word: “${v}”`);
    if (/\b(most|many|majority|nearly half) (graduates|students|people|colleges|jobs|majors)\b/i.test(t))
      warn(w, `has a vague amount: “${v}”`);
    let u = t;
    allNames.forEach((n) => {
      u = u.replaceAll(n, '');
    });
    if (/&/.test(u)) warn(w, `has “&” outside a name: “${v}”`);
    if (t.split(/(?<=[.!?])\s/).some((s) => s.split(/\s+/).length >= 25))
      warn(w, `has a sentence of 25 words or more: “${v.slice(0, 40)}…”`);
    if (/\b(freshman|freshmen|institution|occupation|compensation|alum|the Major Eye Test)\b/i.test(t))
      warn(w, `uses a word the word list avoids: “${v}”`);
  };
  const skip = new Set([
    'proof',
    'reason',
    'reviewerNotes',
    'signOff',
    'typoFix',
    'writtenFor',
    'pair',
    'job',
    'major',
    'for',
    'status',
    'lastChecked',
    'time',
    'blsCode',
    'video',
  ]);
  const strings = (o: any, f: (v: string) => void): void => {
    if (typeof o === 'string') f(o);
    else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (Array.isArray(o) || !skip.has(k)) strings(v, f);
  };
  majors.forEach((m) => [m.testDescription, m.longerDescription].forEach((v) => wording(`majors.json ${m.id}`, v, false)));
  Object.entries<any>(jobs).forEach(([n, j]) => strings(j, (v) => wording(`jobs/${n}.json`, v, true)));
  appText.forEach((a) => [a.text, a.one, a.phone].filter(Boolean).forEach((v) => wording(`app-text.json ${a.id}`, v, false)));
  quotes.forEach((q) => wording(`quotes.json ${q.id}`, q.setup, false));
  // page text
  const home = new Map<string, string>(appText.map((a) => [a.text, `app-text.json ${a.id}`]));
  for (const [n, p] of Object.entries<any>(pageText)) {
    const w = `pages/${n}.json`,
      fits = (x: string, v: string) => {
        wording(x, v, false);
        S.spots(v)
          .filter((s) => !PAGES[n].includes(s))
          .forEach((s) => stop(x, `nothing on this page fills in {${s}}`));
      };
    [p.tabTitle, p.linkPreview?.title, p.linkPreview?.description].filter(Boolean).forEach((v) => fits(w, v));
    const ids = p.text.map((e: any) => e.id);
    [...new Set(ids.filter((x: string, i: number) => ids.indexOf(x) !== i))].forEach((x) => stop(w, `${x} is listed twice`));
    for (const e of p.text) {
      [e.text, e.one, e.phone].filter(Boolean).forEach((v) => fits(`${w} ${e.id}`, v));
      if (home.has(e.text)) warn(`${w} ${e.id}`, `the same words are in ${home.get(e.text)}; keep one`);
      else home.set(e.text, `${w} ${e.id}`);
    }
  }
  // How it works
  for (const part of [...how.sections, ...how.faqs]) {
    const w = `how-it-works.json ${part.id}`;
    strings({ title: part.title, text: part.text }, (v) => {
      wording(w, v, false);
      S.spots(v)
        .filter((x) => !S.APP_SPOTS.includes(x))
        .forEach((x) => stop(w, `nothing fills in {${x}}`));
      if (/\b\d{3} majors/.test(v)) stop(w, 'has a typed count of majors; use {majors}');
    });
    for (const k of ['desktop', 'phone'])
      if (part.screenshot && !fs.existsSync(path.join(dir, 'images', part.screenshot[k])))
        (inBase(`images/${part.screenshot[k]}`) ? stop : miss)(w, `there’s no image called ${part.screenshot[k]}`);
  }
  // guides
  const step: any = { 1: [1, 2], 2: [3], 3: [4, 5] };
  for (const [n, g] of Object.entries<any>(guides)) {
    const w = `guides/${n}.json`,
      live = g.status === 'published',
      gap = gaps[n];
    if (!need(w, 'a major called', mj[n], n)) continue;
    const m = mj[n],
      js = (g.careers?.jobs ?? []).map((x: any) => x.job);
    // The samples show a guide with very little in it too, so only real guides need the fewest
    const sample = JSON.stringify(g).includes('Made-up '); // check-copies.ts refuses this in data/
    fits('guide', w, g, (x) => sample || gap.push(x));
    strings(g, (v) => wording(w, v, true));
    (g.relatedMajors ?? []).forEach((r: any) => wording(w, r.reason ?? '', true));
    strings(g, (v) =>
      S.spots(v).forEach((s) => {
        const [, j, k] = s.match(/^([a-z0-9-]+): (.+)$/) ?? [];
        if (!j) return stop(w, `{${s}} doesn’t say which job`);
        if (!js.includes(j)) return stop(w, `{${s}} is for a job that isn’t in this guide`);
        spot(w, k, jf[j]);
      }),
    );
    const sl = g.whatItsLike?.sliders ?? [],
      hasPair = (p: string) => sl.some((s: any) => s.pair === p);
    sl.forEach((s: any) => need(w, 'a slider pair called', pairIds.includes(s.pair), s.pair));
    pairs.forEach((p) =>
      p.notWith?.forEach((x: string) => {
        if (hasPair(p.id) && hasPair(x)) stop(w, `${p.id} and ${x} can’t share a guide`);
      }),
    );
    const math = sl.find((s: any) => s.pair === 'light-math-to-math-heavy');
    if (math && !step[m.mathLevel].includes(math.step))
      stop(w, `the math slider is ${math.step}, but the major’s math level is ${m.mathLevel}`);
    const sc = g.whoItFits?.interestScores,
      [a, b] = m.interestTypes;
    if (sc && S.TYPES.every((t) => sc[t]?.score)) {
      S.TYPES.filter((t) => t !== a && t !== b && sc[t].score > Math.min(sc[a].score, sc[b].score)).forEach((t) =>
        stop(w, `${t} scores above one of the major’s own types, ${a} and ${b}`),
      );
      if (sc[a].score < sc[b].score) stop(w, `${a} is the major’s first type, so it can’t score below ${b}`);
    }
    js.forEach((x: string) => {
      if (!need(w, 'a job called', jobs[x], x)) return;
      if (!jobs[x].signOff) gap.push(`${x} isn’t approved yet`);
      if (!jf[x]) gap.push(`${x} has no figures yet`);
    });
    (g.relatedMajors ?? []).forEach((r: any) => {
      if (need(w, 'a major called', mj[r.major], r.major) && !mj[r.major].inTheTest) warn(w, `links to ${r.major}, which is switched off`);
    });
    const tips = g.getReady?.tips ?? [];
    if (tips.length)
      for (const r of ['high-school', 'community-college'])
        if (!tips.some((t: any) => t.for === r || t.for === 'both')) gap.push(`getReady.tips has none for the ${r} route`);
    const rated = js.map((x: string) => jf[x]).filter((f: any) => f?.aiRating),
      ans = aiAnswer(rated),
      ai = g.careers?.whatAiChanges;
    if (js.length && js.every((x: string) => jf[x])) {
      if (ans && !ai) gap.push(`careers.whatAiChanges is missing; write it for “${ans}”`);
      if (ans && ai && ai.writtenFor !== ans)
        (g.status === 'ready-for-review' ? stop : warn)(
          w,
          `the AI text was written for “${ai.writtenFor}”, but the data now says “${ans}”${live ? ', so it’s hidden' : ''}`,
        );
    }
    if (/claude/i.test(g.signOff?.name ?? '')) stop(w, 'Claude can’t sign off');
    if (live) {
      gap.forEach((x) => stop(w, `is published, but ${x}`));
      if (!g.signOff) stop(w, 'is published with no sign-off');
      else {
        if (!signed(g)) stop(w, 'was edited after sign-off');
        // Taking the photo away is fine: the page goes back to the field's photo
        const now = photoFingerprint(n, photos);
        if (now && g.signOff.photo !== now) stop(w, 'has a photo or crop that changed after sign-off, so it needs a new sign-off');
      }
    } else if (gap.length) warn(w, `unfinished, ${gap.length} to go`);
  }
  // IDs that went away, compared with the version students see now
  if (base) {
    Object.values<any>(baseMajors)
      .filter((m: any) => !mj[m.id])
      .forEach((m: any) =>
        (has('testers') ? stop : warn)(
          'majors.json',
          `${m.id} was removed${has('testers') ? '; switch it off with inTheTest instead' : ''}`,
        ),
      );
  }
  if (has('launch'))
    (S.FIELDS.filter((f) => !photos.some((p) => p.subject === 'field-' + f)).forEach((f) =>
      stop('photos.json', `needs a photo for field-${f} before launch`),
    ),
      limits
        .filter((l) => l.status !== 'decided')
        .forEach((l) => stop('character-limits.json', `${l.field} in ${l.place} isn’t decided yet`)));
}
const one = arg('guide');
if (one) {
  const w = `guides/${one}.json`;
  const exists = fs.existsSync(path.join(dir, w));
  console.log(`${one}: ${guides[String(one)]?.status ?? (exists ? 'the guide’s file can’t be read, or has no status' : 'no guide yet')}`);
  const mine = (a: string[]) => a.filter((x) => x.startsWith(w)).map((x) => x.slice(w.length + 2));
  // A short list can mean that the guide is nearly done, or that most checks never ran. So say which.
  if (exists && first.length) {
    const others = first.filter((x) => !x.startsWith(w));
    console.log('NOT FULLY CHECKED. Most checks on this guide were skipped, so the lists below can be missing things.');
    if (others.length) {
      console.log(`Fix this in ${others.length === 1 ? 'another file' : 'other files'} first (${others.length})`);
      others.slice(0, 10).forEach((x) => console.log('  - ' + x));
      if (others.length > 10) console.log(`  - and ${others.length - 10} more. “node scripts/check.ts” lists them all`);
    }
    if (others.length < first.length) console.log('Fix what’s under “To fix” first, then run this again.');
  }
  [
    ['To fix', mine(stops)],
    ['Still to write', gaps[String(one)] ?? []],
    ['To look at', mine(warns).filter((x) => !x.startsWith('unfinished'))],
  ].forEach(([t, l]: any) => {
    if (l.length) console.log(`${t} (${l.length})\n` + l.map((x: string) => '  - ' + x).join('\n'));
  });
} else {
  const changed = arg('changed');
  if (changed)
    warns.splice(
      0,
      warns.length,
      ...warns.filter((x) =>
        String(changed)
          .split(',')
          .some((f) => x.startsWith(f)),
      ),
    );
  stops.forEach((s) => console.log('STOP  ' + s));
  if (!has('quiet')) warns.forEach((s) => console.log('WARN  ' + s));
  missing.forEach((s) => console.log('MISSING  ' + s));
  console.log(`${stops.length} to fix, ${warns.length} to look at, ${missing.length} missing until a later stage`);
}
process.exit(stops.length ? 1 : 0);
