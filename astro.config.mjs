// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import mermaid from 'astro-mermaid';
import starlightLinksValidator from 'starlight-links-validator';
import offline from './offline/integration.mjs';

// GitHub Pages project site: https://<owner>.github.io/devops-guide/
// SITE / BASE_PATH can be overridden by CI (see .github/workflows/deploy.yml).
const site = process.env.SITE ?? 'https://example.github.io';
const base = process.env.BASE_PATH ?? '/devops-guide';
/** @param {string} file */
const asset = (file) => `${base.replace(/\/$/, '')}/${file}`;

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [
    // astro-mermaid must be registered before Starlight.
    mermaid({
      theme: 'default',
      autoTheme: true,
      enableLog: false,
      mermaidConfig: {
        securityLevel: 'strict',
        flowchart: { htmlLabels: true, useMaxWidth: true },
        sequence: { useMaxWidth: true, mirrorActors: false },
        state: { useMaxWidth: true },
      },
    }),
    starlight({
      title: 'DevOps at Scale',
      description:
        'Senior DevOps interview preparation by follow-up questions: Argo CD, Prometheus, CI/CD, supply chain, policy, Terraform and platform engineering at scale (zh-TW).',
      defaultLocale: 'root',
      locales: { root: { label: '繁體中文', lang: 'zh-TW' } },
      customCss: ['./src/styles/tokens.css', './src/styles/starlight.css', './src/styles/custom.css'],
      head: [
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: asset('apple-touch-icon.png') } },
        { tag: 'link', attrs: { rel: 'manifest', href: asset('manifest.webmanifest') } },
        { tag: 'meta', attrs: { name: 'apple-mobile-web-app-title', content: 'DevOps' } },
        { tag: 'script', attrs: { src: asset('offline.js'), defer: true } },
      ],
      lastUpdated: false,
      pagination: true,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      plugins: [starlightLinksValidator({ errorOnFallbackPages: false })],
      sidebar: [
        { label: '總覽', link: '/' },
        { label: '練習與複習', slug: 'practice' },
        {
          label: 'Part I · GitOps 與 Argo CD',
          items: [
            { slug: 'chapters/01-argocd-architecture' },
            { slug: 'chapters/02-argocd-scale' },
            { slug: 'chapters/03-argocd-fleet' },
            { slug: 'chapters/04-argocd-operations' },
          ],
        },
        {
          label: 'Part II · 可觀測性',
          items: [
            { slug: 'chapters/05-prometheus-internals' },
            { slug: 'chapters/06-prometheus-scale' },
            { slug: 'chapters/07-metrics-long-term' },
            { slug: 'chapters/08-alerting-logs-traces' },
          ],
        },
        {
          label: 'Part III · 交付',
          items: [{ slug: 'chapters/09-ci-platform' }, { slug: 'chapters/10-progressive-delivery' }],
        },
        {
          label: 'Part IV · 安全',
          items: [{ slug: 'chapters/11-secrets-supply-chain' }, { slug: 'chapters/12-policy-admission' }],
        },
        {
          label: 'Part V · 基礎設施與平台',
          items: [{ slug: 'chapters/13-terraform-scale' }, { slug: 'chapters/14-platform-engineering' }],
        },
      ],
    }),
    // Last: lists the files written by everything above (including Pagefind) for offline reading.
    offline({ prefix: 'devops-offline-' }),
  ],
});
