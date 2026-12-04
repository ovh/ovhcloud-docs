/**
 * schema.org BreadcrumbList for the visible breadcrumb.
 *
 * Built from the SAME crumbs the reader sees, so the structured data and the
 * page never disagree. Google requires an `item` URL on every ListItem but
 * the last; ./trail.ts `navigableTrail` already keeps only crumbs that have
 * one, and the current page gets its own URL so the list is complete.
 *
 * Pure module: no runtime import, so a script or test can load it with tsx.
 */

export type JsonLdCrumb = { name: string; url: string };

export function breadcrumbJsonLd(crumbs: JsonLdCrumb[]): string {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
  // `<` escaped so a label can never close the <script> element.
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
