// Reads zip files and Excel spreadsheets, for the yearly downloads. An Excel file is a zip with a few text files in it.
import { crc32, inflateRawSync } from 'node:zlib';

/** What's inside a zip. Throws if the zip is damaged or didn't arrive whole. */
export function openZip(zip: Buffer) {
  const files = new Map<string, { method: number; sum: number; size: number; full: number; start: number }>();
  const end = zip.lastIndexOf(Buffer.from('PK\x05\x06', 'latin1'));
  if (end < 0) throw new Error('isn’t a whole zip or Excel file');
  let at = zip.readUInt32LE(end + 16);
  for (let n = zip.readUInt16LE(end + 10); n > 0; n--) {
    const [name, extra, note] = [28, 30, 32].map((k) => zip.readUInt16LE(at + k));
    files.set(zip.toString('utf8', at + 46, at + 46 + name), {
      method: zip.readUInt16LE(at + 10),
      sum: zip.readUInt32LE(at + 16),
      size: zip.readUInt32LE(at + 20),
      full: zip.readUInt32LE(at + 24),
      start: zip.readUInt32LE(at + 42),
    });
    at += 46 + name + extra + note;
  }
  return {
    names: [...files.keys()],
    read(name: string): Buffer | undefined {
      const f = files.get(name);
      if (!f) return;
      const from = f.start + 30 + zip.readUInt16LE(f.start + 26) + zip.readUInt16LE(f.start + 28);
      const packed = zip.subarray(from, from + f.size);
      const whole = f.method === 0 ? packed : inflateRawSync(packed, { maxOutputLength: f.full + 1 });
      if (crc32(whole) !== f.sum) throw new Error('is damaged');
      return whole;
    },
  };
}

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const plain = (s: string) =>
  s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (all, hex, number, name) =>
    hex ? String.fromCodePoint(parseInt(hex, 16)) : number ? String.fromCodePoint(Number(number)) : (NAMED[name] ?? all),
  );
/** The words in a cell. They can be in several pieces, each with its own look. */
const words = (xml: string) => [...xml.matchAll(/<t(?:\s[^>]*)?>([^<]*)<\/t>/g)].map((m) => plain(m[1])).join('');
const attribute = (tag: string, name: string) => plain(tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? '');
/** Column A is 0, and AA is 26 */
const column = (cell: string) => [...cell.replace(/\d+$/, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

/** The sheets in an Excel file. Every value is text, exactly as it was saved, and an empty cell is ''. */
export function openWorkbook(file: Buffer) {
  const zip = openZip(file);
  // XML counts every kind of line break as the same one
  const part = (name: string) => zip.read(name)?.toString('utf8').replace(/\r\n?/g, '\n') ?? '';
  const places = Object.fromEntries(
    [...part('xl/_rels/workbook.xml.rels').matchAll(/<Relationship\s[^>]*>/g)].map(([tag]) => [attribute(tag, 'Id'), attribute(tag, 'Target')]),
  );
  const sheets = new Map([...part('xl/workbook.xml').matchAll(/<sheet\s[^>]*>/g)].map(([tag]) => [attribute(tag, 'name'), places[attribute(tag, 'r:id')]]));
  if (!sheets.size) throw new Error('isn’t an Excel file');
  let shared: string[] | undefined;
  return {
    sheets: [...sheets.keys()],
    /** Every row, by its place in the sheet: row 1 is first, even if it's empty */
    rows(sheet: string): string[][] | undefined {
      const place = sheets.get(sheet);
      if (!place) return;
      shared ??= [...part('xl/sharedStrings.xml').matchAll(/<si>(.*?)<\/si>/gs)].map((m) => words(m[1]));
      const all: string[][] = [];
      for (const [, tag, inside = ''] of part(place.startsWith('/') ? place.slice(1) : `xl/${place}`).matchAll(/<row(\s[^>]*?)?(?:\/>|>(.*?)<\/row>)/gs)) {
        const row: string[] = [];
        for (const [, about, value = ''] of inside.matchAll(/<c(\s[^>]*?)?(?:\/>|>(.*?)<\/c>)/gs)) {
          const kind = attribute(about, 't');
          const v = value.match(/<v>([^<]*)<\/v>/)?.[1] ?? '';
          row[column(attribute(about, 'r'))] = kind === 's' ? (shared[Number(v)] ?? '') : kind === 'inlineStr' ? words(value) : plain(v);
        }
        all[Number(attribute(tag, 'r')) - 1] = Array.from(row, (v) => v ?? '');
      }
      return Array.from(all, (r) => r ?? []);
    },
  };
}
