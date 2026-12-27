// How close two majors are, for the related-majors map. Richard approved the rule and ten sample maps on Dec 26, 2026.
// The evidence is in research/majors/major-lists.md, and tests/related-majors.mjs holds this file to the approved maps.

export interface RelatedMajor {
  id: string;
  name: string;
  field: string;
  interestTypes: string[];
  mathLevel: number;
  federalCodes?: 'none' | { codes2020: string[] };
  usuallyOfferedWithin?: string[];
}
export interface Closeness {
  id: string;
  points: number;
  /** Their codes are near each other, or their names share a subject word */
  subjects: boolean;
}

const POINTS = { sameFourDigits: 4, sameTwoDigits: 2, field: 3, type: 1, firstType: 1, math: 1, mathNear: 0.5, subjectWord: 4 };
export const INNER_RING = 8;
export const OUTER_RING = 12;
/** The government's mixed-subjects group. Sharing it doesn't mean two majors share a subject. */
const MIXED = '30';
/** Words that name a subject. Two majors with one in common are close, whatever their fields. */
const SUBJECT_WORDS = new Set(
  (
    'advertising african agricultural analytics animal architecture art asian aviation biology biomedical computer economics electrical ' +
    'english environmental fashion film fire game history informatics literature marine mathematics mechanical music operations ' +
    'philosophy physics plant psychology recreation theatre writing'
  ).split(' '),
);
/** Shares “architecture” and “marine” with majors about other subjects. */
const NO_SUBJECT_WORD = new Set(['naval-architecture-and-marine-engineering']);

const share = <T>(a: Set<T>, b: Set<T>) => [...a].filter((x) => b.has(x)).length;

/** `graduates` breaks ties, by major ID. Without it, ties go alphabetically. */
export function relatedMajors(majors: RelatedMajor[], graduates: Record<string, number> = {}) {
  const byId = new Map(majors.map((m) => [m.id, m]));
  const ownCodes = (m?: RelatedMajor) => (m?.federalCodes && m.federalCodes !== 'none' ? m.federalCodes.codes2020 : []);
  const facts = new Map(
    majors.map((m) => {
      // A major with no code borrows the codes of the majors it's offered within
      const own = ownCodes(m),
        codes = own.length ? own : (m.usuallyOfferedWithin ?? []).flatMap((x) => ownCodes(byId.get(x)));
      const words = m.name
        .replace(/\(.*?\)|[&,/’]/g, ' ')
        .toLowerCase()
        .split(/\s+/);
      return [
        m.id,
        {
          four: new Set(codes.map((c) => c.slice(0, 5))),
          two: new Set(codes.map((c) => c.slice(0, 2)).filter((c) => c !== MIXED)),
          types: new Set(m.interestTypes),
          words: new Set(NO_SUBJECT_WORD.has(m.id) ? [] : words.filter((w) => SUBJECT_WORDS.has(w))),
        },
      ];
    }),
  );
  const compare = (a: RelatedMajor, b: RelatedMajor) => {
    const x = facts.get(a.id)!,
      y = facts.get(b.id)!,
      mathGap = Math.abs(a.mathLevel - b.mathLevel);
    const codes = share(x.four, y.four) ? POINTS.sameFourDigits : share(x.two, y.two) ? POINTS.sameTwoDigits : 0;
    const word = share(x.words, y.words) > 0;
    const points =
      codes +
      (a.field === b.field ? POINTS.field : 0) +
      share(x.types, y.types) * POINTS.type +
      (a.interestTypes[0] === b.interestTypes[0] ? POINTS.firstType : 0) +
      (mathGap === 0 ? POINTS.math : mathGap === 1 ? POINTS.mathNear : 0) +
      (word ? POINTS.subjectWord : 0);
    return { points, codes, subjects: codes > 0 || word };
  };

  /** The closest majors, closest first: the inner ring, then the outer ring. */
  return function closest(id: string, count = INNER_RING + OUTER_RING): Closeness[] {
    const center = byId.get(id);
    if (!center) throw new Error(`no major called ${id}`);
    return majors
      .filter((m) => m.id !== id)
      .map((m) => ({ m, ...compare(center, m) }))
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.codes - a.codes ||
          (graduates[b.m.id] ?? 0) - (graduates[a.m.id] ?? 0) ||
          (a.m.name < b.m.name ? -1 : 1),
      )
      .slice(0, count)
      .map(({ m, points, subjects }) => ({ id: m.id, points, subjects }));
  };
}
