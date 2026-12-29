/**
 * Build the per-locale llms.txt model: universe → product → section → page,
 * from the parsed sidebar tree (config/sidebar/index.md) and the built `.md`
 * files in `dist/<locale>/` (whose frontmatter scripts/preprocess-html-worker.ts
 * has already injected).
 *
 * Page-level rules applied here, once, for every file rendered from the model:
 *   - excluded entirely: `internal/` routes and pages whose source frontmatter
 *     carries a robots `noindex` (authoring aids, not reader content);
 *   - listed but kept out of the *full* files: navigational page types
 *     (config/navigational-page-types.ts) — card grids with no prose;
 *   - language fallbacks (a locale's `.mdx` symlinked to another locale's
 *     source): listed with a link to the real locale's `.md` and tagged with
 *     that locale. They stay in the product full files (a product's bundle
 *     must be complete even when untranslated) but not in the locale-wide
 *     one, where they would duplicate the real locale's bundle.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import YAML from 'yaml';
import { isNavigationalPageType } from '../../../config/navigational-page-types';

/** Minimal shape of the nodes returned by `parseIndexMd`. */
export interface SidebarNode {
  text?: string; // i18n key (sidebar.gen.*) on groups, title on leaves
  link?: string; // /guides/… on leaves (and on groups with a landing page)
  items?: SidebarNode[];
  /** `false` on a `{canonical=false}` placement (a copy, not the page's home). */
  canonical?: boolean;
}

export interface LlmsPage {
  /** Route relative to the locale root, no extension: `guides/foo/bar`. */
  route: string;
  title: string;
  description?: string;
  /** Absolute URL of the Markdown version linked from the indexes. */
  mdUrl: string;
  /** Locale the content is actually written in (≠ locale for fallbacks). */
  contentLocale: string;
  fallback: boolean;
  /** Navigational page type: listed, but no body in the full files. */
  navigational: boolean;
  /** Built `.md` file in this locale's dist. */
  mdPath: string;
}

export interface LlmsGroup {
  title: string;
  pages: LlmsPage[];
  groups: LlmsGroup[];
  /**
   * Set when this group is a nested product with its own index: the parent
   * links to that index instead of listing (and bundling) its pages.
   */
  product?: LlmsProduct;
}

export interface LlmsProduct {
  slug: string;
  title: string;
  description?: string;
  /** Pages directly under the product (landing first), then its sections. */
  root: LlmsGroup;
  /** Products nested in this one that have their own index. */
  children: LlmsProduct[];
}

export interface LlmsUniverse {
  title: string;
  products: LlmsProduct[];
}

/** Where a page sits, as written into its `.md` (see ./page-context.ts). */
export interface LlmsPageContext {
  /**
   * Universe, then every `products/` group down to the page, as localized
   * labels. Sections are left out: they group guides, they name nothing.
   */
  path: string[];
  /** Product whose `/llms/<slug>/` index lists the page. */
  product: LlmsProduct;
  page: LlmsPage;
}

export interface LlmsLocaleModel {
  locale: string;
  universes: LlmsUniverse[];
  /** Built pages reachable from no sidebar entry (orphans), or null. */
  others: LlmsProduct | null;
  /**
   * Home placement of every page in a product: the first placement not
   * flagged `{canonical=false}`, else the first. Orphans have none.
   */
  context: Map<string, LlmsPageContext>;
}

export interface BuildModelOptions {
  locale: string;
  tree: SidebarNode[];
  /** Resolve a `sidebar.gen.*` key to its label in `locale`. */
  label: (key: string) => string;
  /** This locale's build output: `dist/<locale>` or, unprefixed, `dist`. */
  localeDist: string;
  docsDir: string;
  /** Public URL of a locale's root, no trailing slash (see ./index.ts). */
  urlBaseFor: (locale: string) => string;
  builtLocales: readonly string[];
  /** Localized title of the orphan pseudo-product. */
  othersTitle: string;
  /**
   * i18n keys of the sidebar's `products/` groups (`parseIndexMd().productKeys`).
   * A product nested in another one becomes a product of its own when it has
   * its own landing page or overview. Without the set, nested products stay
   * sections of their top-level product.
   */
  productKeys?: ReadonlySet<string>;
}

const SKIP_DIRS = new Set(['pagefind', 'public', 'images', 'static', 'llms']);
const FRONTMATTER_RE = /^---\s*\n([\s\S]*?)\n---\s*\n?/;

export function parseFrontmatter(content: string): {
  data: Record<string, unknown>;
  raw: string;
  body: string;
} {
  const m = content.match(FRONTMATTER_RE);
  if (!m) return { data: {}, raw: '', body: content };
  let data: Record<string, unknown> = {};
  try {
    data = (YAML.parse(m[1]) as Record<string, unknown>) ?? {};
  } catch {
    // Malformed frontmatter: keep the page, without metadata.
  }
  return { data, raw: m[1], body: content.slice(m[0].length) };
}

/** `bareMetalCloudDedicatedServers` → `bare-metal-cloud-dedicated-servers`. */
export function keyToSlug(key: string): string {
  return key
    .replace(/^sidebar\.gen\./, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function oneLine(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const s = value.replace(/\s+/g, ' ').trim();
  return s || undefined;
}

export function buildLocaleModel(opts: BuildModelOptions): LlmsLocaleModel {
  const { locale, localeDist, docsDir, urlBaseFor, builtLocales } = opts;
  const cache = new Map<string, LlmsPage | null>();

  function resolvePage(route: string): LlmsPage | null {
    const cached = cache.get(route);
    if (cached !== undefined) return cached;
    const page = computePage(route);
    cache.set(route, page);
    return page;
  }

  function computePage(route: string): LlmsPage | null {
    const base = route.split('/').pop() ?? '';
    // Home, 404, authoring aids, and `_`-prefixed partials (imported, never
    // meant to be read on their own).
    if (
      route === 'index' ||
      route === '404' ||
      route.startsWith('internal/') ||
      base.startsWith('_')
    )
      return null;
    const mdPath = path.join(localeDist, `${route}.md`);
    if (!fs.existsSync(mdPath)) return null;

    // Source frontmatter: exclusion flags + page type. readFileSync follows
    // symlinks, so a fallback reads its real source.
    const srcPath = path.join(docsDir, locale, `${route}.mdx`);
    let srcData: Record<string, unknown> = {};
    let contentLocale = locale;
    let contentRoute = route;
    if (fs.existsSync(srcPath)) {
      srcData = parseFrontmatter(fs.readFileSync(srcPath, 'utf-8')).data;
      if (fs.lstatSync(srcPath).isSymbolicLink()) {
        // Resolve both sides: docsDir may itself sit under a symlink (macOS
        // tmpdir is /var → /private/var), which would yield `../…` here.
        const real = path.relative(
          fs.realpathSync(docsDir),
          fs.realpathSync(srcPath),
        );
        const [realLocale, ...rest] = real.split(path.sep);
        if (realLocale && realLocale !== locale && rest.length > 0) {
          contentLocale = realLocale;
          contentRoute = rest.join('/').replace(/\.mdx$/, '');
        }
      }
    }
    if (JSON.stringify(srcData.head ?? '').includes('noindex')) return null;

    const md = parseFrontmatter(fs.readFileSync(mdPath, 'utf-8')).data;
    const title =
      oneLine(md.title) ?? oneLine(srcData.title) ?? route.split('/').pop();
    const fallback = contentLocale !== locale;
    // Point a fallback at the real locale's `.md` when that locale is part of
    // this deployment; otherwise keep the local copy.
    const linkToReal = fallback && builtLocales.includes(contentLocale);
    const mdUrl = linkToReal
      ? `${urlBaseFor(contentLocale)}/${contentRoute}.md`
      : `${urlBaseFor(locale)}/${route}.md`;

    return {
      route,
      title: title ?? route,
      description: oneLine(md.description) ?? oneLine(srcData.description),
      mdUrl,
      contentLocale,
      fallback,
      navigational: isNavigationalPageType(srcData.pageType),
      mdPath,
    };
  }

  const linkToRoute = (link: string) =>
    link.replace(/^\//, '').replace(/\.html$/, '');

  const seen = new Set<string>();
  const productKeys = opts.productKeys ?? new Set<string>();

  // Placement of each page, recorded while the products are built. The
  // product object is filled in after its pages (its slug is assigned last,
  // to keep the slug order, and so the public llms URLs, unchanged).
  type Placement = {
    page: LlmsPage;
    path: string[];
    holder: { product?: LlmsProduct };
    canonical: boolean;
  };
  const placements = new Map<string, Placement[]>();
  function place(page: LlmsPage, scope: Scope, node: SidebarNode) {
    const list = placements.get(page.route) ?? [];
    list.push({
      page,
      path: scope.path,
      holder: scope.holder,
      canonical: node.canonical !== false,
    });
    placements.set(page.route, list);
  }
  type Scope = { path: string[]; holder: { product?: LlmsProduct } };
  const nestedByKey = new Map<string, LlmsProduct>();

  /** A nested product gets its own index when it has a landing or overview. */
  function hasOwnIndex(node: SidebarNode): boolean {
    if (!node.items || !node.text || !productKeys.has(node.text)) return false;
    return (
      Boolean(node.link) ||
      node.items.some(
        (c) => !c.items && c.link && linkToRoute(c.link).endsWith('/overview'),
      )
    );
  }

  function buildProduct(
    node: SidebarNode,
    parentPath: string[],
  ): LlmsProduct | null {
    const title = opts.label(node.text ?? '');
    const children: LlmsProduct[] = [];
    const scope: Scope = { path: [...parentPath, title], holder: {} };
    const root = buildGroup(title, node, children, scope);
    if (root.pages.length === 0 && root.groups.length === 0) return null;
    const product: LlmsProduct = {
      slug: uniqueSlug(keyToSlug(node.text ?? title)),
      title,
      description:
        productDescription(node, root) ?? childrenDescription(children),
      root,
      children,
    };
    scope.holder.product = product;
    return product;
  }

  /**
   * A product whose landing or overview moved into a nested product (Managed
   * VMware > Managed VMware vSphere) has no description of its own: name what
   * it groups instead, so the directory line still says something.
   */
  function childrenDescription(children: LlmsProduct[]): string | undefined {
    return children.length > 0
      ? `${children.map((c) => c.title).join(', ')}.`
      : undefined;
  }

  function buildGroup(
    title: string,
    node: SidebarNode,
    children: LlmsProduct[],
    scope: Scope,
  ): LlmsGroup {
    const group: LlmsGroup = { title, pages: [], groups: [] };
    // A group with a landing page lists it first.
    if (node.items && node.link) {
      const page = resolvePage(linkToRoute(node.link));
      if (page) {
        group.pages.push(page);
        seen.add(page.route);
        place(page, scope, node);
      }
    }
    for (const child of node.items ?? []) {
      if (child.items && hasOwnIndex(child)) {
        // The same product can sit under two parents (US: Network under Bare
        // Metal Cloud and Hosted Private Cloud): build its index once, and let
        // the second parent link to it rather than emit a `-2` copy.
        const key = child.text ?? '';
        const known = nestedByKey.get(key);
        const nested = known ?? buildProduct(child, scope.path);
        if (nested && !known) nestedByKey.set(key, nested);
        if (nested) {
          if (!known) children.push(nested);
          group.groups.push({
            title: nested.title,
            pages: [],
            groups: [],
            product: nested,
          });
        }
      } else if (child.items) {
        const label = opts.label(child.text ?? '');
        // A `products/` group without an index of its own is still a product
        // name worth giving (Compute > Instance); a section is not.
        const subScope =
          child.text && productKeys.has(child.text)
            ? { ...scope, path: [...scope.path, label] }
            : scope;
        const sub = buildGroup(label, child, children, subScope);
        if (sub.pages.length > 0 || sub.groups.length > 0)
          group.groups.push(sub);
      } else if (child.link) {
        const page = resolvePage(linkToRoute(child.link));
        if (page) {
          group.pages.push(page);
          seen.add(page.route);
          place(page, scope, child);
        }
      }
    }
    return group;
  }

  function productDescription(
    node: SidebarNode,
    root: LlmsGroup,
  ): string | undefined {
    if (node.link) {
      const landing = resolvePage(linkToRoute(node.link));
      if (landing?.description) return landing.description;
    }
    // Fallback: the product's overview leaf, when it has a description.
    const overview = [...root.pages, ...root.groups.flatMap((g) => g.pages)]
      .filter((p) => p.route.endsWith('/overview'))
      .at(0);
    return overview?.description;
  }

  const usedSlugs = new Set<string>();
  function uniqueSlug(base: string): string {
    let slug = base || 'product';
    for (let i = 2; usedSlugs.has(slug); i++) slug = `${base}-${i}`;
    usedSlugs.add(slug);
    return slug;
  }

  const universes: LlmsUniverse[] = [];
  for (const uNode of opts.tree) {
    const universe: LlmsUniverse = {
      title: opts.label(uNode.text ?? ''),
      products: [],
    };
    const loose: SidebarNode[] = [];
    for (const pNode of uNode.items ?? []) {
      if (!pNode.items) {
        loose.push(pNode);
        continue;
      }
      const product = buildProduct(pNode, [universe.title]);
      if (product) universe.products.push(product);
    }
    // Guides hanging directly off a universe become a product of their own.
    if (loose.length > 0) {
      const scope: Scope = { path: [universe.title], holder: {} };
      const root = buildGroup(universe.title, { items: loose }, [], scope);
      if (root.pages.length > 0) {
        const product: LlmsProduct = {
          slug: uniqueSlug(keyToSlug(uNode.text ?? universe.title)),
          title: universe.title,
          root,
          children: [],
        };
        scope.holder.product = product;
        universe.products.unshift(product);
      }
    }
    if (universe.products.length > 0) universes.push(universe);
  }

  // Orphans: built pages that no sidebar entry reaches.
  const orphanPages: LlmsPage[] = [];
  for (const route of listMdRoutes(localeDist).sort()) {
    if (seen.has(route)) continue;
    const page = resolvePage(route);
    if (page) orphanPages.push(page);
  }
  const others: LlmsProduct | null =
    orphanPages.length > 0
      ? {
          slug: uniqueSlug('other'),
          title: opts.othersTitle,
          root: { title: opts.othersTitle, pages: orphanPages, groups: [] },
          children: [],
        }
      : null;

  const context = new Map<string, LlmsPageContext>();
  for (const [route, list] of placements) {
    const home =
      list.find((p) => p.canonical && p.holder.product) ??
      list.find((p) => p.holder.product);
    if (home?.holder.product)
      context.set(route, {
        path: home.path,
        product: home.holder.product,
        page: home.page,
      });
  }

  return { locale, universes, others, context };
}

/** Every `.md` route under a locale's dist, relative, without extension. */
function listMdRoutes(dir: string, rel = ''): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (rel === '' && SKIP_DIRS.has(entry.name)) continue;
      out.push(
        ...listMdRoutes(path.join(dir, entry.name), `${rel}${entry.name}/`),
      );
    } else if (entry.name.endsWith('.md')) {
      out.push(`${rel}${entry.name.slice(0, -3)}`);
    }
  }
  return out;
}

/** All pages of a product, depth-first in sidebar order. */
export function productPages(product: LlmsProduct): LlmsPage[] {
  const out: LlmsPage[] = [];
  const walk = (g: LlmsGroup) => {
    out.push(...g.pages);
    for (const sub of g.groups) walk(sub);
  };
  walk(product.root);
  return out;
}

/**
 * Pages of a product's full text, once each, without navigational ones: its
 * own pages and, in place, those of its nested products. A parent keeps the
 * full text it had before its products were nested (Domains > DNS): readers
 * fetch /llms/<parent>/llms-full.txt by URL, and a parent whose guides all
 * moved down would otherwise lose it.
 */
export function fullPages(product: LlmsProduct): LlmsPage[] {
  const out: LlmsPage[] = [];
  const walk = (g: LlmsGroup) => {
    out.push(...g.pages);
    for (const sub of g.groups) walk(sub.product ? sub.product.root : sub);
  };
  walk(product.root);
  return [
    ...new Map(
      out.filter((p) => !p.navigational).map((p) => [p.route, p]),
    ).values(),
  ];
}

/** A product followed by its nested products, depth-first. */
function withChildren(product: LlmsProduct): LlmsProduct[] {
  return [product, ...product.children.flatMap(withChildren)];
}

/** Every product that gets its own index, nested ones included. */
export function allProducts(model: LlmsLocaleModel): LlmsProduct[] {
  const products = model.universes.flatMap((u) =>
    u.products.flatMap(withChildren),
  );
  return model.others ? [...products, model.others] : products;
}
