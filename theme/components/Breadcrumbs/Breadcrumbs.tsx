import {
  useI18n,
  usePageData,
  useSidebarDynamic,
  withBase,
} from '@rspress/core/runtime';
import { Link } from '@rspress/core/theme-original';
import { breadcrumbJsonLd } from './jsonLd';
import {
  type Crumb,
  findBreadcrumbTrail,
  navigableTrail,
  normalizePath,
  type SidebarChild,
} from './trail';
import './Breadcrumbs.css';

// Build-time define (rspress.config*.ts `source.define`), as in SEOHead: the
// region's own origin, so the US site's structured data points at the US site.
declare const __SITE_URL__: string | undefined;
const SITE_URL =
  typeof __SITE_URL__ !== 'undefined'
    ? __SITE_URL__
    : 'https://docs.ovhcloud.com';

/** Absolute public URL of an internal link (`withBase` adds `/<locale>`). */
const absoluteUrl = (link: string) =>
  `${SITE_URL}${withBase(normalizePath(link) || '/')}`;

export default function Breadcrumbs() {
  const { page } = usePageData();
  const [sidebarData] = useSidebarDynamic();
  const t = useI18n<Record<string, string>>();
  const routePath = page.routePath;
  const segments = routePath.split('/').filter(Boolean);

  if (segments.length === 0) return null;

  // useSidebarDynamic() returns the already-resolved items array for the
  // current route's locale — not a keyed `{prefix: items}` object. Sidebar
  // links carry both the locale prefix and a `.html` suffix; the walker
  // normalises both sides before comparing (see normalizePath).
  const items = (sidebarData ?? []) as unknown as SidebarChild[];

  // Only crumbs with a page of their own (see navigableTrail). A page missing
  // from this locale's sidebar (orphan, FR-only guide under /en) gets the home
  // link and its own title, never URL segments dressed up as labels.
  const trail = findBreadcrumbTrail(items, routePath);
  const crumbs: Crumb[] = [
    { title: t('nav.documentation'), link: '/' },
    ...(trail
      ? navigableTrail(trail)
      : [{ title: page.title ?? '', link: null }]),
  ];

  const jsonLd = breadcrumbJsonLd(
    crumbs.map((crumb, index) => ({
      name: crumb.title,
      url: absoluteUrl(
        index === crumbs.length - 1 ? routePath : (crumb.link ?? routePath),
      ),
    })),
  );

  // Keyed on the route so each client-side navigation mounts a fresh trail
  // rather than patching the previous one: Firefox 160 sometimes stops
  // painting the patched last crumb (see theme/components/PrevNextPage).
  return (
    <nav
      aria-label="Breadcrumb"
      className="rspress-breadcrumbs"
      key={routePath}
    >
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD built from our own sidebar labels, `<` escaped in breadcrumbJsonLd
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <ol>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          const key = `${crumb.link ?? 'no-link'}-${index}`;

          return (
            <li key={key} className="breadcrumb-item">
              {isLast || !crumb.link ? (
                <span>{crumb.title}</span>
              ) : (
                <Link href={crumb.link}>{crumb.title}</Link>
              )}
              {!isLast && (
                <span aria-hidden="true" className="breadcrumb-separator">
                  ›
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
