#!/usr/bin/env npx tsx
/**
 * Page Deletion CLI
 *
 * Interactive CLI to delete documentation pages:
 * - MDX files from specified locales
 * - Its placements in the sidebar (config/sidebar/index.md)
 *
 * Usage:
 *   pnpm page:delete
 */

import { checkbox, confirm, input } from '@inquirer/prompts';
import type { Locale } from './lib/i18n-updater.js';
import {
  deletePages,
  findExistingPages,
  getRelativePath,
} from './lib/page-deleter.js';
import {
  findGuidePlacements,
  findLandingUses,
  pagePathToRef,
  removeGuidePlacements,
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
  console.log('\n🗑️  Page Deletion CLI\n');

  // 1. Page path
  const pagePath = await input({
    message: 'Page path to delete (without locale prefix):',
    default: 'guides/',
    validate: (value) => {
      if (!value.startsWith('guides/')) {
        return 'Path must start with "guides/"';
      }
      if (value.endsWith('/')) {
        return 'Path should not end with "/"';
      }
      return true;
    },
  });

  // Find existing pages
  const existingPages = findExistingPages(pagePath);

  if (existingPages.length === 0) {
    console.log('\n❌ No pages found at this path.');
    console.log('   Make sure the path is correct (without .mdx extension).');
    process.exit(1);
  }

  console.log(`\n📁 Found ${existingPages.length} locale(s):`);
  for (const page of existingPages) {
    const hiddenLabel = page.isHidden ? ' (hidden)' : '';
    console.log(
      `   - ${page.locale}${hiddenLabel}: ${getRelativePath(page.filePath)}`,
    );
  }

  // Find the page in the sidebar
  const ref = pagePathToRef(pagePath);
  const placements = findGuidePlacements(ref);
  if (placements.length > 0) {
    console.log(`\n📑 Listed in config/sidebar/index.md:`);
    for (const p of placements) {
      console.log(`   - line ${p.lineNo + 1}: ${p.trail}`);
    }
  } else {
    console.log(
      '\n📑 Not listed in config/sidebar/index.md (hidden or not linked)',
    );
  }

  // A group whose landing page this is would be left pointing at nothing.
  const landingUses = findLandingUses(ref);
  if (landingUses.length > 0) {
    console.log('\n⚠️  This page is the landing page of:');
    for (const l of landingUses) {
      console.log(`   - line ${l.lineNo + 1}: ${l.trail}`);
    }
    console.log(
      '   The {landing=…} marker is not removed: edit config/sidebar/index.md by hand.',
    );
  }

  // 2. Select locales to delete
  const localesToDelete = await checkbox<Locale>({
    message: 'Select locales to delete:',
    choices: existingPages.map((page) => ({
      value: page.locale,
      name: `${LOCALE_LABELS[page.locale]}${page.isHidden ? ' (hidden)' : ''}`,
      checked: true,
    })),
  });

  if (localesToDelete.length === 0) {
    console.log('No locales selected. Aborted.');
    process.exit(0);
  }

  // 3. Ask about the sidebar
  let deleteSidebar = false;

  if (placements.length > 0) {
    const deleteAll = localesToDelete.length === existingPages.length;

    if (deleteAll) {
      deleteSidebar = await confirm({
        message: `Remove the ${placements.length} sidebar line(s) from config/sidebar/index.md?`,
        default: true,
      });
    } else {
      console.log('\n⚠️  Not deleting all locales - the sidebar is kept.');
    }
  }

  // Summary and confirmation
  console.log(`\n${'='.repeat(50)}`);
  console.log('📋 Deletion Summary\n');
  console.log(`  Path:    ${pagePath}`);
  console.log(`  Locales: ${localesToDelete.join(', ')}`);
  console.log(
    `  Sidebar: ${deleteSidebar ? 'Will be removed' : 'Will be kept'}`,
  );
  console.log(`\n${'='.repeat(50)}`);

  const shouldProceed = await confirm({
    message: '⚠️  This action cannot be undone. Proceed with deletion?',
    default: false,
  });

  if (!shouldProceed) {
    console.log('Aborted.');
    process.exit(0);
  }

  // Execute deletion
  console.log('\n🗑️  Deleting...\n');

  try {
    // 1. Delete MDX files
    console.log('  Deleting MDX files...');
    const { deleted, notFound } = deletePages(pagePath, localesToDelete);

    for (const file of deleted) {
      console.log(`    ✓ ${getRelativePath(file)}`);
    }
    for (const locale of notFound) {
      console.log(`    ⊘ ${locale} (not found)`);
    }

    // 2. Remove the sidebar lines
    if (deleteSidebar) {
      console.log('\n  Updating the sidebar...');
      const removed = removeGuidePlacements(ref);
      console.log(
        `    ✓ Removed ${removed} line(s) from config/sidebar/index.md`,
      );
    }

    console.log('\n✅ Deletion completed!\n');

    // Suggest next steps
    if (deleteSidebar) {
      console.log('Next steps:');
      console.log(`  1. Run "pnpm sidebar:validate" to verify no broken links`);
      console.log(`  2. Commit the changes`);
      console.log('');
    }
  } catch (error) {
    console.error('\n❌ Error during deletion:', error);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
