// Which set answer “Will AI take my job?” gets. The rule is in docs/content-models.md. The page and the content check share it.
type Rated = { growth: number; aiRating?: string };
export type AiAnswer = 'probablyNot' | 'dependsSomeShrink' | 'dependsRatings' | 'tooSoon' | 'might';

/** Give it only the jobs with a rating. With none, there's no answer. A drop of 2% or less, after rounding, counts as holding steady. */
export function aiAnswer(rated: Rated[]): AiAnswer | null {
  if (!rated.length) return null;
  const shrinking = rated.filter((j) => Math.round(j.growth) < -2);
  if (!shrinking.length) return 'probablyNot';
  if (shrinking.length < rated.length) return 'dependsSomeShrink';
  const high = shrinking.filter((j) => j.aiRating === 'High' || j.aiRating === 'Very high').length;
  return high === shrinking.length ? 'might' : high ? 'dependsRatings' : 'tooSoon';
}
