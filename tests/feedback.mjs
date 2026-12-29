// Tests what feedback works out: a note's parts, the notes that wait in the browser, where notes go, and what a row in Notion holds.
// The running server is checked in scripts/behavior/feedback-server.ts, and the sheet in scripts/behavior/feedback.ts.
import { randomUUID } from 'node:crypto';
import { codeIn, deviceOf, fits, hasAnswer, isCode, makeNote, placeOf } from '../apps/web/src/feedback/note.ts';
import { questions } from '../apps/web/src/feedback/questions.ts';
import { waitingNotes } from '../apps/web/src/feedback/waiting.ts';
import { COLUMNS, notionAt, toRow } from '../apps/web/src/feedback/server/notion.ts';
import { TIMES, liveSettings, sampleSettings } from '../apps/web/src/feedback/server/settings.ts';
import { feedbackSent } from '../schema/records.ts';
let good = 0,
  n = 0;
const same = (what, saw, want) => {
  n++;
  const ok = JSON.stringify(saw) === JSON.stringify(want);
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Feedback ', what, ok ? '' : JSON.stringify(saw)?.slice(0, 600));
};

// ---------- Where a note comes from ----------
const page = (address, more) => placeOf(address, more);
same('each page by its address', ['/', '/test', '/my-results/test-12', '/my-results', '/majors', '/how-it-works', '/feedback'].map((a) => page(a).page), ['home', 'test', 'test-result', 'my-results', 'browse-majors', 'how-it-works', 'feedback']); // prettier-ignore
same('a major’s page also records the major, and the section if the menu marks one', [page('/majors/geology', { section: 'careers' }), page('/majors/geology')], [{ page: 'major', guide: 'geology', section: 'careers' }, { page: 'major', guide: 'geology' }]); // prettier-ignore
same('a section is only for a major’s page', page('/how-it-works', { section: 'careers' }), { page: 'how-it-works' });
same('an extra slash or capital letters don’t matter', [page('/majors/').page, page('/Majors/Geology/').guide, page('//').page], ['browse-majors', 'geology', 'home']);
same('what the page says about itself wins over its address', page('/my-results/test-9', { says: 'page-not-found' }), { page: 'page-not-found' });
same('any other address isn’t a page', ['/old', '/majors/geology/more', '/my-results/test-x'].map((a) => page(a).page), Array(3).fill('page-not-found'));

// ---------- What goes with it ----------
const device = (touch, width, height) => deviceOf({ touch, width, height });
same('a phone, also turned sideways', [device(true, 390, 844), device(true, 844, 390)], ['phone', 'phone']);
same('a tablet, and a computer, also a small one', [device(true, 744, 1133), device(false, 1366, 768), device(false, 500, 500)], ['tablet', 'computer', 'computer']);
same('a tester code in a link', [codeIn('?t=T07'), codeIn('?t=T%2007'), codeIn('?t='), codeIn(''), codeIn(`?t=${'a'.repeat(25)}`)], ['T07', undefined, undefined, undefined, undefined]);
same('which tester codes are allowed', ['T07', 'a-b_C9', 'T 07', 'é', ''].map(isCode), [true, true, false, false, false]);
const note = (more = {}) => makeNote({ id: randomUUID(), answers: { closerLook: 4 }, page: 'home', device: 'phone', testsTaken: 0, browserId: randomUUID(), ...more });
same('a note has only the schema’s fields, and leaves out what isn’t there', Object.keys(note({ testerCode: '', interestCode: undefined, answers: { recommend: 5, newMajor: undefined, comment: ' ' } })).sort(), ['answers', 'browserId', 'device', 'id', 'page', 'testsTaken']); // prettier-ignore
same('a comment loses the spaces around it', note({ answers: { comment: '  Hi\n' } }).answers, { comment: 'Hi' });
same('a comment with a lone curly bracket is sent as it is', note({ answers: { comment: 'I like it :}' } })?.answers, { comment: 'I like it :}' });
same('no note without an answer', note({ answers: { comment: '  ' } }), undefined);
same('spaces aren’t an answer', [{}, { comment: ' ' }, { comment: 'x' }, { closerLook: 1 }, { closerLook: undefined }].map(hasAnswer), [false, false, true, true, false]);
same('every answer on the sheet is one the schema takes', questions.flatMap((q) => ('low' in q ? [1, 2, 3, 4, 5] : 'choices' in q ? q.choices.map(([v]) => v) : ['x']).filter((v) => !note({ answers: { [q.id]: v } }))), []); // prettier-ignore

// ---------- The comment's limit ----------
const a = 'a'.repeat(1499);
same('up to 1,500 characters stay as they are', fits(a + 'b', 1500), { comment: a + 'b', cursor: 1500 });
same('one more at the end isn’t taken', fits(a + 'bc', 1501), { comment: a + 'b', cursor: 1500 });
same('one pasted in the middle isn’t either, and the end stays', fits('ab' + 'XYZ' + 'c'.repeat(1498), 5), { comment: 'ab' + 'c'.repeat(1498), cursor: 2 });
same('part of what’s pasted fits', fits('XYZ' + 'c'.repeat(1498), 3), { comment: 'XY' + 'c'.repeat(1498), cursor: 2 });
same('an emoji counts once, and is never cut in half', [...fits('👍'.repeat(1501), 3002).comment].length, 1500);

// ---------- Notes that wait ----------
const browser = (more = {}) => {
  const kept = new Map();
  return { kept, getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => void kept.set(k, v), removeItem: (k) => void kept.delete(k), key: (i) => [...kept.keys()][i] ?? null, get length() { return kept.size; }, ...more }; // prettier-ignore
};
let store = browser();
store.setItem('met:settings', '{"format":1}');
const [one, two] = [waitingNotes(() => store), waitingNotes(() => store)]; // two tabs
const [x, y] = [note(), note()];
same('two tabs each add a note, and both see both', [one.add(x), two.add(y), one.all().length, two.all().map((w) => w.id).sort()], [true, true, 2, [x.id, y.id].sort()]);
one.remove(x.id);
same('a note one tab removes is gone for both, and the other stays', [one.all(), two.all()], [[y], [y]]);
store.setItem('met:feedback:broken', '{oops');
store.setItem(`met:feedback:${randomUUID()}`, JSON.stringify(y));
same('a damaged one is skipped', one.all(), [y]);
same('the student’s settings aren’t touched', store.getItem('met:settings'), '{"format":1}');
const refuse = () => {
  throw new Error('Refused');
};
const blocked = waitingNotes(refuse);
same('blocked saving is noticed, and nothing breaks', [blocked.add(x), blocked.all(), blocked.remove(x.id)], [false, [], undefined]);
const full = waitingNotes(() => browser({ setItem: refuse }));
same('full storage is noticed', full.add(x), false);
const { key, length, ...plain } = browser();
const staged = waitingNotes(() => plain);
staged.add(x);
same('a private state page’s store works too', staged.all(), [x]);
two.removeAll();
same('Delete all my tests takes every waiting note, also damaged ones, and nothing else', [one.all(), [...store.kept.keys()]], [[], ['met:settings']]);
staged.removeAll();
same('in a private state page’s store too, and blocked storage breaks nothing', [staged.all(), blocked.removeAll()], [[], undefined]);

// ---------- Where notes go ----------
const env = { NOTION_TOKEN: ' key ', NOTION_DATABASE_ID: 'database', HOST: '0.0.0.0' };
same('the live site sends them to Notion', liveSettings(env), { to: { address: 'https://api.notion.com', token: 'key', database: 'database' } });
same('a missing setting turns feedback off, and is named', [liveSettings({ ...env, NOTION_TOKEN: '' }).off, liveSettings({ HOST: '0.0.0.0' }).off], ['NOTION_TOKEN isn’t set', 'NOTION_TOKEN and NOTION_DATABASE_ID aren’t set']);
same('a server that only this computer can open leaves real notes alone', [undefined, '', 'localhost', '127.0.0.1', '127.1', '::1'].map((HOST) => liveSettings({ ...env, HOST }).to), Array(6).fill(undefined));
same('the live site knows nothing about a stand-in', liveSettings({ ...env, FEEDBACK_STAND_IN: '{"port":1}' }).to.address, 'https://api.notion.com');
same('the sample site never uses the real settings', [sampleSettings(env).to, sampleSettings({ ...env, FEEDBACK_STAND_IN: '{"port":4321}' }).to], [undefined, { address: 'http://127.0.0.1:4321', token: 'made-up-key', database: 'made-up-database' }]);
same('a stand-in can only be on this computer', sampleSettings({ FEEDBACK_STAND_IN: '{"port":"1@example.org"}' }).to.address, 'http://127.0.0.1:NaN');
same('a cleanup every 24 hours, and an address is forgotten after one', [TIMES.day, TIMES.hour], [86_400_000, 3_600_000]);

// The live site's own requests, with nothing going out
const asked = [];
const real = globalThis.fetch;
globalThis.fetch = async (to, { method, headers, body }) => {
  asked.push([method, to, headers.Authorization, headers['Notion-Version'], body]);
  return Response.json(to.includes('/databases/') ? { data_sources: [{ id: 'rows' }] } : to.includes('/query') ? { results: [] } : { object: 'page' });
};
const notion = notionAt(liveSettings(env).to, 1000);
const sent = { ...note({ answers: { closerLook: 2, comment: 'Hi' } }), sent: '2026-12-28T10:00:00.000Z' };
await notion.find(sent.id);
await notion.add(sent);
globalThis.fetch = real;
same('it asks only Notion, with the key', asked.map(([m, to, k, v]) => [m, to.split('?')[0], k, v]), [['GET', 'https://api.notion.com/v1/databases/database'], ['POST', 'https://api.notion.com/v1/data_sources/rows/query'], ['POST', 'https://api.notion.com/v1/pages']].map((r) => [...r, 'Bearer key', '2026-12-01'])); // prettier-ignore
same('a new row has the note’s values and no page content', JSON.parse(asked[2][4]), { parent: { type: 'data_source_id', data_source_id: 'rows' }, properties: toRow(sent) });

// ---------- A row in Notion ----------
const everything = note({ answers: { closerLook: 1, newMajor: 'no', easyToUse: 2, mostUseful: 'careers', recommend: 3, whereNow: 'high-school', comment: 'Hi' }, testerCode: 'T07', page: 'major', guide: 'geology', section: 'careers', testsTaken: 2, interestCode: 'RIA' }); // prettier-ignore
same('every part of a note has a column, and there are no others', Object.keys(toRow({ ...everything, sent: sent.sent })).sort(), Object.keys(COLUMNS).sort());
same('the schema has no part without a column', Object.keys(feedbackSent.def.shape).filter((k) => k !== 'answers' && !(k in COLUMNS)), []);
same('what isn’t answered stays empty', Object.keys(toRow(sent)).sort(), ['browserId', 'closerLook', 'comment', 'device', 'id', 'page', 'sent', 'testsTaken']);
const texts = toRow({ ...sent, answers: { comment: '👍'.repeat(1500) } }).comment.rich_text.map((t) => t.text.content);
same('a long comment is cut into pieces that Notion takes, and stays whole', [texts.every((t) => t.length <= 2000), texts.join('') === '👍'.repeat(1500)], [true, true]);

console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
