// Checks the question graph in the chapter files, and the built anchors when dist/ exists.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { BRANCHES, branch, parseTags } from '../src/lib/parse.mjs';

const dir = 'src/content/docs/chapters';
const BLOOM = ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'];
const SECTIONS = [
  '主題總覽',
  '知識地圖',
  '先備知識',
  '問題樹',
  '問答',
  '常見誤解',
  '故障情境',
  '熟練度評估',
  '複習題',
  '參考資料',
];
const problems = [];
const items = [];

for (const file of readdirSync(dir)
  .filter((f) => f.endsWith('.mdx'))
  .sort()) {
  const source = readFileSync(`${dir}/${file}`, 'utf8');
  const found = parseTags(source, file.replace('.mdx', ''));
  const opened = [...source.matchAll(/^<(Q|R)\b/gm)].length;
  if (opened !== found.length) problems.push(`${file}: ${opened} <Q>/<R> tags but ${found.length} could be parsed`);
  const heads = [...source.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  if (SECTIONS.join() !== heads.join()) problems.push(`${file}: sections are ${heads.join(' / ')}`);
  items.push(...found);
}

const byId = new Map();
for (const i of items) {
  if (byId.has(i.id)) problems.push(`${i.id}: duplicate ID`);
  byId.set(i.id, i);
}
const reached = new Set();
for (const i of items) {
  const bad = (msg) => problems.push(`${i.id} (${i.chapter}): ${msg}`);
  if (!/^[A-Z]+-\d{2}$/.test(i.id ?? '')) bad('invalid ID');
  if (!i.q) bad('missing q');
  if (!i.body?.trim()) bad('missing answer');
  if (i.type === 'R') {
    if (byId.get(i.from)?.type !== 'Q') bad(`from="${i.from}" is not a question`);
    continue;
  }
  for (const key of ['level', 'bloom', 'goal', 'en', ...BRANCHES]) if (!i[key]) bad(`missing ${key}`);
  if (!/^[1-5]$/.test(i.level)) bad('level must be 1-5');
  if (!i.bloom?.split('/').every((b) => BLOOM.includes(b))) bad(`unknown bloom ${i.bloom}`);
  if (!/^\s*#### 面試回答\n/.test(i.body)) bad('answer must start with "#### 面試回答"');
  if (!i.body.includes('#### 深入解析')) bad('missing 深入解析');
  for (const ref of i.needs?.match(/\b[A-Z]+-\d{2}\b/g) ?? []) if (!byId.has(ref)) bad(`needs unknown ${ref}`);
  for (const key of BRANCHES) {
    const { next } = branch(i[key]);
    if (next && byId.get(next)?.type !== 'Q') bad(`${key} → unknown ${next}`);
    if (next === i.id) bad(`${key} points to itself`);
    if (next) reached.add(next);
  }
  const seen = new Set([i.id]);
  for (let p = i.parent; p; p = byId.get(p)?.parent) {
    if (!byId.has(p)) bad(`unknown parent ${p}`);
    if (seen.has(p)) {
      bad('parent cycle');
      break;
    }
    seen.add(p);
  }
}
for (const i of items) {
  if (i.type === 'Q' && i.parent && !reached.has(i.id)) problems.push(`${i.id}: no answer branch leads here`);
}

if (existsSync('dist')) {
  for (const i of items) {
    const page = `dist/chapters/${i.chapter}/index.html`;
    if (!existsSync(page) || !readFileSync(page, 'utf8').includes(`id="${i.id}"`))
      problems.push(`${i.id}: not in ${page}`);
  }
}

if (problems.length) {
  console.error(`✗ ${problems.length} problem(s):\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
const count = (t) => items.filter((i) => i.type === t).length;
console.log(`✓ ${count('Q')} questions and ${count('R')} review questions; every follow-up link resolves.`);
