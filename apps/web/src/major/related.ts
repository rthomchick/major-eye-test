// The map of related majors: which majors go where, and what the panel says about each one.
// The rule for how close two majors are is in related-majors.ts. A guide's hand-picked majors move to the front of its own map.
import type { CatalogMajor } from 'virtual:catalog';
import { INNER_RING, OUTER_RING, relatedMajors } from '../related-majors.ts';
import { listOf } from '../words.ts';
import { say } from './words.ts';

export type Names = { fields: Record<string, string>; types: Record<string, string> };
const MATH = ['mathLight', 'mathModerate', 'mathHeavy'];

export function relatedMap(majors: CatalogMajor[], names: Names) {
  const byId = new Map(majors.map((m) => [m.id, m]));
  const closest = relatedMajors(majors, Object.fromEntries(majors.flatMap((m) => (m.graduates == null ? [] : [[m.id, m.graduates]]))));
  const typeNames = (letters: string[]) => letters.map((t) => names.types[t]);

  /** `code` is the student's own interest code, if they have one */
  return function mapFor(id: string, home: string, code: string[] = []) {
    const center = byId.get(id)!;
    const isFit = (m: CatalogMajor) => code.length > 0 && m.interestTypes.every((t) => code.includes(t));
    const about = (m: CatalogMajor) => ({
      id: m.id,
      name: m.name,
      inText: m.nameInSentence,
      field: names.fields[m.field],
      description: m.description,
      code: `${m.interestTypes.join('')} (${typeNames(m.interestTypes).join(', ')})`,
      math: say(MATH[m.mathLevel - 1]),
      href: `/majors/${m.id}`,
      guide: m.hasGuide,
      fit: isFit(m),
    });
    const everyone = closest(id, majors.length);
    const picked = (center.picked ?? []).filter((p) => byId.has(p.major));
    const ranked = [
      ...picked.map((p) => everyone.find((x) => x.id === p.major)!),
      ...everyone.filter((x) => !picked.some((p) => p.major === x.id)),
    ].slice(0, INNER_RING + OUTER_RING);
    const why = (x: (typeof ranked)[number]) => {
      const m = byId.get(x.id)!;
      const shared = center.interestTypes.filter((t) => m.interestTypes.includes(t));
      return [
        picked.find((p) => p.major === x.id)?.reason,
        m.field === center.field && say('sameField', { field: names.fields[m.field] }),
        shared.length > 0 && say('sameTypes', { types: listOf(typeNames(shared)), number: shared.length }),
        x.subjects && say('sameSubjects'),
        m.mathLevel === 3 && center.mathLevel === 3 && say('sameMath'),
      ].filter(Boolean) as string[];
    };
    const inner = ranked.slice(0, INNER_RING);
    const most = Math.max(...inner.map((x) => x.points));
    return {
      center: { ...about(center), home: id === home },
      inner: inner.map((x) => ({ ...about(byId.get(x.id)!), size: x.points / most, why: why(x) })),
      // Each one hangs off the inner major it's closest to
      outer: ranked.slice(INNER_RING).map((x) => {
        const near = closest(x.id, majors.length).find((y) => inner.some((i) => i.id === y.id))!;
        return { ...about(byId.get(x.id)!), parent: inner.findIndex((i) => i.id === near.id), why: why(x) };
      }),
    };
  };
}
