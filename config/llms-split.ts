import type { RemarkSplitMdxOptions } from '@rspress/core/dist/node/ssg-md/remarkSplitMdx.js';

/**
 * Options of Rspress's `remarkSplitMdx` (`llms.remarkSplitMdxOptions` in
 * rspress.config.build.ts), the step that prepares each page for its `.md`
 * export.
 *
 * Since Rspress 2.2 every JSX element of a page is rendered through React for
 * the `.md`, HTML tags included, and `react-render-to-markdown` writes `<br>`
 * as a bare line break even in a table cell, which ends the table there, and
 * `<sup>` / `<sub>` as their text alone (`Non<sup>1</sup>` → `Non1`). An
 * excluded element is copied as written instead, as Rspress 2.0 did.
 *
 * The source of a rule only filters imported components: an HTML tag has no
 * import, so it matches whatever the rule's source.
 *
 * Test: scripts/test-split-mdx.ts (part of `pnpm llms:test`).
 */
export const remarkSplitMdxOptions: RemarkSplitMdxOptions = {
  excludes: [[['br', 'sup', 'sub'], '']],
};
