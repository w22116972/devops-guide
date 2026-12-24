// Node module-customization hooks used by validate-mermaid.mjs.
// mermaid imports DOMPurify, which needs a browser `window`. Parsing does not
// sanitize anything, so a no-op stub lets `mermaid.parse()` run in plain Node.
const STUB_URL = 'stub:dompurify';
const STUB_SOURCE = `const p = { addHook() {}, removeHook() {}, removeAllHooks() {}, setConfig() {}, sanitize: (s) => s, isSupported: true };
export default p;`;

export async function resolve(specifier, context, next) {
  if (specifier === 'dompurify') return { url: STUB_URL, shortCircuit: true };
  return next(specifier, context);
}

export async function load(url, context, next) {
  if (url === STUB_URL) return { format: 'module', source: STUB_SOURCE, shortCircuit: true };
  return next(url, context);
}
