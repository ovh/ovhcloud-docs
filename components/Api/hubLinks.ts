import { HUB_ORIGINS, type HubRegion } from '../../config/developer-hub';

/**
 * The hub's playground, opened on one operation. The hub resolves
 * `METHOD route` to its section itself — the address its own "Try it" links
 * use. The key names no API version: a route that exists in v1 and v2 opens
 * the v2 definition. MDX escapes (`\{param\}`) are dropped; braces stay.
 */
export function playgroundHref(
  region: HubRegion,
  method: string,
  route: string,
): string {
  const op = `${method.toUpperCase()} ${route.replace(/\\/g, '')}`;
  return `${HUB_ORIGINS[region]}/playground?op=${encodeURIComponent(op)}`;
}

/** The hub's home page, for references to the OVHcloud API as a whole. */
export function hubHomeHref(region: HubRegion): string {
  return `${HUB_ORIGINS[region]}/`;
}
