// The short codes that a sign-off stores. If the text or the photo changes later, its code no longer matches.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const code = (h: ReturnType<typeof createHash>) => h.digest('hex').slice(0, 12);

/** The version of a guide or a job that a reviewer signs. The parts that students never see don't count. */
export const fingerprint = (o: any): string => {
  const { status, lastChecked, signOff, typoFix, reviewerNotes, ...rest } = o;
  return code(createHash('sha256').update(JSON.stringify(rest)));
};

/** Someone signed the guide or job, and its text hasn't changed since. A typo fix renews an older sign-off. */
export const signed = (o: any): boolean => !!o.signOff && [o.signOff.version, o.typoFix?.version].includes(fingerprint(o));

/** Changes when a major's own photo, its crop center or the picture itself does. Undefined if it has no photo. */
export const photoFingerprint = (dir: string, id: string, photos: any[]): string | undefined => {
  const p = photos.find((x) => x.subject === `major-${id}`);
  if (!p) return undefined;
  const picture = path.join(dir, 'images', p.id + '.webp');
  const hash = createHash('sha256').update(JSON.stringify([p.id, p.cropCenter?.x, p.cropCenter?.y]));
  if (fs.existsSync(picture)) hash.update(fs.readFileSync(picture));
  return code(hash);
};
