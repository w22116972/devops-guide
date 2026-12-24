// Parse every ```mermaid block in the docs with the real mermaid parser.
// Diagrams render client-side (astro-mermaid), so syntax errors are otherwise
// invisible at build time. Usage: node scripts/validate-mermaid.mjs [files...]
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { register } from 'node:module';
import { join, relative } from 'node:path';

register('./lib/dompurify-stub-hooks.mjs', import.meta.url);
const { default: mermaid } = await import('mermaid');
mermaid.initialize({ startOnLoad: false });

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path);
    return /\.mdx?$/.test(name) ? [path] : [];
  });
}

const files = process.argv.length > 2 ? process.argv.slice(2) : walk('src/content/docs');
const fence = /```mermaid\n([\s\S]*?)```/g;
let total = 0;
let failed = 0;

for (const file of files) {
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(fence)) {
    total++;
    const line = text.slice(0, match.index).split('\n').length;
    const body = match[1];
    const problems = [];
    if (!/^\s*accTitle:/m.test(body)) problems.push('missing accTitle');
    if (!/^\s*accDescr:/m.test(body)) problems.push('missing accDescr');
    try {
      await mermaid.parse(body);
    } catch (err) {
      problems.push(
        String(err?.message ?? err)
          .split('\n')
          .slice(0, 3)
          .join(' | '),
      );
    }
    if (problems.length) {
      failed++;
      console.error(`${relative(process.cwd(), file)}:${line}: ${problems.join('; ')}`);
    }
  }
}

console.log(`Mermaid: ${total} diagrams checked, ${failed} with problems.`);
process.exit(failed ? 1 : 0);
