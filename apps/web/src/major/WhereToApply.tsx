// “Where to apply”: the college list and its map, with sorting and filters.
// The page is built with the first five colleges. The rest are in the major's own data file, which loads as the list comes near, or as soon
// as the student asks for it. With JavaScript off, the page shows its plain copy of the whole list instead (CollegeCopy.tsx).
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Button, SchoolList } from '../carotte.js';
import { app } from '../app-words.ts';
import { bringInSight } from '../in-sight.ts';
import { startCase } from '../words.ts';
import {
  FOLD, NO_FILTERS, SIZE_WORDS, SORT_WORDS, TYPE_WORDS, filtered, schoolRow, sorted, typeLabels, withheldNote,
  type College, type Filters, type Place, type Sort,
} from './colleges.ts'; // prettier-ignore
import Cited from './Cited.tsx';
import { say } from './words.ts';

type Props = { id: string; inText: string; intro: string; markers: number[]; first: College[]; number: number; states: string[]; offMap: number };
type Outlines = { nation: string; borders: string; states: Record<string, number[]> };
const NO_OUTLINES: Outlines = { nation: '', borders: '', states: {} };
const MOMENT = 400; // how long a wait has to be before it says so
// Before the student sees the change. The server only draws, and React warns if it's asked for a layout effect there.
const useBeforeShown = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default function WhereToApply({ id, inText, intro, markers, first, number, states, offMap }: Props) {
  const [all, setAll] = useState<College[] | undefined>(first.length === number ? first : undefined);
  const [outlines, setOutlines] = useState(NO_OUTLINES);
  const [sort, setSort] = useState<Sort>('graduates');
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<Place>();
  const [nearFailed, setNearFailed] = useState(false);
  const [problem, setProblem] = useState<'loading' | 'failed'>();
  const box = useRef<HTMLDivElement>(null);
  const loading = useRef<Promise<void>>(undefined);
  const closing = useRef(false); // “Show fewer colleges” was pressed
  const retrying = useRef(false); // “Try again” was pressed

  // Asks for the whole list. A failure is only worth mentioning to a student who's waiting for it.
  const load = () =>
    (loading.current ??= fetch(`/majors/${id}/colleges.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((list: College[]) => setAll(list))
      .catch((error) => {
        loading.current = undefined;
        throw error;
      }));
  const need = () => {
    if (all) return;
    const slow = setTimeout(() => setProblem('loading'), MOMENT);
    load()
      .then(() => setProblem(undefined))
      .catch(() => setProblem('failed'))
      .finally(() => clearTimeout(slow));
  };

  useEffect(() => {
    const near = new IntersectionObserver(
      (seen) => {
        if (!seen.some((s) => s.isIntersecting)) return;
        near.disconnect();
        import('../../../../packages/carotte/components/us-map.mjs').then((m) => setOutlines(m.default as Outlines)).catch(() => {});
        if (!all) load().catch(() => {});
      },
      { rootMargin: '1000px' },
    );
    near.observe(box.current!);
    return () => near.disconnect();
  }, []);

  // A button that goes away takes the keyboard's place with it. These give it a new one, only if it was lost.
  const lost = () => !document.activeElement || document.activeElement === document.body;
  useBeforeShown(() => {
    if (problem !== 'failed') return;
    const says = box.current!.querySelector('.major-failed')!;
    const tryAgain = says.nextElementSibling as HTMLElement;
    if (lost()) tryAgain.focus({ preventScroll: true });
    bringInSight(says, tryAgain);
  }, [problem]);
  useBeforeShown(() => {
    if (!all || !retrying.current) return;
    retrying.current = false;
    // The first college that wasn't there before, or the first one if the list is sorted or filtered
    const find = (s: string) => box.current!.querySelector<HTMLElement>(s);
    if (lost()) (firstFive ? find(`.ct-schools__list li:nth-child(n + ${FOLD + 1}) a`) : find('.ct-schools__list a, .ct-schools select'))?.focus();
  }, [all]);
  // The list gets thousands of pixels shorter, so go back to its end
  useBeforeShown(() => {
    if (!closing.current) return;
    closing.current = false;
    const more = box.current!.querySelector<HTMLElement>('.ct-schools__more button');
    more?.focus({ preventScroll: true });
    more?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [open]);

  const change = (next: Partial<Filters>) => {
    need();
    setFilters({ ...filters, ...next });
  };
  const toggle = (list: string[], value: string) => (list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  const pickSort = (next: Sort) => {
    need();
    setSort(next);
    if (next !== 'near') setPlace(undefined);
    setNearFailed(false);
  };
  // The browser asks the student first. Their place is used here, for sorting, and goes nowhere else.
  const nearMe = (on: boolean) => {
    if (!on) return pickSort('graduates');
    need();
    setNearFailed(false);
    if (!navigator.geolocation) return setNearFailed(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPlace({ latitude: coords.latitude, longitude: coords.longitude });
        setSort('near');
      },
      () => setNearFailed(true),
      { maximumAge: 600_000, timeout: 15_000 },
    );
  };

  const [, bold, rest] = intro.match(/^(\S+ \S+)(.*)$/)!; // “49 colleges” is bold
  const isFiltered = !!filters.state || filters.types.length > 0 || filters.sizes.length > 0;
  const shown = useMemo(() => sorted(filtered(all ?? first, filters), sort, place), [all, first, filters, sort, place]);
  const count = all ? shown.length : number;
  // While “Show all” waits or fails, the first five stay. Sorted or filtered, five of the whole list could be the wrong answer, so none show.
  const firstFive = open && !isFiltered && sort === 'graduates';
  const rows = problem && !firstFive ? [] : shown;
  const message = problem ? (
    <>
      {problem === 'loading' && <p>{say('loading')}</p>}
      {problem === 'failed' && <p className="major-failed" role="alert">{say('loadFailed')}</p>}
      {problem === 'failed' && <Button variant="secondary" size="sm" onClick={() => { retrying.current = true; setProblem(undefined); need(); }}>{app('common.tryAgain')}</Button>}
    </>
  ) : !shown.length ? <p>{say('noMatch')}</p> : undefined; // prettier-ignore
  const territories = isFiltered ? shown.filter((c) => c.x == null).length : offMap;
  const sorts: Sort[] = ['graduates', 'rate', 'name', ...(sort === 'near' ? (['near'] as const) : [])];

  return (
    <>
    <p className="major-soft">
      <b>{bold}</b>{rest}<Cited parts={markers} /> {say('sorted', { sort: say(SORT_WORDS[sort][1]) })}
    </p>
    <div ref={box} className={outlines.nation ? 'only-with-scripts' : 'only-with-scripts major-no-country'}>
      {nearFailed && <p className="major-near" role="alert">{say('nearFailed')}</p>}
      {sort === 'near' && <p className="major-near">{say('nearNote')}</p>}
      <SchoolList
        schools={rows.map(schoolRow)}
        sort={{ value: sort, options: sorts.map((s) => ({ value: s, label: say(SORT_WORDS[s][0]) })), onChange: (value) => pickSort(value as Sort) }}
        state={{ value: filters.state, options: [{ value: '', label: say('allStates') }, ...states.map((s) => ({ value: s, label: s }))], onChange: (state: string) => change({ state }) }}
        near={{ on: sort === 'near', onChange: nearMe }}
        filters={[
          { label: say('filterType'), options: Object.entries(TYPE_WORDS).map(([value, w]) => ({ value, label: say(w) })), on: filters.types, onChange: (v: string) => change({ types: toggle(filters.types, v) }) },
          { label: say('filterSize'), options: Object.entries(SIZE_WORDS).map(([value, w]) => ({ value, label: startCase(say(w)) })), on: filters.sizes, onChange: (v: string) => change({ sizes: toggle(filters.sizes, v) }) },
        ]}
        onClear={isFiltered ? () => setFilters(NO_FILTERS) : undefined}
        fold={FOLD}
        open={open}
        moreLabel={count > FOLD && !problem ? say(open ? 'showFewer' : 'showAll', { number: count }) : undefined}
        onMore={() => {
          need();
          closing.current = open;
          setOpen(!open);
        }}
        message={message}
        note={withheldNote(open ? rows : rows.slice(0, FOLD))}
        status={isFiltered && !problem ? say(shown.length ? 'matchCount' : 'noMatch', { number: shown.length }) : ''}
        map={{
          outlines,
          zoom: filters.state || undefined,
          label: say('mapLabel', { major: inText }),
          typeLabels: typeLabels(),
          keyLabel: say('mapKey'),
          off: territories ? say('offMap', { number: territories }) : undefined,
        }}
      />
    </div>
    </>
  ); // prettier-ignore
}
