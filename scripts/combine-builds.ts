#!/usr/bin/env npx tsx
/**
 * Combine per-locale build outputs into a single deployment directory
 *
 * Two modes, selected by the active region (config/regions.ts):
 *
 * - Locale-prefixed region (EU and US, `localePrefix: true`): merges
 *   dist/<locale>/ directories produced by the per-locale builds:
 *     1. Public assets deduplication (moves <locale>/public to dist/public)
 *     1.5. Images deduplication (symlinks dist/{locale}/images -> ../images)
 *     2. Root redirect creation (/ -> /<default locale>/: /fr/ EU, /en/ US)
 *     2.5. Trailing-slash script injected into each <locale>/404.html
 *     3. Per-locale sitemaps with hreflang + sitemap index
 *     4. robots.txt + sitemap-help.xml placement
 *     5. FlexSearch cleanup
 *     5.5. HTML/MD pre-processing (search boosts, .md frontmatter)
 *     5.6. llms.txt family (root/per-locale directories, per-product indexes)
 *     6. Pagefind indexing (per locale)
 *
 * - Unprefixed region (`localePrefix: false`, none today): the build is
 *   already at the dist/ root (served at the domain root, no /{locale}/). The
 *   post-processing is simpler: no root redirect, no per-locale image symlinks,
 *   a single sitemap (no hreflang alternates), a single llms.txt directory at
 *   the root and a single Pagefind index.
 *
 * Usage:
 *   pnpm build:combine            # EU (default)
 *   REGION=us pnpm build:combine  # US (run by `pnpm build:us`)
 */

import { exec } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { Worker } from 'node:worker_threads';
import { contentSubdir, htmlLangFor, regionConfig } from '../config/regions';
import { locales } from '../config/shared';
import { parseIndexMd } from '../config/sidebar/parser';
import { injectTrailingSlashScript } from '../config/trailing-slash-script';
import { generateLlms } from './lib/llms';
import type { SidebarNode } from './lib/llms/model';
import { checkMermaidBundle } from './mermaid/check-bundle';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LOCALES = regionConfig.locales;
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SITE_URL = regionConfig.siteUrl;
const DOCS_DIR = path.join(ROOT_DIR, regionConfig.contentDir);

const workerPath = fileURLToPath(
  new URL('./preprocess-html-worker.ts', import.meta.url),
);
const execAsync = promisify(exec);

const EXCLUDE_SELECTORS =
  'pre, code, .rp-codeblock, .rp-codeblock__title, nav, footer, header, aside, ' +
  '.rp-sidebar, .rp-outline, .rp-nav, .rp-doc-layout__sidebar, ' +
  '.rp-doc-layout__outline, .rspress-breadcrumbs, .rp-doc-footer, ' +
  '.rp-home-layout__content, .rp-search-button, .rp-callout__title, button, ' +
  '.header-anchor, [data-pagefind-ignore], .ovh-api-main, .ovh-api-region-select, ' +
  // The "View as Markdown" / PDF / Ask-AI toolbar renders inside `.rp-doc`
  // right after the <h1>. `button` covers the two <button> controls, but the
  // Markdown link is an <a> and leaked its label into every result excerpt.
  // Excluding the container covers anything added to the toolbar later.
  // `.rp-page-toolbar` / `.rp-landing-toolbar` are the same cluster mounted by
  // layouts that render their own <h1> (LandingLayout), where it sits outside
  // `.rp-doc`; listed so the exclusion holds if that markup ever moves inside.
  '.rp-llms-container, .rp-llms-view-options__trigger, ' +
  '.rp-page-toolbar, .rp-landing-toolbar';

// -------------------------------------------------------------------
// Shared helpers
// -------------------------------------------------------------------

/**
 * Recursively walk a directory and return URLs (relative to `dir`). Skips
 * hidden dirs. Used to build sitemaps.
 *
 * Example return: ["/guides/foo", "/guides/bar"]
 */
function collectLocalePaths(dir: string, relPath = ''): string[] {
  const urls: string[] = [];
  if (!fs.existsSync(dir)) return urls;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!['public', 'static', '.'].includes(entry.name[0])) {
        urls.push(
          ...collectLocalePaths(
            path.join(dir, entry.name),
            `${relPath}/${entry.name}`,
          ),
        );
      }
    } else if (entry.name.endsWith('.html')) {
      // Skip 404 page — must not appear in sitemaps
      if (entry.name === '404.html') continue;
      let urlPath = `${relPath}/${entry.name}`;
      // No trailing slashes: /foo/index.html → /foo (except root → /)
      urlPath = urlPath.replace(/\/index\.html$/, '') || '/';
      urlPath = urlPath.replace(/\.html$/, '');
      urls.push(urlPath);
    }
  }
  return urls;
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function runWorker(
  dir: string,
  locale: string,
  // URL prefix of `dir`: `/<locale>` unless the region serves at the root.
  basePath = regionConfig.localePrefix ? `/${locale}` : '',
): Promise<{ html: number; md: number; residue: string[] }> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(workerPath, {
      workerData: {
        dir,
        locale,
        siteUrl: SITE_URL,
        docsDir: DOCS_DIR,
        basePath,
      },
    });
    worker.on('message', resolve);
    worker.on('error', reject);
  });
}

/**
 * Components or `:::` directives the `.md` cleanup left in place: usually a
 * component used in guides that renders layout in the `.md` export and needs
 * a `process.env.__SSR_MD__` branch (see components/LlmsMarkdown/).
 */
function warnMdResidue(locale: string, residue: string[]): void {
  if (!residue.length) return;
  console.warn(
    `   ⚠ ${locale}: ${residue.length} component(s) left in the .md export, e.g.:\n` +
      residue
        .slice(0, 5)
        .map((r) => `     ${r}`)
        .join('\n'),
  );
}

/**
 * llms.txt family (AI/LLM discovery, see scripts/lib/llms/). Replaces the flat
 * llms.txt / llms-full.txt Rspress emits (every page under a single "Others"
 * heading, since our nav items carry no `link`) with a hierarchy built from
 * the region's sidebar tree: a directory of products, one llms.txt +
 * llms-full.txt per product. Must run after the HTML/MD pre-processing so the
 * bundles carry the injected `.md` frontmatter.
 */
function generateLlmsFamily(builtLocales: readonly string[]): void {
  const llmsI18n: Record<string, Record<string, string>> = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'i18n.json'), 'utf-8'),
  );
  const sidebarIndex = path.join(
    ROOT_DIR,
    'config/sidebar',
    regionConfig.sidebarIndex,
  );
  const { i18nEntries: sidebarDefaults, productKeys } =
    parseIndexMd(sidebarIndex);

  const llmsStats = generateLlms({
    distDir: DIST_DIR,
    docsDir: DOCS_DIR,
    siteUrl: SITE_URL,
    builtLocales,
    rootLocale: 'en',
    localePrefix: regionConfig.localePrefix,
    locales,
    treeFor: (locale) =>
      parseIndexMd(sidebarIndex, DOCS_DIR, locale)
        .universes as unknown as SidebarNode[],
    productKeys,
    label: (key, locale) => {
      const entry = llmsI18n[key] ?? sidebarDefaults[key];
      return entry?.[locale] || entry?.en || key;
    },
  });
  for (const s of llmsStats) {
    console.log(
      `   ✓ ${s.locale}: ${s.products} products, ${s.pages} pages, llms-full.txt ${(s.fullBytes / 1048576).toFixed(1)} MB`,
    );
  }
  const noDescription = (
    llmsStats.find((s) => s.locale === 'en') ?? llmsStats[0]
  )?.missingDescriptions;
  if (noDescription?.length) {
    console.log(
      `   ⚠ ${noDescription.length} products without a description in llms.txt (add a landing page or an overview description): ${noDescription.join(', ')}`,
    );
  }
}

// ===================================================================
// LOCALE-PREFIXED REGION (EU, US) — dist/<locale>/ per locale
// ===================================================================
async function combineMultiLocale(): Promise<void> {
  const totalStartTime = Date.now();
  console.log('📦 Post-build processing (multi-locale)...\n');

  // Check which locales were built
  const builtLocales = LOCALES.filter((locale) =>
    fs.existsSync(path.join(DIST_DIR, locale)),
  );

  if (builtLocales.length === 0) {
    console.error('❌ No locale builds found in dist/');
    process.exit(1);
  }

  console.log(
    `Found ${builtLocales.length} locale builds: ${builtLocales.join(', ')}\n`,
  );

  // ------------------------------------------------------------------
  // 1. DEDUPLICATE PUBLIC ASSETS
  // ------------------------------------------------------------------
  console.log('1️⃣  Deduplicating public assets...');
  let sectionStart = Date.now();

  const sourcePublic = path.join(DIST_DIR, builtLocales[0], 'public');
  const sharedPublic = path.join(DIST_DIR, 'public');

  if (fs.existsSync(sourcePublic) && !fs.existsSync(sharedPublic)) {
    fs.renameSync(sourcePublic, sharedPublic);
    console.log(`   ✓ Moved ${builtLocales[0]}/public -> dist/public`);
  }

  for (const locale of builtLocales) {
    const localePublic = path.join(DIST_DIR, locale, 'public');
    if (fs.existsSync(localePublic)) {
      fs.rmSync(localePublic, { recursive: true, force: true });
      console.log(`   ✓ Removed ${locale}/public (duplicate)`);
    }
  }
  console.log(`   ⏱ Completed in ${Date.now() - sectionStart}ms`);

  // ------------------------------------------------------------------
  // 1.5 DEDUPLICATE IMAGES (using symlinks)
  // ------------------------------------------------------------------
  console.log('\n1.5️⃣ Deduplicating images...');
  sectionStart = Date.now();

  const sourceImages = path.join(DIST_DIR, builtLocales[0], 'images');
  const sharedImages = path.join(DIST_DIR, 'images');

  if (fs.existsSync(sourceImages) && !fs.existsSync(sharedImages)) {
    fs.renameSync(sourceImages, sharedImages);
    console.log(`   ✓ Moved ${builtLocales[0]}/images -> dist/images`);
  }

  for (const locale of builtLocales) {
    const localeImages = path.join(DIST_DIR, locale, 'images');

    if (
      fs.existsSync(localeImages) &&
      !fs.lstatSync(localeImages).isSymbolicLink()
    ) {
      fs.rmSync(localeImages, { recursive: true, force: true });
      console.log(`   ✓ Removed ${locale}/images (duplicate)`);
    }

    if (!fs.existsSync(localeImages)) {
      fs.symlinkSync('../images', localeImages, 'dir');
      console.log(`   ✓ Created symlink ${locale}/images -> ../images`);
    }
  }
  console.log(`   ⏱ Completed in ${Date.now() - sectionStart}ms`);

  // ------------------------------------------------------------------
  // 2. CREATE ROOT REDIRECT
  // ------------------------------------------------------------------
  console.log('\n2️⃣  Creating root redirect...');
  sectionStart = Date.now();

  const rootLocale = regionConfig.defaultLocale;
  const rootIndexHtml = `<!DOCTYPE html>
<html lang="${htmlLangFor(regionConfig, rootLocale)}">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="refresh" content="0; url=/${rootLocale}/">
  <link rel="canonical" href="${SITE_URL}/${rootLocale}/">
  <title>Redirecting to OVHcloud Documentation...</title>
</head>
<body>
  <p>Redirecting to <a href="/${rootLocale}/">the documentation</a>...</p>
</body>
</html>`;

  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), rootIndexHtml);
  console.log(`   ✓ Created dist/index.html (redirects to /${rootLocale}/)`);

  const redirectMapCandidates = [
    path.join(DIST_DIR, builtLocales[0], '301.map'),
    path.join(sharedPublic, '301.map'),
  ];
  const redirectMapSrc = redirectMapCandidates.find((p) => fs.existsSync(p));
  const redirectMapDst = path.join(DIST_DIR, '301.map');

  if (redirectMapSrc) {
    fs.copyFileSync(redirectMapSrc, redirectMapDst);
    console.log(
      `   ✓ Copied 301.map to dist root (from ${path.relative(ROOT_DIR, redirectMapSrc)})`,
    );
  } else {
    fs.writeFileSync(redirectMapDst, `/ /${rootLocale}/;\n`);
    console.log('   ✓ Created default dist/301.map');
  }
  console.log(`   ⏱ Completed in ${Date.now() - sectionStart}ms`);

  // ------------------------------------------------------------------
  // 2.5 TRAILING-SLASH SCRIPT IN THE 404 PAGES
  // ------------------------------------------------------------------
  // The static server answers `/<locale>/…/foo/` with the locale's 404.html,
  // the only page that needs the script replace()ing to `/foo`
  // (config/trailing-slash-script.ts).
  console.log('\n2.5️⃣ Injecting the trailing-slash script into 404 pages...');
  sectionStart = Date.now();

  for (const locale of builtLocales) {
    const notFoundPage = path.join(DIST_DIR, locale, '404.html');
    if (!fs.existsSync(notFoundPage)) {
      console.warn(`   ⚠ ${locale}/404.html not found, skipped`);
      continue;
    }
    fs.writeFileSync(
      notFoundPage,
      injectTrailingSlashScript(fs.readFileSync(notFoundPage, 'utf8')),
    );
    console.log(`   ✓ ${locale}/404.html`);
  }
  console.log(`   ⏱ Completed in ${Date.now() - sectionStart}ms`);

  // ------------------------------------------------------------------
  // 3. GENERATE PER-LOCALE SITEMAPS + SITEMAP INDEX (SEO)
  // ------------------------------------------------------------------
  console.log('\n3️⃣  Generating sitemaps...');
  sectionStart = Date.now();

  const localePaths: Record<string, Set<string>> = {};
  for (const locale of builtLocales) {
    const paths = collectLocalePaths(path.join(DIST_DIR, locale));
    localePaths[locale] = new Set(paths);
  }

  const defaultLocaleForHreflang = builtLocales.includes('en' as never)
    ? 'en'
    : builtLocales[0];
  // A single-locale site has no alternates to declare: a cluster of one page
  // pointing at itself carries no information.
  const withAlternates = builtLocales.length > 1;

  let totalUrls = 0;
  for (const locale of builtLocales) {
    const paths = [...localePaths[locale]].sort();
    totalUrls += paths.length;

    const lines: string[] = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
      '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ];
    for (const p of paths) {
      const loc = `${SITE_URL}/${locale}${p}`;
      lines.push('  <url>');
      lines.push(`    <loc>${escapeXml(loc)}</loc>`);
      for (const other of withAlternates ? builtLocales : []) {
        if (localePaths[other].has(p)) {
          const altLoc = `${SITE_URL}/${other}${p}`;
          lines.push(
            `    <xhtml:link rel="alternate" hreflang="${htmlLangFor(regionConfig, other)}" href="${escapeXml(altLoc)}"/>`,
          );
        }
      }
      const xDefault = !withAlternates
        ? undefined
        : localePaths[defaultLocaleForHreflang].has(p)
          ? defaultLocaleForHreflang
          : builtLocales.find((l) => localePaths[l].has(p));
      if (xDefault) {
        const xDefaultLoc = `${SITE_URL}/${xDefault}${p}`;
        lines.push(
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(xDefaultLoc)}"/>`,
        );
      }
      lines.push('  </url>');
    }
    lines.push('</urlset>');

    fs.writeFileSync(
      path.join(DIST_DIR, locale, 'sitemap.xml'),
      `${lines.join('\n')}\n`,
    );
    console.log(`   ✓ ${locale}/sitemap.xml (${paths.length} URLs)`);
  }

  const indexLines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];
  for (const locale of builtLocales) {
    indexLines.push('  <sitemap>');
    indexLines.push(`    <loc>${SITE_URL}/${locale}/sitemap.xml</loc>`);
    indexLines.push('  </sitemap>');
  }
  indexLines.push('</sitemapindex>');
  fs.writeFileSync(
    path.join(DIST_DIR, 'sitemap.xml'),
    `${indexLines.join('\n')}\n`,
  );
  console.log(
    `   ✓ sitemap.xml (index of ${builtLocales.length} locale sitemaps, ${totalUrls} URLs total)`,
  );
  console.log(`   ⏱ Completed in ${Date.now() - sectionStart}ms`);

  // ------------------------------------------------------------------
  // 4. COPY ROBOTS.TXT TO ROOT
  // ------------------------------------------------------------------
  console.log('\n4️⃣  Setting up robots.txt...');
  sectionStart = Date.now();

  const firstLocaleDir = path.join(DIST_DIR, builtLocales[0]);
  const robotsCandidates = [
    path.join(firstLocaleDir, 'robots.txt'),
    path.join(sharedPublic, 'robots.txt'),
  ];
  const robotsSrc = robotsCandidates.find((p) => fs.existsSync(p));
  const robotsDst = path.join(DIST_DIR, 'robots.txt');

  const helpSitemapCandidates = [
    path.join(firstLocaleDir, 'sitemap-help.xml'),
    path.join(sharedPublic, 'sitemap-help.xml'),
  ];
  const helpSitemapSrc = helpSitemapCandidates.find((p) => fs.existsSync(p));

  if (robotsSrc) {
    fs.copyFileSync(robotsSrc, robotsDst);
    console.log(
      `   ✓ Copied robots.txt to dist root (from ${path.relative(DIST_DIR, robotsSrc)})`,
    );
  } else {
    const defaultRobots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
${helpSitemapSrc ? `Sitemap: ${SITE_URL}/sitemap-help.xml\n` : ''}
# AI/LLM index: ${SITE_URL}/llms.txt (product directory, one llms.txt per product)
# Per-page Markdown: append .md to any page URL
`;
    fs.writeFileSync(robotsDst, defaultRobots);
    console.log('   ✓ Created default robots.txt');
  }

  const helpSitemapDst = path.join(DIST_DIR, 'sitemap-help.xml');
  if (helpSitemapSrc) {
    fs.copyFileSync(helpSitemapSrc, helpSitemapDst);
    console.log(
      `   ✓ Copied sitemap-help.xml to dist root (from ${path.relative(DIST_DIR, helpSitemapSrc)})`,
    );
  }
  console.log(`   ⏱ Completed in ${Date.now() - sectionStart}ms`);

  // ------------------------------------------------------------------
  // 5. REMOVE FLEXSEARCH INDEX (replaced by Pagefind)
  // ------------------------------------------------------------------
  console.log('\n5️⃣  Removing FlexSearch index files (replaced by Pagefind)...');
  sectionStart = Date.now();

  for (const locale of builtLocales) {
    const staticDir = path.join(DIST_DIR, locale, 'static');
    if (fs.existsSync(staticDir)) {
      const searchFiles = fs
        .readdirSync(staticDir)
        .filter((f) => f.startsWith('search_index'));
      for (const file of searchFiles) {
        fs.unlinkSync(path.join(staticDir, file));
        console.log(`   ✓ Removed ${locale}/static/${file}`);
      }
    }
  }
  console.log(`   ⏱ Completed in ${Date.now() - sectionStart}ms`);

  // ------------------------------------------------------------------
  // 5.5. PRE-PROCESS HTML FOR SEARCH (h1 weight boost + header-anchor cleanup)
  // ------------------------------------------------------------------
  console.log('\n5.5️⃣ Pre-processing HTML for search...');
  sectionStart = Date.now();

  const preProcessResults = await Promise.all(
    builtLocales.map(async (locale) => {
      const counts = await runWorker(path.join(DIST_DIR, locale), locale);
      console.log(
        `   ✓ ${locale}: ${counts.html} HTML + ${counts.md} MD files`,
      );
      warnMdResidue(locale, counts.residue);
      return counts;
    }),
  );

  const totalHtml = preProcessResults.reduce((a, b) => a + b.html, 0);
  const totalMd = preProcessResults.reduce((a, b) => a + b.md, 0);
  console.log(
    `   ✓ Total: ${totalHtml} HTML (h1 boost + anchor cleanup) + ${totalMd} MD (frontmatter injected)`,
  );
  console.log(`   ⏱ Completed in ${Date.now() - sectionStart}ms`);

  // ------------------------------------------------------------------
  // 5.6 llms.txt FAMILY (root + per-locale directories, per-product indexes)
  // ------------------------------------------------------------------
  console.log('\n5.6️⃣ Generating llms.txt family...');
  sectionStart = Date.now();
  generateLlmsFamily(builtLocales);
  console.log(`   ⏱ Completed in ${Date.now() - sectionStart}ms`);

  // ------------------------------------------------------------------
  // 6. RUN PAGEFIND INDEXING (parallel per-locale)
  // ------------------------------------------------------------------
  console.log('\n6️⃣  Running Pagefind search indexing (parallel per-locale)...');
  sectionStart = Date.now();

  const indexResults = await Promise.allSettled(
    builtLocales.map(async (locale) => {
      const localeDir = path.join(DIST_DIR, locale);
      const cmd = `pnpm exec pagefind --site "${localeDir}" --force-language ${locale} --root-selector ".rp-doc" --exclude-selectors "${EXCLUDE_SELECTORS}" --quiet`;
      const { stdout, stderr } = await execAsync(cmd, { cwd: ROOT_DIR });
      if (stdout.trim()) console.log(`   [${locale}] ${stdout.trim()}`);
      if (stderr.trim()) console.error(`   [${locale}] ${stderr.trim()}`);
      return locale;
    }),
  );

  for (const result of indexResults) {
    if (result.status === 'fulfilled') {
      console.log(`   ✓ ${result.value}: index generated`);
    } else {
      console.error(`   ✗ Pagefind indexing failed: ${result.reason}`);
    }
  }
  console.log(`   ⏱ Completed in ${Date.now() - sectionStart}ms`);

  // ------------------------------------------------------------------
  // SUMMARY
  // ------------------------------------------------------------------
  const totalTime = Date.now() - totalStartTime;
  console.log(`\n${'='.repeat(60)}`);
  console.log(`✅ POST-BUILD PROCESSING COMPLETE in ${totalTime}ms`);
  console.log('='.repeat(60));
  console.log(`Output: ${DIST_DIR}`);
  console.log(`Locales: ${builtLocales.join(', ')}`);
  console.log(`Sitemap: ${totalUrls} URLs`);
}

// ===================================================================
// UNPREFIXED REGION (none today) — served at the domain root
// ===================================================================
async function combineSingleRoot(): Promise<void> {
  const totalStartTime = Date.now();
  const locale = regionConfig.defaultLocale;
  console.log(`📦 Post-build processing (single-locale: ${locale})...\n`);

  // The build is already at the dist/ root. Sanity-check it produced HTML.
  if (
    !fs.existsSync(DIST_DIR) ||
    !fs.existsSync(
      path.join(DIST_DIR, contentSubdir(regionConfig) || 'index.html'),
    )
  ) {
    console.error(
      `❌ Expected a root build in ${DIST_DIR} (nothing at ${contentSubdir(regionConfig) || 'index.html'}).`,
    );
    process.exit(1);
  }

  // ------------------------------------------------------------------
  // 1. SITEMAP (single, no hreflang alternates)
  // ------------------------------------------------------------------
  console.log('1️⃣  Generating sitemap...');
  let sectionStart = Date.now();

  const paths = collectLocalePaths(DIST_DIR).sort();
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];
  for (const p of paths) {
    lines.push('  <url>');
    lines.push(`    <loc>${escapeXml(`${SITE_URL}${p}`)}</loc>`);
    lines.push('  </url>');
  }
  lines.push('</urlset>');
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), `${lines.join('\n')}\n`);
  console.log(`   ✓ sitemap.xml (${paths.length} URLs)`);
  console.log(`   ⏱ Completed in ${Date.now() - sectionStart}ms`);

  // ------------------------------------------------------------------
  // 2. ROBOTS.TXT
  // ------------------------------------------------------------------
  console.log('\n2️⃣  Setting up robots.txt...');
  sectionStart = Date.now();

  // Mirrors the multi-locale robots.txt: advertise the sitemap and point AI
  // agents at the llms.txt directory (written at the root by step 4.5, since
  // this region has no /<locale>/ segment).
  fs.writeFileSync(
    path.join(DIST_DIR, 'robots.txt'),
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n\n` +
      `# AI/LLM index: ${SITE_URL}/llms.txt (product directory, one llms.txt per product)\n` +
      `# Per-page Markdown: append .md to any page URL\n`,
  );
  console.log('   ✓ Created robots.txt (sitemap + llms.txt)');
  console.log(`   ⏱ Completed in ${Date.now() - sectionStart}ms`);

  // ------------------------------------------------------------------
  // 3. REMOVE FLEXSEARCH INDEX (replaced by Pagefind)
  // ------------------------------------------------------------------
  console.log('\n3️⃣  Removing FlexSearch index files (replaced by Pagefind)...');
  sectionStart = Date.now();

  const staticDir = path.join(DIST_DIR, 'static');
  if (fs.existsSync(staticDir)) {
    const searchFiles = fs
      .readdirSync(staticDir)
      .filter((f) => f.startsWith('search_index'));
    for (const file of searchFiles) {
      fs.unlinkSync(path.join(staticDir, file));
      console.log(`   ✓ Removed static/${file}`);
    }
  }
  console.log(`   ⏱ Completed in ${Date.now() - sectionStart}ms`);

  // ------------------------------------------------------------------
  // 4. PRE-PROCESS HTML FOR SEARCH
  // ------------------------------------------------------------------
  console.log('\n4️⃣  Pre-processing HTML for search...');
  sectionStart = Date.now();

  const counts = await runWorker(DIST_DIR, locale);
  console.log(`   ✓ ${counts.html} HTML + ${counts.md} MD files`);
  warnMdResidue(locale, counts.residue);
  console.log(`   ⏱ Completed in ${Date.now() - sectionStart}ms`);

  // ------------------------------------------------------------------
  // 4.5 llms.txt FAMILY (root directory, per-product indexes)
  // ------------------------------------------------------------------
  // With no /<locale>/ segment, the locale's directory is the root llms.txt:
  // it overwrites Rspress's flat dist/llms.txt and dist/llms-full.txt, and the
  // product indexes land in dist/llms/<product>/.
  console.log('\n4.5️⃣ Generating llms.txt family...');
  sectionStart = Date.now();
  generateLlmsFamily([locale]);
  console.log(`   ⏱ Completed in ${Date.now() - sectionStart}ms`);

  // ------------------------------------------------------------------
  // 5. RUN PAGEFIND INDEXING (single index at dist/pagefind)
  // ------------------------------------------------------------------
  console.log('\n5️⃣  Running Pagefind search indexing...');
  sectionStart = Date.now();

  const cmd = `pnpm exec pagefind --site "${DIST_DIR}" --force-language ${locale} --root-selector ".rp-doc" --exclude-selectors "${EXCLUDE_SELECTORS}" --quiet`;
  const { stdout, stderr } = await execAsync(cmd, { cwd: ROOT_DIR });
  if (stdout.trim()) console.log(`   ${stdout.trim()}`);
  if (stderr.trim()) console.error(`   ${stderr.trim()}`);
  console.log('   ✓ index generated');
  console.log(`   ⏱ Completed in ${Date.now() - sectionStart}ms`);

  // ------------------------------------------------------------------
  // SUMMARY
  // ------------------------------------------------------------------
  const totalTime = Date.now() - totalStartTime;
  console.log(`\n${'='.repeat(60)}`);
  console.log(`✅ POST-BUILD PROCESSING COMPLETE in ${totalTime}ms`);
  console.log('='.repeat(60));
  console.log(`Output: ${DIST_DIR} (served at root, locale ${locale})`);
  console.log(`Sitemap: ${paths.length} URLs`);
}

// -------------------------------------------------------------------
// Dispatch
// -------------------------------------------------------------------
if (regionConfig.localePrefix) {
  await combineMultiLocale();
} else {
  await combineSingleRoot();
}

// The js-yaml shipped with Mermaid must be the package's (scripts/mermaid/check-bundle.ts)
const bundleProblems = checkMermaidBundle(DIST_DIR);
for (const p of bundleProblems) console.error(`❌ ${p}`);
if (bundleProblems.length) process.exit(1);
console.log('✓ Mermaid ships with the js-yaml package');
