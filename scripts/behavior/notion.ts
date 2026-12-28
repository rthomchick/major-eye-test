// A stand-in for Notion, on this computer. Every check of feedback uses it, and no check ever reaches the real one: the sample site doesn't
// know Notion's address. It keeps to the rules in Notion's own guide (https://developers.notion.com/reference), and can also refuse a note, not
// answer, or lose its answer. It has no checks of its own.
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { COLUMNS } from '../../apps/web/src/feedback/server/notion.ts';

export type Mood =
  | 'takes notes'
  | 'refuses' // and repeats what was sent, as Notion can
  | 'never answers'
  | 'saves, but never answers'
  | 'answers nonsense' // which is also what was sent
  | 'is down'
  | 'is busy';
export type Row = { id: string; created_time: string; properties: Record<string, any>; in_trash: boolean; is_archived: boolean };

const KEY = 'Bearer made-up-key';
const LIST = randomUUID(); // the part of the database that holds its rows
const textOf = (value: any) => (value?.title ?? value?.rich_text ?? []).map((t: any) => t.text.content).join('');

export async function standIn({ mood = 'takes notes', slow = 0 }: { mood?: Mood; slow?: number } = {}) {
  const rows: Row[] = [];
  const asked: string[] = []; // every request, as “POST pages”
  const it = {
    port: 0,
    rows,
    asked,
    /** How it answers new notes. `forAll` does the same to every other request. */
    mood,
    forAll: undefined as Mood | undefined,
    slow, // ms, before it answers
    columns: { ...COLUMNS } as Record<string, string>,
    pageSize: 100,
    /** Rows that aren't in Trash */
    kept: () => rows.filter((r) => !r.in_trash),
    /** A row as simple values */
    read: ({ properties }: Row) =>
      Object.fromEntries(Object.entries(properties).map(([name, v]) => [name, 'title' in v || 'rich_text' in v ? textOf(v) : 'select' in v ? v.select.name : 'date' in v ? v.date.start : v.number])) as Record<string, any>,
    /** Puts a note there from some days ago */
    addOld(days: number, id: string = randomUUID(), more: Partial<Row> = {}) {
      const then = new Date(Date.now() - days * 86_400_000).toISOString();
      const row = { id: randomUUID(), created_time: then, properties: { id: { title: [{ text: { content: id } }] }, sent: { date: { start: then } } }, in_trash: false, is_archived: false, ...more };
      rows.push(row);
      return row;
    },
    stop: () => new Promise<void>((done) => (server.close(() => done()), server.closeAllConnections())),
  }; // prettier-ignore

  const refuse = (status: number, code: string, message: string) => ({ status, body: { object: 'error', status, code, message } });
  const page = (r: Row, only?: string[]) => ({
    object: 'page',
    id: r.id,
    created_time: r.created_time,
    in_trash: r.in_trash,
    is_archived: r.is_archived,
    properties: Object.fromEntries(Object.entries(r.properties).filter(([name]) => !only || only.includes(name)).map(([name, v]) => [name, v.title ? { title: v.title.map((t: any) => ({ ...t, plain_text: t.text.content })) } : v])),
  }); // prettier-ignore

  const wrongIn = (properties: Record<string, any>) => {
    for (const [name, value] of Object.entries(properties)) {
      const type = it.columns[name];
      if (!type) return `${name} is not a property that exists.`;
      if (Object.keys(value).join() !== type) return `${name} is expected to be ${type}.`;
      const texts = value.title ?? value.rich_text;
      if (texts && (texts.length > 100 || texts.some((t: any) => typeof t.text?.content !== 'string' || t.text.content.length > 2000))) return `${name}.length should be ≤ 2000`;
      if (value.select && (!value.select.name || value.select.name.includes(','))) return `${name} isn't a valid option.`;
      if (type === 'number' && typeof value.number !== 'number') return `${name} should be a number.`;
    }
    return undefined;
  };

  const work = (method: string, address: URL, body: any): { status: number; body: any } => {
    const what = address.pathname.replace('/v1/', '');
    if (method === 'GET' && what === 'databases/made-up-database') return { status: 200, body: { object: 'database', data_sources: [{ id: LIST, name: 'Notes' }] } };
    if (method === 'GET' && what === `data_sources/${LIST}`) return { status: 200, body: { object: 'data_source', properties: Object.fromEntries(Object.entries(it.columns).map(([name, type]) => [name, { name, type }])) } };
    if (method === 'POST' && what === `data_sources/${LIST}/query`) {
      const id = body.filter?.title?.equals;
      // Notion gives only the title unless other columns are named, and refuses a name it doesn't know
      const named = address.searchParams.getAll('filter_properties');
      const unknown = [...named, ...(body.filter ? [body.filter.property] : [])].find((name) => !it.columns[name]);
      if (unknown) return refuse(400, 'validation_error', `Could not find property with name or id: ${unknown}`);
      const found = rows
        .filter((r) => !r.in_trash && (body.archive_status === 'all' || !r.is_archived) && (id === undefined || textOf(r.properties.id) === id))
        .sort((a, b) => a.created_time.localeCompare(b.created_time));
      const from = Number(body.start_cursor ?? 0);
      const size = Math.min(it.pageSize, body.page_size ?? 100);
      const more = from + size < found.length;
      const results = found.slice(from, from + size).map((r) => page(r, named.length ? named : Object.keys(it.columns).filter((name) => it.columns[name] === 'title')));
      return { status: 200, body: { object: 'list', results, has_more: more, next_cursor: more ? String(from + size) : null } };
    }
    if (method === 'POST' && what === 'pages') {
      if (body.parent?.data_source_id !== LIST) return refuse(404, 'object_not_found', 'Could not find data source.');
      const wrong = wrongIn(body.properties);
      if (wrong) return refuse(400, 'validation_error', `${wrong} You sent ${JSON.stringify(body)}`);
      const row = { id: randomUUID(), created_time: new Date().toISOString(), properties: body.properties, in_trash: false, is_archived: false };
      rows.push(row);
      return { status: 200, body: page(row) };
    }
    const row = rows.find((r) => what === `pages/${r.id}`);
    if (method === 'PATCH' && row) {
      if (typeof body.in_trash === 'boolean') row.in_trash = body.in_trash;
      return { status: 200, body: page(row) };
    }
    return refuse(404, 'object_not_found', `Could not find ${what}.`);
  };

  const server = http.createServer(async (request, response) => {
    let sent = '';
    for await (const part of request) sent += part;
    const address = new URL(request.url!, 'http://stand-in');
    const what = `${request.method} ${address.pathname.replace('/v1/', '').replace(LIST, 'notes')}`;
    asked.push(what);
    const answer = (status: number, words: string, headers = {}) => response.writeHead(status, { 'Content-Type': 'application/json', ...headers }).end(words);
    if (it.slow) await new Promise((r) => setTimeout(r, it.slow));
    if (request.headers.authorization !== KEY) return answer(401, JSON.stringify(refuse(401, 'unauthorized', 'API token is invalid.').body));
    if (request.headers['notion-version'] !== '2026-12-01') return answer(400, JSON.stringify(refuse(400, 'missing_version', 'Notion-Version').body));

    const now = what === 'POST pages' ? it.mood : (it.forAll ?? 'takes notes');
    if (now === 'never answers') return;
    if (now === 'refuses') return answer(400, JSON.stringify(refuse(400, 'validation_error', `body failed validation. You sent ${sent}`).body));
    if (now === 'answers nonsense') return answer(200, `You sent ${sent}`);
    if (now === 'is down') return answer(502, `<h1>Bad gateway</h1> ${sent}`);
    if (now === 'is busy') return answer(429, JSON.stringify(refuse(429, 'rate_limited', 'You have been rate limited.').body), { 'Retry-After': '60' });
    const { status, body } = work(request.method!, address, sent ? JSON.parse(sent) : {});
    if (now === 'saves, but never answers') return;
    answer(status, JSON.stringify(body));
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  it.port = (server.address() as { port: number }).port;
  return it;
}
