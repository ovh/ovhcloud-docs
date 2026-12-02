import { hubHomeHref, playgroundHref } from '../Api/hubLinks';
import { regionsForPath } from '../Api/productRegions';
import type { Region } from '../Api/RegionContext';
import {
  BRANDS_DEFAULT,
  type Brand,
  SYS_REGIONS_DEFAULT,
  type SysProvider,
  type SysRegion,
  sysEndpoint,
  sysHref,
  sysKeysForProviders,
} from '../Api/sysBrand';
import { ManagerLink } from '../ManagerLink/ManagerLink';

interface ApiLinkProps {
  /**
   * API section of the route (e.g. "/me", "/dedicated/server"): narrows the
   * offered zones to the product's, like <Api>, and opens that section in the
   * Kimsufi/So you Start consoles. The Developers hub has no page per API
   * section: on an OVHcloud-only link without `route`, it links the hub's
   * home page (dev-warned).
   */
  section?: string;
  /**
   * API route of one operation (e.g. "/me/api/logs/self"), with `method`:
   * the link opens the hub's playground on that call.
   */
  route?: string;
  /** HTTP method of the operation (GET / POST / PUT / DELETE), default "GET" */
  method?: string;
  /** Link text */
  children: React.ReactNode;
  /**
   * Brands to offer, as a list (default `['ovh']`) — same shape as
   * `regions`. `'ovh'` is the standard OVHcloud API console; `'ks'`/`'sys'`
   * are the Kimsufi/So you Start consoles (independently selectable, so
   * `['ks']`, `['sys']`, `['ks', 'sys']` or any mix with `'ovh'` all work).
   */
  brands?: Brand[];
  /** API version the route belongs to, like <Api>'s `version` (default "v1") */
  version?: string;
  /** Override available regions (default: derived from route/section for `ovh`, else both eu and ca) */
  regions?: Region[];
}

/**
 * Zone-aware inline link to the OVHcloud API (or, via `brands`, the Kimsufi /
 * So you Start API consoles), following the reader's commercial zone the
 * same way <ManagerLink> does for the Control Panel.
 *
 * Two levels, by props (with the default `brands={['ovh']}`), on the zone's
 * Developers hub (`https://developers.{eu|ca}.ovhcloud.com/`):
 * - no props: the hub's home page, for references to the OVHcloud API as a
 *   whole
 * - `route` + `method`: the hub's playground on that call (same URL the <Api>
 *   component builds), rendered as a normal inline link with author-chosen
 *   text instead of an endpoint pill — for tables and prose where a pill
 *   doesn't fit.
 *
 * `brands` also takes `'ks'`/`'sys'` (Kimsufi / So you Start), independently
 * selectable and combinable with `'ovh'` — same endpoints as <Api>'s
 * `brands` prop; `route`+`method` deep-link into them, `section` opens that
 * section, otherwise the link targets each console's home page. `regions`
 * filters every included brand at once (they share the same eu/ca region
 * set).
 *
 * Globally registered — do NOT add an import in MDX files.
 *
 * @example
 *   <ApiLink>the OVHcloud API</ApiLink>
 *   <ApiLink section="/me" method="GET" route={"/me/api/logs/self"}>your API call logs</ApiLink>
 *   <ApiLink brands={['sys', 'ks']} method="GET" route={"/dedicated/server/\{serviceName\}"}>your Kimsufi/So you Start server</ApiLink>
 *   <ApiLink brands={['ovh', 'sys', 'ks']} method="GET" route={"/dedicated/server/\{serviceName\}"}>any dedicated server brand</ApiLink>
 */
export function ApiLink({
  section,
  route,
  method = 'GET',
  children,
  brands = BRANDS_DEFAULT,
  version,
  regions: regionsProp,
}: ApiLinkProps) {
  const hasOvh = brands.includes('ovh');
  const sysProviders = brands.filter((b): b is SysProvider => b !== 'ovh');
  const hasSys = sysProviders.length > 0;

  if (process.env.NODE_ENV !== 'production') {
    if (hasSys && version !== undefined && version !== 'v1') {
      console.warn(
        `<ApiLink brands={${JSON.stringify(brands)}}>: \`version\` has no effect for Kimsufi/So you Start endpoints (they aren't versioned like the OVHcloud API) — remove it. route: ${route}`,
      );
    }
    if (hasOvh && !hasSys && section && !route) {
      console.warn(
        `<ApiLink section="${section}">: the Developers hub has no page per API section, so this links the hub's home page — link one call (\`route\` + \`method\`), or drop \`section\` and name the hub section in the text.`,
      );
    }
  }

  const ovhUrls: Record<Region, string> = route
    ? {
        eu: playgroundHref('eu', method, route),
        ca: playgroundHref('ca', method, route),
      }
    : { eu: hubHomeHref('eu'), ca: hubHomeHref('ca') };

  if (hasSys) {
    const ovhRegions = (regionsProp as Region[] | undefined) ??
      regionsForPath(route) ??
      regionsForPath(section) ?? ['eu', 'ca'];
    const sysRegions =
      (regionsProp as SysRegion[] | undefined) ?? SYS_REGIONS_DEFAULT;
    const sysKeys = sysKeysForProviders(sysProviders, sysRegions);
    const urls: Record<string, string> = {};
    const regionMeta: Record<string, { flag: string; label: string }> = {};
    if (hasOvh) {
      for (const r of ovhRegions) {
        urls[r] = ovhUrls[r];
      }
    }
    for (const key of sysKeys) {
      const endpoint = sysEndpoint(key);
      urls[key] = sysHref(key, section, route, method);
      regionMeta[key] = { flag: endpoint.flag, label: endpoint.label };
    }
    return (
      <ManagerLink
        urls={urls}
        regions={[...(hasOvh ? ovhRegions : []), ...sysKeys]}
        regionMeta={regionMeta}
      >
        {children}
      </ManagerLink>
    );
  }

  // A link naming a route or a section inherits the product's commercial-zone
  // availability, route first, like <Api> (an EU-only product must not offer
  // the CA hub); a link naming neither offers both zones.
  const derivedRegions =
    (regionsProp as Region[] | undefined) ??
    regionsForPath(route) ??
    regionsForPath(section) ??
    undefined;
  return (
    <ManagerLink urls={ovhUrls} regions={derivedRegions}>
      {children}
    </ManagerLink>
  );
}

export default ApiLink;
