/**
 * Development configuration - serves all locales from a single Rspress instance
 *
 * Usage:
 *   pnpm dev                      # serves fr + en (default)
 *   DEV_LOCALES=fr pnpm dev       # serves fr only
 *   DEV_LOCALES=fr,en,de pnpm dev # serves fr, en, de
 *
 * For production builds, use rspress.config.build.ts via Turborepo.
 */
import * as path from 'node:path';
import { pluginSass } from '@rsbuild/plugin-sass';
import { defineConfig, type NavItem } from '@rspress/core';
import { appearanceHeadScript } from './config/appearance-head-script';
import { generateCpNavRules } from './config/cpnav-rules';
import { buildFooterMessage } from './config/footer';
import { generateFragmentRules } from './config/fragment-rules';
import { hubRegionHeadScript } from './config/hub-region-script';
import { generateLinkRules } from './config/link-rules';
import { nav } from './config/nav';
import { regionConfig } from './config/regions';
import type { Locale } from './config/shared';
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

// Dev performance: only serve selected locales (default: fr + en)
const allLocales = [
  {
    lang: 'fr',
    label: '🇫🇷 Français',
    title: 'OVHcloud Documentation',
    description: 'Documentation OVHcloud',
  },
  {
    lang: 'en',
    label: '🇬🇧 English',
    title: 'OVHcloud Documentation',
    description: 'OVHcloud Documentation',
  },
  {
    lang: 'de',
    label: '🇩🇪 Deutsch',
    title: 'OVHcloud Dokumentation',
    description: 'OVHcloud Dokumentation',
  },
  {
    lang: 'es',
    label: '🇪🇸 Español',
    title: 'Documentación OVHcloud',
    description: 'Documentación OVHcloud',
  },
  {
    lang: 'it',
    label: '🇮🇹 Italiano',
    title: 'Documentazione OVHcloud',
    description: 'Documentazione OVHcloud',
  },
  {
    lang: 'pl',
    label: '🇵🇱 Polski',
    title: 'Dokumentacja OVHcloud',
    description: 'Dokumentacja OVHcloud',
  },
  {
    lang: 'pt',
    label: '🇵🇹 Português',
    title: 'Documentação OVHcloud',
    description: 'Documentação OVHcloud',
  },
] as const;

// Restrict to the active region's locales (config/regions.ts). EU keeps the
// historical fr+en dev default; a single-locale region defaults to its locale.
const regionLocales = allLocales.filter((l) =>
  (regionConfig.locales as readonly string[]).includes(l.lang),
);
const devLocaleDefault =
  regionConfig.locales.length > 1 ? 'fr,en' : regionConfig.defaultLocale;
const devLocales = (process.env.DEV_LOCALES || devLocaleDefault).split(',');
const activeLocales = regionLocales.filter((l) => devLocales.includes(l.lang));
const excludedLocales = regionLocales
  .filter((l) => !devLocales.includes(l.lang))
  .map((l) => l.lang);

// Dev performance: optionally scope dev to a single route subtree.
// Rspress v2 inlines the page-data (frontmatter + toc + metadata) of EVERY
// route into one virtual chunk that the client must load before any page
// renders. With ~1635 routes/locale that chunk is ~10MB+ and exceeds the
// browser's chunkLoadingTimeout → blank page. Restricting the scanned routes
// shrinks that chunk to the subtree you are working on.
//
//   DEV_PATH=web-cloud/web-hosting pnpm dev    # only that product
//   DEV_PATH=web-cloud pnpm dev                # the whole universe
//
// The value is a path under `docs/{locale}/guides/`. When unset, the full
// tree is served (original behaviour). Has no effect on production builds.
//
// NOTE: rspress's `route.exclude` does NOT honour `!`-negation re-includes,
// so we cannot say "exclude everything, then add back X". Instead we exclude
// the SIBLINGS at every level of the target path, which leaves the target
// subtree (and the locale's index pages) as the only thing scanned.
const devPath = (process.env.DEV_PATH || '').replace(/^\/+|\/+$/g, '');
const pathExcludes = devPath
  ? activeLocales.flatMap((l) => {
      const segments = devPath.split('/');
      // At each level, exclude that level's contents but keep the branch that
      // leads to the target. e.g. for guides/web-cloud/web-hosting:
      //   {l}/guides/*  except web-cloud   → exclude {l}/guides/!(web-cloud)
      //   {l}/guides/web-cloud/* except web-hosting → !(web-hosting)
      const excludes = [`${l.lang}/guides/!(${segments[0]})/**`];
      for (let i = 1; i < segments.length; i++) {
        const prefix = segments.slice(0, i).join('/');
        excludes.push(`${l.lang}/guides/${prefix}/!(${segments[i]})/**`);
      }
      return excludes;
    })
  : [];

export default defineConfig({
  root: path.join(__dirname, regionConfig.contentDir),
  plugins: [
    pluginLastUpdatedFromFrontmatter(),
    pluginStripInternalFrontmatter(),
  ],
  builderConfig: {
    plugins: [pluginSass()],
    html: {
      // jQuery loaded statically so window.jQuery is available globally.
      // ovh_delta.js is loaded dynamically from useEffect (see
      // components/Analytics) to guarantee React hydration completes first.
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
        {
          // Trailing-slash normalization — mirrors rspress.config.build.ts.
          // Strips a trailing slash from locale-prefixed paths and replace()s
          // to the canonical no-slash URL before React mounts (no 404 flash).
          // Excludes `/` and bare locale roots (`/fr/`, `/en/`, …).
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
        // Consent manager + analytics, only where the region runs them.
        ...(regionConfig.consentManager
          ? [
              {
                tag: 'script',
                head: true,
                append: true,
                attrs: { src: '/vendor/jquery-3.7.1.min.js', defer: true },
              },
              // OVHcloud CMP — mirrors rspress.config.build.ts (early <head> consent
              // gate). Intentional divergences from prod: (1) dev serves multiple
              // locales from one instance, so we omit `locale` and let the CMP fall
              // back to navigator.language / en-GB; (2) environment is 'preproduction'
              // so local dev never writes test consents to the production API.
              {
                tag: 'script',
                head: true,
                append: true,
                children:
                  "window.__cmpConfig={region:'EU',environment:'preproduction'," +
                  "scripts:['https://analytics.ovh.com/ovh/ovh_delta.js','https://analytics.ovh.com/ovh/ovh_tags.js']};",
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
        FEEDBACK_API_URL: JSON.stringify(process.env.FEEDBACK_API_URL ?? ''),
        SENTRY_DSN: JSON.stringify(process.env.SENTRY_DSN ?? ''),
        SENTRY_ENVIRONMENT: JSON.stringify(
          process.env.SENTRY_ENVIRONMENT ?? '',
        ),
        // Regions served without a /{locale}/ URL segment (none today).
        __SINGLE_LOCALE__: JSON.stringify(!regionConfig.localePrefix),
        // Mirrors rspress.config.build.ts — consumed by
        // theme/components/SEOHead. Uses the region's full locale list, not the
        // DEV_LOCALES subset, so dev matches the production markup.
        __SITE_URL__: JSON.stringify(regionConfig.siteUrl),
        __LOCALES__: JSON.stringify(regionConfig.locales),
        __HTML_LANG_MAP__: JSON.stringify(regionConfig.htmlLang ?? {}),
      },
    },
    resolve: {
      alias: {
        '@components': path.join(__dirname, 'components'),
      },
    },
    dev: {
      lazyCompilation: {
        entries: true,
        imports: true,
      },
    },
    tools: {
      rspack: [
        // Mermaid's bundled js-yaml swapped for the js-yaml package
        swapMermaidJsYaml(__dirname),
        {
          // react-router guards a code path with Vite's `import.meta.hot`. Rspack
          // implements HMR through `import.meta.webpackHot`, so it reports `hot`
          // as an unknown `import.meta` property and substitutes `undefined` —
          // which is exactly what the guard wants (the branch is dead outside
          // Vite, and it is additionally gated on `isSpaMode`, never set here).
          // Harmless, but printed on every dev start, so filter it out.
          //
          // Not needed in rspress.config.build.ts: that config sets
          // `logLevel: 'error'`, which already hides build warnings.
          // Remove once react-router stops shipping the Vite-only guard.
          ignoreWarnings: [/Accessing unknown `import\.meta` property 'hot'/],
        },
      ],
    },
  },
  globalStyles: path.join(__dirname, 'styles/index.css'),
  // Default zoom applies to every `.rspress-doc img`. Let images opt out with
  // `className="no-zoom"` so clickable image-links (e.g. card icons wrapped in
  // an <a>) follow the link on click instead of opening the zoom overlay.
  mediumZoom: { selector: '.rspress-doc img:not(.no-zoom)' },
  title: 'OVHcloud Documentation',
  icon: '/images/favicon.png',
  logo: {
    light: '/images/logo-ovhcloud-dark.svg',
    dark: '/images/logo-ovhcloud-dark.svg',
  },
  lang: activeLocales[0]?.lang || 'fr',
  locales: [...activeLocales],
  markdown: {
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
      // Must stay AFTER remarkNoUnresolvedCpnav: the gate reads the CP-NAV markers that
      // cpnav-rules.ts emits, and there is no point gating a block whose token is broken.
      remarkCpNavGate,
      // Last: every plugin above may still read the internal frontmatter keys.
      remarkStripInternalFrontmatter,
    ],
    rehypePlugins: [rehypeLazyImages],
    globalComponents: [
      path.join(__dirname, 'components/Api/index.tsx'),
      path.join(__dirname, 'components/ManagerLink/ManagerLink.tsx'),
      path.join(__dirname, 'components/ApiLink/ApiLink.tsx'),
      path.join(__dirname, 'components/CreateToken/CreateToken.tsx'),
      path.join(__dirname, 'components/Tooltip/Tooltip.tsx'),
      path.join(__dirname, 'components/CardGrid/CardGrid.tsx'),
      path.join(__dirname, 'components/CategoryColumns/CategoryColumns.tsx'),
      path.join(__dirname, 'components/ProductDirectory/ProductDirectory.tsx'),
      path.join(__dirname, 'components/Banner/Banner.tsx'),
      path.join(__dirname, 'components/MermaidDiagram/MermaidDiagram.tsx'),
    ],
    link: {
      checkDeadLinks: true,
      // Same as rspress.config.build.ts: on by default since Rspress 2.1,
      // off until the dead-anchor backlog is known.
      checkAnchors: false,
    },
    shiki: {
      // Removed 'markdown' and 'mdx' - they disable lazy loading and slow down dev SSR
      // @see https://github.com/shikijs/shiki/issues/853#issuecomment-2507237577
      langs: [
        'tsx',
        'json',
        'bash',
        'yaml',
        'ts',
        'js',
        'python',
        'dockerfile',
        'powershell',
        'sh',
        'sql',
        'console',
      ],
    },
  },
  // In dev, resolve [[fragment:]] and /links/ to the first active locale
  // (default: fr). Fragment rules MUST come first so (/links/key) tokens
  // inside fragment bodies resolve in the same pass.
  replaceRules: [
    ...generateFragmentRules((activeLocales[0]?.lang || 'fr') as Locale),
    ...generateCpNavRules((activeLocales[0]?.lang || 'fr') as Locale),
    ...generateLinkRules((activeLocales[0]?.lang || 'fr') as Locale),
  ],

  route: {
    cleanUrls: true,
    exclude: [...excludedLocales.map((l) => `${l}/**/*`), ...pathExcludes],
  },
  ssg: { experimentalWorker: true },
  llms: true,
  themeConfig: {
    enableScrollToTop: true,
    lastUpdated: false, // Display handled by custom LastUpdated component; value set by pluginLastUpdatedFromFrontmatter
    // See rspress.config.build.ts for rationale — disabled here too for dev parity
    localeRedirect: 'never',
    editLink: {
      docRepoBaseUrl: 'https://github.com/ovh/ovhcloud-docs/tree/develop/docs',
    },
    // Nav uses custom format with localized links, processed by useLocalizedNav() hook
    nav: nav as unknown as NavItem[],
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
