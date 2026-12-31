// How Astro reads the content. The live build reads data/. The sample build reads .samples/, which scripts/make-samples.ts puts together.
// Astro checks each file, but it doesn't stop on a missing record or a repeated ID, so scripts/check.ts has to run first.
import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'zod';
import * as M from '../../../schema/major.ts';
import { guideFile } from '../../../schema/guide.ts'; // lets unfinished guides through, so one draft can't stop the whole site
import * as J from '../../../schema/job.ts';
import * as C from '../../../schema/college.ts';
import * as P from '../../../schema/media.ts';
import * as X from '../../../schema/text.ts';
import { page } from '../../../schema/pages.ts';

const base = process.env.CONTENT === 'samples' ? '../../.samples' : '../../data';
const list = (name: string, schema: any, key?: string) =>
  defineCollection({ loader: file(`${base}/${name}.json`, key ? { parser: (t: string) => JSON.parse(t)[key] } : undefined), schema });
// “npm run review” leaves out guides and jobs. The review page reads those files itself, so one broken file can't stop the rest from opening.
const review = process.env.CONTENT === 'review';
const written = (name: string, schema: any) => (review ? defineCollection({ loader: () => [], schema }) : folder(name, schema));
const folder = (name: string, schema: any) => defineCollection({ loader: glob({ base: `${base}/${name}`, pattern: '*.json' }), schema });

// A file that's one record, not a list. It gets the ID “all”.
const one = (name: string, schema: any, pick = (all: any) => all) =>
  defineCollection({ loader: file(`${base}/${name}.json`, { parser: (t: string) => ({ all: pick(JSON.parse(t)) }) }), schema });
// Employer names have no ID of their own, so they're numbered
const numbered = (t: string) => JSON.parse(t).map((x: any, i: number) => ({ id: String(i), ...x }));

export const collections = {
  majors: list('majors', M.majorFile),
  majorFigures: list('figures/majors', M.majorFigures),
  fields: list('fields', M.field),
  interestTypes: list('interest-types', M.interestType),
  sliderPairs: list('slider-pairs', M.sliderPair),
  guides: written('guides', guideFile),
  jobs: written('jobs', J.job),
  jobFigures: list('figures/jobs', J.jobFigures),
  employerNames: defineCollection({ loader: file(`${base}/employer-names.json`, { parser: numbered }), schema: J.employerName.extend({ id: z.string() }) }),
  comparisons: one('figures/comparisons', J.comparisons),
  outcomeFigures: one('figures/outcome-groups', C.outcomeFigures),
  outcomeGroups: list('outcome-groups', C.outcomeGroup),
  colleges: list('figures/colleges', C.college, 'colleges'),
  collegeSources: one('figures/colleges', C.colleges.shape.sources, (all) => all.sources),
  closedColleges: list('closed-colleges', C.closedCollege),
  collegeWebsites: list('college-websites', C.collegeWebsite),
  majorColleges: folder('figures/major-colleges', C.majorColleges),
  photos: list('photos', P.photo),
  quotes: list('quotes', P.quote),
  sources: folder('sources', P.source),
  dataSources: list('figures/sources', P.dataSource),
  appText: list('app-text', X.appText),
  pages: folder('pages', page),
};
