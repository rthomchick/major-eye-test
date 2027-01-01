// Makes small zips and spreadsheets for tests, because the real downloads aren't in Git.
import { crc32, deflateRawSync } from 'node:zlib';

export function zip(files) {
  const parts = [],
    list = [];
  let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const whole = Buffer.from(text),
      packed = deflateRawSync(whole, { level: 1 }),
      title = Buffer.from(name);
    const about = Buffer.alloc(26);
    about.writeUInt16LE(20, 0);
    about.writeUInt16LE(8, 4);
    about.writeUInt32LE(crc32(whole), 10);
    about.writeUInt32LE(packed.length, 14);
    about.writeUInt32LE(whole.length, 18);
    about.writeUInt16LE(title.length, 22);
    const start = Buffer.alloc(4);
    start.writeUInt32LE(at);
    parts.push(Buffer.from('PK\x03\x04'), about, title, packed);
    list.push(Buffer.from('PK\x01\x02'), Buffer.from([20, 0]), about, Buffer.alloc(10), start, title);
    at += 30 + title.length + packed.length;
  }
  const names = Buffer.concat(list),
    end = Buffer.alloc(18);
  end.writeUInt16LE(Object.keys(files).length, 4);
  end.writeUInt16LE(Object.keys(files).length, 6);
  end.writeUInt32LE(names.length, 8);
  end.writeUInt32LE(at, 12);
  return Buffer.concat([...parts, names, Buffer.from('PK\x05\x06'), end]);
}
const safe = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const letter = (i) => (i > 25 ? letter(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));
export const excel = (sheets) =>
  zip({
    'xl/workbook.xml': `<workbook><sheets>${Object.keys(sheets).map((s, i) => `<sheet name="${safe(s)}" sheetId="${i + 1}" r:id="r${i}"/>`).join('')}</sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `<Relationships>${Object.keys(sheets).map((_, i) => `<Relationship Id="r${i}" Type="t" Target="worksheets/s${i}.xml"/>`).join('')}</Relationships>`,
    ...Object.fromEntries(
      Object.values(sheets).map((rows, i) => [
        `xl/worksheets/s${i}.xml`,
        `<worksheet><sheetData>${rows.map((r, y) => `<row r="${y + 1}">${r.map((v, x) => `<c r="${letter(x)}${y + 1}" t="inlineStr"><is><t>${safe(v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`,
      ]),
    ),
  });
