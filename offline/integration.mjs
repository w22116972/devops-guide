// Astro integration: after the build, lists every file in dist/ with its hash and writes dist/sw.js.
// Must be the last integration, so that files written by the others (Pagefind) are included.
import { createHash } from 'node:crypto';
import { copyFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const SKIP = /(^|\/)(sw\.js|sitemap[^/]*\.xml|\.[^/]+)$|\.map$/;
const sha = (data) => createHash('sha256').update(data).digest('hex').slice(0, 16);

export default function offline({ prefix }) {
  return {
    name: 'offline',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        copyFileSync(join(here, 'offline.js'), join(dist, 'offline.js'));
        const files = {};
        const entries = readdirSync(dist, { recursive: true, withFileTypes: true }).filter((e) => e.isFile());
        for (const path of entries.map((e) => relative(dist, join(e.parentPath, e.name)).split(sep).join('/')).sort()) {
          if (SKIP.test(path)) continue;
          // Pages are requested by directory URL ("" is the home page).
          files[path.replace(/(^|\/)index\.html$/, '$1')] = sha(readFileSync(join(dist, path)));
        }
        const template = readFileSync(join(here, 'sw.template.js'), 'utf8');
        const list = JSON.stringify(files);
        const values = { PREFIX: prefix, VERSION: sha(template + list), FILES: list };
        writeFileSync(
          join(dist, 'sw.js'),
          template.replace(/__(PREFIX|VERSION|FILES)__/g, (_, key) => values[key]),
        );
        logger.info(`sw.js: ${Object.keys(files).length} files available offline`);
      },
    },
  };
}
