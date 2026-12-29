// Browse majors' own words, from data/pages/browse-majors.json: say('intro', { total, fields })
import page from "../../../../data/pages/browse-majors.json" with { type: "json" };
import { wordsFrom, type Fill } from "../words.ts";

export const say = wordsFrom(page.text, "pages/browse-majors.json");
export const { tabTitle } = page;
/** The link preview's description has the same counts as the introduction */
export const linkPreview = (fill: Fill) => ({
  title: page.linkPreview.title,
  description: wordsFrom(
    [{ id: "description", text: page.linkPreview.description }],
    "pages/browse-majors.json, linkPreview",
  )("description", fill),
});
