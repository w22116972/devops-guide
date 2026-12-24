import { parseTags } from './parse.mjs';

export interface Question {
  type: 'Q' | 'R';
  chapter: string;
  id: string;
  q: string;
  en?: string;
  parent?: string;
  level?: string;
  bloom?: string;
  needs?: string;
  goal?: string;
  from?: string;
}

const files = import.meta.glob<string>('../content/docs/chapters/*.mdx', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export const chapters = Object.entries(files)
  .map(([path, source]) => ({
    slug: path.replace(/^.*\/(.+)\.mdx$/, '$1'),
    title: /^title: '?(.*?)'?$/m.exec(source)?.[1] ?? '',
    source,
  }))
  .sort((a, b) => a.slug.localeCompare(b.slug));

export const items = chapters.flatMap(({ slug, source }) =>
  parseTags(source, slug).map(({ body: _body, ...rest }) => rest as unknown as Question),
);
export const questions = items.filter((i) => i.type === 'Q');
export const reviews = items.filter((i) => i.type === 'R');

const byId = new Map(items.map((i) => [i.id, i]));
export function find(id: string): Question {
  const item = byId.get(id);
  if (!item) throw new Error(`Unknown question ID: ${id}`);
  return item;
}

const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const hrefOf = (id: string) => `${base}chapters/${find(id).chapter}/#${id}`;

/** Escapes text, then renders `code` and turns question IDs into links. */
export function inline(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\b[A-Z]+-\d{2}\b/g, (id) => (byId.has(id) ? `<a href="${hrefOf(id)}">${id}</a>` : id));
}
