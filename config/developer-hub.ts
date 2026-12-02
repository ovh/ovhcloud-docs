/**
 * The Developers hub of each OVHcloud region (same routes on all three): the
 * API reference, its playground, the SDKs and tools. Shared by the navbar
 * (config/nav) and the API link components (components/Api/hubLinks.ts).
 */
export const HUB_ORIGINS = {
  eu: 'https://developers.eu.ovhcloud.com',
  ca: 'https://developers.ca.ovhcloud.com',
  us: 'https://developers.us.ovhcloud.com',
} as const;

export type HubRegion = keyof typeof HUB_ORIGINS;
