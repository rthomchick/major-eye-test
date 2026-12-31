// The last step of "npm run build": looks through the finished site for anything that belongs to the sample build.
//   --dist <folder>   look somewhere else
import fs from 'node:fs';
import path from 'node:path';

const i = process.argv.indexOf('--dist'),
  dist = i < 0 ? 'apps/web/dist' : process.argv[i + 1];
const stops: string[] = [];
if (!fs.existsSync(dist)) stops.push(`${dist}: there’s no build here`);
else
  for (const f of fs.readdirSync(dist, { recursive: true, withFileTypes: true }).filter((f) => f.isFile())) {
    const full = path.join(f.parentPath, f.name),
      name = path.relative(dist, full).split(path.sep).join('/');
    if (/(^|\/)dev\/|(^|\/)dev_/.test(name)) stops.push(`${name}: is a private /dev page`);
    if (!/\.(html|m?js|json|css|xml|txt)$/.test(name)) continue;
    const text = fs.readFileSync(full, 'utf8');
    for (const [mark, what] of [
      [/data-sample-content/, 'the “Sample content” bar'],
      [/example-association|example-interview|Example Reviewer|Example State University|madeupfiel|madeupjob/, 'made-up samples'],
      [/["'`]\/dev\/(components|lenses|review|states)/, 'a private /dev page'],
      [/class="[^"]*\breview-|There’s no checker’s report yet/, 'the private review page'],
      [/Temporary: scoring check/, 'the temporary stand-in for Test result'],
    ] as [RegExp, string][])
      if (mark.test(text)) stops.push(`${name}: has ${what}`);
  }
stops.forEach((s) => console.log('STOP  ' + s));
console.log(stops.length ? 'This build can’t go live' : 'The live build has no samples and no /dev pages');
process.exit(stops.length ? 1 : 0);
