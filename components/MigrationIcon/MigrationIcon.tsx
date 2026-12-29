import type { CSSProperties } from 'react';

export type Migration =
  | 'switch-offer'
  | 'automatic'
  | 'external-provider'
  | 'local-files';

interface MigrationIconProps {
  /** Which migration situation this card is about. */
  name: Migration;
  /** Square size in px. Defaults to 28. */
  size?: number;
  style?: CSSProperties;
}

/**
 * Small monochrome line glyph for the "Quelle migration correspond à votre
 * situation ?" cards of the email migration landing page. Same 24×24 outline
 * style as <ProblemIcon />: each SVG uses `stroke="currentColor"` with no
 * fill, so it inherits the surrounding color and follows the light/dark theme.
 */
export function MigrationIcon({ name, size = 28, style }: MigrationIconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: 'false' as const,
    style,
  };

  if (name === 'switch-offer') {
    // Two envelopes swapping places — "from one OVHcloud offer to another".
    return (
      <svg {...common} aria-hidden="true">
        <rect x="2" y="3" width="10" height="7" rx="1.5" />
        <path d="M2.5 3.8 7 7l4.5-3.2" />
        <rect x="12" y="14" width="10" height="7" rx="1.5" />
        <path d="M12.5 14.8 17 18l4.5-3.2" />
        <path d="M15 5.5h2.5a2 2 0 0 1 2 2V11" />
        <path d="M17.5 9l2 2 2-2" />
        <path d="M9 18.5H6.5a2 2 0 0 1-2-2V13" />
        <path d="M2.5 15l2-2 2 2" />
      </svg>
    );
  }

  if (name === 'automatic') {
    // Envelope inside a circular arrow — "migrated automatically".
    return (
      <svg {...common} aria-hidden="true">
        <path d="M20 12a8 8 0 0 1-14.2 5" />
        <path d="M5.5 20.5v-3.7h3.7" />
        <path d="M4 12a8 8 0 0 1 14.2-5" />
        <path d="M18.5 3.5v3.7h-3.7" />
        <rect x="8" y="9.5" width="8" height="5.5" rx="1" />
        <path d="M8.4 10.1 12 12.6l3.6-2.5" />
      </svg>
    );
  }

  if (name === 'external-provider') {
    // Cloud with an arrow coming down — "emails from another provider".
    return (
      <svg {...common} aria-hidden="true">
        <path d="M7 11.5a3.5 3.5 0 0 1-.3-7 5 5 0 0 1 9.6 1.3 3 3 0 0 1 .7 5.7" />
        <path d="M12 8.5v9" />
        <path d="M8.8 14.5 12 17.7l3.2-3.2" />
        <path d="M5 21h14" />
      </svg>
    );
  }

  // local-files: laptop with an upload arrow — "emails stored on my computer".
  return (
    <svg {...common} aria-hidden="true">
      <rect x="4" y="4.5" width="16" height="11" rx="1.5" />
      <path d="M2 19.5h20" />
      <path d="M12 13V7.5" />
      <path d="M9.5 10 12 7.5l2.5 2.5" />
    </svg>
  );
}
