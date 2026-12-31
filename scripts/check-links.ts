// "npm run check-links": opens every link in data/ and lists the ones that don't work. Run it before a guide is published, and once a year.
//   npm run check-links                      every link. It goes slowly, so it takes several minutes
//   npm run check-links -- --guide geology   only the links behind one guide
//   --data <folder>                          another location
// It only warns, so it never stops a build and isn't part of "npm run check". It never changes or removes anything.
import { findLinks, openAll, reportOf } from './link-rules.ts';

const arg = (n: string) => {
  const i = process.argv.indexOf('--' + n);
  return i < 0 ? undefined : (process.argv[i + 1] ?? '');
};
const guide = arg('guide');
const found = findLinks(arg('data') ?? 'data', guide);
if (!found) {
  console.log(`There’s no guide called “${guide}” in data/guides/`);
  process.exit(1);
}
const { links, unused, unread } = found;
console.log(`Opening ${links.length} links, slowly.${links.length > 500 ? ' This takes several minutes.' : ''}\n`);
const { results, online } = await openAll(links, { progress: (done, all) => done % 250 === 0 && console.log(`  ${done} of ${all}`) });
console.log('\n' + reportOf(results, { unused, online, unread }).join('\n'));
process.exit(0);
