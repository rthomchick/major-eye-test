// The search on Browse majors. Every word a student types has to be the start of a word in the major's name, description or field.
// The order doesn't matter. “Animal” and “animals” are the same, and so are “&” and “and”.

/** The words in some text, in lowercase, with no accents or punctuation. “Women’s” becomes “women”. */
export const wordsIn = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/['’]s(?![\p{L}\p{N}])/gu, "")
    .replace(/['’]/g, "")
    .replace(/&/g, " and ")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

const IRREGULAR: Record<string, string> = {
  children: "child",
  people: "person",
  teeth: "tooth",
  feet: "foot",
  mice: "mouse",
  geese: "goose",
  news: "news",
  fungi: "fungus",
  bacteria: "bacterium",
};

/** What a word could be if it's a plural. Some aren't words, such as “buse” from “buses” and “campu” from “campus”, but those match nothing. */
function singulars(word: string): string[] {
  if (IRREGULAR[word]) return [IRREGULAR[word]];
  if (/men$/.test(word)) return [word.replace(/men$/, "man")];
  if (word.length < 3 || !/[^s]s$/.test(word)) return []; // not “business”
  return [
    word.slice(0, -1),
    ...(/ies$/.test(word) ? [word.slice(0, -3) + "y"] : []),
    ...(/ves$/.test(word)
      ? [word.slice(0, -3) + "f", word.slice(0, -3) + "fe"]
      : []),
    ...(/(s|x|z|ch|sh|o)es$/.test(word) ? [word.slice(0, -2)] : []),
    ...(/ses$/.test(word) ? [word.slice(0, -2) + "is"] : []), // “crises” and “analyses”
  ];
}

/** Turns a search into a test for one major's words. */
export function matcher(search: string) {
  const typed = wordsIn(search).map((word) => ({
    word,
    singulars: singulars(word),
  }));
  const fits = (
    { word, singulars: ones }: (typeof typed)[number],
    text: string,
  ) =>
    text.startsWith(word) ||
    ones.includes(text) ||
    singulars(text).includes(word);
  // With no word in it at all, such as “?!”, there's nothing a major could match
  return (words: string[]) =>
    typed.length > 0 && typed.every((t) => words.some((w) => fits(t, w)));
}
