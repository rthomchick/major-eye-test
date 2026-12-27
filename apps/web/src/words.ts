// Turns a list of approved text into a function that gives one text, with its blanks filled in.
// A name that isn't in the list, or a {blank} with nothing to fill it, stops the build.
export type Entry = { id: string; text: string; one?: string };
export type Fill = Record<string, string | number>;

const shown = (v: string | number) => (typeof v === 'number' ? v.toLocaleString('en-US') : v);

export const wordsFrom = (list: Entry[], name: string) => {
  const byId = new Map(list.map((e) => [e.id, e]));
  /** `number: 1` picks the version for one, if there is one. */
  const template = (id: string, fill: Fill = {}) => {
    const entry = byId.get(id);
    if (!entry) throw new Error(`There’s no text named “${id}” in ${name}.`);
    return fill.number === 1 && entry.one ? entry.one : entry.text;
  };
  return Object.assign(
    (id: string, fill: Fill = {}) =>
      template(id, fill).replace(/\{(\w+)\}/g, (_, key) => {
        if (fill[key] == null) throw new Error(`“${id}” in ${name} needs a value for {${key}}.`);
        return shown(fill[key]);
      }),
    { template },
  );
};

const joined = new Intl.ListFormat('en-GB', { type: 'conjunction' }); // “a, b and c”, with no comma before “and”
export const listOf = (words: string[]) => joined.format(words);
export const startCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
