/**
 * Production build configuration for per-locale builds
 *
 * Usage:
 *   LOCALE=fr rspress build -c rspress.config.build.ts
 *
 * This config is used by Turborepo to build each locale in parallel.
 * The LOCALE environment variable determines which locale to build.
 */
import * as path from 'node:path';
import { pluginSass } from '@rsbuild/plugin-sass';
import { defineConfig } from '@rspress/core';
import { appearanceHeadScript } from './config/appearance-head-script';
import { generateCpNavRules } from './config/cpnav-rules';
import { buildFooterMessage } from './config/footer';
import { generateFragmentRules } from './config/fragment-rules';
import { hubRegionHeadScript } from './config/hub-region-script';
import { generateLinkRules } from './config/link-rules';
import { remarkSplitMdxOptions } from './config/llms-split';
import { nav } from './config/nav';
import {
  htmlLangFor,
  peerRegion,
  REGION,
  regionConfig,
} from './config/regions';
import type { Locale } from './config/shared';
import { locales } from './config/shared';
import { sidebar } from './config/sidebar';
import { pluginLastUpdatedFromFrontmatter } from './plugins/lastUpdatedFromFrontmatter';
import { swapMermaidJsYaml } from './plugins/mermaidJsYaml';
import { rehypeLazyImages } from './plugins/rehypeLazyImages';
import { remarkCpNavGate } from './plugins/remarkCpNavGate';
import { remarkMermaid } from './plugins/remarkMermaid';
import { remarkNoApiHardcoded } from './plugins/remarkNoApiHardcoded';
import { remarkNoDatelessGuide } from './plugins/remarkNoDatelessGuide';
import { remarkNoManagerHardcoded } from './plugins/remarkNoManagerHardcoded';
import { remarkNoUnresolvedCpnav } from './plugins/remarkNoUnresolvedCpnav';
import { remarkNoUnresolvedFragments } from './plugins/remarkNoUnresolvedFragments';
import { remarkNoUnresolvedTerm } from './plugins/remarkNoUnresolvedTerm';
import {
  pluginStripInternalFrontmatter,
  remarkStripInternalFrontmatter,
} from './plugins/stripInternalFrontmatter';

const locale = process.env.LOCALE || regionConfig.defaultLocale;
const BASE_DIR = process.cwd();

// Map the 2-letter site locale → the CMP's BCP-47 locale (window.__cmpConfig.locale).
// BCP-47 uses a hyphen (fr-FR), NOT snake_case. `en → en-GB` mirrors the existing
// en → 'United Kingdom' mapping in components/Analytics and the CMP's day-one UI
// locales (en-GB + fr-FR). Unknown locales fall back to en-GB (CMP's own fallback).
const CMP_LOCALE: Record<string, string> = {
  fr: 'fr-FR',
  en: 'en-GB',
  de: 'de-DE',
  es: 'es-ES',
  it: 'it-IT',
  pl: 'pl-PL',
  pt: 'pt-PT',
};

// CMP consent API target. STRICT values — the CMP silently falls back to
// 'production' on anything else (no synonyms/case-folding), so we normalize the
// existing SENTRY_ENVIRONMENT (a free-form string) here. Any non-empty value
// other than 'production' (e.g. 'preproduction', 'preprod', 'staging') → the lab
// API; unset or 'production' → production (fail-safe: never silently route real
// consent to the lab).
const CMP_ENVIRONMENT =
  process.env.SENTRY_ENVIRONMENT &&
  process.env.SENTRY_ENVIRONMENT !== 'production'
    ? 'preproduction'
    : 'production';

// Analytics scripts the CMP injects UNCONDITIONALLY at bootstrap (ordered,
// sequential — runs even for refused users, e.g. CNIL cookie-cleanup). These
// used to be injected directly into the DOM from AnalyticsBootstrap's useEffect;
// injection is now owned by the CMP so there is a single injection path.
// ovh_delta.js is the Commanders Act TMS container, ovh_tags.js its tag bundle.
// Both require jQuery, still loaded earlier via html.tags (defer, so it executes
// before the CMP dynamically injects these).
const CMP_SCRIPTS = [
  'https://analytics.ovh.com/ovh/ovh_delta.js',
  'https://analytics.ovh.com/ovh/ovh_tags.js',
];

// Single init global read by the CMP at module-init (must be set before the
// loader runs). region 'EU' — the CMP is built for the EU; regions it does not
// cover (US) do not load it at all (`consentManager: false`), and CA is a
// separate subsidiary.
const CMP_CONFIG = {
  locale: CMP_LOCALE[locale] ?? 'en-GB',
  region: 'EU',
  environment: CMP_ENVIRONMENT,
  scripts: CMP_SCRIPTS,
};

// Single-locale regions (e.g. US) are served at the domain root (no /{locale}/
// prefix) and built straight into dist/; multi-locale regions keep the
// /{locale}/ prefix and the dist/{locale}/ layout.
const base = regionConfig.localePrefix ? `/${locale}/` : '/';
const outDir = regionConfig.localePrefix
  ? path.join(BASE_DIR, 'dist', locale)
  : path.join(BASE_DIR, 'dist');
// Only expose this region's locales to the language switcher.
const regionLocales = locales.filter((l) =>
  (regionConfig.locales as readonly string[]).includes(l.lang),
);

export default defineConfig({
  root: path.join(BASE_DIR, regionConfig.contentDir, locale),
  base,
  // Absolute origin used by Rspress to emit fully-qualified URLs. Without it,
  // llms.txt / llms-full.txt and the per-page `.md` links are relative
  // (`/en/guides/….md`), which is useless for the external LLM crawlers those
  // files exist for. It also makes the AI-agent hint injected below the H1
  // (LlmsHint, active because `llms` is on) point at absolute URLs.
  // Region-scoped: `scripts/combine-builds.ts` reads the same
  // `regionConfig.siteUrl` for its sitemaps. `theme/components/SEOHead` still
  // hardcodes the EU origin — it runs in the browser and cannot read
  // `config/regions`, so it needs a `source.define` to follow (see below).
  siteOrigin: regionConfig.siteUrl,
  outDir,
  // Region-scoped. Both regions currently resolve to the same assets:
  // `docs-us/public` is a symlink to `../docs/public`.
  publicDir: path.join(BASE_DIR, regionConfig.contentDir, 'public'),

  // Locales included for language switcher functionality (region-scoped)
  locales: [...regionLocales],
  // NOTE: this is Rspress's i18n lookup key, not just the `<html lang>` value —
  // setting a BCP 47 tag here ("en-us") makes every themeText lookup fail at
  // SSG time. The regional tag is applied to <html lang> by a small script in
  // `html.tags` below instead.
  lang: locale,

  // lastUpdated comes from frontmatter, not the built-in (avoids 80k+ git calls)
  plugins: [
    pluginLastUpdatedFromFrontmatter(),
    pluginStripInternalFrontmatter(),
  ],

  builderConfig: {
    logLevel: 'error',
    plugins: [pluginSass()],
    // Mermaid's bundled js-yaml swapped for the js-yaml package
    tools: { rspack: swapMermaidJsYaml(BASE_DIR) },
    html: {
      // jQuery loaded statically so window.jQuery is available globally
      // before ovh_delta.js runs. ovh_delta.js itself is loaded dynamically
      // from a useEffect inside AnalyticsBootstrap (see components/Analytics)
      // — in SSG mode, defer scripts execute before React 19's async
      // hydration completes, so the cookie banner tag fires against a
      // not-fully-hydrated DOM and silently fails to inject. Dynamic
      // injection from useEffect guarantees React has hydrated first.
      tags: [
        {
          // Lights the navbar's appearance switch (system / light / dark)
          // on the chosen segment before first paint. See
          // config/appearance-head-script.ts.
          tag: 'script',
          head: true,
          append: false,
          children: appearanceHeadScript,
        },
        {
          // Hides the navbar's Developers links before first paint when they
          // are about to follow `?from` / a remembered hub (no flash of the
          // default hub). See config/hub-region-script.ts.
          tag: 'script',
          head: true,
          append: false,
          children: hubRegionHeadScript,
        },
        ...(htmlLangFor(regionConfig, locale) !== locale
          ? [
              {
                // Rspress writes <html lang="{locale}"> and also uses `lang`
                // as its i18n lookup key, so the regional BCP 47 tag cannot be
                // set through config (it would break every themeText lookup).
                // Patch the attribute in <head>, before paint: the US site
                // serves US-specific content and must declare `en-us` so search
                // engines treat it as the US regional variant rather than a
                // duplicate of the worldwide English pages.
                tag: 'script',
                head: true,
                append: false,
                children: `document.documentElement.lang=${JSON.stringify(
                  htmlLangFor(regionConfig, locale),
                )};`,
              },
            ]
          : []),
        {
          // Trailing-slash normalization (runs before paint, no flash).
          // Rspress cleanUrls emits flat files (foo.html), so the static
          // server returns 404.html for `/<locale>/.../foo/`; the SPA router
          // then renders the real content but leaves the slash in the URL,
          // producing a visible "404 flash". Strip the slash synchronously in
          // <head> and replace() to the canonical no-slash URL before React
          // mounts. Excludes `/` and bare locale roots (`/fr/`, `/en/`, …).
          tag: 'script',
          head: true,
          append: false,
          children: [
            '(function(){var p=location.pathname;',
            'if(/^\\/(fr|en|de|es|it|pl|pt)\\/.+\\/$/.test(p)){',
            'location.replace(p.replace(/\\/+$/,"")+location.search+location.hash);',
            '}})();',
          ].join(''),
        },
        // Cookie policy for a region the CMP does not cover yet (see
        // config/regions.ts `cookieScript`).
        ...(regionConfig.cookieScript
          ? [
              // The container calls jQuery as soon as it runs, so jQuery must
              // run first. Both are deferred: deferred scripts run in document
              // order. Not async: at SSG, Unhead sorts <head> by script type
              // and moves async scripts ahead of every other one, whatever
              // their order here.
              {
                tag: 'script',
                head: true,
                append: true,
                attrs: { src: '/vendor/jquery-3.7.1.min.js', defer: true },
              },
              {
                tag: 'script',
                head: true,
                append: true,
                attrs: {
                  src: regionConfig.cookieScript,
                  defer: true,
                  'data-analytics': '',
                },
              },
            ]
          : []),
        // The consent manager and the analytics it injects only exist in
        // regions that run them (config/regions.ts `consentManager`).
        ...(regionConfig.consentManager
          ? [
              {
                tag: 'script',
                head: true,
                append: true,
                attrs: { src: '/vendor/jquery-3.7.1.min.js', defer: true },
              },
              // OVHcloud CMP (Consent Management Platform). Loaded statically in
              // <head> — unlike ovh_delta.js, this is an early consent gate that must
              // run as soon as possible to block non-essential scripts until consent.
              // It renders its own vanilla-DOM banner (not into React's root), so the
              // React-19 hydration timing that affects ovh_delta.js does not apply.
              // Consumers should wait for the `cmp:ready` event before calling
              // window.__cmp (two-stage loader → versioned bundle, async).
              {
                // window.__cmpConfig MUST be set before the loader runs (region,
                // environment and scripts are read once at module-init; locale is
                // re-read on each modal open). locale is baked from the per-locale
                // build (LOCALE).
                tag: 'script',
                head: true,
                append: true,
                children: `window.__cmpConfig=${JSON.stringify(CMP_CONFIG)};`,
              },
              {
                // Absolute URL — the bundle is served by the OVHcloud server farms.
                tag: 'script',
                head: true,
                append: true,
                attrs: {
                  src: 'https://docs.ovhcloud.com/website/session_handler/assets/cmp_app/cmp.iife.js',
                  defer: true,
                },
              },
            ]
          : []),
      ],
    },
    source: {
      define: {
        FEEDBACK_API_URL: JSON.stringify(process.env.FEEDBACK_API_URL ?? ''),
        SENTRY_DSN: JSON.stringify(process.env.SENTRY_DSN ?? ''),
        SENTRY_ENVIRONMENT: JSON.stringify(
          process.env.SENTRY_ENVIRONMENT ?? '',
        ),
        // Regions served without a /{locale}/ URL segment (none today).
        __SINGLE_LOCALE__: JSON.stringify(!regionConfig.localePrefix),
        // Region values consumed by theme/components/SEOHead, which runs in the
        // browser and cannot import config/regions. Without these, the US build
        // would emit canonical/hreflang pointing at the EU origin.
        __SITE_URL__: JSON.stringify(regionConfig.siteUrl),
        __LOCALES__: JSON.stringify(regionConfig.locales),
        __HTML_LANG_MAP__: JSON.stringify(regionConfig.htmlLang ?? {}),
        // The sibling site, so each region's pages can advertise the other in
        // their hreflang cluster (see theme/components/SEOHead).
        __PEER_SITE_URL__: JSON.stringify(peerRegion(REGION)?.siteUrl ?? ''),
        __PEER_LOCALES__: JSON.stringify(peerRegion(REGION)?.locales ?? []),
        __PEER_LOCALE_PREFIX__: JSON.stringify(
          peerRegion(REGION)?.localePrefix ?? false,
        ),
        __PEER_HTML_LANG__: JSON.stringify(peerRegion(REGION)?.htmlLang ?? {}),
        // Whether to render the in-page AI assistant (see config/regions.ts).
        __AI_ASSISTANT__: JSON.stringify(regionConfig.aiAssistant),
        // Whether the CMP and its analytics run (see config/regions.ts).
        __CONSENT_MANAGER__: JSON.stringify(regionConfig.consentManager),
        // Whether guides end with the page feedback form (see config/regions.ts).
        __PAGE_FEEDBACK__: JSON.stringify(regionConfig.pageFeedback),
        // Survey opened by theme/components/SurveyWidget (see config/regions.ts).
        __SURVEY_URL__: JSON.stringify(regionConfig.surveyUrl),
        // Legal footer values, consumed by theme/components/SiteFooter. It
        // renders in the browser and cannot import config/regions.
        __FOOTER_COPYRIGHT__: JSON.stringify(regionConfig.copyright),
        __FOOTER_CORPORATE_URL__: JSON.stringify(regionConfig.corporateUrl),
        __FOOTER_LEGAL_NOTICE__: JSON.stringify(regionConfig.legalNotice ?? ''),
        __FOOTER_LINKS__: JSON.stringify(regionConfig.footerLinks ?? []),
        // Fixed language label for single-locale regions (see config/regions.ts).
        __LOCALE_INDICATOR__: JSON.stringify(
          regionConfig.localeIndicator ?? null,
        ),
      },
    },
    resolve: {
      alias: {
        '@components': path.join(BASE_DIR, 'components'),
      },
    },
    output: {
      // Disable source maps in production for smaller output
      sourceMap: {
        js: false,
        css: false,
      },
    },
    performance: {
      // SEO/Core Web Vitals: emit <link rel="preload"> for the critical CSS
      // bundle and the Source Sans Pro woff2 fonts on every generated page, so
      // the browser fetches them earlier. Rsbuild's resource-hints plugin reads
      // the real (hashed, per-locale) asset graph, sets as="style"/as="font" and
      // adds crossorigin on fonts automatically — no hardcoded hrefs to rot on
      // the next build. Scoped to css + woff2 only to avoid over-preloading JS.
      // Only Source Sans Pro among the fonts: JetBrains Mono draws the
      // navbar's five-character `> DOCS_` tag and swaps in when it lands.
      preload: {
        type: 'all-chunks',
        include: [/\.css$/, /source-sans-pro[^/]*\.woff2$/],
      },
    },
  },

  globalStyles: path.join(BASE_DIR, 'styles/index.css'),
  title: 'OVHcloud Documentation',
  icon: '/images/favicon.png',
  logo: {
    light: '/images/logo-ovhcloud-dark.svg',
    dark: '/images/logo-ovhcloud-dark.svg',
  },

  // Per-page `.md` export, llms.txt and the agent hint. The options keep
  // `<br>` / `<sup>` / `<sub>` as written in the `.md` (config/llms-split.ts).
  llms: { remarkSplitMdxOptions },

  // Rspress (2.1+) writes a sitemap.xml and a <link rel="sitemap"> by
  // default. scripts/combine-builds.ts already writes the per-locale sitemaps
  // with hreflang alternates, the sitemap index and robots.txt.
  sitemap: false,

  search: false,

  markdown: {
    crossCompilerCache: true,
    remarkPlugins: [
      // ```mermaid → <MermaidDiagram> (scaled down to the column when wider —
      // config/mermaid.ts). Source passed verbatim.
      remarkMermaid,
      remarkNoManagerHardcoded,
      remarkNoApiHardcoded,
      remarkNoUnresolvedFragments,
      remarkNoUnresolvedCpnav,
      remarkNoUnresolvedTerm,
      remarkNoDatelessGuide,
      remarkCpNavGate,
      // Last: every plugin above may still read the internal frontmatter keys.
      remarkStripInternalFrontmatter,
    ],
    rehypePlugins: [rehypeLazyImages],
    globalComponents: [
      path.join(BASE_DIR, 'components/Api/index.tsx'),
      path.join(BASE_DIR, 'components/ManagerLink/ManagerLink.tsx'),
      path.join(BASE_DIR, 'components/ApiLink/ApiLink.tsx'),
      path.join(BASE_DIR, 'components/CreateToken/CreateToken.tsx'),
      path.join(BASE_DIR, 'components/Tooltip/Tooltip.tsx'),
      path.join(BASE_DIR, 'components/CardGrid/CardGrid.tsx'),
      path.join(BASE_DIR, 'components/CategoryColumns/CategoryColumns.tsx'),
      path.join(BASE_DIR, 'components/ProductDirectory/ProductDirectory.tsx'),
      path.join(BASE_DIR, 'components/Banner/Banner.tsx'),
      path.join(BASE_DIR, 'components/MermaidDiagram/MermaidDiagram.tsx'),
    ],
    link: {
      checkDeadLinks: true,
      // On by default since Rspress 2.1. Off until the dead-anchor backlog
      // across ~9,500 guides is known: try it on one locale first
      // (LOCALE=en), or it fails every build at once.
      checkAnchors: false,
    },
    shiki: {
      langs: [
        'bash',
        'json',
        'yaml',
        'typescript',
        'javascript',
        'python',
        'dockerfile',
        'powershell',
        'text',
        'xml',
        'sql',
        'php',
        'ini',
        'console',
        'sh',
      ],
    },
  },

  // Fragment rules MUST come before link rules so (/links/key) tokens
  // inside fragment bodies resolve in the same pass.
  replaceRules: [
    ...generateFragmentRules(locale as Locale),
    ...generateCpNavRules(locale as Locale),
    ...generateLinkRules(locale as Locale),
  ],

  route: {
    cleanUrls: true,
  },

  ssg: { experimentalWorker: true },

  themeConfig: {
    enableScrollToTop: true,
    lastUpdated: false, // Display handled by custom LastUpdated component; value set by pluginLastUpdatedFromFrontmatter
    // Disable Rspress's auto-redirect based on navigator.language.
    // It assumes a single-build multi-locale setup; in our per-locale-build
    // setup `siteData.lang` equals the current build's locale, which makes the
    // hook compute `newPath = withBase('/<targetLang>' + cleanPath)` and the
    // build base gets prepended → `/fr/en/guides/...`.
    // See node_modules/@rspress/core/dist/theme/logic/useRedirect4FirstVisit.js
    localeRedirect: 'never',
    editLink: {
      docRepoBaseUrl: `https://github.com/ovh/ovhcloud-docs/tree/develop/${regionConfig.repoSubdir}/${locale}`,
    },
    nav: nav as Parameters<typeof defineConfig>[0]['themeConfig']['nav'],
    sidebar,
    socialLinks: [
      {
        icon: 'github',
        mode: 'link',
        content: 'https://github.com/ovh/ovhcloud-docs',
      },
    ],
    footer: {
      message: buildFooterMessage(),
    },
  },
});
