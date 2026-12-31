// The rules behind “npm run check-links”: which links to open, how gently, and what each answer means. It only reads. It never changes data/.
import fs from 'node:fs';
import path from 'node:path';

/** `website` is true when it's an organization's or college's own address, and not one page that proves something */
export type Link = { url: string; places: string[]; website?: boolean };
/** What came back: a page, or the reason that nothing did */
export type Outcome = { status: number; headers: Headers; from: string; to: string } | { error: string };
export type Kind = 'works' | 'broken' | 'blocked' | 'silent';
export type Result = Link & { kind: Kind; why: string };

// ---------- Which links ----------
type Found = { links: Link[]; /** College addresses that the site doesn't use */ unused: number; unread: string[] };
const nameOf = (o: any): string | undefined => o?.name ?? o?.organization ?? o?.title ?? o?.subject ?? o?.id;

/** Every link in data/, or only the ones behind one guide. Undefined if there's no such guide. */
export function findLinks(data: string, guide?: string): Found | undefined {
  const unread: string[] = [];
  const read = (f: string): any => {
    try {
      return JSON.parse(fs.readFileSync(path.join(data, f), 'utf8'));
    } catch (e: any) {
      if (e.code !== 'ENOENT') unread.push(f);
      return undefined;
    }
  };
  const list = (f: string): any[] => {
    const v = read(f);
    return Array.isArray(v) ? v : [];
  };
  const links = new Map<string, Link>();
  const sources = new Set<string>();
  /** Adds each link in one record, and notes each source it points to */
  const collect = (file: string, record: any) => {
    const name = nameOf(record);
    const place = name ? `${file}: ${name}` : file;
    const walk = (o: any, key = '') => {
      if (typeof o === 'string') {
        if (key === 'source') sources.add(o);
        // An address for scripts isn't a page that anyone opens
        if (key === 'apiAddress' || !/^https?:\/\/\S+$/.test(o)) return;
        const link = links.get(o) ?? { url: o, places: [], website: true };
        if (!link.places.includes(place)) link.places.push(place);
        links.set(o, { ...link, website: link.website && key === 'website' });
      } else if (o && typeof o === 'object')
        for (const [k, v] of Object.entries(o)) {
          const names = k === 'sources' && v && !Array.isArray(v); // figures name one source for each part
          walk(names ? Object.values(v as any) : v, names ? 'source' : Array.isArray(o) ? key : k);
        }
    };
    walk(record);
  };

  if (guide !== undefined) {
    if (!/^[a-z0-9-]+$/.test(guide) || !fs.existsSync(path.join(data, `guides/${guide}.json`))) return undefined;
    const text = read(`guides/${guide}.json`);
    const jobs = (text?.careers?.jobs ?? []).map((j: any) => j.job);
    const mine = new Set([`major-${guide}`, ...jobs.map((j: string) => `job-${j}`)]);
    collect(`guides/${guide}.json`, text);
    for (const j of jobs) collect(`jobs/${j}.json`, read(`jobs/${j}.json`));
    list('quotes.json').filter((q) => mine.has(q.id)).forEach((q) => collect('quotes.json', q)); // prettier-ignore
    list('photos.json').filter((p) => mine.has(p.subject)).forEach((p) => collect('photos.json', p)); // prettier-ignore
    list('figures/jobs.json').filter((f) => jobs.includes(f.id)).forEach((f) => collect('figures/jobs.json', f)); // prettier-ignore
    list('figures/majors.json').filter((f) => f.id === guide).forEach((f) => collect('figures/majors.json', f)); // prettier-ignore
    for (const f of ['figures/comparisons.json', 'figures/outcome-groups.json']) collect(f, read(f));
    const downloaded = list('figures/sources.json');
    for (const s of sources) {
      const own = read(`sources/${s}.json`);
      if (own) collect(`sources/${s}.json`, own);
      else downloaded.filter((x) => x.id === s).forEach((x) => collect('figures/sources.json', x)); // prettier-ignore
    }
    return { links: [...links.values()], unused: 0, unread };
  }

  let unused = 0;
  const notUsed = new Set([...list('college-websites.json'), ...list('closed-colleges.json')].map((c) => c.id));
  const files = fs.existsSync(data) ? fs.readdirSync(data, { recursive: true }).map(String).filter((f) => f.endsWith('.json')).sort() : []; // prettier-ignore
  for (const f of files.map((f) => f.split(path.sep).join('/'))) {
    const o = unread.includes(f) ? undefined : read(f);
    if (f === 'figures/colleges.json')
      for (const c of o?.colleges ?? []) {
        // A corrected address replaces this one, and a closed college's name has no link
        if (c.website && (notUsed.has(c.id) || !c.stillOpen)) unused++;
        else collect(f, c);
      }
    else for (const record of Array.isArray(o) ? o : [o]) collect(f, record);
  }
  return { links: [...links.values()], unused, unread };
}

// ---------- What each answer means ----------
const GONE: Record<string, string> = {
  ENOTFOUND: 'There’s no site at this address',
  CERT_HAS_EXPIRED: 'Browsers show a security warning, because the site’s certificate ran out',
  ERR_TLS_CERT_ALTNAME_INVALID: 'Browsers show a security warning, because the site’s certificate is for another address',
};
// Browsers put up with these, but a script can't
const FUSSY = /^(UNABLE_TO_|SELF_SIGNED|DEPTH_ZERO|ERR_SSL|HPE_|UND_ERR_HEADERS_OVERFLOW|TOO_MANY_REDIRECTS)/;
const isFront = (url: string) => /^\/((index|home|default)(\.\w+)?\/?)?$/i.test(new URL(url).pathname) && !new URL(url).search;

export function verdict(outcome: Outcome, link?: { website?: boolean }): { kind: Kind; why: string } {
  if ('error' in outcome) {
    if (GONE[outcome.error]) return { kind: 'broken', why: GONE[outcome.error] };
    if (FUSSY.test(outcome.error)) return { kind: 'blocked', why: `A script can’t connect, but a browser may (${outcome.error})` };
    return { kind: 'silent', why: outcome.error.endsWith('TIMEOUT') ? 'It took too long to answer' : `The connection failed (${outcome.error})` };
  }
  const { status, headers, from, to } = outcome;
  if (headers.get('cf-mitigated') || /challenge|captcha/.test(headers.get('x-amzn-waf-action') ?? '')) return { kind: 'blocked', why: 'It asks visitors to prove they’re human' };
  if (status === 404 || status === 410) return { kind: 'broken', why: `Page not found (${status})` };
  if (status >= 500 && status < 600) return { kind: 'silent', why: `The site has a problem (${status})` };
  if (status >= 400) return { kind: 'blocked', why: `The site refused this check (${status})` };
  if (!link?.website && !isFront(from) && isFront(to)) return { kind: 'broken', why: `It goes to the site’s front page now, so the page may be gone (${to})` };
  return { kind: 'works', why: '' };
}

// ---------- Opening them ----------
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
/** Opens one address, and follows it wherever it leads. It gives a site its own cookies back, as a browser does, or some working pages look
 *  broken. They're forgotten when the visit ends, and no other site gets them. */
async function visit(from: string, patience: number): Promise<Outcome> {
  const signal = AbortSignal.timeout(patience);
  const cookies: Record<string, Map<string, string>> = {};
  try {
    let to = from;
    for (let hops = 0; hops <= 20; hops++) {
      const { host } = new URL(to);
      const mine = [...(cookies[host] ??= new Map())].map(([k, v]) => `${k}=${v}`).join('; ');
      const r = await fetch(to, { signal, redirect: 'manual', headers: { 'user-agent': 'link-checker/1.0', accept: 'text/html,*/*;q=0.8', ...(mine && { cookie: mine }) } });
      await r.body?.cancel(); // the answer is enough, so the page itself isn't downloaded
      for (const c of r.headers.getSetCookie()) {
        const [, k, v] = c.match(/^\s*([^=;]+)=([^;]*)/) ?? [];
        if (k) cookies[host].set(k.trim(), v.trim());
      }
      const next = r.headers.get('location');
      if (r.status < 300 || r.status > 399 || !next) return { status: r.status, headers: r.headers, from, to };
      to = new URL(next, to).href;
    }
    return { error: 'TOO_MANY_REDIRECTS' };
  } catch (e: any) {
    return { error: e.name === 'TimeoutError' ? 'TIMEOUT' : (e.cause?.code ?? e.code ?? e.name) };
  }
}
const siteOf = (url: string) => new URL(url).host.replace(/^www\./, '');

type Options = {
  /** Between two pages on one site, in milliseconds */ pause?: number;
  /** How long to wait for one answer */ patience?: number;
  /** How many sites at a time */ atOnce?: number;
  /** Before the second try */ again?: number;
  open?: (url: string) => Promise<Outcome>;
  progress?: (done: number, all: number) => void;
};

/** Opens each link once, slowly, and tries the ones with no answer once more at the end */
export async function openAll(links: Link[], { pause = 3000, patience = 20_000, atOnce = 10, again = 10_000, open, progress }: Options = {}): Promise<{ results: Result[]; online: boolean }> {
  const go = open ?? ((url: string) => visit(url, patience));
  const answers = new Map<string, Outcome>();
  const round = async (some: Link[], count = false) => {
    const sites = new Map<string, Link[]>();
    for (const l of some) sites.set(siteOf(l.url), [...(sites.get(siteOf(l.url)) ?? []), l]);
    const queue = [...sites.values()].sort((a, b) => b.length - a.length); // the longest first, so they don't hold up the end
    const worker = async () => {
      for (let site = queue.shift(); site; site = queue.shift())
        for (const [i, l] of site.entries()) {
          if (i) await wait(pause);
          answers.set(l.url, await go(l.url));
          if (count) progress?.(answers.size, links.length);
        }
    };
    await Promise.all(Array.from({ length: atOnce }, worker));
  };
  const missing = (l: Link) => (answers.get(l.url) as any).error === 'ENOTFOUND';
  await round(links, true);
  const unsure = links.filter((l) => missing(l) || verdict(answers.get(l.url)!, l).kind === 'silent');
  if (unsure.length) {
    await wait(again);
    await round(unsure);
  }
  // With no internet, every site looks as if it doesn't exist. So open one that worked before blaming any of them.
  let online = true;
  if (links.some(missing)) {
    const worked = links.find((l) => verdict(answers.get(l.url)!, l).kind === 'works');
    online = !!worked && !('error' in (await go(worked.url)));
  }
  const results = links.map((l) => ({ ...l, ...(!online && missing(l) ? { kind: 'silent' as const, why: 'This computer was offline' } : verdict(answers.get(l.url)!, l)) }));
  return { results, online };
}

// ---------- What it says ----------
export function reportOf(results: Result[], { unused = 0, online = true, unread = [] as string[] } = {}): string[] {
  const of = (kind: Kind) => results.filter((r) => r.kind === kind);
  const lines: string[] = [];
  if (!online) lines.push('This computer went offline, so run this again. Links it couldn’t open are under “No answer”.', '');
  const part = (kind: Kind, title: string, help: string) => {
    const some = of(kind);
    if (!some.length) return;
    lines.push(`${title} (${some.length}). ${help}`);
    for (const r of some) lines.push(`  ${r.url}`, `    ${r.why}. In ${r.places.join('; ')}`);
    lines.push('');
  };
  part('silent', 'NO ANSWER', 'Tried twice. Run this again another day before you change anything.');
  part('blocked', 'OPEN THESE YOURSELF', 'The site turns scripts away, so this check can’t tell. Most will be fine.');
  part('broken', 'BROKEN', 'Open each one to be sure. Nothing was changed or removed.');
  if (!of('broken').length) lines.push('No broken links.');
  const counts = [`${of('works').length} work`, `${of('broken').length} broken`, `${of('blocked').length} to open yourself`, `${of('silent').length} with no answer`];
  lines.push(`${results.length} links: ${counts.join(', ')}`);
  if (unused) lines.push(`Left out: ${unused} college addresses that the site doesn’t use, because the college closed or data/college-websites.json has a better one`);
  for (const f of unread) lines.push(`Not checked: data/${f} can’t be read`);
  return lines;
}
