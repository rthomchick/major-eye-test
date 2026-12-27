// Makes “virtual:photo-files”: the address of each crop in the content's images/ folder, by its Unsplash ID.
// A photo that's still waiting for approval is left out, so its file never becomes part of the site.
import fs from 'node:fs';
import path from 'node:path';
import { isApproved } from '../src/photos.ts';

const NAME = 'virtual:photo-files';

/** The IDs of the photos whose files can be on the site */
export function photoFiles(folder) {
  const read = (file) => (fs.existsSync(path.join(folder, file)) ? JSON.parse(fs.readFileSync(path.join(folder, file), 'utf8')) : undefined);
  const photos = read('photos.json') ?? [];
  const guides = Object.fromEntries(photos.map((p) => p.subject.replace(/^major-/, '')).map((id) => [id, read(`guides/${id}.json`)]));
  return photos.filter((p) => isApproved(p, guides) && fs.existsSync(path.join(folder, 'images', p.id + '.webp'))).map((p) => p.id);
}

export default ({ folder }) => ({
  name: 'photo-files',
  hooks: {
    'astro:config:setup': ({ updateConfig }) =>
      updateConfig({
        vite: {
          plugins: [
            {
              name: 'photo-files',
              resolveId: (id) => (id === NAME ? '\0' + NAME : undefined),
              load(id) {
                if (id !== '\0' + NAME) return;
                this.addWatchFile(path.join(folder, 'photos.json'));
                const ids = photoFiles(folder);
                const imports = ids.map((x, i) => `import p${i} from ${JSON.stringify(`@content/images/${x}.webp?url`)};`);
                return `${imports.join('\n')}\nexport default { ${ids.map((x, i) => `${JSON.stringify(x)}: p${i}`).join(', ')} };`;
              },
            },
          ],
        },
      }),
  },
});
