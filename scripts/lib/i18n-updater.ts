/**
 * Locales handled by the page:create and page:delete CLIs.
 *
 * Sidebar labels no longer go through i18n.json here: a guide's sidebar label
 * is its frontmatter title, and the group keys (sidebar.gen.*) are seeded by
 * `pnpm sidebar:sync-i18n`.
 */

export const LOCALES = ['fr', 'en', 'de', 'es', 'it', 'pl', 'pt'] as const;
export type Locale = (typeof LOCALES)[number];
