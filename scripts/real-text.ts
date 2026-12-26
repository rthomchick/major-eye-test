// The parts of fixtures/ that aren't samples: approved text and lists, kept there so the samples are a complete set.
// Their home is data/. The sample build takes them from there, and the check for copied samples skips them.
export const REAL_TEXT = [
  'app-text.json',
  'character-limits.json',
  'fields.json',
  'how-it-works.json',
  'interest-types.json',
  'official-sources.json',
  'pages',
  'slider-pairs.json',
  'sources/journal-of-counseling-psychology-holland.json',
  'sources/onet-vocational-interests.json',
];
export const isRealText = (file: string) => REAL_TEXT.some((r) => file === r || file.startsWith(r + '/'));
