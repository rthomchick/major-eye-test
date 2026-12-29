// What Back brings back: the search, the opened fields and the place on the page. The browser keeps it with this page's entry in the tab's own
// history (history.state). It isn't in the address, no other tab can see it, and nothing sends it. A link
// to the page starts fresh: BrowsePage.astro sees to that before the page is drawn.
export type Place = {
  search: string;
  /** The fields that are open, by ID */
  opened: string[];
  /** Fields folded while searching, on a phone. Matches start open. */
  folded: string[];
  /** How far down the page */
  y: number;
};

/** The place in a history entry, or nothing if there isn't one that makes sense */
export function readPlace(state: unknown, fields: string[]): Place | undefined {
  const place = (state as { browse?: Partial<Place> } | null)?.browse;
  if (!place || typeof place !== "object") return undefined;
  const known = (list: unknown) =>
    Array.isArray(list) ? fields.filter((f) => list.includes(f)) : [];
  return {
    search: typeof place.search === "string" ? place.search : "",
    opened: known(place.opened),
    folded: known(place.folded),
    y: Number.isFinite(place.y) ? Math.max(0, place.y!) : 0,
  };
}

export function keepPlace(place: Place) {
  try {
    history.replaceState({ ...history.state, browse: place }, "");
  } catch {
    // Safari refuses if this happens too often. The next change tries again.
  }
}
