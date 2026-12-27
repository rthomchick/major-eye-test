// Makes “virtual:catalog”: the 290 majors, with only the details that scripts in the browser need. Every page that needs them shares one copy.
// It comes from the same folder as the rest of the content: data/, or .samples/ for the sample site.
import fs from 'node:fs';
import path from 'node:path';

const NAME = 'virtual:catalog';

export function readCatalog(folder) {
  const read = (file) => (fs.existsSync(path.join(folder, file)) ? JSON.parse(fs.readFileSync(path.join(folder, file), 'utf8')) : undefined);
  const figures = Object.fromEntries((read('figures/majors.json') ?? []).map((f) => [f.id, f]));
  const newest = (byYear) => (byYear ? byYear[Object.keys(byYear).sort().at(-1)] : undefined);
  return read('majors.json').map((m) => {
    const guide = read(`guides/${m.id}.json`);
    const published = guide?.status === 'published';
    return {
      id: m.id,
      name: m.name,
      nameInSentence: m.nameInSentence ?? m.name,
      field: m.field,
      interestTypes: m.interestTypes,
      mathLevel: m.mathLevel,
      description: m.longerDescription,
      testDescription: m.testDescription,
      inTheTest: m.inTheTest,
      federalCodes: m.federalCodes,
      usuallyOfferedWithin: m.usuallyOfferedWithin,
      graduates: newest(figures[m.id]?.graduates),
      hasGuide: published,
      picked: published ? guide.relatedMajors : undefined,
    };
  });
}

export default ({ folder }) => ({
  name: 'catalog',
  hooks: {
    'astro:config:setup': ({ updateConfig }) =>
      updateConfig({
        vite: {
          plugins: [
            {
              name: 'catalog',
              resolveId: (id) => (id === NAME ? '\0' + NAME : undefined),
              load(id) {
                if (id !== '\0' + NAME) return;
                this.addWatchFile(path.join(folder, 'majors.json'));
                return `export default JSON.parse(${JSON.stringify(JSON.stringify(readCatalog(folder)))})`;
              },
            },
          ],
        },
      }),
  },
});
