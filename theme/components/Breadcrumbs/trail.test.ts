import assert from 'node:assert/strict';
import { test } from 'node:test';
import { breadcrumbJsonLd } from './jsonLd';
import {
  findBreadcrumbTrail,
  navigableTrail,
  type SidebarChild,
} from './trail';

// Shape of config/sidebar/index.md once parsed: a universe with no page, a
// product with a landing page, a sub-product and two sections without one.
const G = '/guides/public-cloud/compute';
const sidebar = [
  {
    text: 'Public Cloud',
    items: [
      {
        text: 'Compute',
        link: `${G}/overview.html`,
        items: [
          {
            text: 'Instance',
            items: [
              {
                text: 'Configuration',
                items: [
                  {
                    text: 'Instance management',
                    items: [{ text: 'Hostname', link: `${G}/hostname.html` }],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
] as unknown as SidebarChild[];

test('navigableTrail keeps the linked ancestors and the page', () => {
  const trail = findBreadcrumbTrail(sidebar, `${G}/hostname`);
  assert.deepEqual(
    trail?.map((c) => c.title),
    [
      'Public Cloud',
      'Compute',
      'Instance',
      'Configuration',
      'Instance management',
      'Hostname',
    ],
  );
  assert.deepEqual(navigableTrail(trail ?? []), [
    { title: 'Compute', link: `${G}/overview.html` },
    { title: 'Hostname', link: `${G}/hostname.html` },
  ]);
});

test('a landing page ends on its own group', () => {
  const trail = navigableTrail(
    findBreadcrumbTrail(sidebar, `${G}/overview`) ?? [],
  );
  assert.deepEqual(
    trail.map((c) => c.title),
    ['Compute'],
  );
});

test('navigableTrail keeps a last crumb that has no link', () => {
  assert.deepEqual(
    navigableTrail([
      { title: 'Section', link: null },
      { title: 'Page', link: null },
    ]),
    [{ title: 'Page', link: null }],
  );
});

test('breadcrumbJsonLd is a schema.org BreadcrumbList, script-safe', () => {
  const json = breadcrumbJsonLd([
    { name: 'Documentation', url: 'https://docs.example.com/fr/' },
    { name: 'A </script> B', url: 'https://docs.example.com/fr/guides/a' },
  ]);
  assert.ok(!json.includes('</script>'));
  assert.deepEqual(JSON.parse(json), {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Documentation',
        item: 'https://docs.example.com/fr/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'A </script> B',
        item: 'https://docs.example.com/fr/guides/a',
      },
    ],
  });
});
