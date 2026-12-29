// Everything in the content folder, joined up by ID, for pages to build from. It runs only while the site is built.
// The collections are in content.config.ts. A page asks for all of it once: const content = await loadContent()
import { getCollection, type CollectionKey } from 'astro:content';

type Records = Record<string, any>;
export type Content = {
  majors: Records;
  majorFigures: Records;
  fields: Records;
  interestTypes: Records;
  sliderPairs: Records;
  guides: Records;
  jobs: Records;
  jobFigures: Records;
  /** BLS's long employer names, and the plain ones that students see */
  employerNames: Records;
  /** All U.S. jobs and all recent graduates. Missing until the figures arrive. */
  comparisons?: any;
  outcomeGroups: Records;
  outcomeFigures?: any;
  colleges: Records;
  collegeSources?: { directory: string; admissions: string; stillOpen: string; openAdmission?: string };
  /** Kept by hand, for colleges that closed before the government's list says so */
  closedColleges: Records;
  /** Kept by hand, for colleges whose address in the government's list doesn't work */
  collegeWebsites: Records;
  majorColleges: Records;
  /** By subject, such as major-geology */
  photos: Records;
  quotes: Records;
  /** Web pages and data files, in one list */
  sources: Records;
};

async function byId(name: CollectionKey, key = 'id'): Promise<Records> {
  const entries: any[] = await getCollection(name);
  return Object.fromEntries(entries.map((e) => [key === 'id' ? e.id : e.data[key], e.data]));
}

async function load(): Promise<Content> {
  const single = async (name: CollectionKey) => (await byId(name)).all;
  const [majors, majorFigures, fields, interestTypes, sliderPairs, guides, jobs, jobFigures, employerNames, comparisons] = await Promise.all([
    byId('majors'), byId('majorFigures'), byId('fields'), byId('interestTypes'), byId('sliderPairs'), byId('guides'), byId('jobs'), byId('jobFigures'),
    byId('employerNames', 'blsName'), single('comparisons'),
  ]); // prettier-ignore
  const [outcomeGroups, outcomeFigures, colleges, collegeSources, majorColleges, closedColleges, collegeWebsites, photos, quotes, sources, dataSources] = await Promise.all([
    byId('outcomeGroups'), single('outcomeFigures'), byId('colleges'), single('collegeSources'), byId('majorColleges'), byId('closedColleges'), byId('collegeWebsites'),
    byId('photos', 'subject'), byId('quotes'), byId('sources'), byId('dataSources'),
  ]); // prettier-ignore
  return {
    majors, majorFigures, fields, interestTypes, sliderPairs, guides, jobs, jobFigures, employerNames, comparisons, outcomeGroups, outcomeFigures,
    colleges, collegeSources, majorColleges, closedColleges, collegeWebsites, photos, quotes, sources: { ...sources, ...dataSources },
  }; // prettier-ignore
}

let loaded: Promise<Content> | undefined;
/** While the site is being built, the content is read once. While someone is working on it, every visit reads it again. */
export const loadContent = () => (import.meta.env.DEV ? load() : (loaded ??= load()));
