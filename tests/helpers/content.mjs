// The made-up samples in fixtures/, joined up the way apps/web/src/content.ts joins them, without starting Astro.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'fixtures';
const J = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const files = (d) => fs.readdirSync(path.join(ROOT, d)).filter((f) => f.endsWith('.json'));
const by = (list, key = 'id') => Object.fromEntries(list.map((x) => [x[key], x]));
const folder = (d) => Object.fromEntries(files(d).map((f) => [f.replace('.json', ''), J(`${d}/${f}`)]));

export const sampleContent = () => {
  const colleges = J('figures/colleges.json');
  return {
    majors: by(J('majors.json')),
    majorFigures: by(J('figures/majors.json')),
    fields: by(J('fields.json')),
    interestTypes: by(J('interest-types.json')),
    sliderPairs: by(J('slider-pairs.json')),
    guides: folder('guides'),
    jobs: folder('jobs'),
    jobFigures: by(J('figures/jobs.json')),
    employerNames: by(J('employer-names.json'), 'blsName'),
    comparisons: J('figures/comparisons.json'),
    outcomeGroups: by(J('outcome-groups.json')),
    outcomeFigures: J('figures/outcome-groups.json'),
    colleges: by(colleges.colleges),
    collegeSources: colleges.sources,
    majorColleges: folder('figures/major-colleges'),
    closedColleges: by(J('closed-colleges.json')),
    collegeWebsites: by(J('college-websites.json')),
    photos: by(J('photos.json'), 'subject'),
    quotes: by(J('quotes.json')),
    sources: { ...folder('sources'), ...by(J('figures/sources.json')) },
  };
};
export const history = (n) => J(`histories/${n}-tests.json`).tests;
