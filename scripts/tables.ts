// Reads a yearly download as a table, and remembers where each value is.
import fs from 'node:fs';
import path from 'node:path';
import { rows as csvRows } from './csv.ts';
import { DOWNLOADS } from './download-list.ts';
import { openWorkbook, openZip } from './spreadsheet.ts';

export type Row = { n: number; get: (column: string) => string };
export type Table = { rows: Row[]; at: (row: Row, column: string) => string; notes: string[][] };
export type Files = Record<string, Table>;

/** One download as a table, with each row's number as Excel shows it */
export function readTable(folder: string, id: string, list = DOWNLOADS): Table {
  const d = list.find((x) => x.id === id)!;
  let file = fs.readFileSync(path.join(folder, d.file));
  if (d.inside) file = openZip(file).read(d.inside)!;
  const book = d.sheet ? openWorkbook(file) : undefined;
  const all = book ? book.rows(d.sheet!)! : csvRows(file.toString('utf8').replace(/^\uFEFF/, ''));
  const top = all.findIndex((r) => d.columns.every((c) => r.includes(c)));
  const place = new Map<string, number>();
  all[top].forEach((h, i) => place.has(h) || place.set(h, i));
  const get = (cells: string[]) => (column: string) => {
    if (!place.has(column)) throw new Error(`${d.file} has no column called “${column}”`);
    return (cells[place.get(column)!] ?? '').trim();
  };
  return {
    rows: all.slice(top + 1).map((cells, i) => ({ n: top + i + 2, get: get(cells) })),
    at: (row, column) => `${d.file}, ${d.sheet ? `sheet “${d.sheet}”` : d.inside}, row ${row.n}, column “${column}”`,
    notes: book?.sheets.includes('Field Descriptions') ? book.rows('Field Descriptions')! : [],
  };
}

/** A number as published. Excel saves 134.48 as 134.47999999999999, so this drops the extra digits. Undefined for a dash, a star or anything else. */
export const number = (v: string) => (/^-?\d+(\.\d+)?$/.test(v) ? Number(Number(v).toFixed(6)) : undefined);
