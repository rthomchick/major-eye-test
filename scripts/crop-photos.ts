// Crops each approved photo in data/photos.json for the site: 1200 by 800 pixels, WebP, under 250 KB, saved in data/images/.
//   npm run photos -- --from <folder>      the folder that holds the photos as downloaded from Unsplash. It has to be outside this project
//   --only <Unsplash ID>                   crop one photo
//   --photos <file>, --to <folder>         use other locations
// A photo's file name has to include its Unsplash ID, as the name Unsplash gives it does. The original is only read, never changed.
// Location and camera details aren't kept. If any photo has a problem, no pictures are saved.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const arg = (n: string) => {
  const i = process.argv.indexOf('--' + n);
  return i < 0 ? undefined : process.argv[i + 1];
};
const [WIDTH, HEIGHT, MOST] = [1200, 800, 250_000];
const QUALITIES = [78, 72, 66, 60]; // the spec asks for about 78. A photo with fine detail can need less to stay under the limit
const from = arg('from')?.replace(/^~(?=\/|$)/, os.homedir());
const list = arg('photos') ?? 'data/photos.json';
const to = arg('to') ?? 'data/images';
const only = arg('only');

const stops: string[] = [];
const quit = () => {
  stops.forEach((s) => console.log('STOP  ' + s));
  console.log('No pictures were saved');
  process.exit(1);
};
if (!from) stops.push('Say where the original photos are: npm run photos -- --from <folder>');
else if (!fs.existsSync(from)) stops.push(`There’s no folder called ${from}`);
else {
  const inside = path.relative(fs.realpathSync('.'), fs.realpathSync(from));
  if (!inside.startsWith('..') && !path.isAbsolute(inside)) stops.push(`${from} is inside the project. Originals stay outside it, because the project is public`);
}
if (!fs.existsSync(list)) stops.push(`There’s no ${list} yet. It lists the approved photos`);
if (stops.length) quit();

type Photo = { id: string; subject: string; cropCenter: { x: number; y: number } };
const photos = (JSON.parse(fs.readFileSync(list, 'utf8')) as Photo[]).filter((p) => !only || p.id === only);
if (!photos.length) stops.push(only ? `${list} has no photo with the ID ${only}` : `${list} is empty`);
const files = fs.readdirSync(from!).filter((f) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(f));

/** The biggest 3:2 piece of the photo, as near to the crop center as the edges allow */
function piece(width: number, height: number, center: Photo['cropCenter']) {
  const w = Math.min(width, Math.floor((height * WIDTH) / HEIGHT));
  const h = Math.min(height, Math.floor((width * HEIGHT) / WIDTH));
  const place = (middle: number, size: number, room: number) => Math.min(Math.max(Math.round((middle / 100) * room - size / 2), 0), room - size);
  return { left: place(center.x, w, width), top: place(center.y, h, height), width: w, height: h };
}

const done: { file: string; picture: Buffer; says: string }[] = [];
for (const p of photos) {
  // Letters, digits, _ and - can all be part of an ID, so the ID has to be the whole name, or have a hyphen or the ending beside it
  const own = files.filter((f) => {
    const name = f.replace(/\.\w+$/, '');
    return name === p.id || name.endsWith(`-${p.id}-unsplash`) || name === `${p.id}-unsplash`;
  });
  const what = `${p.subject} (${p.id})`;
  if (own.length !== 1) {
    stops.push(own.length ? `${what}: ${own.length} files have this ID: ${own.join(', ')}` : `${what}: no file in ${from} has this ID in its name`);
    continue;
  }
  try {
    // Its size the right way up, because phones and cameras save some photos sideways
    const original = path.join(from!, own[0]);
    const { width, height } = (await sharp(original).metadata()).autoOrient;
    const cut = piece(width, height, p.cropCenter);
    if (width <= height) stops.push(`${what}: is taller than it’s wide. The spec asks for landscape photos`);
    else if (width / height > 2.2) stops.push(`${what}: is a panorama, so a 3:2 crop loses too much of it`);
    else if (cut.width < WIDTH) stops.push(`${what}: is too small. The crop is ${cut.width} by ${cut.height}, and it needs ${WIDTH} by ${HEIGHT}`);
    else {
      const cropped = await sharp(original).autoOrient().extract(cut).resize(WIDTH, HEIGHT).toColorspace('srgb').png({ compressionLevel: 0 }).toBuffer();
      let picture: Buffer | undefined, quality: number | undefined;
      for (quality of QUALITIES) {
        picture = await sharp(cropped).webp({ quality, effort: 6 }).toBuffer();
        if (picture.length < MOST) break;
      }
      if (picture!.length >= MOST) stops.push(`${what}: is ${Math.round(picture!.length / 1000)} KB even at the lowest quality, and the limit is ${MOST / 1000} KB`);
      else
        done.push({
          file: `${p.id}.webp`,
          picture: picture!,
          says: `${what}: ${width} by ${height}, cropped from ${cut.left} across and ${cut.top} down. Saved at quality ${quality}, ${Math.round(picture!.length / 1000)} KB`,
        });
    }
  } catch (e: any) {
    stops.push(`${what}: ${own[0]} can’t be read as a photo (${String(e.message).split('\n')[0]})`);
  }
}
if (stops.length) quit();
fs.mkdirSync(to, { recursive: true });
for (const d of done) {
  fs.writeFileSync(path.join(to, d.file), d.picture);
  console.log(d.says);
}
console.log(`Saved ${done.length} ${done.length === 1 ? 'picture' : 'pictures'} in ${to}`);
