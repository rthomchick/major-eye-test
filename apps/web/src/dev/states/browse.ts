// Browse majors' private states: /dev/states/browse-majors/<name>. Each one is the real page, with made-up tests.
import catalog from "virtual:catalog";
import type { StagedBrowse } from "../../browse/Browse.tsx";
import type { Content } from "../../content.ts";
import type { Acts, Shown } from "./steps.ts";

export type BrowseState = {
  tests?: number;
  arriving?: string;
  staged?: StagedBrowse;
  /** Gives these majors a photo. They borrow the sample ones. */
  photos?: string[];
  /** The drawing shows the page scrolled, so on a wide screen the page scrolls between its two bars. This is how far down it starts, if it doesn't jump. */
  scrolled?: number;
} & Acts;

const photo = (c: Content, major: string, from: string) =>
  (c.photos[`major-${major}`] = {
    ...c.photos[`major-${from}`],
    subject: `major-${major}`,
  });
const LENDERS = [
  "geology",
  "microbiology",
  "studio-art",
  "music-education",
  "industrial-and-systems-engineering",
];
export const lendPhotos = (c: Content, majors: string[]) =>
  majors.forEach(
    (m, i) =>
      c.photos[`major-${m}`] || photo(c, m, LENDERS[i % LENDERS.length]),
  );

// The seven recent picks of the made-up student with twelve tests
const PICKS = [
  "horticulture",
  "digital-media",
  "plant-pathology",
  "american-studies",
  "philosophy-politics-and-economics-ppe",
  "professional-sales",
  "biomedical-sciences",
];
const returning = { tests: 12, photos: PICKS };
const cards = (count: number): Shown => ({ find: ".ct-pickcard", count });
const searching = (search: string, ...shows: Shown[]) => ({
  ...returning,
  staged: { search },
  shows: [cards(7), ...shows],
});
const groups = (count: number): Shown => ({ find: ".ct-fieldgroup", count });
const inScience = catalog.filter((m) => m.field === "SCI").map((m) => m.id);

export const browseStates: Record<string, BrowseState> = {
  "no-tests": { shows: [{ find: ".ct-promo" }] },
  "twelve-tests": { ...returning, shows: [cards(7)] },
  "picks-scrolled": {
    ...returning,
    staged: { picksScrolled: true },
    shows: [{ find: ".ct-recent__wrap.has-less" }],
  },
  // One of its majors has a sample photo of its own, so both kinds of card show
  "no-photos": {
    tests: 12,
    shows: [cards(7), { find: ".ct-pickcard__img", count: 1 }],
  },
  "no-streak": {
    ...returning,
    staged: { picksScrolled: true },
    shows: [cards(7), { find: ".ct-pickcard__stat", count: 5 }],
  },
  "field-opened": {
    ...returning,
    steps: [
      {
        press: "#field-SCI :is(.ct-fieldgroup__more, .ct-fieldgroup__h button)",
      },
    ],
    shows: [
      { find: "#field-SCI .ct-fieldgroup__major", count: inScience.length },
    ],
  },
  "nine-majors": { staged: { off: inScience.slice(9) }, shows: [groups(10)] },
  "switched-off": {
    ...returning,
    staged: { off: ["horticulture"], search: "horticulture" },
    shows: [cards(7), { find: ".ct-fieldgroup__major", count: 0 }],
  },
  searching: searching("animals", { find: "#field-AGR .ct-fieldgroup__major" }),
  "no-matches": searching("quidditch", groups(0)),
  "only-spaces": searching("   ", groups(10)),
  "list-open": {
    ...returning,
    staged: { menu: "ENG" },
    scrolled: 346,
    shows: [groups(10)],
  },
  "list-open-searching": {
    ...returning,
    staged: { menu: "AGR", search: "animals" },
    scrolled: 325,
    shows: [cards(7)],
  },
  jumped: {
    ...returning,
    arriving: "#field-ENG",
    scrolled: 0,
    shows: [{ find: "#field-ENG.is-open" }],
  },
  "jumped-searching": {
    ...returning,
    arriving: "#field-AGR",
    staged: { search: "animals" },
    scrolled: 0,
    shows: [cards(7)],
  },
  "wrong-field": {
    arriving: "#field-ABC",
    shows: [groups(10), { find: ".ct-fieldgroup.is-open", count: 0 }],
  },
  "no-scripts": {},
};
