# AGENTS.md — devops-guide

Instructions for AI coding agents working in this repository.

## Mission

- Senior DevOps/SRE/Platform **interview preparation by follow-up questions**: Argo CD, Prometheus, CI/CD, supply chain, policy, Terraform and platform engineering **at scale**.
- Audience: engineers who already use these tools. No beginner questions ("what is X"), installation walkthroughs or field references.
- Read mostly on an iPhone, often offline. Depth over quantity.
- Kubernetes internals belong in `k8s-guide`, LLM inference in `k8s-inference-guide`; link instead of repeating.

## Pinned versions

Argo CD v3.6 · Prometheus v3.17 · Thanos v0.42 · Mimir 3.2 · Argo Rollouts v1.11 · Kyverno v1.20 · Loki v3.7 · Terraform v1.17 · cosign v3.1 · Kubernetes v1.38. State version differences explicitly, and update `src/content/docs/index.mdx` with this list.

## Content rules

- Traditional Chinese (zh-TW) with English technical terms. Plain, short sentences.
- Verify against official docs of the pinned version. Never invent sources, numbers or incidents.
- Separate fact, inference and advice. Made-up logs, metrics and scenarios are labelled 模擬; rough numbers 示意 or 約.
- Never claim a question comes from a real company.
- Troubleshooting answers combine several pieces of evidence, and say what is still unproven.

## Chapter format

Files are `src/content/docs/chapters/NN-slug.mdx`. H2 headings, exactly and in this order: 主題總覽, 知識地圖, 先備知識, 問題樹, 問答, 常見誤解, 故障情境, 熟練度評估, 複習題, 參考資料.

## Question format

`<Q>` is one node of the question tree; `<R>` is a spaced-review question that tests the same idea in another context.

- `id`: `PREFIX-NN` (reviews start at `-51`). **Never renumber or reuse an id**: reader progress in LocalStorage depends on it.
- `parent`: the question that leads here; omit it for the chapter's first question. Every child must be reached by some answer branch.
- `level` 1–5, `bloom`, `goal` (what is assessed), `needs` (prerequisites, optional), `q` (zh-TW), `en`, `hint`.
- `right`, `partial`, `wrong`, `unknown`: what the interviewer says next. `ID｜text` links to a question; plain text keeps the reader on this one.
- Body: `#### 面試回答` (30–90 s spoken) and `#### 深入解析`, then as needed 實務範例, 常見誤解, 取捨與限制.
- `src/lib/parse.mjs` reads the attributes as text, so they must not contain `"`; use 「」 or backticks.
- Metadata lives only in these tags. `src/lib/questions.ts` builds the tree and practice page from them.

## Development

- Astro + Starlight, statically generated, GitHub Pages under `/devops-guide`. No backend, analytics or third-party runtime scripts.
- Reader state is only in LocalStorage, key `devops:v1` (`src/scripts/progress.ts`).
- Follow https://github.com/w22116972/site-design-guide. `src/styles/tokens.css` and `starlight.css` are copied from it; do not edit them here. Use tokens, not colour codes.
- Mermaid needs `accTitle` and `accDescr`, and the shared classDefs: cp, store, node, net, ext, fail.
- Node version is in `.nvmrc`.

## Offline reading

- The build writes `dist/sw.js` (`offline/integration.mjs`, must stay the **last** integration), a service worker that downloads all of `dist/`.
- `offline/sw.template.js` and `offline/offline.js` are the same in all learning sites; change them together. The prefix `devops-offline-` must stay unique, because all sites share one origin.

## Definition of done

`npm run validate` must pass (format, types, Mermaid, build with link check, question graph). Report failures honestly.

## CI / deploy

One workflow, `.github/workflows/deploy.yml`: PRs validate; pushes to `main` validate and deploy. Actions are pinned by commit SHA, the same set in all learning sites. Changes to only root `*.md` or `LICENSE` do not trigger it.
