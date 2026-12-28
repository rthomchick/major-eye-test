// Reads a printed PDF, and says what's wrong with a printed summary. scripts/check-print.ts uses it, and tests/printed.mjs tests it.
import zlib from 'node:zlib';

/** Text without its spaces and bullets, because a PDF doesn't keep them the way a page does */
export const bare = (s: string) => s.replace(/[\s•]/g, '');

/** What a PDF from the browser has on each page: its size in points, and its text without spaces */
export function readPdf(pdf: Buffer): { size: string; text: string }[] {
  const parts = new Map([...pdf.toString('latin1').matchAll(/(?:^|\n)(\d+) 0 obj\n([\s\S]*?)\nendobj/g)].map((m) => [m[1], m[2]]));
  const stream = (id: string) => {
    const [about, data] = parts.get(id)!.split(/stream\n([\s\S]*)\nendstream/);
    const bytes = Buffer.from(data, 'latin1');
    return (about.includes('/FlateDecode') ? zlib.inflateSync(bytes) : bytes).toString('latin1');
  };
  const letters = (hex: string) => Buffer.from(hex, 'hex').swap16().toString('utf16le');
  // Each font has its own numbers for letters, and a table that says which is which
  const tableOf = (font: string) => {
    const table = new Map<number, string>();
    const source = stream(parts.get(font)!.match(/\/ToUnicode (\d+) 0 R/)![1]);
    for (const [, list] of source.matchAll(/beginbfchar\n([\s\S]*?)endbfchar/g)) for (const [, from, to] of list.matchAll(/<(\w+)> <(\w+)>/g)) table.set(parseInt(from, 16), letters(to));
    for (const [, list] of source.matchAll(/beginbfrange\n([\s\S]*?)endbfrange/g))
      for (const [, from, end, to] of list.matchAll(/<(\w+)> <(\w+)> <(\w+)>/g))
        for (let i = parseInt(from, 16), n = 0; i <= parseInt(end, 16); i++, n++) table.set(i, String.fromCharCode(parseInt(to, 16) + n));
    return table;
  };
  const isPage = (s: string) => /\/Type \/Page\b/.test(s);
  const root = [...parts.values()].find((s) => /\/Type \/Catalog\b/.test(s))!.match(/\/Pages (\d+) 0 R/)![1];
  const inOrder = (id: string): string[] => (isPage(parts.get(id)!) ? [id] : [...parts.get(id)!.match(/\/Kids \[([^\]]*)\]/)![1].matchAll(/(\d+) 0 R/g)].flatMap((m) => inOrder(m[1])));
  return inOrder(root).map((id) => {
    const page = parts.get(id)!;
    const fonts = new Map([...(page.match(/\/Font <<([^>]*)>>/)?.[1] ?? '').matchAll(/\/(\w+) (\d+) 0 R/g)].map((m) => [m[1], tableOf(m[2])]));
    let font = new Map<number, string>();
    let text = '';
    for (const [, name, hex] of stream(page.match(/\/Contents (\d+) 0 R/)![1]).matchAll(/\/(\w+) [\d.]+ Tf|<([0-9A-Fa-f]+)>/g)) {
      if (name) font = fonts.get(name)!;
      else for (const [code] of hex.matchAll(/.{4}/g)) text += font.get(parseInt(code, 16)) ?? '�';
    }
    return { size: page.match(/\/MediaBox \[([^\]]*)\]/)![1], text: bare(text) };
  });
}

/** What the summary should have, as text: each part that stays whole, the sources and address, and all of it. `short` if its lists dropped their third lines. */
export type Wanted = { whole: string[]; foot: string; all: string; short: boolean };

/** What's wrong with a printed summary, as sentences. One page or two is fine. */
export function problemsWith(pages: { size: string; text: string }[], { whole, foot, all, short }: Wanted): string[] {
  const wrong: string[] = [];
  if (pages.length > 2) wrong.push(`The printed summary takes two pages at most. It takes ${pages.length}, so ask Richard what to cut`);
  if (pages.length > 1 && short) wrong.push('A summary on more than one page has all three lines in each list. This one has two');
  for (const size of new Set(pages.map((p) => p.size))) if (size !== '0 0 612 792') wrong.push(`The printed summary is US Letter. A page is ${size}`);
  const printed = pages.map((p) => p.text);
  for (const part of whole.map(bare)) {
    if (printed.some((p) => p.includes(part))) continue;
    wrong.push(printed.join('').includes(part) ? `A section stays on one page. The one that starts “${part.slice(0, 40)}” is split` : `Everything in the summary prints. This is missing, all or part: “${part.slice(0, 40)}”`);
  }
  // The parts are checked one at a time, so this catches anything between them, such as the title
  if (printed.join('').length !== bare(all).length) wrong.push(`Everything in the summary prints, once. It has ${bare(all).length} letters, and the paper has ${printed.join('').length}`);
  if (pages.length > 1 && printed.at(-1)!.length <= bare(foot).length) wrong.push('The last page has more than the sources and address');
  return wrong;
}
