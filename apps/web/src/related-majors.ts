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
  /** Their codes are near each other, their names share a subject word, or they're a pair that always counts as close */
  subjects: boolean;
}

const POINTS = { sameFourDigits: 4, sameTwoDigits: 2, field: 3, type: 1, firstType: 1, math: 1, mathNear: 0.5, subjectWord: 4, alwaysClose: 8 };
export const INNER_RING = 8;
export const OUTER_RING = 12;
/** The government's mixed-subjects group. Sharing it doesn't mean two majors share a subject. */
const MIXED = '30';
/** Words that name a subject. Two majors with one in common are close, whatever their fields. */
export const SUBJECT_WORDS = new Set(
  (
    'advertising african agricultural analytics animal architecture art asian aviation biology biomedical computer economics electrical ' +
    'english environmental fashion film fire game history informatics literature marine mathematics mechanical music operations ' +
    'philosophy physics plant psychology recreation theatre writing'
  ).split(' '),
);
/** Shares “architecture” and “marine” with majors about other subjects. */
const NO_SUBJECT_WORD = new Set(['naval-architecture-and-marine-engineering']);
/** Pairs that always count as close. Richard chose them by judgment on Dec 26, 2026, not from a data source. The order in a pair doesn't matter. */
export const ALWAYS_CLOSE: [string, string][] = [
  ['economics', 'finance'],
  ['finance', 'actuarial-science'],
  ['political-science', 'public-administration'],
  ['public-policy', 'public-administration'],
  ['paralegal-studies', 'legal-studies'],
  ['criminal-justice', 'criminology'],
  ['criminal-justice', 'forensic-science'],
  ['social-work', 'psychology'],
  ['social-work', 'sociology'],
  ['marketing', 'advertising'],
  ['marketing', 'public-relations'],
  ['international-business', 'international-relations'],
  ['hospitality-and-tourism-management', 'culinary-arts'],
  ['early-childhood-education', 'human-development-and-family-studies'],
  ['special-education', 'communication-sciences-and-disorders'],
  ['kinesiology-and-exercise-science', 'physical-and-health-education'],
  ['nutrition-and-dietetics', 'food-science'],
  ['neuroscience', 'psychology'],
  ['biochemistry', 'pharmaceutical-sciences'],
  ['microbiology', 'medical-laboratory-science'],
  ['biomedical-engineering', 'biomedical-sciences'],
  ['chemistry', 'chemical-engineering'],
  ['physics', 'mathematics'],
  ['plant-biology', 'horticulture'],
  ['zoology', 'animal-science'],
  ['animal-science', 'veterinary-technology'],
  ['oceanography', 'marine-and-coastal-management'],
  ['atmospheric-science-and-meteorology', 'climate-science'],
  ['computer-science', 'computer-engineering'],
  ['artificial-intelligence', 'robotics-engineering'],
  ['information-systems', 'business-analytics'],
  ['human-computer-interaction', 'user-experience-ux-design'],
  ['animation', 'computer-graphics-and-visualization'],
  ['architecture', 'architectural-engineering'],
  ['architecture', 'urban-and-regional-planning'],
  ['supply-chain-management', 'industrial-and-systems-engineering'],
  ['screenwriting', 'creative-writing'],
  ['art-history', 'museum-studies'],
];
const closeTo = new Map<string, Set<string>>();
for (const [a, b] of ALWAYS_CLOSE)
  for (const [from, to] of [[a, b], [b, a]]) closeTo.set(from, (closeTo.get(from) ?? new Set()).add(to)); // prettier-ignore

/** The subject words in a major's name */
export function subjectWords(m: { id: string; name: string }) {
  if (NO_SUBJECT_WORD.has(m.id)) return new Set<string>();
  const words = m.name
    .replace(/\(.*?\)|[&,/’]/g, ' ')
    .toLowerCase()
    .split(/\s+/);
  return new Set(words.filter((w) => SUBJECT_WORDS.has(w)));
}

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
      return [
        m.id,
        {
          four: new Set(codes.map((c) => c.slice(0, 5))),
          two: new Set(codes.map((c) => c.slice(0, 2)).filter((c) => c !== MIXED)),
          types: new Set(m.interestTypes),
          words: subjectWords(m),
        },
      ];
    }),
  );
  const compare = (a: RelatedMajor, b: RelatedMajor) => {
    const x = facts.get(a.id)!,
      y = facts.get(b.id)!,
      mathGap = Math.abs(a.mathLevel - b.mathLevel);
    const codes = share(x.four, y.four) ? POINTS.sameFourDigits : share(x.two, y.two) ? POINTS.sameTwoDigits : 0;
    const word = share(x.words, y.words) > 0,
      pair = closeTo.get(a.id)?.has(b.id) ?? false;
    const points =
      codes +
      (a.field === b.field ? POINTS.field : 0) +
      share(x.types, y.types) * POINTS.type +
      (a.interestTypes[0] === b.interestTypes[0] ? POINTS.firstType : 0) +
      (mathGap === 0 ? POINTS.math : mathGap === 1 ? POINTS.mathNear : 0) +
      (word ? POINTS.subjectWord : 0) +
      (pair ? POINTS.alwaysClose : 0);
    return { points, codes, subjects: codes > 0 || word || pair };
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
