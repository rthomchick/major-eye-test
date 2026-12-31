// Tests the rules behind “npm run sign-off”, always on made-up files in a temporary folder. It calls the rules directly and never runs the
// command, because only Richard signs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fingerprint, photoFingerprint } from '../scripts/fingerprint.ts';
import { signOff } from '../scripts/sign-off-rules.ts';
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'met-sign-'));
process.on('exit', () => fs.rmSync(T, { recursive: true, force: true }));
let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Sign-off ', what, ok ? '' : JSON.stringify(saw)?.slice(0, 900));
};
const [START, NOW, NO_SAMPLES] = ['start', 'now', 'no-samples'].map((f) => path.join(T, f));
const folders = { data: path.join(NOW, 'data'), research: path.join(NOW, 'research'), samples: NO_SAMPLES };
const read = (f) => JSON.parse(fs.readFileSync(path.join(NOW, f), 'utf8'));
const write = (f, o) => (fs.mkdirSync(path.dirname(path.join(NOW, f)), { recursive: true }), fs.writeFileSync(path.join(NOW, f), JSON.stringify(o, null, 2) + '\n'));
const change = (f, fn) => {
  const o = read(f);
  write(f, fn(o) ?? o);
};
const remove = (f) => fs.rmSync(path.join(NOW, f), { recursive: true, force: true });
const fresh = () => {
  fs.rmSync(NOW, { recursive: true, force: true });
  fs.cpSync(START, NOW, { recursive: true });
};
const GEOLOGY = 'data/guides/geology.json', // ready to sign, and has its own photo
  JOB = 'data/jobs/geological-technician.json'; // ready to sign
const reportOf = (f) => f.replace(/^data\/guides/, 'research/majors').replace(/^data\/jobs/, 'research/jobs').replace(/\.json$/, '/report.json');
/** The checker looks at the text as it is now */
const checked = (f) => write(reportOf(f), { id: path.basename(f, '.json'), version: fingerprint(read(f)), rounds: [{ round: 1, date: '2026-12-23', results: [] }] });
const signed = (f) => change(f, (o) => void (o.signOff = { name: 'Trial Reviewer', date: '2026-12-23', version: fingerprint(o) }));

// ---------- Made-up files that look like real ones ----------
// The samples say “Made-up” all over, and the sign-off refuses those. So this copy says something else instead.
const plain = (s) =>
  s
    .replace(/\bexample-/g, 'trial-')
    .replace(/\bexample\.(org|com|net|edu|gov)\b/g, 'trial.$1')
    .replace(/Made-up ([a-z])/g, (_, c) => c.toUpperCase())
    .replace(/"Made up\.?"/g, '"Trial words"')
    .replace(/([/@])made-up/g, '$1trial')
    .replace(/madeup(\w{5})/g, 'atrial$1')
    .replace(/"Example /g, '"Trial ')
    .replace(/"99\.(\d{4})"/g, '"98.$1"')
    .replace(/"999(\d{3})"/g, '"998$1"');
fs.mkdirSync(NO_SAMPLES);
fs.cpSync('fixtures', folders.data, { recursive: true });
for (const f of ['README.md', 'components.json', 'feedback.json', 'long-guide.json', 'histories', 'research']) remove(`data/${f}`);
for (const f of fs.readdirSync(folders.data, { recursive: true, withFileTypes: true }).filter((f) => f.isFile())) {
  const from = path.join(f.parentPath, f.name);
  if (f.name.endsWith('.json')) fs.writeFileSync(from, plain(fs.readFileSync(from, 'utf8')));
  fs.renameSync(from, path.join(f.parentPath, plain(f.name)));
}
for (const f of fs.readdirSync(path.join(folders.data, 'jobs')).map((f) => `data/jobs/${f}`)) f === JOB ? checked(f) : signed(f);
// The other samples are kept short on purpose, so they aren't finished guides
remove('data/guides/italian.json');
change(GEOLOGY, ({ signOff, status, ...g }) => {
  g.getReady.tips.push({ question: 'Will my credits move with me?', answer: 'Ask a transfer counselor early.', for: 'both' });
  return { status: 'ready-for-review', ...g };
});
checked(GEOLOGY);
fs.renameSync(NOW, START);

// ---------- Running it ----------
/** Every file, so a test can tell which ones changed */
const files = () =>
  Object.fromEntries(
    fs
      .readdirSync(NOW, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile())
      .map((f) => path.join(f.parentPath, f.name))
      .map((f) => [path.relative(NOW, f), createHash('sha256').update(fs.readFileSync(f)).digest('hex')]),
  );
const changed = (before, after) => [...new Set([...Object.keys(before), ...Object.keys(after)])].filter((f) => before[f] !== after[f]);
const sign = (args, prepare = () => {}, more = {}) => {
  fresh();
  prepare();
  const before = files();
  const r = signOff(args, { ...folders, now: new Date(2026, 11, 31, 12), ...more });
  return { ok: r.ok, says: r.lines.join('\n'), changed: changed(before, files()) };
};
const guide = ['guide', 'geology', 'Trial Reviewer'],
  job = ['job', 'geological-technician', 'Trial Reviewer'];
const check = (...args) => {
  const r = spawnSync('node', args, { encoding: 'utf8' });
  return { code: r.status, says: r.stdout + r.stderr };
};
/** Has to say why, and leave every file as it was */
const refuses = (what, args, why, prepare, more) => {
  const r = sign(args, prepare, more);
  is(`refuses ${what}`, !r.ok && why.test(r.says) && /^NOT SIGNED/.test(r.says) && !r.changed.length, r);
  return r;
};

// ---------- A guide ----------
const first = sign(guide);
const now = read(GEOLOGY);
is('a finished guide gets signed', first.ok && /^SIGNED/.test(first.says), first);
is('it saves the reviewer, the date and the approved version', now.signOff?.name === 'Trial Reviewer' && now.signOff.date === '2026-12-31' && now.signOff.version === read(reportOf(GEOLOGY)).version, now.signOff);
is('and marks the guide published', now.status === 'published', now.status);
const code = check('scripts/check.ts', '--data', folders.data, '--photo-fingerprint', 'geology').says.trim();
is('the photo code is the one the check script gives', /^[0-9a-f]{12}$/.test(code) && now.signOff?.photo === code, [now.signOff, code]);
is('nothing else in the guide changes', JSON.stringify({ ...now, status: 0, signOff: 0 }) === JSON.stringify({ status: 0, lastChecked: now.lastChecked, signOff: 0, ...(({ status, lastChecked, ...g }) => g)(JSON.parse(fs.readFileSync(path.join(START, GEOLOGY), 'utf8'))) }), Object.keys(now));
is('and no other file changes', first.changed.join() === GEOLOGY, first.changed);
const after = [check('scripts/check.ts', '--data', folders.data, '--quiet'), check('scripts/check-copies.ts', '--data', folders.data, '--samples', NO_SAMPLES)];
is('the signed guide passes every content check', first.ok && after.every((r) => r.code === 0), after);
const bare = sign(guide, () => change('data/photos.json', (l) => l.filter((p) => p.subject !== 'major-geology')));
is('a guide with no photo of its own gets signed with no photo code', bare.ok && read(GEOLOGY).status === 'published' && !('photo' in read(GEOLOGY).signOff), bare);

// ---------- A job ----------
const one = sign(job);
const text = read(JOB);
is('a job’s text gets signed', one.ok && text.signOff?.name === 'Trial Reviewer' && text.signOff.date === '2026-12-31' && text.signOff.version === read(reportOf(JOB)).version, one);
is('with no published status and no photo code', !('status' in text) && !('photo' in (text.signOff ?? {})) && !/published/i.test(one.says), [text, one.says]);
is('and no other file changes', one.changed.join() === JOB, one.changed);

// ---------- Who signs, and what ----------
refuses('someone who isn’t in the list of reviewers', ['guide', 'geology', 'Somebody Else'], /Somebody Else.*reviewers\.json/);
refuses('a name that only nearly matches', ['guide', 'geology', 'trial reviewer'], /reviewers\.json/);
refuses('Claude, even if it’s in the list', ['guide', 'geology', 'Claude'], /can’t be Claude|Claude can’t sign/, () => change('data/reviewers.json', (l) => void l.push({ name: 'Claude', added: '2026-12-23' })));
refuses('everyone when the list of reviewers can’t be read', guide, /no list of who can sign/, () => fs.writeFileSync(path.join(NOW, 'data/reviewers.json'), '['));
refuses('a missing name', ['guide', 'geology'], /npm run sign-off -- guide geology/);
refuses('a name with no quotation marks around it', ['guide', 'geology', 'Trial', 'Reviewer'], /npm run sign-off -- guide geology/);
refuses('anything but a guide or a job', ['major', 'geology', 'Trial Reviewer'], /npm run sign-off -- guide geology/);
refuses('a guide that doesn’t exist', ['guide', 'biology', 'Trial Reviewer'], /no guide called “biology”/);
refuses('an ID that points somewhere else', ['guide', '../jobs/geological-technician', 'Trial Reviewer'], /no guide called/);
refuses('a guide that can’t be read', guide, /can’t be read/, () => fs.writeFileSync(path.join(NOW, GEOLOGY), '{'));

// ---------- The checker's last report ----------
refuses('a guide the checker hasn’t seen', guide, /\/guide-checker geology/, () => remove(reportOf(GEOLOGY)));
refuses('a guide whose text changed after the report', guide, /changed after the checker’s last report/, () => change(GEOLOGY, (g) => void (g.tagline.text += ' again')));
refuses('a job the checker hasn’t seen', job, /\/guide-checker job geological-technician/, () => remove(reportOf(JOB)));
refuses('a job whose text changed after the report', job, /changed after the checker’s last report/, () => change(JOB, (j) => void (j.name += 's')));
const notes = sign(guide, () => change(GEOLOGY, (g) => void (g.reviewerNotes = [{ about: 'Trial', note: 'A new note.' }])));
is('a note for the reviewer isn’t a change to the text', notes.ok, notes);

// ---------- Not ready ----------
refuses('a draft', guide, /still a draft/, () => change(GEOLOGY, (g) => void (g.status = 'draft')));
refuses('a guide with no status', guide, /status/, () => change(GEOLOGY, (g) => void delete g.status));
const [aJob, otherJob] = JSON.parse(fs.readFileSync(path.join(START, GEOLOGY), 'utf8')).careers.jobs.map((j) => `data/jobs/${j.job}.json`);
const unsigned = refuses('a guide with a job that isn’t signed, and gives the command for it', guide, /npm run sign-off -- job hydrologist "Trial Reviewer"/, () => change(aJob, (j) => void delete j.signOff));
is('and names only that job', !unsigned.says.includes(path.basename(otherJob, '.json')), unsigned.says);
refuses('a guide with a job that changed after it was signed', guide, /Hydrologists changed after it was signed/, () => change(aJob, (j) => void (j.name += 's')));
refuses('a guide with a job that has no text', guide, /hydrologist has no text yet/, () => remove(aJob));
const typo = sign(guide, () =>
  change(aJob, (j) => {
    j.description.text = j.description.text.replace('.', '!');
    j.typoFix = { name: 'Trial Reviewer', date: '2026-12-24', version: fingerprint(j) };
  }),
);
is('a job with an approved typo fix still counts as signed', typo.ok, typo);
const photoId = JSON.parse(fs.readFileSync(path.join(START, 'data/photos.json'), 'utf8')).find((p) => p.subject === 'major-geology').id;
refuses('a photo whose picture isn’t there', guide, new RegExp(`images/${photoId}\\.webp`), () => remove(`data/images/${photoId}.webp`));

// ---------- Any check that fails ----------
const edit = (f, fn) => () => (change(f, fn), checked(f));
refuses('a guide with a required part missing', guide, /getReady\.whereToCheck is missing/, edit(GEOLOGY, (g) => void delete g.getReady.whereToCheck));
refuses('a guide with text that’s too long', guide, /tagline is 97 characters; the limit is 85/, edit(GEOLOGY, (g) => void (g.tagline.text = 'x'.repeat(97))));
refuses('a job with text that’s too long', job, /description is 130 characters; the limit is 120/, edit(JOB, (j) => void (j.description.text = 'x'.repeat(130) + '[a]')));
const otherAnswer = (g) => void (g.careers.whatAiChanges.writtenFor = g.careers.whatAiChanges.writtenFor === 'might' ? 'tooSoon' : 'might');
refuses('AI text that was written for another answer', guide, /AI text was written for/, edit(GEOLOGY, otherAnswer));
refuses('that too in a guide that’s already published', guide, /AI text was written for/, edit(GEOLOGY, (g) => (otherAnswer(g), void (g.status = 'published'))));
refuses('a guide when another file has a mistake', guide, /fields\.json SCI: name is missing/, () => change('data/fields.json', (l) => void delete l[0].name));
refuses('made-up text', guide, /made-up text/, edit(GEOLOGY, (g) => void (g.tagline.text = 'Made-up tagline')));
refuses('a part that was copied from the samples', guide, /tagline is copied from/, () => write('samples/guides/geology.json', { tagline: read(GEOLOGY).tagline }), { samples: path.join(NOW, 'samples') });
const PATH = process.env.PATH;
refuses('everything when a check can’t run at all', guide, /stopped before the end/, () => void (process.env.PATH = T));
process.env.PATH = PATH;
const whole = refuses('several problems, and lists them together', ['guide', 'geology', 'Somebody Else'], /reviewers\.json[^]*last report/, () => change(GEOLOGY, (g) => void (g.tagline.text += ' again')));
is('and counts them', /\(2\)/.test(whole.says), whole.says);

// ---------- Signing again ----------
const old = { name: 'Trial Reviewer', date: '2026-12-01', version: '0123456789ab' };
const again = sign(guide, edit(GEOLOGY, (g) => ({ ...g, tagline: { ...g.tagline, text: 'A new tagline' }, status: 'published', signOff: old, typoFix: old })));
is('a published guide that changed can be signed again', again.ok && read(GEOLOGY).signOff?.date === '2026-12-31' && read(GEOLOGY).signOff.version === fingerprint(read(GEOLOGY)), again);
is('and its old typo fix goes away', !('typoFix' in read(GEOLOGY)), read(GEOLOGY).typoFix);
const cropped = sign(guide, () => {
  signOff(guide, folders);
  change('data/photos.json', (l) => void (l.find((p) => p.subject === 'major-geology').cropCenter.x += 5));
});
is('a new crop gets a new photo code', cropped.ok && read(GEOLOGY).signOff?.photo === photoFingerprint(folders.data, 'geology', read('data/photos.json')) && read(GEOLOGY).signOff.photo !== code, cropped);
// Two jobs can change in the same week. If each one blocked the other, neither could ever be signed.
const both = sign(job, () => change(aJob, (j) => void (j.name += 's')));
is('another job that’s waiting for a new sign-off doesn’t block this one', both.ok && both.changed.join() === JOB, both);
is('but it’s named', /jobs\/hydrologist\.json/.test(both.says), both.says);

// ---------- The date where the reviewer is ----------
process.env.TZ = 'America/Los_Angeles';
sign(job, () => {}, { now: new Date('2027-01-01T05:00:00Z') });
is('the date is the reviewer’s own, late in the evening', read(JOB).signOff?.date === '2026-12-31', read(JOB).signOff);

const left = fs.readdirSync(os.tmpdir()).filter((f) => f.startsWith('met-signing-'));
is('no temporary copies are left behind', !left.length, left);
console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
