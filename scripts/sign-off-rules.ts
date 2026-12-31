// The rules behind “npm run sign-off”, kept apart from the command so the tests can try them on made-up files.
// It tries the sign-off on a temporary copy of data/ first. The real file changes only if everything passes.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fingerprint, photoFingerprint, signed } from './fingerprint.ts';

export type Folders = { data: string; research: string; samples: string; now?: Date };
type Result = { ok: boolean; lines: string[] };

const ROOT = path.join(import.meta.dirname, '..');
const HOW = ['To sign a guide: npm run sign-off -- guide geology "Your Name"', 'To sign a job:   npm run sign-off -- job hydrologist "Your Name"'];
// Only another sign-off can fix these. If they blocked this one, two files that changed in the same week could never be signed.
const WAITING = /^((?:guides|jobs)\/[^:]+): (was edited after sign-off|has a photo or crop that changed after sign-off, so it needs a new sign-off)$/;

const refuse = (problems: string[], more: string[] = []): Result => ({
  ok: false,
  lines: ['NOT SIGNED. Nothing was changed.', `Fix this first (${problems.length})`, ...problems.map((p) => `  - ${p}`), ...more],
});
/** The date where the reviewer is, not in London */
const dayOf = (d: Date) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-');

export function signOff(args: string[], { data, research, samples, now = new Date() }: Folders): Result {
  const [kind, id, name] = args;
  if (args.length !== 3 || !['guide', 'job'].includes(kind) || !name.trim())
    return { ok: false, lines: ['NOT SIGNED. The command needs three things: guide or job, its ID, and the reviewer’s name in quotation marks.', ...HOW.map((h) => `  ${h}`)] };
  const read = (f: string, folder = data): any => {
    try {
      return JSON.parse(fs.readFileSync(path.join(folder, f), 'utf8'));
    } catch {
      return undefined;
    }
  };
  const isGuide = kind === 'guide',
    file = `${kind}s/${id}.json`;
  if (!/^[a-z0-9-]+$/.test(id) || !fs.existsSync(path.join(data, file))) return refuse([`There’s no ${kind} called “${id}” in data/${kind}s/`]);
  const text = read(file);
  if (!text) return refuse([`data/${file} can’t be read. Ask Claude to repair it`]);

  // 1. What only this script checks
  const problems: string[] = [];
  const people = read('reviewers.json');
  if (!Array.isArray(people)) problems.push('data/reviewers.json can’t be read, so there’s no list of who can sign');
  else if (!people.some((p) => p.name === name)) problems.push(`“${name}” isn’t in data/reviewers.json. It has: ${people.map((p) => p.name).join(', ')}`);
  const report = read(`${isGuide ? 'majors' : 'jobs'}/${id}/report.json`, research),
    checker = `/guide-checker ${isGuide ? '' : 'job '}${id}`,
    version = fingerprint(text);
  if (!report?.version) problems.push(`Claude hasn’t checked it against its sources yet. Run ${checker}`);
  else if (report.version !== version) problems.push(`The text changed after the checker’s last report. Run ${checker} recheck`);
  if (isGuide) {
    if (text.status === 'draft') problems.push(`It’s still a draft. Run /guide-drafter ${id} final`);
    else if (!['ready-for-review', 'published'].includes(text.status)) problems.push('Its status isn’t “ready-for-review” or “published”');
    for (const { job } of text.careers?.jobs ?? []) {
      const j = read(`jobs/${job}.json`),
        command = `npm run sign-off -- job ${job} "${name}"`;
      if (!j) problems.push(`The job ${job} has no text yet`);
      else if (!j.signOff) problems.push(`The job ${j.name} isn’t signed yet. Review it, then run: ${command}`);
      else if (!signed(j)) problems.push(`The job ${j.name} changed after it was signed. Review it, then run: ${command}`);
    }
  }
  const photos = read('photos.json') ?? [],
    photo = isGuide ? photos.find((p: any) => p.subject === `major-${id}`) : undefined;
  if (photo && !fs.existsSync(path.join(data, 'images', `${photo.id}.webp`)))
    problems.push(`Its photo is listed, but the picture data/images/${photo.id}.webp isn’t there. Ask Claude to crop it`);
  if (problems.length) return refuse(problems, ['The content checks run once this is fixed, so they may find more.']);

  // 2. Every content check, on a copy
  const code = isGuide ? photoFingerprint(data, id, photos) : undefined;
  const stamp = { name, date: dayOf(now), version, ...(code && { photo: code }) };
  const { status, lastChecked, signOff: _old, typoFix: _typo, ...rest } = text;
  const result = isGuide ? { status: 'published', lastChecked, signOff: stamp, ...rest } : { ...rest, signOff: stamp };
  const saved = JSON.stringify(result, null, 2) + '\n';
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'met-signing-'));
  const waiting = new Set<string>();
  try {
    fs.cpSync(data, copy, { recursive: true });
    const check = (...command: string[]) => {
      const r = spawnSync('node', command, { cwd: ROOT, encoding: 'utf8' });
      const stops = (r.stdout ?? '').split('\n').filter((l) => l.startsWith('STOP  ')).map((l) => l.slice(6)); // prettier-ignore
      if (r.status !== 0 && !stops.length) problems.push(`${command[0]} stopped before the end. Ask Claude to look at it`);
      for (const s of stops) {
        const [, other, why] = s.match(WAITING) ?? [];
        if (other && other !== file) waiting.add(`data/${other} ${why}`);
        else problems.push(s.replace('is published, but ', ''));
      }
    };
    const contentCheck = () => check('scripts/check.ts', '--data', copy, '--quiet');
    // AI text written for another answer only stops a guide that's ready for review. Once it's published, that just hides the text.
    if (isGuide) {
      fs.writeFileSync(path.join(copy, file), JSON.stringify({ ...rest, lastChecked, status: 'ready-for-review' }));
      contentCheck();
    }
    fs.writeFileSync(path.join(copy, file), saved);
    contentCheck();
    check('scripts/check-copies.ts', '--data', copy, '--samples', path.resolve(samples));
  } finally {
    fs.rmSync(copy, { recursive: true, force: true });
  }
  const failed = [...new Set(problems)];
  if (failed.length) return refuse(failed);

  // 3. The real file
  fs.writeFileSync(path.join(data, file), saved);
  const title = isGuide ? (read('majors.json') ?? []).find((m: any) => m.id === id)?.name : text.name;
  return {
    ok: true,
    lines: [
      `SIGNED. ${title}${isGuide ? ' is marked as published' : ''}.`,
      `  Reviewer: ${name}`,
      `  Date: ${stamp.date}`,
      `  Approved version: ${version}`,
      ...(isGuide ? [`  Photo code: ${code ?? 'none, because it has no photo of its own'}`] : []),
      `  Saved in data/${file}`,
      ...(waiting.size ? [`These still need their own sign-off, or the build stops (${waiting.size})`, ...[...waiting].map((w) => `  - ${w}`)] : []),
      'Only the file on this computer changed. Ask Claude to put it in a pull request, then merge that.',
    ],
  };
}
