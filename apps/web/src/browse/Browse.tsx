// Everything on Browse majors that reacts to the student: the promo or Recent picks, the search, the field menu and the ten fields.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import catalog from "virtual:catalog";
import { app } from "../app-words.ts";
import {
  CardRow,
  FieldGroup,
  JumpMenu,
  PickCard,
  TestPromo,
  TextField,
} from "../carotte.js";
import { rules, useTests } from "../student.ts";
import { keepPlace, readPlace } from "./place.ts";
import {
  FOLD,
  RECENT,
  count,
  find,
  listMajors,
  placeOf,
  streak,
  type Field,
} from "./view.ts";
import { say } from "./words.ts";

const PAUSE = 700; // ms without typing before a screen reader hears the result
const SETTLE = 150; // ms after typing or scrolling before the place is kept
const SEARCH = "browse-search";
/** Shows the page if BrowsePage.astro was hiding it. Scrolling stays instant until the browser has stopped placing the page itself, which it can do until the page has loaded. */
const settle = () => {
  const page = document.documentElement;
  if (!page.dataset.browse) return;
  page.dataset.browse = "arriving";
  const done = () =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => delete page.dataset.browse),
    );
  if (document.readyState === "complete") done();
  else window.addEventListener("load", done, { once: true });
};
// Runs before the page can be pressed, so it can't undo a press. The server only draws, and React warns if it's asked for one there.
const useBeforePresses =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/** For the private state pages only */
export type StagedBrowse = {
  search?: string;
  /** Majors to treat as switched off */
  off?: string[];
  /** Opens the field menu, with this field marked */
  menu?: string;
  /** Starts Recent picks scrolled */
  picksScrolled?: boolean;
};
type Props = {
  /** In order */
  fields: Field[];
  /** The address of each major's own photo, by the major's ID */
  photos: Record<string, string>;
  staged?: StagedBrowse;
};
const majorsById = new Map(catalog.map((m) => [m.id, m]));
const without = (list: string[], id: string) => list.filter((x) => x !== id);

export default function Browse({ fields, photos, staged }: Props) {
  const tests = useTests();
  const [search, setSearch] = useState(staged?.search ?? "");
  const [opened, setOpened] = useState<string[]>([]);
  const [folded, setFolded] = useState<string[]>([]); // while searching
  const [menuOpen, setMenuOpen] = useState(Boolean(staged?.menu));
  const [spoken, setSpoken] = useState("");
  // What to do once the page has redrawn: go to a field, or move the keyboard on from the Show all that just went
  const [next, setNext] = useState<{ goTo: string } | { shown: string }>();
  const arrival = useRef<{ y: number } | { field: string }>();

  const all = useMemo(
    () =>
      listMajors(
        fields,
        staged?.off
          ? catalog.map((m) =>
              staged.off!.includes(m.id) ? { ...m, inTheTest: false } : m,
            )
          : catalog,
      ),
    [],
  );
  const { searching, groups } = useMemo(() => find(all, search), [search]);
  const open = (id: string) => setOpened((list) => [...without(list, id), id]);
  const isField = (id: string) => all.some((g) => g.id === id);

  // ---------- Arriving ----------
  useBeforePresses(() => {
    const left = readPlace(
      history.state,
      all.map((g) => g.id),
    );
    if (left) {
      setSearch(left.search);
      setOpened(left.opened);
      setFolded(left.folded);
      arrival.current = { y: left.y };
      return;
    }
    const typed = document.querySelector<HTMLInputElement>(`#${SEARCH}`)!.value; // before the page was ready for it
    if (typed) setSearch(typed);
    const asked = location.hash.replace(`#${placeOf("")}`, "");
    if (!isField(asked)) return;
    open(asked);
    arrival.current = { field: asked };
  }, []);
  // Once it knows whether there are saved tests, nothing above the fields changes height any more, so now it can go to the right place
  useBeforePresses(() => {
    if (!tests) return;
    settle();
    const to = arrival.current;
    arrival.current = undefined;
    if (!to) return;
    if ("y" in to) return window.scrollTo({ top: to.y, behavior: "instant" });
    // The browser went there by itself already, but the promo or Recent picks may have moved it. If the student has scrolled on, leave them be.
    const field = document.getElementById(placeOf(to.field))!;
    const { top } = field.getBoundingClientRect();
    if (window.scrollY === 0 || (top > 0 && top < window.innerHeight))
      field.scrollIntoView({ behavior: "instant" });
  }, [tests]);

  // ---------- Leaving, so Back can bring it back ----------
  const now = useRef({ search, opened, folded });
  now.current = { search, opened, folded };
  const later = useRef(0);
  const keepSoon = () => {
    window.clearTimeout(later.current);
    later.current = window.setTimeout(keep, SETTLE);
  };
  const keep = () => {
    window.clearTimeout(later.current);
    if (!arrival.current)
      keepPlace({ ...now.current, y: Math.round(window.scrollY) });
  };
  const touched = useRef(false);
  useEffect(() => {
    if (touched.current) keepSoon();
    touched.current = true;
  }, [search, opened, folded]);
  useEffect(() => {
    const leaving = (e: MouseEvent) =>
      (e.target as Element).closest?.("a[href]") && keep();
    const address = () => {
      const asked = location.hash.replace(`#${placeOf("")}`, "");
      if (isField(asked)) goTo(asked);
    };
    window.addEventListener("scroll", keepSoon, { passive: true });
    window.addEventListener("hashchange", address);
    document.addEventListener("click", leaving, { capture: true });
    return () => {
      window.removeEventListener("scroll", keepSoon);
      window.removeEventListener("hashchange", address);
      document.removeEventListener("click", leaving, { capture: true });
      window.clearTimeout(later.current);
    };
  }, []);

  // ---------- Using it ----------
  const type = (text: string) => {
    setSearch(text);
    setFolded([]); // every field with matches starts open
    setMenuOpen(false); // its list is changing. And if it was pressed when nothing matched, it mustn't open now.
  };
  const goTo = (id: string) => {
    if (now.current.search.trim()) setFolded((list) => without(list, id));
    else open(id);
    setNext({ goTo: id });
  };
  useBeforePresses(() => {
    if (!next) return;
    const field = document.getElementById(
      placeOf("goTo" in next ? next.goTo : next.shown),
    );
    if (!field) return;
    if ("goTo" in next) {
      field.scrollIntoView();
      field.tabIndex = -1; // so the keyboard and screen readers go on from here, as they do after a link to it
      field.focus({ preventScroll: true });
    } else
      field
        .querySelectorAll<HTMLElement>(".ct-fieldgroup__major")
        [FOLD]?.focus({ preventScroll: true });
  }, [next]);
  useEffect(() => {
    const total = count(groups);
    const says = !searching
      ? ""
      : total
        ? say("found", { number: total })
        : say("noMatch", { search: search.trim() });
    setSpoken(""); // so the next search is heard even when it finds as many as the last one
    if (!says) return;
    const timer = setTimeout(() => setSpoken(says), PAUSE);
    return () => clearTimeout(timer);
  }, [search]);

  const picks = useMemo(
    () => tests && rules.recentPicks(tests, RECENT),
    [tests],
  );
  return (
    <div className="ct-page">
      {picks?.length ? (
        <section className="browse-recent" aria-labelledby="browse-recent">
          <h2 id="browse-recent">{app("recent.title")}</h2>
          <CardRow
            label={app("recent.title")}
            prevLabel={say("newerPicks")}
            nextLabel={say("olderPicks")}
            startPage={staged?.picksScrolled ? 1 : 0}
          >
            {picks.map(({ major, longestRun }) => (
              <PickCard
                key={major}
                name={majorsById.get(major)!.name}
                href={`/majors/${major}`}
                image={photos[major]}
                stat={streak(longestRun)}
              />
            ))}
          </CardRow>
        </section>
      ) : (
        // Until the page knows there are no saved tests, the promo only keeps its place, so nobody sees it by mistake
        <div className={tests ? undefined : "browse-unsure"}>
          <TestPromo
            title={say("promoTitle")}
            text={say("promoText")}
            actionLabel={app("common.takeTest")}
            href="/"
            note={say("promoNote")}
          />
        </div>
      )}
      <div className="browse-find only-with-scripts">
        <TextField
          strong
          id={SEARCH}
          type="search"
          label={say("search")}
          placeholder={say("searchHint")}
          autoComplete="off"
          value={search}
          onChange={(e) => type(e.target.value)}
        />
        <div className="browse-jump">
          <JumpMenu
            label={say("jump")}
            placeholder={say("jumpPrompt")}
            options={groups.map((g) => ({
              value: g.id,
              label: g.name,
              count: g.majors.length,
            }))}
            open={menuOpen && groups.length > 0}
            onOpenChange={setMenuOpen}
            highlighted={staged?.menu}
            onSelect={goTo}
          />
        </div>
        <p className="ct-sr" role="status">
          {spoken}
        </p>
      </div>
      {!groups.length && (
        <p className="browse-none">
          {say("noMatch", { search: search.trim() })}
        </p>
      )}
      <div className="browse-fields">
        {groups.map(({ id, name, majors }) => (
          <FieldGroup
            key={id}
            id={placeOf(id)}
            title={name}
            countLabel={
              searching
                ? say("matches", { number: majors.length })
                : app("common.majors", { number: majors.length })
            }
            majors={majors}
            fold={searching ? undefined : FOLD}
            moreLabel={
              !searching && majors.length > FOLD
                ? say("showAll", { number: majors.length })
                : undefined
            }
            open={searching ? !folded.includes(id) : opened.includes(id)}
            onToggle={(on) => {
              if (searching)
                setFolded((list) =>
                  on ? without(list, id) : [...without(list, id), id],
                );
              else if (on) open(id);
              else setOpened((list) => without(list, id));
            }}
            onMore={() => {
              // The keyboard was on Show all, which is about to go. After a tap or a click in some browsers, it wasn't.
              if (document.activeElement?.matches(".ct-fieldgroup__more"))
                setNext({ shown: id });
              open(id);
            }}
          />
        ))}
      </div>
    </div>
  );
}
