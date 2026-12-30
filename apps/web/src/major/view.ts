// Works out everything one major's page shows, from the content. The page's parts then only draw it.
// It goes through the page from top to bottom, because sources are numbered in the order they first appear.
import { aiAnswer, type AiAnswer } from '../../../../schema/ai-answer.ts';
import { app } from '../app-words.ts';
import type { Content } from '../content.ts';
import { bannerPhoto } from '../photos.ts';
import { listOf, startCase } from '../words.ts';
import { sorted, type College } from './colleges.ts';
import { amount, bannerGrowth, compared, ease, lastYear, money, monthOf, percent, signed, yearRange } from './figures.ts';
import { placeOnMap } from './place-on-map.ts';
import { say } from './words.ts';

/** Text with its source markers: a string is text, and a number is a marker */
export type Cited = (string | number)[];
type Proof = { source: string };
export type Step = 1 | 2 | 3 | 4 | 5;
type Written = { text: string; proof?: Record<string, Proof> };
export const TYPES = ['R', 'I', 'A', 'S', 'E', 'C'];
const LEVELS = ['Low', 'Moderate', 'High', 'Very high'];
const LEVEL_WORDS = ['aiLow', 'aiModerate', 'aiHigh', 'aiVeryHigh'];

const newestYear = (byYear: Record<string, unknown>) => Object.keys(byYear).sort().at(-1)!;
const oldestYear = (byYear: Record<string, unknown>) => Object.keys(byYear).sort()[0];
const unsplash = (link: string) => `${link}?utm_source=major_eye_test&utm_medium=referral`;

/** The address that a video's site gives for embedding */
export function embedded(link: string) {
  const youtube = link.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/)([\w-]{11})/);
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}`;
  const vimeo = link.match(/^https:\/\/vimeo\.com\/(\d+)/);
  return vimeo ? `https://player.vimeo.com/video/${vimeo[1]}` : link;
}

/** “Where to apply”: a list of colleges, or why there isn't one and the majors to try instead */
export type Apply = { colleges: College[]; intro: string; markers: number[] } | { none: Cited; within: { name: string; href: string }[] };

/** Where a college's name links. An address corrected by hand wins over the government's, and “none” means no link. */
function websiteOf(college: any, c: Content): string | undefined {
  const website = c.collegeWebsites[college.id]?.website ?? college.website;
  return website === 'none' ? undefined : website;
}

/** Every college that awarded the major, most graduates first */
export function collegesFor(id: string, c: Content): College[] {
  const list = (c.majorColleges[id]?.colleges ?? []).map((link: any): College => {
    const college = c.colleges[link.college];
    if (!college) throw new Error(`figures/major-colleges/${id}.json has a college that isn’t in colleges.json: ${link.college}`);
    return {
      id: college.id,
      name: college.name,
      city: college.city,
      state: college.state,
      type: college.type,
      size: college.size,
      graduates: link.graduates === 'withheld' ? undefined : link.graduates,
      rate: typeof college.admissionRate === 'number' ? Math.round(college.admissionRate) : undefined,
      tooFew: college.admissionRate === 'too-few-applicants' || undefined,
      open: college.openAdmission === true || undefined,
      closed: !college.stillOpen || college.id in c.closedColleges || undefined,
      website: websiteOf(college, c),
      ...placeOnMap(college.position),
      ...college.position,
    };
  });
  return sorted(list, 'graduates');
}

export function majorView(id: string, c: Content) {
  const major = c.majors[id];
  if (!major) throw new Error(`There’s no major called ${id}`);
  const inText: string = major.nameInSentence ?? major.name;
  const guide = c.guides[id]?.status === 'published' ? c.guides[id] : undefined;

  // The source list. Asking for a source's number adds it to the list the first time.
  const numbers = new Map<string, number>();
  const source = (sourceId: string) => {
    const s = c.sources[sourceId];
    if (!s) throw new Error(`${id} uses a source that doesn’t exist: ${sourceId}`);
    return s;
  };
  const cite = (sourceId: string) => {
    source(sourceId);
    if (!numbers.has(sourceId)) numbers.set(sourceId, numbers.size + 1);
    return numbers.get(sourceId)!;
  };
  const citeAll = (proof: Proof[] = []) => [...new Set(proof.map((p) => cite(p.source)))];
  /** Fills in the figures, then swaps each [a] for its number */
  const cited = ({ text, proof = {} }: Written, job?: string): Cited =>
    text
      .replace(/\{([^{}]+)\}/g, (_, spot: string) => figure(spot, job))
      .split(/\[([a-z])\]/)
      .map((part, i) => (i % 2 ? cite(proof[part].source) : part))
      .filter((part) => part !== '');
  const years = (sourceId: string): string => source(sourceId).dataYears.at(-1);

  const jobPay = (amounts: { amount: number; moreThan?: true }, per: 'year' | 'hour') => {
    const pay = money(amounts.amount, per);
    const over = say('payOver', { pay });
    return amounts.moreThan ? over.charAt(0).toLowerCase() + over.slice(1) : pay;
  };
  /** A marked spot in written text: {hydrologist: median pay}, or {median pay} in a job's own text */
  function figure(spot: string, own?: string): string {
    const [name, job] = spot.split(': ').reverse();
    const f = c.jobFigures[job ?? own ?? ''];
    const values: Record<string, () => string> = {
      'median pay': () => jobPay(f.pay.median, f.pay.per),
      'low pay': () => jobPay(f.pay.low, f.pay.per),
      'high pay': () => jobPay(f.pay.high, f.pay.per),
      growth: () => signed(f.growth),
      'growth in words': () => compared(f.growth, c.comparisons.allJobs.growth),
      openings: () => f.openings.toLocaleString('en-US'),
      'jobs today': () => f.jobsToday.toLocaleString('en-US'),
      'AI rating': () => f.aiRating,
    };
    if (!f || !values[name]) throw new Error(`${id} has a spot with no figure: {${spot}}`);
    return values[name]();
  }

  // ---------- Banner ----------
  const figures = c.majorFigures[id];
  const photo = bannerPhoto(id, c);
  const credit = (p: any) => ({ credit: p.photographer.name, creditHref: unsplash(p.photographer.profile), photoHref: unsplash(p.page) });
  const credits: ReturnType<typeof credit>[] = photo ? [credit(photo)] : [];
  const stats: { label: string; value: string | number }[] = [];
  if (figures) {
    const [before, now] = [oldestYear(figures.graduates), newestYear(figures.graduates)];
    // Under 100 graduates, a small change looks like a big one, so Richard decides
    const showGrowth = figures.growth != null && (figures.graduates[before] < 100 ? major.showGrowth === true : major.showGrowth !== false);
    stats.push({ label: say('factColleges'), value: figures.colleges }, { label: say('factGraduates'), value: figures.graduates[now] });
    if (showGrowth) stats.push({ label: say('factGrowth', { year: lastYear(before) }), value: bannerGrowth(figures.growth) });
    cite(figures.source);
  }
  if (guide) citeAll(guide.tagline.proof);
  const tagline: string = guide ? guide.tagline.text : major.longerDescription;

  const typeName = (t: string): string => c.interestTypes[t].name;
  const sections = guide ? { like: like(guide), fit: fit(guide), careers: careers(guide), ready: ready(guide), summary: summary(guide) } : undefined;

  // ---------- What it's like ----------
  function like(g: any) {
    const w = g.whatItsLike;
    const overview = cited(w.overview);
    const said = c.quotes[`major-${id}`] ?? c.quotes[`field-${major.field}`];
    const quote = said && {
      words: said.words as string,
      caption: [`${said.name}, ${said.whoTheyAre}, ${said.setup}.`, said.extraClaim?.text].filter(Boolean).join(' '),
      source: { title: source(said.proof.source).title as string, href: source(said.proof.source).link as string },
    };
    if (said) citeAll([said.proof, ...(said.extraClaim ? [said.extraClaim.proof] : [])]);
    const video = w.video && { link: w.video.link as string, src: embedded(w.video.link), title: w.video.title as string, credit: w.video.madeBy as string };
    const quickFacts: { title: string; text: Cited }[] | undefined = video
      ? undefined
      : [
          { title: say('studyFirst'), text: courses(g) },
          { title: say('jobsCard'), text: [`${listOf(jobsOf(g).map((j) => j.name))}.`] },
          { title: app('fit.loveTitle'), text: [g.whoItFits.loveIt[0]] },
        ];
    const tags = (t: any): string[] => (citeAll(t.proof), t.tags);
    return {
      overview,
      quote,
      video,
      quickFacts,
      inCollege: tags(w.inCollege),
      atWork: tags(w.atWork),
      sliders: w.sliders.map((s: any) => ({ left: c.sliderPairs[s.pair].left, right: c.sliderPairs[s.pair].right, step: s.step, note: s.note })),
      day: { title: w.dayInTheLife.title as string, items: w.dayInTheLife.stops.map((s: any) => ({ time: s.time, title: s.activity, text: s.detail })) },
    };
  }
  function courses(g: any): Cited {
    const { courses, proof } = g.whatItsLike.firstYearCourses;
    return [say('typicalCourses', { courses: listOf(courses) }), ...citeAll(proof)];
  }
  function jobsOf(g: any): { id: string; name: string; line?: Written; written: any; figures: any }[] {
    return g.careers.jobs.map((j: any) => ({ id: j.job, name: c.jobs[j.job].name, line: j.line, written: c.jobs[j.job], figures: c.jobFigures[j.job] }));
  }

  // ---------- Who it fits ----------
  function fit(g: any) {
    const scores = g.whoItFits.interestScores;
    // Strongest first. When two are tied, the major's own types come first.
    const place = (t: string) => (major.interestTypes.includes(t) ? major.interestTypes.indexOf(t) : 2 + TYPES.indexOf(t));
    const order = [...TYPES].sort((a, b) => scores[b].score - scores[a].score || place(a) - place(b));
    return {
      intro: cited({ text: say.template('fitIntro'), proof: { a: { source: 'onet-vocational-interests' } } }),
      rows: order.map((t) => ({ letter: t, type: typeName(t), definition: c.interestTypes[t].definition as string, step: scores[t].score as Step, text: scores[t].sentence as string })),
      /** In the interest map's order */
      shape: TYPES.map((t) => scores[t].score / 5),
      loveIt: g.whoItFits.loveIt as string[],
      thinkTwice: g.whoItFits.thinkTwice as string[],
    };
  }

  // ---------- Careers ----------
  function careers(g: any) {
    const groupOf = (which: string) => c.outcomeGroups[major.outcomeGroups?.[which]];
    const numbersOf = (which: string) => c.outcomeFigures?.[which].find((f: any) => f.id === major.outcomeGroups?.[which]);
    const [payGroup, fedGroup] = [groupOf('collegeScorecard'), groupOf('newYorkFed')];
    const pay = payGroup && numbersOf('collegeScorecard')?.pay;
    const fed = (fedGroup && numbersOf('newYorkFed')) || {};
    const group: string = fedGroup?.nameInSentence;
    const headline = [
      fed.inCollegeJobs != null && amount(fed.inCollegeJobs) && startCase(say('headlineJobs', { amount: amount(fed.inCollegeJobs)!, group })),
      fed.graduateDegree != null && amount(fed.graduateDegree) && startCase(say('headlineDegree', { amount: amount(fed.graduateDegree)!, group })),
    ].filter(Boolean) as string[];
    const outlook: { value: string; label: string; cite: number }[] = [];
    if (pay) outlook.push({ value: money(pay.amount), label: say('figurePay', { group: payGroup.nameInSentence, number: pay.yearsAfter }), cite: cite(c.outcomeFigures.sources.collegeScorecard) });
    if (fed.inCollegeJobs != null) outlook.push({ value: percent(fed.inCollegeJobs), label: say('figureJobs', { group }), cite: cite(c.outcomeFigures.sources.newYorkFed) });
    if (fed.graduateDegree != null) outlook.push({ value: percent(fed.graduateDegree), label: say('figureDegree', { group }), cite: cite(c.outcomeFigures.sources.newYorkFed) });
    const counted = c.outcomeFigures?.whoWasCounted;
    const outlookNote = [
      pay && say('figureNote'),
      fed.inCollegeJobs != null && say('agesRecent', { recent: counted.inCollegeJobs }),
      fed.graduateDegree != null && say('agesAdults', { adults: counted.graduateDegree }),
    ].filter(Boolean).join(' '); // prettier-ignore

    const jobs = jobsOf(g);
    const all = c.comparisons.allJobs;
    // One scale for every job on the page, so the bars compare. Hourly pay gets its own.
    const top = (per: string) => Math.max(...jobs.filter((j) => j.figures.pay.per === per).map((j) => (j.figures.pay.high ?? j.figures.pay.median).amount)) * 1.05;
    const paths = jobs.map((j) => {
      const { pay, ...f } = j.figures;
      const picture = c.photos[`job-${j.id}`];
      if (picture) credits.push(credit(picture));
      const description = cited(j.written.description, j.id);
      const line = j.line && cited(j.line, j.id);
      const hourly = pay.per === 'hour';
      const salary = {
        median: pay.median.amount as number,
        low: pay.low?.amount as number | undefined,
        high: pay.high?.amount as number | undefined,
        all: (hourly ? all.hourlyPay : all.yearlyPay) as number,
        max: top(pay.per),
        hourly,
        over: pay.median.moreThan ? ('median' as const) : pay.high?.moreThan ? ('high' as const) : undefined,
        overText: say.template('payOver'),
        cite: cite(f.sources.pay),
      };
      const outlook = cite(f.sources.outlook);
      const degree: string = app('degree.' + f.degreeToStart.toLowerCase().replace(/['’]/g, '').replace(/[^a-z]+(.)/g, (_: string, x: string) => x.toUpperCase()));
      const facts: [string, Cited][] = [
        [say('toStart'), j.written.howToStart ? [`${degree}.`, outlook, ' ', ...cited(j.written.howToStart, j.id)] : [degree, outlook]],
        [say('license'), cited(j.written.license, j.id)],
        [say('growth'), [say('growthValue', { growth: signed(f.growth), compared: compared(f.growth, all.growth) }), outlook]],
        [say('openings'), [say('openingsValue', { number: f.openings }), outlook]],
        [say('jobsToday'), [f.jobsToday.toLocaleString('en-US'), outlook]],
        [app('ai.exposure'), f.aiRating ? [say('aiValue', { level: app(`ai.level${LEVELS.indexOf(f.aiRating) + 1}`) }), cite(f.sources.aiRating)] : [say('notRated')]],
      ];
      return {
        name: j.name,
        image: picture?.id as string | undefined,
        alt: picture?.description as string | undefined,
        description,
        line,
        salary,
        payNote: j.written.mostlySelfEmployed ? say('employeesOnly') : undefined,
        facts,
        hires: f.whoHires?.map((h: any) => ({ name: c.employerNames[h.employer].name, pct: h.share })) as { name: string; pct: number }[] | undefined,
        hiresCite: f.whoHires && cite(f.sources.whoHires),
      };
    });
    cite(all.sources.pay); // the line for all U.S. jobs
    const jobPhotos = jobs.map((j) => c.photos[`job-${j.id}`]).filter(Boolean);
    const first = jobs[0].figures.sources;

    const rated = jobs.filter((j) => j.figures.aiRating);
    const answer: AiAnswer | null = aiAnswer(rated.map((j) => j.figures));
    const written = g.careers.whatAiChanges;
    const span = years(first.outlook);
    const ai = answer && {
      answer: app(`aiAnswer.${answer}`),
      next: app(`aiNext.${answer}`),
      // Hidden when new data has changed the answer it was written for
      changes: written?.writtenFor === answer ? cited(written) : undefined,
      ratingNote: say('ratingNote'),
      artNote: jobs.some((j) => j.written.artOrDesign) ? say('artNote') : undefined,
      year: span.length > 4 ? Number(lastYear(span)) : undefined,
      cite: cite(rated[0].figures.sources.aiRating),
      growthCite: cite(first.outlook),
      rows: jobs.map((j) => {
        const level = LEVELS.indexOf(j.figures.aiRating);
        return { career: j.name, growth: signed(j.figures.growth), level: (level + 1 || undefined) as 1 | 2 | 3 | 4 | undefined, text: level < 0 ? undefined : say(LEVEL_WORDS[level]) };
      }),
    };

    const everyone = c.comparisons.allRecentGraduates;
    const hired = fed.unemployment != null && {
      answer: say('hiredAnswer', { group, ease: ease(fed.unemployment, everyone.unemployment) }),
      value: percent(fed.unemployment),
      stat: say('hiredStat', { group, all: percent(everyone.unemployment) }),
      cite: cite(everyone.source),
      signal: say('earlySignal'),
    };
    return {
      headline: headline.join(' '),
      outlook,
      outlookNote,
      paths,
      payNote: say('payNote', { year: years(first.pay), years: yearRange(span) }),
      photoCredits: jobPhotos.length ? say('photoCredits', { names: listOf(jobPhotos.map((p: any) => p.photographer.name)) }) : undefined,
      ai: ai || undefined,
      hired: hired || undefined,
      steps: (g.careers.beforeFirstJob as any[]).map((s) => ({ when: s.when as string, title: s.title as string, body: cited(s) })),
      checked: say('checked', { date: monthOf(g.lastChecked) }),
    };
  }

  // ---------- Get ready ----------
  function ready(g: any) {
    const r = g.getReady;
    const answer = cited(r.howYouGetIn);
    const traits = (list: any[]) => list.map((t) => ({ title: t.title as string, text: [t.text, ...citeAll(t.proof)] as Cited }));
    const path = (steps: [when: string, step: any, extra?: Cited][], destination: string) =>
      steps.map(([when, step, extra], i) => ({
        when: say(when),
        title: step.title as string,
        items: [...step.items.map((t: string) => [t]), ...(extra ? [extra] : [])] as Cited[],
        ...(i === steps.length - 1 ? { dest: true, destLabel: say(destination) } : {}),
      }));
    const tips = (route: string) =>
      (r.tips as any[]).filter((t) => t.for === route || t.for === 'both').map((t) => ({ question: t.question as string, answer: [t.answer, ...citeAll(t.proof)] as Cited }));
    const { highSchool: hs, communityCollege: cc } = r.pathway;
    return {
      answer,
      check: r.whereToCheck as string,
      routes: {
        'high-school': {
          label: app('route.highSchool'),
          summary: cited(r.whatToDo.highSchool),
          traits: traits(r.collegesLookFor.everyone),
          intro: say('pathHighSchool'),
          steps: path([['grades9And10', hs.grades9And10], ['grade11', hs.grade11], ['grade12', hs.grade12], ['firstYear', hs.firstYearOfCollege, courses(g)]], 'collegeStarts'),
          tips: tips('high-school'),
        },
        'community-college': {
          label: app('route.communityCollege'),
          summary: cited(r.whatToDo.communityCollege),
          traits: traits(r.collegesLookFor.transfer ?? r.collegesLookFor.everyone),
          intro: say('pathTransfer'),
          steps: path([['atCollege', cc.atCommunityCollege], ['beforeTransfer', cc.beforeTransfer], ['afterTransfer', cc.afterTransfer]], 'youTransfer'),
          tips: tips('community-college'),
        },
      },
    }; // prettier-ignore
  }

  // ---------- The printed summary: docs/page-models/major.md, part 9 ----------
  function summary(g: any) {
    // The page's source list isn't on the paper, so neither are the numbers that point to it
    const plain = (w: Written) => cited(w).filter((part) => typeof part === 'string').join('').trim(); // prettier-ignore
    const jobs = jobsOf(g);
    const rated = jobs.some((j) => j.figures.aiRating);
    const from = (ids: string[]) => listOf([...new Set(ids.map((s) => source(s).organization as string))]);
    const jobSources = jobs.flatMap(({ figures: { sources: s, aiRating } }) => [s.pay, s.outlook, ...(aiRating ? [s.aiRating] : [])]);
    const sourcesLine = figures
      ? say('printSources', { jobs: from(jobSources), colleges: from([figures.source]) })
      : // With no college figures, only its first sentence is true
        say.template('printSources').split('{jobs}.')[0] + from(jobSources) + '.';
    return {
      overview: plain(g.whatItsLike.overview),
      loveIt: g.whoItFits.loveIt.slice(0, 3) as string[],
      thinkTwice: g.whoItFits.thinkTwice.slice(0, 3) as string[],
      growthYear: lastYear(years(jobs[0].figures.sources.outlook)),
      rated,
      jobs: jobs.map(({ name, figures: { pay, growth, aiRating } }) => {
        const amount = pay.median.moreThan ? say('payOver', { pay: money(pay.median.amount, pay.per) }) : money(pay.median.amount, pay.per);
        return {
          name,
          pay: pay.per === 'hour' ? say('printHourly', { pay: amount }) : amount,
          growth: signed(growth),
          ai: aiRating ? app(`ai.level${LEVELS.indexOf(aiRating) + 1}`) : say('notRated'),
        };
      }),
      howYouGetIn: plain(g.getReady.howYouGetIn),
      whatToDo: { 'high-school': plain(g.getReady.whatToDo.highSchool), 'community-college': plain(g.getReady.whatToDo.communityCollege) },
      sourcesLine,
      checked: monthOf(g.lastChecked),
    };
  }

  // ---------- Where to apply ----------
  function apply(): Apply | undefined {
    const link = c.majorColleges[id];
    if (link) {
      const colleges = collegesFor(id, c);
      const markers = [cite(link.source), ...(c.collegeSources ? [cite(c.collegeSources.admissions), cite(c.collegeSources.directory), cite(c.collegeSources.stillOpen), ...(c.collegeSources.openAdmission ? [cite(c.collegeSources.openAdmission)] : [])] : [])];
      return { colleges, intro: say('applyIntro', { number: colleges.length, major: inText, year: yearRange(years(link.source)) }), markers: [...new Set(markers)] };
    }
    const within = (major.usuallyOfferedWithin ?? []).map((x: string) => ({ name: c.majors[x].name as string, href: `/majors/${x}` }));
    // The text ends “It’s usually offered within:”, so it needs at least one major to name
    if (!within.length || !major.federalCodes) return undefined;
    if (major.federalCodes === 'none') return { none: [say('noCode', { major: inText })], within };
    // Until the college data arrives, the page can't know whether any college reports this major, so it leaves this part out
    const anyLink = Object.values(c.majorColleges)[0];
    if (!anyLink) return undefined;
    // The source's number goes after the sentence with the year, before “It’s usually offered within:”
    const year = yearRange(years(anyLink.source));
    const [first, rest] = say('noReports', { major: inText, year }).split(` ${year}. `);
    return { none: rest ? [`${first} ${year}.`, cite(anyLink.source), ` ${rest}`] : [first, cite(anyLink.source)], within };
  }
  const whereToApply = apply();

  return {
    id,
    name: major.name as string,
    inText,
    field: { code: major.field as string, name: c.fields[major.field].name as string },
    interestTypes: major.interestTypes as string[],
    tagline,
    stats,
    photo: photo && { image: photo.id as string, ...credit(photo) },
    guide: sections,
    apply: whereToApply,
    sources: [...numbers.keys()].map((s) => {
      const { title, link, organization, date, dataYears } = source(s);
      const when = dataYears ? listOf(dataYears.map(yearRange)) : date === 'none' ? say('noDate') : date.slice(0, 4);
      return { title: title as string, href: link as string, org: `${organization}, ${when}` };
    }),
    credits,
  };
}
export type MajorView = ReturnType<typeof majorView>;
export type Guide = NonNullable<MajorView['guide']>;
