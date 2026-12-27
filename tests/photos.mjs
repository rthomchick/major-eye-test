// Tests the script that crops photos, with drawn pictures. Also checks every real crop in data/images/.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import sharp from 'sharp';

let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Photos   ', what, ok ? '' : typeof saw === 'string' ? saw : JSON.stringify(saw));
};
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'met-photos-'));
process.on('exit', () => fs.rmSync(T, { recursive: true, force: true }));
const originals = path.join(T, 'originals');
fs.mkdirSync(originals);

// Nine colored boxes, three across and three down, so a wrong crop or a sideways photo shows
const COLORS = ['red', 'lime', 'blue', 'yellow', 'white', 'black', 'cyan', 'magenta', 'gray'];
const drawn = (w, h) =>
  sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${COLORS.map((c, i) => `<rect x="${((i % 3) * w) / 3}" y="${(Math.floor(i / 3) * h) / 3}" width="${w / 3 + 1}" height="${h / 3 + 1}" fill="${c}"/>`).join('')}</svg>`));
const put = (name, picture) => picture.toFile(path.join(originals, name));
const sideways = await drawn(3000, 2250).rotate(-90).png().toBuffer();
const noise = (w, h, sigma) => sharp({ create: { width: w, height: h, channels: 3, background: 'gray', noise: { type: 'gaussian', mean: 128, sigma } } });
await Promise.all([
  put('some-one-wide0000001-unsplash.jpg', drawn(3000, 1500).jpeg()),
  put('some-one-turned00002-unsplash.jpg', sharp(sideways).withMetadata({ orientation: 6 }).withExif({ IFD0: { Copyright: 'x' }, IFD3: { GPSLatitude: '40/1 0/1 0/1' } }).jpeg()),
  put('-dash0000003.jpg', drawn(1500, 1000).jpeg()),
  put('some-one-tall0000004-unsplash.jpg', drawn(2000, 3000).jpeg()),
  put('some-one-small000005-unsplash.jpg', drawn(900, 600).jpeg()),
  put('some-one-panorama006-unsplash.jpg', drawn(4000, 1300).jpeg()),
  put('some-one-twice000007-unsplash.jpg', drawn(1500, 1000).jpeg()),
  put('twice000007.png', drawn(1500, 1000).png()),
  put('some-one-detail00008-unsplash.png', noise(1200, 800, 90).png()),
]);
fs.writeFileSync(path.join(originals, 'some-one-broken00009-unsplash.jpg'), 'not a photo');
const before = Object.fromEntries(fs.readdirSync(originals).map((f) => [f, fs.readFileSync(path.join(originals, f)).toString('base64')]));

let runs = 0;
function crop(photos, from = originals) {
  const [list, to] = [path.join(T, `photos-${++runs}.json`), path.join(T, `images-${runs}`)];
  fs.writeFileSync(list, JSON.stringify(photos.map(([id, x = 50, y = 50]) => ({ id, subject: 'major-geology', cropCenter: { x, y } }))));
  const r = spawnSync('node', ['scripts/crop-photos.ts', '--photos', list, '--to', to, '--from', from], { encoding: 'utf8' });
  return { code: r.status, says: r.stdout + r.stderr, to, files: fs.existsSync(to) ? fs.readdirSync(to).sort() : [] };
}
/** The color near a point of a crop, as a name */
async function color(file, across, down) {
  const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
  const at = (Math.floor(down * info.height) * info.width + Math.floor(across * info.width)) * info.channels;
  const near = (v) => (v > 200 ? 'F' : v > 80 ? '8' : '0');
  return { F00: 'red', '0F0': 'lime', '00F': 'blue', FF0: 'yellow', FFF: 'white', '000': 'black', '0FF': 'cyan', F0F: 'magenta', 888: 'gray' }[[0, 1, 2].map((i) => near(data[at + i])).join('')];
}

const fine = crop([['wide0000001', 0, 50], ['turned00002', 50, 100], ['-dash0000003']]);
is('good photos are saved under their Unsplash IDs', fine.code === 0 && fine.files.join() === '-dash0000003.webp,turned00002.webp,wide0000001.webp', fine.says);
if (fine.files.length === 3) {
  const all = fine.files.map((f) => path.join(fine.to, f));
  const about = await Promise.all(all.map((f) => sharp(f).metadata()));
  is('each is a 1200 by 800 WebP under 250 KB', about.every((m, i) => m.width === 1200 && m.height === 800 && m.format === 'webp' && fs.statSync(all[i]).size < 250_000), about);
  is('with no location or camera details', about.every((m) => !m.exif && !m.xmp && !m.iptc));
  // 3000 by 1500, cropped at the left edge: 2250 across, so the right edge is a quarter of the way into the last column
  is('the crop goes to the crop center, and stops at the edge', (await color(all[2], 0.02, 0.05)) === 'red' && (await color(all[2], 0.86, 0.05)) === 'lime' && (await color(all[2], 0.92, 0.05)) === 'blue');
  // 3000 by 2250, cropped at the bottom: the last 2000 down, so the top row starts a third of the way in
  is('a photo saved sideways is turned the right way up', (await color(all[1], 0.02, 0.05)) === 'red' && (await color(all[1], 0.98, 0.98)) === 'gray');
}
for (const [id, why, what] of [
  ['tall0000004', /taller than it’s wide/, 'a tall photo'],
  ['small000005', /too small. The crop is 900 by 600/, 'a photo that’s too small'],
  ['panorama006', /is a panorama/, 'a panorama'],
  ['twice000007', /2 files have this ID/, 'two files with one ID'],
  ['broken00009', /can’t be read as a photo/, 'a file that isn’t a photo'],
  ['missing0010', /no file in .* has this ID/, 'a photo that isn’t there'],
  ['detail00008', /even at the lowest quality/, 'a photo that can’t get under 250 KB'],
]) {
  const r = crop([['-dash0000003'], [id]]);
  is(`${what} stops it, and nothing is saved`, r.code === 1 && why.test(r.says) && !r.files.length, r.says);
}
const inside = crop([['-dash0000003']], 'fixtures');
is('originals can’t be inside the project', inside.code === 1 && /is inside the project/.test(inside.says), inside.says);
is('the originals never change', fs.readdirSync(originals).every((f) => before[f] === fs.readFileSync(path.join(originals, f)).toString('base64')));

// ---------- A guide's sign-off covers its photo. What gets refused is in tests/broken.mjs ----------
const guides = path.join(T, 'signed');
const check = (...more) => spawnSync('node', ['scripts/check.ts', '--data', guides, ...more], { encoding: 'utf8' });
const change = (f, fn) => {
  const o = JSON.parse(fs.readFileSync(path.join(guides, f), 'utf8'));
  fs.writeFileSync(path.join(guides, f), JSON.stringify(fn(o) ?? o, null, 2));
};
const fresh = () => (fs.rmSync(guides, { recursive: true, force: true }), fs.cpSync('fixtures', guides, { recursive: true }));
fresh();
change('photos.json', (l) => void (l[0].cropCenter.y = 45));
const refused = check();
change('guides/geology.json', (g) => void (g.signOff.photo = check('--photo-fingerprint', 'geology').stdout.trim()));
const signedAgain = check();
is('a new crop is refused until there’s a new sign-off', refused.status === 1 && signedAgain.status === 0, signedAgain.stdout);
fresh();
change('photos.json', (l) => l.filter((p) => p.subject !== 'major-geology'));
is('taking a photo away needs no new sign-off, because the field’s photo shows', check().status === 0, check().stdout);
fresh();
change('photos.json', (l) => void (l[0].photographer.name = 'Someone Else'));
is('correcting a credit needs no new sign-off', check().status === 0, check().stdout);
fresh();
change('photos.json', (l) => void (l.find((p) => p.subject === 'major-microbiology').cropCenter.y = 45));
is('a major with no published guide can change its photo', check().status === 0, check().stdout);

// ---------- The real photos ----------
const photos = fs.existsSync('data/photos.json') ? JSON.parse(fs.readFileSync('data/photos.json', 'utf8')) : [];
for (const p of photos) {
  const file = `data/images/${p.id}.webp`;
  const m = fs.existsSync(file) ? await sharp(file).metadata() : undefined;
  is(`${p.subject} has its picture`, m?.width === 1200 && m.height === 800 && m.format === 'webp' && fs.statSync(file).size < 250_000, m ? [m.width, m.height, fs.statSync(file).size] : `${file} is missing`);
}
console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
