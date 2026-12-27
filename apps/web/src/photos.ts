// The one rule for which photos can show. Every page that shows a major's photo asks here, and so does the build,
// which leaves out the picture files that are still waiting (integrations/photo-files.mjs).
type Photo = Record<string, any>;
type Content = { photos: Record<string, Photo>; guides: Record<string, any>; majors: Record<string, any> };

/** Richard approved it on a date, or signed off the guide it was picked for. Job photos have no such rule yet; they wait until after the tester round. */
export function isApproved(photo: Photo, guides: Content['guides']) {
  const [, kind, about] = photo.subject.match(/^(major|field|job)-(.+)$/);
  return !!photo.approved || kind === 'job' || (kind === 'major' && guides[about]?.status === 'published');
}

/** The major's own approved photo. Without one, Browse majors and My results show a plain card, never the field's photo. */
export function ownPhoto(id: string, c: Content): Photo | undefined {
  const photo = c.photos[`major-${id}`];
  return photo && isApproved(photo, c.guides) ? photo : undefined;
}

/** The photo in a major's banner: its own, or its field's. Undefined if there's neither. */
export const bannerPhoto = (id: string, c: Content): Photo | undefined => ownPhoto(id, c) ?? c.photos[`field-${c.majors[id].field}`];
