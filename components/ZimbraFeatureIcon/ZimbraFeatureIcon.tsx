import type { CSSProperties } from 'react';

export type ZimbraFeature =
  | 'contacts'
  | 'calendar'
  | 'briefcase'
  | 'filters'
  | 'delegation'
  | 'auto-reply';

interface ZimbraFeatureIconProps {
  /** Which Zimbra webmail feature the card leads to. */
  name: ZimbraFeature;
  /** Square size in px. Defaults to 28. */
  size?: number;
  style?: CSSProperties;
}

/**
 * Small monochrome line glyph for the cards that lead to the Zimbra webmail
 * feature guides (contacts, calendar, Briefcase, filters, delegation,
 * automatic replies). Same 24×24 outline style as <ProblemIcon />: the SVG
 * uses `stroke="currentColor"` with no fill, so it follows the surrounding
 * colour and the light/dark theme. Decorative only (aria-hidden): the card
 * title carries the meaning.
 */
export function ZimbraFeatureIcon({
  name,
  size = 28,
  style,
}: ZimbraFeatureIconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    focusable: 'false' as const,
    style,
  };

  switch (name) {
    case 'contacts':
      // An address-book card with a person on it.
      return (
        <svg {...common} aria-hidden="true">
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <circle cx="12" cy="10" r="3" />
          <path d="M7.5 17.5c.9-2 2.6-3 4.5-3s3.6 1 4.5 3" />
        </svg>
      );
    case 'calendar':
      // A calendar page with rings and a few days.
      return (
        <svg {...common} aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
          <path d="M3.5 10h17M8 3v4M16 3v4" />
          <path d="M8 14h1.5M11.25 14h1.5M14.5 14h1.5M8 17h1.5M11.25 17h1.5" />
        </svg>
      );
    case 'briefcase':
      // The Briefcase (file storage).
      return (
        <svg {...common} aria-hidden="true">
          <rect x="3" y="7.5" width="18" height="12.5" rx="2" />
          <path d="M9 7.5v-2A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2" />
          <path d="M3 12.5h18M10.5 12.5v1.5h3v-1.5" />
        </svg>
      );
    case 'filters':
      // A funnel: incoming mail sorted automatically.
      return (
        <svg {...common} aria-hidden="true">
          <path d="M4 5h16l-6 7.5V19l-4 1.5v-8L4 5z" />
        </svg>
      );
    case 'delegation':
      // A person handing over to another account (arrow).
      return (
        <svg {...common} aria-hidden="true">
          <circle cx="9" cy="8" r="3" />
          <path d="M3.5 19.5c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5" />
          <path d="M15.5 8h5M18 5.5 20.5 8 18 10.5" />
        </svg>
      );
    case 'auto-reply':
      // A reply arrow under a small clock: an answer sent on its own.
      return (
        <svg {...common} aria-hidden="true">
          <path d="M9 9.5 4.5 13.5 9 17.5" />
          <path d="M4.5 13.5h9a5.5 5.5 0 0 1 5.5 5.5v.5" />
          <circle cx="17" cy="6.5" r="3.5" />
          <path d="M17 4.8v1.7l1.2 1" />
        </svg>
      );
  }
}
