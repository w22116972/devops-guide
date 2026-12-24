// Reads <Q> and <R> tags from chapter MDX, so question metadata lives only in the chapter files.
// Shared by the site (src/lib/questions.ts) and scripts/validate-questions.mjs.
export const BRANCHES = ['right', 'partial', 'wrong', 'unknown'];

/** @param {string} source @param {string} chapter @returns {Array<Record<string, string>>} */
export function parseTags(source, chapter) {
  const text = source.replace(/^```[\s\S]*?^```/gm, (m) => m.replace(/[^\n]/g, ' '));
  const out = [];
  for (const m of text.matchAll(/^<(Q|R)\s+((?:[a-z]+="[^"]*"\s*)+)>/gm)) {
    /** @type {Record<string, string>} */
    const item = { type: m[1] ?? '', chapter };
    for (const a of (m[2] ?? '').matchAll(/([a-z]+)="([^"]*)"/g)) item[a[1] ?? ''] = (a[2] ?? '').replace(/\s+/g, ' ');
    const start = m.index + m[0].length;
    item.body = source.slice(start, source.indexOf(`\n</${m[1]}>`, start));
    out.push(item);
  }
  return out;
}

/** "ID｜text" or just "text" @param {string | undefined} value */
export function branch(value) {
  const m = /^([A-Z]+-\d+)｜([\s\S]*)$/.exec(value ?? '');
  return m ? { next: m[1], text: m[2] ?? '' } : { next: undefined, text: value ?? '' };
}
