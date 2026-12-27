// The colleges under “Where to apply”: how each one reads, and how the list is sorted and filtered.
import { startCase } from '../words.ts';
import { say } from './words.ts';

/** One college, as the page's data file has it */
export type College = {
  id: string;
  name: string;
  city: string;
  state: string;
  type: 'public' | 'private-nonprofit' | 'private-for-profit';
  size: string;
  /** Missing when the government withholds the count */
  graduates?: number;
  /** The share of first-year applicants admitted, to a whole percent */
  rate?: number;
  /** Too few first-year applicants for a rate to mean anything */
  tooFew?: true;
  open?: true;
  closed?: true;
  website?: string;
  /** Its place on the map's drawing */
  x?: number;
  y?: number;
  latitude?: number;
  longitude?: number;
};
export type Sort = 'graduates' | 'rate' | 'name' | 'near';
export type Place = { latitude: number; longitude: number };
export type Filters = { state: string; types: string[]; sizes: string[] };
export const NO_FILTERS: Filters = { state: '', types: [], sizes: [] };

/** How many colleges show before “Show all” */
export const FOLD = 5;
export const TYPE_WORDS = { public: 'public', 'private-nonprofit': 'nonprofit', 'private-for-profit': 'forProfit' } as const;
export const SIZE_WORDS: Record<string, string> = {
  'under-1000': 'sizeUnder1000',
  '1000-4999': 'size1000',
  '5000-9999': 'size5000',
  '10000-19999': 'size10000',
  '20000-plus': 'size20000',
};
/** What the sort menu says, and what the sentence above the list says */
export const SORT_WORDS: Record<Sort, [menu: string, sentence: string]> = {
  graduates: ['sortGraduates', 'byGraduates'],
  rate: ['sortRate', 'byRate'],
  name: ['sortName', 'byName'],
  near: ['sortNear', 'byNear'],
};

/** Miles apart, in a straight line */
export function milesApart(a: Place, b: Place) {
  const rad = Math.PI / 180;
  const up = Math.sin(((b.latitude - a.latitude) * rad) / 2);
  const across = Math.sin(((b.longitude - a.longitude) * rad) / 2);
  const h = up * up + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * across * across;
  return 7918 * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Open admission counts as the highest rate. Closed colleges, unpublished rates and too few applicants go last.
const rateOrder = (c: College) => {
  if (c.closed) return -1;
  return c.rate ?? (c.open ? 101 : -1);
};
const byName = (a: College, b: College) => a.name.localeCompare(b.name, 'en');

export function sorted(list: College[], sort: Sort, from?: Place) {
  const miles = (c: College) =>
    from && c.latitude != null && c.longitude != null ? milesApart(from, { latitude: c.latitude, longitude: c.longitude }) : Number.MAX_VALUE;
  const first = {
    graduates: (a: College, b: College) => (b.graduates ?? 0) - (a.graduates ?? 0),
    rate: (a: College, b: College) => rateOrder(b) - rateOrder(a),
    name: () => 0,
    near: (a: College, b: College) => miles(a) - miles(b),
  }[sort];
  return [...list].sort((a, b) => first(a, b) || byName(a, b));
}

export const filtered = (list: College[], f: Filters) =>
  list.filter(
    (c) => (!f.state || c.state === f.state) && (!f.types.length || f.types.includes(c.type)) && (!f.sizes.length || f.sizes.includes(c.size)),
  );

const ROW_TYPES = { public: 'public', 'private-nonprofit': 'nonprofit', 'private-for-profit': 'forprofit' } as const;
/** A college the way Carotte's SchoolList takes it */
export function schoolRow(c: College) {
  const about = [say(TYPE_WORDS[c.type]), SIZE_WORDS[c.size] && say(SIZE_WORDS[c.size])].filter(Boolean).join(', ');
  const hasRate = !c.closed && c.rate != null;
  const noRate = c.open ? 'openAdmission' : c.tooFew ? 'tooFewApplicants' : 'noRate';
  return {
    id: c.id,
    name: c.name,
    href: c.closed ? undefined : c.website,
    place: `${c.city}, ${c.state}. ${startCase(about)}`,
    grads: c.graduates ?? say('withheld'),
    admitted: hasRate ? c.rate + '%' : undefined,
    admission: c.closed ? say('closed') : hasRate ? undefined : say(noRate),
    type: ROW_TYPES[c.type],
    x: c.x,
    y: c.y,
  };
}
export const typeLabels = () => [say('public'), say('nonprofit'), say('forProfit')];
export const withheldNote = (list: College[]) => (list.some((c) => c.graduates == null) ? say('withheldNote') : undefined);
