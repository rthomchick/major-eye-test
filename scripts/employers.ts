// Picks the three largest kinds of employer for a job, from BLS's National Employment Matrix.
// The matrix lists each employer at several levels, from “Manufacturing” down to “Dairy product manufacturing”. Mixing levels can count people twice,
// and using the smallest parts hides the big industries. So every job is sorted into the same list of kinds, which cover everyone and never overlap.
import { number, type Row, type Table } from './tables.ts';

/** BLS's largest groups, and the kinds of employer used from each. A group with many different kinds in it is split, and the others are used whole. */
const KINDS: Record<string, string[]> = {
  '110000': ['110000'], // farming, forestry and fishing
  '210000': ['210000'], // mining, oil and gas
  '220000': ['220000'], // utilities
  '230000': ['230000'], // construction
  '31-330': ['31-330'], // manufacturing
  '420000': ['420000'], // wholesale
  '44-450': ['44-450'], // retail
  '48-490': ['48-490'], // transportation
  '510000': ['512000', '513200', '5136A9', '517000', '518000'], // film and sound, software, publishing and broadcasting, telecom, web hosting
  '520000': ['521-20', '523000', '524000', '525000'], // banking, investing, insurance, funds
  '530000': ['530000'], // real estate and rentals
  '540000': ['541100', '541200', '541300', '541400', '541500', '541600', '541700', '541800', '541900'], // professional services
  '550000': ['550000'], // company headquarters
  '560000': ['561000', '562000'], // support services, waste
  '610000': ['61110L', '61110S', '61110P', '6110Y1', '6110P1', '6110Y2', '6110P2'], // schools, colleges, other education
  '620000': ['621100', '621200', '621300', '621400', '621500', '621600', '621900', '622000', '623000', '624000'], // health care and social services
  '710000': ['711000', '712000', '713000'], // arts, museums, recreation
  '720000': ['721000', '722000'], // hotels, restaurants
  '810000': ['811000', '812000', '813000', '814000'], // repair, personal services, nonprofits, households
  '900000': ['910000', '999200', '999300'], // federal, state, local
};
/** Kinds that mix very different work. When one of these parts makes up all of it for a job, the part's name is used. */
const NAMED_PARTS: Record<string, string[]> = { '541900': ['541920', '541940'], '561000': ['561730'] }; // photography, vets; landscaping
const EMPLOYEES = 'TE1200'; // everyone who works for someone else
const SHARE = '2025 Percent of Occupation';
const SMALLEST = 0.5; // anything less would print as 0%
const ROUNDING = 0.4; // BLS's shares are rounded, so the hidden part can be this much larger than it looks

/** The top three, and how much of the job BLS hides in the largest gap. A kind is listed only if it's larger than that gap, so nothing hidden could outrank it. */
export function topEmployers(matrix: Table, blsCode: string) {
  const rows = new Map(matrix.rows.filter((r) => r.get('Occupation code') === blsCode).map((r) => [r.get('Industry code'), r]));
  const share = (code: string) => (rows.has(code) ? (number(rows.get(code)!.get(SHARE)) ?? 0) : 0);
  const inside = (kinds: string[]) => kinds.reduce((sum, k) => sum + share(k), 0);
  const gaps = Object.entries(KINDS).map(([group, kinds]) => share(group) - inside(kinds));
  // BLS can hide a whole group too. That shows only in the total for everyone who works for someone else
  gaps.push(share(EMPLOYEES) - Object.entries(KINDS).reduce((sum, [group, kinds]) => sum + Math.max(share(group), inside(kinds)), 0));
  const hidden = Number(Math.max(0, ...gaps).toFixed(1));
  const all = Object.values(KINDS)
    .flat()
    .filter((k) => share(k) >= SMALLEST)
    .map((k) => NAMED_PARTS[k]?.find((part) => share(k) - share(part) < SMALLEST) ?? k)
    .map((k) => ({ employer: rows.get(k)!.get('Industry title'), share: share(k), row: rows.get(k) as Row }))
    .sort((a, b) => b.share - a.share || a.row.n - b.row.n);
  const top = all.slice(0, 3);
  const sure = hidden >= SMALLEST ? top.filter((x) => x.share > hidden + ROUNDING) : top;
  return { top: sure, hidden, dropped: top.length - sure.length };
}

/** Groups whose kinds no longer add up to the whole group, for all jobs together. That means BLS changed its codes, and the list above is out of date. */
export function badGroups(matrix: Table) {
  const all = new Map(matrix.rows.filter((r) => r.get('Occupation code') === '00-0000').map((r) => [r.get('Industry code'), r]));
  const people = (code: string) => number(all.get(code)?.get('2025 Employment') ?? '') ?? NaN; // in thousands, to one decimal
  const wrong = Object.entries(KINDS).filter(([group, kinds]) => !(Math.abs(people(group) - kinds.reduce((sum, k) => sum + people(k), 0)) < 1)).map(([group]) => group);
  const whole = Object.keys(KINDS).reduce((sum, g) => sum + people(g), 0);
  return Math.abs(whole - people(EMPLOYEES)) < 2 ? wrong : [...wrong, 'all of them together'];
}
