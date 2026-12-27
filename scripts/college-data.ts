// Works out data/figures/ from the government's college tables: each major's colleges and banner figures, and each college's details.
// It only works things out. scripts/get-colleges.ts gets the tables and saves the files. The rules are in docs/spec.md, "Data and build pipeline"
// and "Part 2: Fast Facts".

/** One row of a table, as the service sends it */
export type Row = Record<string, any>;
export type Tables = {
  /** Bachelor's degrees for each college and program code */
  degreesNow: Row[];
  degreesBefore: Row[];
  /** Every college, from the year of the degrees to the newest list. The first one is used for a college's details. */
  directories: Row[][];
  /** First-year applicants, for colleges without open admission */
  admissions: Row[];
  /** Whether each college has open admission, by college ID */
  openAdmission: Map<number, boolean>;
  /** Colleges in data/closed-colleges.json, which is kept by hand. The government's list can be a year or more behind. */
  closed: Set<number>;
};
export const NOW = '2023-24';
export const BEFORE = '2018-19';
export const SOURCES = { degrees: 'ipeds-completions', colleges: 'ipeds-colleges', openAdmission: 'ipeds-open-admission' };

// The six majors whose figures were checked by hand (docs/spec.md, "Values for the six mocked-up majors").
// The data has to give exactly these, or nothing is saved. Growth is rounded, and "Steady" is within 2% either way.
export const SIX: Record<string, { colleges: number; now: number; before: number; growth: number | 'Steady' }> = {
  geology: { colleges: 352, now: 3683, before: 5332, growth: -31 },
  'industrial-and-systems-engineering': { colleges: 142, now: 5421, before: 6633, growth: -18 },
  microbiology: { colleges: 82, now: 2117, before: 2443, growth: -13 },
  'music-education': { colleges: 417, now: 3201, before: 3195, growth: 'Steady' },
  'studio-art': { colleges: 512, now: 9281, before: 8983, growth: 3 },
  horticulture: { colleges: 34, now: 574, before: 521, growth: 10 },
};

/** With fewer first-year applicants than this, one person more or less changes the rate too much to show (Richard, Dec 27) */
export const FEWEST_APPLICANTS = 20;

const TYPES: Record<number, string> = { 1: 'public', 2: 'private-nonprofit', 3: 'private-for-profit' };
const SIZES: Record<number, string> = { 1: 'under-1000', 2: '1000-4999', 3: '5000-9999', 4: '10000-19999', 5: '20000-plus' };
// Kept to four decimals, so the page's own rounding decides what students see
const precise = (n: number) => Math.round(n * 1e4) / 1e4;
/** 03.0104 is 30104 in the tables */
const asNumber = (code: string) => Number(code.replace('.', ''));
const tidy = (s: unknown) => String(s ?? '').replace(/\s+/g, ' ').trim();

/** The college's own address as a full link, or nothing if it isn't one */
export function website(address: unknown) {
  const text = tidy(address);
  if (!text || /^-\d$/.test(text)) return undefined;
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : 'https://' + text);
    return url.hostname.includes('.') && !url.username ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/** Degrees by code, then by college. A count the government hides is a negative number. */
function byCode(rows: Row[]) {
  const all = new Map<number, Map<number, number>>();
  for (const r of rows) {
    if (!all.has(r.cipcode_6digit)) all.set(r.cipcode_6digit, new Map());
    all.get(r.cipcode_6digit)!.set(r.unitid, r.awards_6digit);
  }
  return all;
}

/** Each college's degrees across all of a major's codes. Zero isn't awarding the major, so those colleges are left out. */
function awarded(codes: string[], degrees: ReturnType<typeof byCode>) {
  const colleges = new Map<number, number | 'withheld'>();
  for (const code of codes)
    for (const [college, count] of degrees.get(asNumber(code)) ?? []) {
      if (count === 0) continue;
      const soFar = colleges.get(college);
      if (count < 0) colleges.set(college, soFar ?? 'withheld');
      else colleges.set(college, (typeof soFar === 'number' ? soFar : 0) + count);
    }
  return colleges;
}
const total = (colleges: Map<number, number | 'withheld'>) => [...colleges.values()].reduce<number>((sum, n) => sum + (n === 'withheld' ? 0 : n), 0);

export function work(majors: Row[], t: Tables) {
  const problems: string[] = [];
  const [now, before] = [byCode(t.degreesNow), byCode(t.degreesBefore)];
  const figures: Row[] = [];
  const lists: Record<string, Row> = {};
  const used = new Set<number>();

  for (const m of majors) {
    if (!m.federalCodes || m.federalCodes === 'none') continue;
    const { codes2020, codes2010 } = m.federalCodes;
    const colleges = awarded(codes2020, now);
    if (!colleges.size) continue; // the page says no colleges reported it
    const graduates: Record<string, number> = { [NOW]: total(colleges) };
    if (codes2010 !== 'none') graduates[BEFORE] = total(awarded(codes2010, before));
    const was = graduates[BEFORE];
    figures.push({
      id: m.id,
      colleges: colleges.size,
      graduates: was === undefined ? graduates : { [BEFORE]: was, [NOW]: graduates[NOW] },
      ...(was ? { growth: precise((graduates[NOW] / was - 1) * 100) } : {}),
      codesUsed: [...new Set([...codes2020, ...(codes2010 === 'none' ? [] : codes2010)])],
      source: SOURCES.degrees,
    });
    colleges.forEach((_, id) => used.add(id));
    const size = (n: number | 'withheld') => (n === 'withheld' ? 0 : n);
    lists[m.id] = {
      source: SOURCES.degrees,
      colleges: [...colleges].sort((a, b) => size(b[1]) - size(a[1]) || a[0] - b[0]).map(([id, n]) => ({ college: String(id), graduates: n })),
    };
  }

  const directories = t.directories.map((rows) => new Map(rows.map((r) => [r.unitid, r])));
  const applicants = new Map(t.admissions.map((r) => [r.unitid, r]));
  // A shorter newest list isn't whole, and would make colleges look closed
  const listed = [...used].filter((id) => directories.at(-1)!.has(id)).length;
  if (listed < used.size * 0.95) problems.push(`The newest list of colleges has only ${listed} of the ${used.size} that awarded these majors`);
  const colleges = [...used]
    .sort((a, b) => a - b)
    .flatMap((id) => {
      // A new college can report degrees a year before it's in the list
      const d = directories.find((list) => list.get(id)?.inst_name)?.get(id);
      if (!d) return problems.push(`College ${id} awarded degrees, but isn’t in the list of colleges`), [];
      if (!TYPES[d.inst_control]) problems.push(`${d.inst_name} (${id}) has no type: ${d.inst_control}`);
      const link = website(d.url_school);
      return [
        {
          id: String(id),
          name: tidy(d.inst_name),
          city: tidy(d.city),
          state: d.state_abbr,
          ...(d.latitude && d.longitude ? { position: { latitude: d.latitude, longitude: d.longitude } } : {}),
          type: TYPES[d.inst_control],
          size: SIZES[d.inst_size] ?? 'not-reported',
          ...admissionRate(applicants.get(id)),
          openAdmission: t.openAdmission.get(id) ?? 'not-reported',
          ...(link ? { website: link } : {}),
          stillOpen: !t.closed.has(id) && directories.at(-1)!.has(id) && !directories.slice(1).some((list) => isClosed(list.get(id))),
        },
      ];
    });

  // The six have to match to the last graduate
  for (const [id, want] of Object.entries(SIX)) {
    const f = figures.find((x) => x.id === id);
    const whole = f?.growth === undefined ? undefined : Math.round(f.growth);
    const saw = { colleges: f?.colleges, now: f?.graduates[NOW], before: f?.graduates[BEFORE], growth: whole !== undefined && Math.abs(whole) <= 2 ? 'Steady' : whole };
    for (const k of Object.keys(want) as (keyof typeof want)[])
      if (saw[k] !== want[k]) problems.push(`${id} doesn’t match the spec’s table: ${k} is ${saw[k]}, and has to be ${want[k]}`);
  }

  return {
    problems,
    figures,
    lists,
    colleges: { sources: { directory: SOURCES.colleges, admissions: SOURCES.colleges, stillOpen: SOURCES.colleges, openAdmission: SOURCES.openAdmission }, colleges },
    /** Majors where a few graduates more or fewer would look like a big change, for Richard to decide */
    small: figures.filter((f) => f.graduates[BEFORE] < 100),
    /** Majors with a code that no college reported */
    unreported: majors.filter((m) => m.federalCodes && m.federalCodes !== 'none' && !lists[m.id]).map((m) => m.id as string),
  };
}

/** A count the government doesn't have is a negative number */
function admissionRate(row?: Row) {
  if (!row || row.number_applied < 0) return {};
  if (row.number_applied < FEWEST_APPLICANTS) return { admissionRate: 'too-few-applicants' };
  return row.number_admitted >= 0 ? { admissionRate: precise((row.number_admitted / row.number_applied) * 100) } : {};
}

/** Marked as closed or no longer active. The newest list leaves these details out for many colleges, so the one before it is read too. */
function isClosed(row?: Row) {
  return !!row && (row.currently_active_ipeds === 0 || /\d\d\/\d\d\/\d{4}/.test(String(row.date_closed ?? '')));
}
