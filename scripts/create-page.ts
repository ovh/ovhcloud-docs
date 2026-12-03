#!/usr/bin/env npx tsx
/**
 * Page Creation CLI
 *
 * Interactive CLI to create new documentation pages with:
 * - MDX files for specified locales
 * - A sidebar line in config/sidebar/index.md (public pages)
 *
 * Usage:
 *   pnpm page:create
 */

import { checkbox, confirm, input, search, select } from '@inquirer/prompts';
import { LOCALES, type Locale } from './lib/i18n-updater.js';
import {
  createPages,
  type PageType,
  pageExists,
  type Visibility,
} from './lib/page-creator.js';
import {
  findGuidePlacements,
  insertGuide,
  listGroups,
  pagePathToRef,
  type SidebarGroupInfo,
  suggestGroups,
} from './lib/sidebar-index.js';

const LOCALE_LABELS: Record<Locale, string> = {
  fr: 'French (FR)',
  en: 'English (EN)',
  de: 'German (DE)',
  es: 'Spanish (ES)',
  it: 'Italian (IT)',
  pl: 'Polish (PL)',
  pt: 'Portuguese (PT)',
};

async function main() {
  console.log('\n📄 Page Creation CLI\n');

  // 1. Page path
  const pagePath = await input({
    message: 'Page path (without locale prefix):',
    default: 'guides/',
    validate: (value) => {
      if (!value.startsWith('guides/')) {
        return 'Path must start with "guides/"';
      }
      if (value.endsWith('/')) {
        return 'Path should not end with "/"';
      }
      if (value.includes('//')) {
        return 'Path should not contain "//"';
      }
      return true;
    },
  });

  // Check if page already exists
  const existingLocales = pageExists(pagePath);
  if (existingLocales.length > 0) {
    console.log(`\n⚠️  Page already exists in: ${existingLocales.join(', ')}`);
    const shouldContinue = await confirm({
      message: 'Continue anyway? (will skip existing locales)',
      default: false,
    });
    if (!shouldContinue) {
      console.log('Aborted.');
      process.exit(0);
    }
  }

  // 2. Page type
  const pageType = await select<PageType>({
    message: 'Page type:',
    choices: [
      { value: 'doc', name: 'doc (default - regular documentation page)' },
      {
        value: 'overview',
        name: 'overview (landing/index page with OverviewLayout)',
      },
    ],
    default: 'doc',
  });

  // 3. Visibility
  const visibility = await select<Visibility>({
    message: 'Visibility:',
    choices: [
      { value: 'public', name: 'public (added to sidebar)' },
      { value: 'hidden', name: 'hidden (prefixed with _, not in sidebar)' },
    ],
    default: 'public',
  });

  // 4. Locales to create
  const selectedLocales = await checkbox<Locale>({
    message: 'Locales to create:',
    choices: LOCALES.map((locale) => ({
      value: locale,
      name: LOCALE_LABELS[locale],
      checked: !existingLocales.includes(locale),
    })),
  });

  if (selectedLocales.length === 0) {
    console.log('No locales selected. Aborted.');
    process.exit(0);
  }

  // 5. Titles per locale
  console.log(
    '\n📝 Enter titles for each locale (press Enter to use FR title as fallback):\n',
  );

  const titles: Partial<Record<Locale, string>> = {};

  // Always ask for FR first as it's the primary locale
  titles.fr = await input({
    message: `Title (FR):`,
    validate: (value) => (value.length > 0 ? true : 'Title is required'),
  });

  // Ask for other selected locales
  for (const locale of selectedLocales) {
    if (locale === 'fr') continue;

    const title = await input({
      message: `Title (${locale.toUpperCase()}):`,
      default: titles.fr,
    });
    titles[locale] = title;
  }

  // 6. Descriptions per locale
  console.log('\n📝 Enter descriptions:\n');

  const descriptions: Partial<Record<Locale, string>> = {};

  descriptions.fr = await input({
    message: `Description (FR):`,
    default: '',
  });

  for (const locale of selectedLocales) {
    if (locale === 'fr') continue;

    const description = await input({
      message: `Description (${locale.toUpperCase()}):`,
      default: descriptions.fr,
    });
    descriptions[locale] = description;
  }

  // 7. Sidebar placement (only for public pages)
  const ref = pagePathToRef(pagePath);
  let sidebarGroup: SidebarGroupInfo | null = null;
  // The index.md label is a fallback only: the sidebar shows each locale's
  // frontmatter title. Labels there are written in English.
  const sidebarLabel = titles.en || titles.fr;

  if (visibility === 'public') {
    const already = findGuidePlacements(ref);
    if (already.length > 0) {
      console.log('\n📂 Already listed in config/sidebar/index.md:');
      for (const p of already) {
        console.log(`   - line ${p.lineNo + 1}: ${p.trail}`);
      }
      console.log('   No sidebar line will be added.');
    } else {
      const suggested = suggestGroups(ref);
      const OTHER = -1;
      const SKIP = -2;
      let choice = OTHER;

      if (suggested.length > 0) {
        choice = await select<number>({
          message: 'Sidebar section (from guides in the same folder):',
          choices: [
            ...suggested.map((g) => ({ value: g.lineNo, name: g.trail })),
            { value: OTHER, name: 'Another section…' },
            { value: SKIP, name: 'Do not add to the sidebar' },
          ],
        });
      } else {
        console.log(
          '\n⚠️  No sidebar section holds guides from this folder yet.',
        );
      }

      const groups = listGroups();
      if (choice === OTHER) {
        choice = await search<number>({
          message: 'Sidebar section (type to filter):',
          source: (term) => {
            const t = (term ?? '').toLowerCase();
            return groups
              .filter((g) => g.trail.toLowerCase().includes(t))
              .map((g) => ({ value: g.lineNo, name: g.trail }));
          },
        });
      }
      sidebarGroup = groups.find((g) => g.lineNo === choice) ?? null;
    }
  }

  // Summary and confirmation
  console.log(`\n${'='.repeat(50)}`);
  console.log('📋 Summary\n');
  console.log(`  Path:       ${pagePath}`);
  console.log(`  Type:       ${pageType}`);
  console.log(`  Visibility: ${visibility}`);
  console.log(`  Locales:    ${selectedLocales.join(', ')}`);
  console.log(`  Title (FR): ${titles.fr}`);
  if (sidebarGroup) {
    console.log(`  Sidebar:    ${sidebarGroup.trail}`);
    console.log(`              + [${sidebarLabel}](${ref})`);
  }
  console.log(`\n${'='.repeat(50)}`);

  const shouldProceed = await confirm({
    message: 'Create page?',
    default: true,
  });

  if (!shouldProceed) {
    console.log('Aborted.');
    process.exit(0);
  }

  // Execute creation
  console.log('\n🚀 Creating page...\n');

  try {
    // 1. Create MDX files
    console.log('  Creating MDX files...');
    const { created, skipped } = createPages({
      pagePath,
      pageType,
      visibility,
      titles,
      descriptions,
      locales: selectedLocales,
    });

    for (const file of created) {
      console.log(`    ✓ ${file}`);
    }
    for (const file of skipped) {
      console.log(`    ⊘ ${file} (skipped - already exists)`);
    }

    // 2. Add the sidebar line (only for public pages)
    if (sidebarGroup) {
      console.log('\n  Updating the sidebar...');
      const line = insertGuide(sidebarGroup.lineNo, sidebarLabel, ref);
      console.log(`    ✓ Added to config/sidebar/index.md (line ${line})`);
    }

    console.log('\n✅ Page created successfully!\n');

    // Suggest next steps
    console.log('Next steps:');
    console.log(`  1. Edit the MDX files to add content`);
    console.log(`  2. Run "pnpm sidebar:validate" to verify links`);
    console.log(`  3. Run "pnpm dev" to preview the page`);
    console.log('');
  } catch (error) {
    console.error('\n❌ Error creating page:', error);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
