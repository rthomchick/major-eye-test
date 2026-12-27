/** Rows of a CSV file. A value in quotation marks can hold commas, line breaks and doubled quotation marks. */
export function rows(text: string) {
  const all: string[][] = [];
  let row: string[] = [],
    value = '',
    quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') value += c;
      else if (text[i + 1] === '"') value += text[++i];
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',' || c === '\n') {
      row.push(value);
      value = '';
      if (c === '\n') {
        all.push(row);
        row = [];
      }
    } else if (c !== '\r') value += c;
  }
  if (value || row.length) all.push([...row, value]);
  return all.filter((r) => r.some((v) => v.trim()));
}
