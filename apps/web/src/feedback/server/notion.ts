// Talks to Notion, where feedback notes are kept: one row for each note. Only the server uses this.
// How Notion's own service works: https://developers.notion.com/reference. Its answers can repeat what was sent, so nothing here passes one on.
const VERSION = '2026-12-01';
const PAGE = 100; // rows in one answer, the most Notion gives
const SHORT_WAIT = 3; // seconds. Notion can say how long to wait when it's busy. Anything longer is left for later.

/** Every column the database needs, named as in schema/records.ts, with its type in Notion */
export const COLUMNS = {
  id: 'title',
  sent: 'date',
  page: 'select',
  guide: 'rich_text',
  section: 'select',
  closerLook: 'number',
  newMajor: 'select',
  easyToUse: 'number',
  mostUseful: 'select',
  recommend: 'number',
  whereNow: 'select',
  comment: 'rich_text',
  testerCode: 'rich_text',
  device: 'select',
  testsTaken: 'number',
  interestCode: 'rich_text',
  browserId: 'rich_text',
} as const;

/** `refused` means Notion said no, so nothing was saved. With `no-answer`, it may have been saved. */
export type Kind = 'refused' | 'busy' | 'no-answer';
/** What went wrong, in words that are safe to log: never Notion's own */
export class Trouble extends Error {
  kind: Kind;
  constructor(kind: Kind, says: string) {
    super(says);
    this.kind = kind;
  }
}
// Notion's names for its errors. Any other word in an answer isn't logged.
const CODES = ['invalid_json', 'invalid_request_url', 'invalid_request', 'validation_error', 'missing_version', 'unauthorized', 'restricted_resource', 'object_not_found', 'conflict_error', 'rate_limited', 'internal_server_error', 'bad_gateway', 'service_unavailable', 'database_connection_unavailable', 'gateway_timeout', 'service_overload']; // prettier-ignore

export type Note = Record<string, any> & { id: string; answers: Record<string, unknown>; sent: string };
export type Row = { row: string; id: string; made: number };

const LONGEST = 2000; // characters in one piece of Notion's text
/** Splits text into pieces that Notion takes, without cutting an emoji in half */
const pieces = (words: string) => {
  const all = [''];
  for (const letter of words) all.at(-1)!.length + letter.length > LONGEST ? all.push(letter) : (all[all.length - 1] += letter);
  return all.map((content) => ({ type: 'text', text: { content } }));
};
export const toRow = ({ answers, ...rest }: Note) => {
  const values: Record<string, any> = { ...rest, ...answers };
  const write = {
    title: (v: string) => pieces(v),
    rich_text: (v: string) => pieces(v),
    date: (v: string) => ({ start: v }),
    select: (v: string) => ({ name: v }),
    number: (v: number) => v,
  } as const;
  return Object.fromEntries(Object.entries(COLUMNS).filter(([name]) => values[name] !== undefined).map(([name, type]) => [name, { [type]: write[type](values[name] as never) }])); // prettier-ignore
};

export type Destination = { address: string; token: string; database: string };
export type Notion = ReturnType<typeof notionAt>;

/** `wait` is how long one answer can take, in milliseconds */
export function notionAt({ address, token, database }: Destination, wait: number) {
  let source: string | undefined; // the part of the database that holds its rows

  const ask = async (method: string, what: string, body?: object, again = true): Promise<any> => {
    let status: number;
    let after: number;
    let answer: any;
    try {
      const response = await fetch(`${address}/v1/${what}`, {
        method,
        headers: { Authorization: `Bearer ${token}`, 'Notion-Version': VERSION, ...(body && { 'Content-Type': 'application/json' }) },
        body: body && JSON.stringify(body),
        redirect: 'error',
        signal: AbortSignal.timeout(wait),
      });
      status = response.status;
      after = Number(response.headers.get('retry-after') ?? NaN);
      answer = await response.json();
    } catch {
      throw new Trouble('no-answer', 'Notion didn’t answer, or its answer made no sense');
    }
    if (status === 200 && answer && typeof answer === 'object') return answer;
    if (status === 429 || status === 529) {
      if (again && after <= SHORT_WAIT) {
        await new Promise((r) => setTimeout(r, after * 1000));
        return ask(method, what, body, false);
      }
      throw new Trouble('busy', `Notion is busy (${status})`);
    }
    const code = CODES.includes(answer?.code) ? `, ${answer.code}` : '';
    if (status === 404) source = undefined;
    if (status >= 400 && status < 500 && status !== 409) throw new Trouble('refused', `Notion refused (${status}${code})`);
    throw new Trouble('no-answer', `Notion had a problem of its own (${status}${code})`);
  };

  const rowsAt = async () => {
    if (!source) {
      const id = (await ask('GET', `databases/${database}`)).data_sources?.[0]?.id;
      if (typeof id !== 'string') throw new Trouble('refused', 'Notion’s database has nowhere to put rows');
      source = id;
    }
    return source;
  };

  // Archived rows count too: Notion can archive old ones by itself, and they still have to go. Rows in Trash never come back from this.
  // It doesn't name a column in `wrong`, because Notion refuses a name it doesn't know.
  const list = async (more: object = {}, wrong: string[] = []): Promise<Row[]> => {
    const at = await rowsAt();
    const columns = ['id', 'sent'].filter((name) => !wrong.includes(name)).map((name) => `filter_properties=${name}`);
    const rows: Row[] = [];
    let start_cursor: string | undefined;
    do {
      const answer = await ask('POST', `data_sources/${at}/query?${columns.join('&')}`, {
        ...more,
        sorts: [{ timestamp: 'created_time', direction: 'ascending' }],
        archive_status: 'all',
        page_size: PAGE,
        ...(start_cursor && { start_cursor }),
      });
      if (!Array.isArray(answer.results)) throw new Trouble('no-answer', 'Notion’s list of notes made no sense');
      for (const r of answer.results) {
        const id = (r.properties?.id?.title ?? []).map((t: any) => t.plain_text ?? '').join('');
        // The earlier of the two dates, so a note that was moved or edited still goes on time
        const made = Math.min(...[r.created_time, r.properties?.sent?.date?.start].map((d) => Date.parse(d)).filter(Number.isFinite));
        rows.push({ row: r.id, id, made });
      }
      start_cursor = answer.has_more ? answer.next_cursor : undefined;
    } while (start_cursor);
    return rows;
  };

  return {
    /** The columns that are missing or have the wrong type. Reading them also shows that the key and the database work. */
    async wrongColumns() {
      const { properties } = await ask('GET', `data_sources/${await rowsAt()}`);
      return Object.entries(COLUMNS).filter(([name, type]) => properties?.[name]?.type !== type).map(([name]) => name); // prettier-ignore
    },
    /** The rows of one note. There should be one at most. */
    find: (id: string) => list({ filter: { property: 'id', title: { equals: id } } }),
    /** Every row, oldest first. `wrong` is what wrongColumns() found. */
    all: (wrong: string[]) => list({}, wrong),
    async add(note: Note) {
      const made = await ask('POST', 'pages', { parent: { type: 'data_source_id', data_source_id: await rowsAt() }, properties: toRow(note) });
      if (made.object !== 'page') throw new Trouble('no-answer', 'Notion’s answer about a new note made no sense');
    },
    async trash(row: string) {
      const gone = await ask('PATCH', `pages/${row}`, { in_trash: true });
      if (gone.in_trash !== true) throw new Trouble('no-answer', 'Notion didn’t say that a note is in Trash');
    },
  };
}
