// The server's side of feedback, on running servers of its own, with a stand-in for Notion: each note is saved once, old ones go by themselves,
// nothing about a student gets into the log, and /api/health tells the truth.
import { spawn, type ChildProcess } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { check, must } from './kit.ts';
import { standIn, type Mood } from './notion.ts';

const SAMPLES = 'apps/web/dist-samples';
const LIVE = 'apps/web/dist';
const ANY = '/dev/states/shared/bar'; // these checks don't look at a page, but every check opens one
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const until = async (what: string, look: () => unknown | Promise<unknown>, patience = 10_000) => {
  for (const start = Date.now(); Date.now() - start < patience; await sleep(20)) if (await look()) return;
  must(false, what);
};
const freePort = () =>
  new Promise<number>((done) => {
    const s = net.createServer().listen(0, '127.0.0.1', () => {
      const { port } = s.address() as net.AddressInfo;
      s.close(() => done(port));
    });
  });

type Made = { notion?: Awaited<ReturnType<typeof standIn>>; times?: Record<string, number>; dist?: string; env?: Record<string, string>; before?: string };
/** Starts a server and keeps everything it writes. `before` is code that runs inside it first. */
async function server({ notion, times, dist = SAMPLES, env = {}, before }: Made = {}) {
  must(fs.existsSync(`${dist}/server/entry.mjs`), `There’s no build in ${dist}. Run “npm run build${dist === LIVE ? '' : ':samples'}” first`);
  const port = await freePort();
  const first = before && path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'met-feedback-')), 'before.mjs');
  if (first) fs.writeFileSync(first, before);
  const { NOTION_TOKEN, NOTION_DATABASE_ID, FEEDBACK_STAND_IN, ...safe } = process.env; // never the real ones
  let out = '';
  const running: ChildProcess = spawn('node', [...(first ? ['--import', first] : []), `${dist}/server/entry.mjs`], {
    env: { ...safe, HOST: '127.0.0.1', PORT: String(port), ...(notion && { FEEDBACK_STAND_IN: JSON.stringify({ port: notion.port, times: { wait: 400, look: 30, gap: 1, ...times } }) }), ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  running.stdout!.on('data', (d) => (out += d));
  running.stderr!.on('data', (d) => (out += d));
  let stopped: Promise<unknown> | undefined;
  const site = `http://127.0.0.1:${port}`;
  const post = (body: unknown, { headers = {}, raw }: { headers?: Record<string, string>; raw?: string } = {}) =>
    fetch(`${site}/api/feedback`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: raw ?? JSON.stringify(body) }).then((r) => r.status);
  return {
    site,
    post,
    log: () => out,
    ready: () => until('The server didn’t start', () => fetch(`${site}/api/feedback`).then(() => true, () => false)), // prettier-ignore
    health: async () => {
      const r = await fetch(`${site}/api/health`);
      return { status: r.status, ...((await r.json()) as { feedback: string; why?: string }) };
    },
    stop: () => (stopped ??= new Promise((done) => (running.exitCode !== null ? done(0) : (running.on('exit', done), running.kill())))),
  };
}
type Server = Awaited<ReturnType<typeof server>>;
type Notion = Awaited<ReturnType<typeof standIn>>;
/** A check with its own stand-in and server, stopped at the end whatever happens */
const serverCheck = (name: string, run: (its: { notion: Notion; start: (made?: Made) => Promise<Server> }) => Promise<void>, set: Parameters<typeof standIn>[0] = {}) =>
  check(`Feedback server: ${name}`, ANY, async () => {
    const notion = await standIn(set);
    const all: Server[] = [];
    const start = async (made: Made = {}) => {
      const s = await server({ notion, ...made });
      all.push(s);
      return s;
    };
    try {
      await run({ notion, start });
    } finally {
      await Promise.all(all.map((s) => s.stop()));
      await notion.stop();
    }
  });

const SECRET = 'Zebra lighthouse'; // in every comment, so it can be found anywhere it goes
const note = (more: Record<string, unknown> = {}) => ({
  id: randomUUID(),
  answers: { closerLook: 4, newMajor: 'not-sure', easyToUse: 5, mostUseful: 'what-its-like', recommend: 1, whereNow: 'community-college', comment: `${SECRET} “quoted”\n    at secret (/file.js:1:1)` },
  testerCode: 'Tester_77',
  page: 'major',
  guide: 'geology',
  section: 'get-ready',
  device: 'phone',
  testsTaken: 3,
  interestCode: 'RIA',
  browserId: randomUUID(),
  ...more,
}); // prettier-ignore

// ---------- Saved once ----------
serverCheck('a note is one row, with every part in its own column and nothing inside its page', async ({ notion, start }) => {
  const s = await start();
  await s.ready();
  const long = { ...note(), answers: { comment: '👍'.repeat(1500) } };
  const full = note();
  must((await s.post(full)) === 200 && (await s.post(long)) === 200, 'A note was refused');
  const { sent, ...row } = notion.read(notion.rows[0]);
  const { answers, ...rest } = full;
  must(JSON.stringify(Object.entries(row).sort()) === JSON.stringify(Object.entries({ ...rest, ...answers }).sort()), `The row is ${JSON.stringify(row)}`);
  must(Math.abs(Date.parse(sent) - Date.now()) < 10_000, `Its date is ${sent}`);
  must(notion.read(notion.rows[1]).comment === '👍'.repeat(1500), 'The longest comment isn’t whole');
});
serverCheck('a note sent again is saved once, also after the server restarts', async ({ notion, start }) => {
  const one = note();
  let s = await start();
  await s.ready();
  for (let i = 0; i < 3; i++) must((await s.post(one)) === 200, 'It wasn’t taken');
  await s.stop();
  s = await start();
  await s.ready();
  must((await s.post(one)) === 200, 'After a restart, it wasn’t taken');
  must(notion.rows.length === 1, `Notion has ${notion.rows.length} rows`);
});
serverCheck('ten copies at the same moment are saved once', async ({ notion, start }) => {
  notion.slow = 100;
  const s = await start();
  await s.ready();
  const one = note();
  const answers = await Promise.all(Array.from({ length: 10 }, () => s.post(one)));
  must(answers.every((a) => a === 200), `The answers were ${answers}`);
  must(notion.rows.length === 1, `Notion has ${notion.rows.length} rows`);
});
serverCheck('Notion saves a note and its answer never comes: the server finds the note, and says it’s saved', async ({ notion, start }) => {
  notion.mood = 'saves, but never answers';
  const s = await start();
  await s.ready();
  must((await s.post(note())) === 200, 'It says the note isn’t saved');
  must(notion.rows.length === 1, `Notion has ${notion.rows.length} rows`);
});
for (const restart of [false, true])
  serverCheck(`Notion saves a note and then goes quiet: the next try${restart ? ', after a restart,' : ''} doesn’t save it twice`, async ({ notion, start }) => {
    let s = await start();
    await s.ready();
    await s.health();
    const one = note();
    notion.mood = 'saves, but never answers';
    const first = s.post(one);
    await until('The note never got to Notion', () => notion.rows.length);
    notion.forAll = 'never answers';
    must((await first) === 503, 'It says the note is saved, and it can’t know');
    notion.mood = 'takes notes';
    notion.forAll = undefined;
    if (restart) {
      await s.stop();
      s = await start();
      await s.ready();
    }
    must((await s.post(one)) === 200, 'The next try failed');
    must(notion.rows.length === 1, `Notion has ${notion.rows.length} rows`);
  });
serverCheck('it never takes a silent Notion to mean that a note is new', async ({ notion, start }) => {
  const s = await start();
  await s.ready();
  await s.health();
  notion.forAll = 'answers nonsense';
  must((await s.post(note())) === 503 && !notion.rows.length, 'It saved a note without knowing whether it was there');
});
serverCheck('a copy that got in anyway goes to Trash in the cleanup, and the first one stays', async ({ notion, start }) => {
  const id = randomUUID();
  const [first, second] = [notion.addOld(2, id), notion.addOld(1, id)];
  const blank = [notion.addOld(1, ''), notion.addOld(1, '')]; // rows Richard added by hand
  await start();
  await until('The copy is still there', () => second.in_trash);
  must(!first.in_trash && !blank.some((r) => r.in_trash), 'It took more than the copy');
});

// ---------- The daily cleanup ----------
serverCheck('old notes go to Trash when the server starts, with no visitor. Newer ones stay. It reads every page of them.', async ({ notion, start }) => {
  notion.pageSize = 100;
  const old = Array.from({ length: 250 }, (_, i) => notion.addOld(26 + i / 10));
  const archived = notion.addOld(40, undefined, { is_archived: true }); // Notion can do this by itself
  const edges = [notion.addOld(24.99), notion.addOld(25.01)];
  const young = [notion.addOld(0), notion.addOld(12)];
  // Moved to a new database, so Notion's own date is new
  const moved = notion.addOld(30, undefined, { created_time: new Date().toISOString() });
  const s = await start();
  await until('Old notes are still there', () => notion.kept().length <= 3, 20_000);
  await until('The log doesn’t say so', () => s.log().includes('moved to Trash'));
  must([...old, archived, edges[1], moved].every((r) => r.in_trash), 'An old note is still there');
  must([edges[0], ...young].every((r) => !r.in_trash), 'A note newer than 25 days is gone');
  must(notion.asked.filter((a) => a === 'POST data_sources/notes/query').length === 3, 'It didn’t read three pages');
  must(/Feedback cleanup: 253 moved to Trash\./.test(s.log()), s.log());
});
serverCheck('it cleans up again the next day by itself, and one failed day doesn’t stop it', async ({ notion, start }) => {
  notion.forAll = 'is down';
  const s = await start({ times: { day: 600, again: 250 } });
  await until('It didn’t say that the cleanup failed', () => s.log().includes('the daily cleanup failed'));
  const first = notion.addOld(26);
  notion.forAll = undefined;
  await until('After a failed day, it never cleaned up again', () => first.in_trash);
  for (let day = 2; day < 4; day++) {
    const next = notion.addOld(26);
    await until(`It didn’t clean up on day ${day}`, () => next.in_trash);
  }
  must(s.log().includes('Feedback is working again.'), 'The log doesn’t say that it’s working again');
});
serverCheck('one note that won’t go to Trash doesn’t keep the others, and it’s tried again', async ({ notion, start }) => {
  const [stuck, other] = [notion.addOld(30), notion.addOld(29)];
  Object.defineProperty(stuck, 'in_trash', { get: () => false, set: () => {}, configurable: true });
  const s = await start({ times: { again: 200 } });
  await until('The other note is still there', () => other.in_trash);
  must((await s.health()).feedback === 'not working', 'It says all is well');
  Object.defineProperty(stuck, 'in_trash', { value: false, writable: true });
  await until('It wasn’t tried again', () => stuck.in_trash);
  await until('It still says it isn’t working', async () => (await s.health()).feedback === 'working');
});
for (const [what, change] of [
  ['tester code column is renamed', { testerCode: undefined, TesterCode: 'rich_text' }],
  ['two columns the cleanup reads are missing', { id: undefined, sent: undefined, Name: 'title' }],
  ['date column has the wrong type', { sent: 'rich_text' }],
] as [string, Record<string, string | undefined>][])
  serverCheck(`old notes still go to Trash when the ${what}, newer ones stay, and health says it isn’t working`, async ({ notion, start }) => {
    const [old, young, other] = [notion.addOld(40), notion.addOld(10), notion.addOld(10)];
    for (const [name, type] of Object.entries(change)) type ? (notion.columns[name] = type) : delete notion.columns[name];
    const s = await start({ times: { again: 200 } });
    await until('The old note is still there', () => old.in_trash);
    const next = notion.addOld(26);
    await until('The next old note is still there', () => next.in_trash);
    must(!young.in_trash && !other.in_trash, 'A newer note is gone');
    must((await s.health()).status === 503, 'It says all is well');
    must(s.log().includes('Notion’s database needs these columns'), s.log());
  });

// ---------- The log ----------
/** Everything in a note that could say something about a student, and the key */
const found = (log: string, sent: any[]) =>
  [SECRET, 'Zebra', 'quoted', 'secret', 'Tester_77', '127.0.0.1:', '::1', '203.0.113.9', '198.51.100.7', 'made-up-key', 'not-sure', 'what-its-like', 'community-college', 'get-ready', 'geology', 'RIA', ...sent.flatMap((n) => [n.id, n.browserId])].filter((w) => w && log.includes(w)); // prettier-ignore
const VIA = { 'X-Forwarded-For': '203.0.113.9', 'X-Real-IP': '198.51.100.7' };
/** Astro says where it listens when it starts, and that's the server's own address */
const said = (s: Server) => s.log().replace(/^.*Server listening on.*$\n?/gm, '');
for (const [mood, status, line] of [
  ['takes notes', 200, undefined],
  ['refuses', 503, 'Feedback isn’t working: a note wasn’t saved. The reason: Notion refused (400, validation_error).'],
  ['never answers', 503, 'Feedback isn’t working: a note wasn’t saved. The reason: Notion didn’t answer, or its answer made no sense.'],
  ['answers nonsense', 503, 'Feedback isn’t working: a note wasn’t saved. The reason: Notion didn’t answer, or its answer made no sense.'],
  ['is down', 503, 'Feedback isn’t working: a note wasn’t saved. The reason: Notion didn’t answer, or its answer made no sense.'],
  ['is busy', 503, 'Feedback isn’t working: a note wasn’t saved. The reason: Notion is busy (429).'],
] as [Mood, number, string?][])
  serverCheck(`the log has no answers and no addresses when Notion ${mood}, and says what happened`, async ({ notion, start }) => {
    const s = await start();
    await s.ready();
    await s.health();
    notion.mood = mood;
    const sent = [note(), note()];
    for (const n of sent) must((await s.post(n, { headers: VIA })) === status, 'It gave another answer');
    await sleep(50);
    must(!found(said(s), sent).length, `The log has “${found(said(s), sent)}”: ${s.log()}`);
    must(line ? said(s).split(line).length === 3 : said(s).trim() === '', `The log says: ${said(s)}`);
  });
const BAD: [what: string, body: any][] = [
  ['a name', { ...note(), name: SECRET }],
  ['an email inside the answers', { ...note(), answers: { closerLook: 3, email: `${SECRET}@example.org` } }],
  ['a date from the browser', { ...note(), sent: '2020-01-01T00:00:00Z' }],
  ['a score of 6', { ...note(), answers: { closerLook: 6 } }],
  ['a score as a word', { ...note(), answers: { closerLook: '4' } }],
  ['an unknown answer', { ...note(), answers: { newMajor: SECRET } }],
  ['no answers', { ...note(), answers: {} }],
  ['a comment of 1,501 characters', { ...note(), answers: { comment: 'a'.repeat(1501) } }],
  ['a bad tester code', { ...note(), testerCode: `${SECRET}!` }],
  ['an unknown page', { ...note(), page: 'review' }],
  ['a major that isn’t in the catalog', { ...note(), guide: 'zebra-lighthouse' }],
  ['an ID that isn’t one', { ...note(), id: '1' }],
  ['a list', [note()]],
  ['nothing', null],
];
serverCheck('it refuses anything that isn’t a note, saves none of it, and logs none of it', async ({ notion, start }) => {
  const s = await start();
  await s.ready();
  await s.health();
  const asked = notion.asked.length;
  for (const [what, body] of BAD) must((await s.post(body, { headers: VIA })) === 400, `It took ${what}`);
  must((await s.post(0, { raw: `{"id": ${SECRET}` })) === 400, 'It took something that isn’t JSON');
  must((await s.post(0, { raw: '' })) === 400, 'It took an empty note');
  for (const type of ['text/plain', 'application/x-www-form-urlencoded']) must([403, 415].includes(await s.post(note(), { headers: { 'Content-Type': type } })), `It took ${type}, which another website can send`);
  // Too long, saying so, and without saying so
  const long = JSON.stringify({ ...note(), extra: SECRET.repeat(2000) });
  must((await s.post(0, { raw: long })) === 413, 'It took a note that’s too long');
  const chunked = await new Promise<number>((done) => {
    const r = http.request(`${s.site}/api/feedback`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Transfer-Encoding': 'chunked' } }, (a) => (a.resume(), done(a.statusCode!)));
    r.on('error', () => done(413)); // it hung up, which is fine too
    for (let i = 0; i < long.length; i += 5000) r.write(long.slice(i, i + 5000));
    r.end();
  });
  must(chunked === 413, `It answered ${chunked} to a long note that hid its length`);
  // Someone who leaves halfway
  await new Promise<void>((done) => {
    const r = http.request(`${s.site}/api/feedback`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': 9000 } });
    r.on('error', () => done());
    r.write(`{"comment":"${SECRET}`);
    setTimeout(() => (r.destroy(), done()), 100);
  });
  for (const method of ['GET', 'PUT', 'DELETE']) must((await fetch(`${s.site}/api/feedback`, { method })).status === 405, `It answers ${method}`);
  await sleep(100);
  must(!notion.rows.length && notion.asked.length === asked, 'Something got to Notion');
  must(!found(said(s), []).length, `The log has “${found(said(s), [])}”: ${s.log()}`);
  must((await s.health()).feedback === 'working', 'Bad notes count as trouble');
  must((await s.post(note())) === 200, 'It doesn’t take a good note any more');
});
serverCheck('a mistake in the server’s own code, quoting the note, doesn’t reach the log, and the server goes on', async ({ start }) => {
  const s = await start({
    // Keeps the last words that were read, and quotes them in an error, as JavaScript's own errors can
    before: `const read = TextDecoder.prototype.decode; let last = '';
      TextDecoder.prototype.decode = function (...a) { return (last = read.apply(this, a)); };
      const date = Date.prototype.toISOString; let once = true;
      Date.prototype.toISOString = function () { if (once && last.includes('Zebra')) { once = false; throw new RangeError('Not a date: ' + last); } return date.call(this); };`,
  });
  await s.ready();
  await s.health();
  const n = note();
  must((await s.post(n, { headers: VIA })) === 503, 'The mistake never happened, so this looks at nothing');
  must(!found(said(s), [n]).length, `The log has “${found(said(s), [n])}”: ${s.log()}`);
  must(said(s).includes('a mistake in the server’s own code (RangeError)'), `The log says: ${said(s)}`);
  must((await s.post(n)) === 200 && (await s.health()).feedback === 'working', 'It didn’t recover');
});

// ---------- Sixty an hour ----------
serverCheck('60 notes an hour from one address, whatever the note says about where it’s from. Then the address is forgotten.', async ({ notion, start }) => {
  const s = await start({ times: { hour: 4000 } });
  await s.ready();
  const began = Date.now();
  for (let i = 0; i < 60; i++) must((await s.post(note(), { headers: { 'X-Forwarded-For': `203.0.113.${i}` } })) === 200, `Number ${i + 1} was refused`);
  must(Date.now() - began < 3500, 'This computer is too slow to send 60 notes in the made-up hour');
  for (const headers of [{}, VIA, { Forwarded: 'for=203.0.113.99' }]) must((await s.post(note(), { headers: headers as any })) === 429, 'Number 61 was taken');
  must(notion.rows.length === 60, `Notion has ${notion.rows.length} rows`);
  must((await s.health()).feedback === 'working', 'The limit counts as trouble');
  await sleep(4100);
  must((await s.post(note())) === 200, 'The address isn’t forgotten after the hour');
});

// ---------- /api/health ----------
serverCheck('health: not working after a refused note, until a note is saved', async ({ notion, start }) => {
  const s = await start({ times: { again: 100 } });
  await s.ready();
  must(JSON.stringify(await s.health()) === '{"status":200,"feedback":"working"}', `At the start: ${JSON.stringify(await s.health())}`);
  notion.mood = 'refuses';
  await s.post(note());
  await sleep(400); // it looks at Notion again in between, and that alone doesn't show that notes are saved
  const now = await s.health();
  must(now.status === 503 && now.feedback === 'not working' && !found(JSON.stringify(now), []).length, `After a refused note: ${JSON.stringify(now)}`);
  notion.mood = 'takes notes';
  await s.post(note());
  must((await s.health()).status === 200, 'It isn’t working again after a saved note');
  must(s.log().trim().endsWith('Feedback is working again.'), 'The log doesn’t say so');
});
for (const mood of ['is down', 'never answers', 'is busy'] as Mood[])
  serverCheck(`health: when Notion ${mood} for new notes only, being able to read it isn’t enough to say it works`, async ({ notion, start }) => {
    const s = await start({ times: { again: 100 } });
    await s.ready();
    await s.health();
    notion.mood = mood;
    must((await s.post(note())) === 503 && (await s.health()).status === 503, 'It says it’s working');
    await sleep(400); // it looks at Notion again in between
    must((await s.health()).status === 503 && !s.log().includes('working again'), 'It says it’s working, and Notion still can’t save a note');
    notion.mood = 'takes notes';
    must((await s.post(note())) === 200 && (await s.health()).status === 200, 'It isn’t working again after a saved note');
  });
serverCheck('health: after Notion was down for everything, one saved note brings it back', async ({ notion, start }) => {
  const s = await start({ times: { again: 100 } });
  await s.ready();
  await s.health();
  notion.mood = notion.forAll = 'is down';
  const one = note();
  must((await s.post(one)) === 503 && (await s.health()).status === 503, 'It says it’s working');
  notion.forAll = undefined;
  await sleep(400);
  must((await s.health()).status === 503, 'It says it’s working, and Notion still can’t save a note');
  notion.mood = 'takes notes';
  must((await s.post(one)) === 200 && (await s.health()).status === 200, 'It isn’t working again after the same note was saved');
});
serverCheck('health: a repeat of a note that was saved earlier says nothing about new ones', async ({ notion, start }) => {
  const s = await start({ times: { hour: 200, again: 100 } });
  await s.ready();
  const one = note();
  must((await s.post(one)) === 200, 'It wasn’t taken');
  await sleep(400); // until the server forgets it, and has to ask Notion
  notion.mood = 'refuses';
  await s.post(note());
  must((await s.post(one)) === 200, 'The repeat wasn’t taken');
  must((await s.health()).status === 503 && !s.log().includes('working again'), 'It says it’s working, and Notion still refuses new notes');
});
serverCheck('health: working again by itself when the note turns out to be saved after all', async ({ notion, start }) => {
  const s = await start({ times: { again: 200 } });
  await s.ready();
  await s.health();
  notion.mood = 'saves, but never answers';
  const first = s.post(note());
  await until('The note never got to Notion', () => notion.rows.length);
  notion.forAll = 'never answers';
  must((await first) === 503 && (await s.health()).status === 503, 'It says it’s working');
  notion.forAll = undefined;
  await until('It never went back to working', async () => (await s.health()).status === 200);
});
serverCheck('health: not working when a column is missing or has the wrong type, before any student sends a note', async ({ notion, start }) => {
  delete notion.columns.whereNow;
  notion.columns.testsTaken = 'rich_text';
  const s = await start({ times: { again: 200 } });
  await s.ready();
  must((await s.health()).status === 503, 'It says it’s working');
  must(s.log().includes('needs these columns, with the right types: whereNow, testsTaken'), s.log());
  Object.assign(notion.columns, { whereNow: 'select', testsTaken: 'number' });
  await until('It never went back to working', async () => (await s.health()).status === 200);
});

// ---------- The two builds ----------
check('Feedback server: with no settings, health says it isn’t working and a note isn’t lost without a word', ANY, async () => {
  for (const dist of [SAMPLES, LIVE]) {
    const s = await server({ dist });
    try {
      await s.ready();
      const n = note();
      must((await s.health()).status === 503, `${dist}: health says it’s working`);
      must((await s.post(n)) === 503, `${dist}: it says the note is saved`);
      must(/^Feedback isn’t working: /m.test(s.log()) && !found(said(s), [n]).length, `${dist}: ${s.log()}`);
      for (const page of ['/review', '/review/']) must((await fetch(s.site + page)).status === 404, `${dist}: ${page} exists`);
    } finally {
      await s.stop();
    }
  }
});
check('Feedback server: no check can reach the real Notion, even with the real settings on this computer', ANY, async () => {
  // Stands in front of everything the server could ask for, and lets nothing out
  const before = `globalThis.fetch = async (to) => { console.log('ASKED ' + to); throw new Error('Nothing gets out'); };`;
  const env = { NOTION_TOKEN: 'looks-real', NOTION_DATABASE_ID: 'looks-real' };
  for (const dist of [SAMPLES, LIVE]) {
    const s = await server({ dist, before, env });
    try {
      await s.ready();
      await s.post(note());
      await s.health();
      must(!s.log().includes('ASKED'), `${dist}: ${s.log()}`);
      must(!s.log().includes('looks-real'), `${dist}: the key is in the log`);
    } finally {
      await s.stop();
    }
  }
});
check('Feedback server: the live build has no stand-in, and the sample build doesn’t know where Notion is', ANY, async () => {
  const all = (dist: string) => fs.readdirSync(dist, { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && /\.(m?js|html|json)$/.test(f.name)).map((f) => fs.readFileSync(path.join(f.parentPath, f.name), 'utf8')).join('\n'); // prettier-ignore
  must(fs.existsSync(LIVE), 'There’s no live build. Run “npm run build” first');
  const [live, samples] = [all(LIVE), all(SAMPLES)];
  must(live.includes('api.notion.com') && samples.includes('FEEDBACK_STAND_IN'), 'This looks in the wrong place');
  must(!/FEEDBACK_STAND_IN|made-up-key|made-up-database/.test(live), 'The live build has the stand-in');
  must(!samples.includes('api.notion.com'), 'The sample build has Notion’s address');
  const browser = all(`${LIVE}/client`);
  must(!/NOTION_|api\.notion\.com/.test(browser), 'The browser gets something that belongs to the server');
});
