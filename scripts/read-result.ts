// Reads what a Test result page says, and compares it with the scoring module. The behavior checks use it.
import fs from 'node:fs';
import type { Page } from 'playwright';
import { testRules, type Round } from '../apps/web/src/test-rules/index.ts';

const readResult = (tab: Page) =>
  tab.evaluate(() => {
    const words = (e: Element | null | undefined) => (e as HTMLElement | null)?.textContent?.trim().replace(/\s+/g, ' ') ?? '';
    const all = <T>(selector: string, read: (e: Element) => T) => [...document.querySelectorAll(selector)].map(read);
    const link = (e: Element) => [words(e), e.getAttribute('href')];
    return {
      title: document.title,
      meta: all('.ct-rx__meta > div', words),
      headline: words(document.querySelector('.ct-rxsum__h')),
      summary: words(document.querySelector('.ct-rxsum__text')),
      code: all('.ct-icode__item', (e) => [words(e.querySelector('.ct-icode__L')), e.classList.contains('is-tossup')]),
      lean: all('.ct-lean__row', (e) => [words(e.children[0]), words(e.querySelector('.ct-lean__v'))]),
      majors: all('.ct-picks__row', (e) => [...link(e.querySelector('a')!), words(e.querySelector('.ct-picks__d')), words(e.querySelector('.ct-picks__n'))]),
      fields: all('.ct-fdots__l', (e) => [words(e.children[0]), words(e.children[1])]),
      unpicked: words(document.querySelector('.ct-fdots__seen')),
      explore: all('.ct-guidecard', (e) => [words(e.querySelector('b')), e.getAttribute('href')]),
    };
  });

const J = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));
const fill = (id: string, values: Record<string, string | number> = {}): string => {
  const words = [...J('data/app-text.json'), ...J('data/pages/test-result.json').text].find((t: any) => t.id === id);
  return (values.number === 1 && words.one ? words.one : words.text).replace(/\{(\w+)\}/g, (_: string, key: string) => String(values[key]));
};
const majors: { id: string; name: string; nameInSentence?: string }[] = J('.samples/majors.json');
const rules = testRules(majors as any);

/** Stops unless everything the open result says is what the scoring module gives for these picks. The page's own code isn't used. */
export async function showsTheScores(tab: Page, picks: Round[]) {
  const shows = await readResult(tab);
  const same = (what: string, saw: unknown, want: unknown) => {
    if (JSON.stringify(saw) !== JSON.stringify(want)) throw new Error(`The result’s ${what}: ${JSON.stringify(saw).slice(0, 300)}, not ${JSON.stringify(want).slice(0, 300)}`);
  };
  const typeName = (letter: string) => J('data/interest-types.json').find((t: any) => t.id === letter).name;
  const fieldName = (id: string) => J('data/fields.json').find((f: any) => f.id === id).name;
  const nameOf = (id: string) => majors.find((m) => m.id === id)!.name;
  const inText = (id: string) => majors.find((m) => m.id === id)!.nameInSentence ?? nameOf(id);
  const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]);
  const code = rules.interestCode(picks);
  const ranked = rules.majorsPicked(picks);
  const runs = rules.longestRuns(picks);
  const fields = rules.fieldList(picks);
  const stand = rules.standoutFields(picks).map(fieldName);
  const kept = rules.summary(picks);

  same('interest code', shows.code, code.letters.map((letter, i) => [letter, code.tossUp && i === 2])); // prettier-ignore
  same('types', [...shows.lean].sort(), Object.entries(code.types).filter(([, c]) => c.showings).map(([t]) => [typeName(t), `${Math.round((rules.shape(picks) as any)[t] * 100)}%`]).sort()); // prettier-ignore
  const shares = shows.lean.map(([, share]) => parseInt(share));
  same('order of types', shares, [...shares].sort((x, y) => y - x)); // prettier-ignore
  same('majors', shows.majors, ranked.slice(0, 6).map((m) => [nameOf(m.major), `/majors/${m.major}`, runs.get(m.major)! > 1 ? fill('lens.beatMany', { number: runs.get(m.major)! }) : '', fill('picks.times', { number: m.picks })])); // prettier-ignore
  same('fields', shows.fields, fields.filter((f) => f.picks).map((f) => [fieldName(f.field), f.showings === 1 ? fill('seenOnce') : fill('fields.count', { picked: f.picks, shown: f.showings })])); // prettier-ignore
  const unpicked = fields.filter((f) => !f.picks).map((f) => fieldName(f.field)); // prettier-ignore
  same('fields not picked', shows.unpicked, unpicked.length ? fill('fields.unpicked', { fields: unpicked.join('; ') }) : '');
  same('picks and majors seen', shows.meta[1], `${fill('results.picks', { number: picks.length })}, ${fill('results.seen', { number: new Set(picks.flatMap((r) => [r.a, r.b])).size })}`);
  same('majors to explore', shows.explore, ranked.slice(0, 3).map((m) => [nameOf(m.major), `/majors/${m.major}`])); // prettier-ignore
  const majorsKept = list(kept.majors.map(inText));
  const leaned = stand.length ? fill(stand.length > 1 ? 'results.twoFields' : 'results.oneField', { field: stand[0], fields: stand.join('; ') }) : '';
  same('summary', shows.summary, kept.twice ? `${leaned} ${fill('results.cameBack', { majors: majorsKept })}`.trim() : fill('pickedOnce', { majors: majorsKept }));
}
