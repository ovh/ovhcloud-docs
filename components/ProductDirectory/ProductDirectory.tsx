import { usePageData, useSidebarDynamic } from '@rspress/core/runtime';
import { CategoryColumns } from '../CategoryColumns/CategoryColumns';
import {
  buildDirectory,
  findLandingGroup,
  type SidebarChild,
  selectSections,
} from './tree';

interface ProductDirectoryProps {
  /**
   * List only this section of the product, named by the end of its ref in
   * config/sidebar/index.md (`admin-guides` for `…-opcp-admin-guides`). Its
   * sub-sections become the categories. For a landing page that splits its
   * guides under headings of its own.
   */
  only?: string;
  /** List the product without these sections (same naming as `only`). */
  except?: string[];
}

/**
 * Every guide of the product a landing page opens, read from the sidebar.
 *
 * Put `<ProductDirectory />` in a `pageType: landing` page that a sidebar group
 * points to with `{landing=<slug>}`. The list follows config/sidebar/index.md:
 * no guide list to maintain by hand, nothing to regenerate when a guide is
 * added, and each locale shows its own titles. Rendered through
 * <CategoryColumns>, so the `.md` export (llms) gets the same headings and link
 * lists as a hand-written directory.
 *
 * `only` / `except` split the list into several blocks on the same page.
 * Renders nothing when no sidebar group links to the page, or when `only`
 * names no section.
 */
export function ProductDirectory({ only, except }: ProductDirectoryProps = {}) {
  const { page } = usePageData();
  const [sidebarData] = useSidebarDynamic();
  const items = (sidebarData ?? []) as unknown as SidebarChild[];
  const landing = findLandingGroup(items, page.routePath);
  const group = landing && selectSections(landing, { only, except });
  if (!group) return null;
  return (
    <CategoryColumns
      categories={buildDirectory(group, page.routePath)}
      layout="flow"
    />
  );
}

export default ProductDirectory;
