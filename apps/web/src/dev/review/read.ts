// Reads the files that the review page needs, straight from the content folder and the research folder. A file that's missing is
// normal while a guide is being written. One that can't be read gets reported on the page.
import fs from 'node:fs';
import path from 'node:path';

export type Folders = { data: string; research: string };

export function reader({ data, research }: Folders, id = '') {
  const problems: string[] = [];
  const json = (folder: string, name: string, file: string): any => {
    try {
      return JSON.parse(fs.readFileSync(path.join(folder, file), 'utf8'));
    } catch (e: any) {
      if (e.code !== 'ENOENT') problems.push(`${name}/${file}`);
      return undefined;
    }
  };
  return {
    id,
    problems,
    data: (file: string) => json(data, 'data', file),
    research: (file: string) => json(research, 'research', file),
    picture: (id: string): Buffer | undefined => {
      const file = path.join(data, 'images', `${id}.webp`);
      return fs.existsSync(file) ? fs.readFileSync(file) : undefined;
    },
  };
}
export type Reader = ReturnType<typeof reader>;

const names = (folder: string): string[] =>
  fs.existsSync(folder)
    ? fs.readdirSync(folder).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort() // prettier-ignore
    : [];
/** Every guide and job that can be reviewed */
export const reviewable = ({ data }: Folders) => ({ guides: names(path.join(data, 'guides')), jobs: names(path.join(data, 'jobs')) });

/** What an address means. If a guide and a job share an ID, the job's address starts with “job-”. */
export function whatIs(id: string, folders: Folders): { kind: 'guide' | 'job'; id: string } | undefined {
  const { guides, jobs } = reviewable(folders);
  if (guides.includes(id)) return { kind: 'guide', id };
  if (jobs.includes(id)) return { kind: 'job', id };
  const job = id.replace(/^job-/, '');
  return job !== id && jobs.includes(job) ? { kind: 'job', id: job } : undefined;
}
export const addressOf = (kind: 'guide' | 'job', id: string, folders: Folders) =>
  `/dev/review/${kind === 'job' && reviewable(folders).guides.includes(id) ? 'job-' : ''}${id}`;
