// Works out what Browse majors lists: the fields, their majors in order, and what a search finds. Browse.tsx draws it.
import { app } from "../app-words.ts";
import { matcher, wordsIn } from "./search.ts";

export type Field = { id: string; name: string };
type Major = {
  id: string;
  name: string;
  field: string;
  description: string;
  inTheTest: boolean;
  hasGuide: boolean;
};
type Listed = {
  id: string;
  name: string;
  href: string;
  desc: string;
  guide: boolean;
};
export type Group = Field & {
  majors: Listed[];
  /** Every word a search can match, by major */ words: Map<string, string[]>;
};

/** How many majors a wide screen shows before “Show all” */
export const FOLD = 9;
export const RECENT = 7;
/** The ID of a field's place on the page, which other pages link to: /majors#field-SCI */
export const placeOf = (field: string) => `field-${field}`;
const byName = new Intl.Collator("en");

/** Every field with a major in it, in order. In each one, finished guides come first, then A to Z. Majors that are switched off aren't listed. */
export function listMajors(fields: Field[], majors: Major[]): Group[] {
  return fields
    .map((field) => {
      const own = majors
        .filter((m) => m.inTheTest && m.field === field.id)
        .sort(
          (a, b) =>
            Number(b.hasGuide) - Number(a.hasGuide) ||
            byName.compare(a.name, b.name),
        );
      return {
        ...field,
        majors: own.map((m) => ({
          id: m.id,
          name: m.name,
          href: `/majors/${m.id}`,
          desc: m.description,
          guide: m.hasGuide,
        })),
        words: new Map(
          own.map((m) => [
            m.id,
            wordsIn(`${m.name} ${m.description} ${field.name}`),
          ]),
        ),
      };
    })
    .filter((g) => g.majors.length);
}

export const count = (groups: Group[]) =>
  groups.reduce((sum, g) => sum + g.majors.length, 0);

/** The fields and majors that match. Only spaces is an empty search, so everything shows. */
export function find(
  groups: Group[],
  search: string,
): { searching: boolean; groups: Group[] } {
  if (!search.trim()) return { searching: false, groups };
  const matches = matcher(search);
  return {
    searching: true,
    groups: groups
      .map((g) => ({
        ...g,
        majors: g.majors.filter((m) => matches(g.words.get(m.id)!)),
      }))
      .filter((g) => g.majors.length),
  };
}

/** A pick's streak, under its name in Recent picks. A major that never won twice in a row has none. */
export const streak = (longestRun: number) =>
  longestRun > 1 ? app("lens.beatMany", { number: longestRun }) : undefined;
