import { Fragment, type ReactNode } from 'react';
import { useLocalizeHref } from '../../theme/hooks/useLocalizedHref';
import { MdLinkItem } from '../LlmsMarkdown/MdLinkItem';
import './PhaseChain.css';

const svg = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: 'false' as const,
};

const ICONS: Record<string, ReactNode> = {
  shield: (
    <svg {...svg} aria-hidden="true">
      <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  card: (
    <svg {...svg} aria-hidden="true">
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M3 10h18" />
      <path d="M7 15h3" />
    </svg>
  ),
  users: (
    <svg {...svg} aria-hidden="true">
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
      <circle cx="17" cy="9" r="2.4" />
      <path d="M16 14.2c2.3.2 4 1.8 4.5 4.8" />
    </svg>
  ),
  rocket: (
    <svg {...svg} aria-hidden="true">
      <path d="M14 4c3 0 6 3 6 6l-6 6-4-4z" />
      <path d="M10 12l-3-.5L4 14l4 1" />
      <path d="M12 14l.5 3L10 20l-1-4" />
      <circle cx="15.5" cy="8.5" r="1.3" />
    </svg>
  ),
  archive: (
    <svg {...svg} aria-hidden="true">
      <rect x="3" y="4" width="18" height="4.5" rx="1" />
      <path d="M5 8.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8.5" />
      <path d="M10 12.5h4" />
    </svg>
  ),
  transfer: (
    <svg {...svg} aria-hidden="true">
      <path d="M4 8h13M13 4l4 4-4 4" />
      <path d="M20 16H7M11 12l-4 4 4 4" />
    </svg>
  ),
  'mail-check': (
    <svg {...svg} aria-hidden="true">
      <rect x="2" y="4" width="16" height="12" rx="2" />
      <path d="M2.5 5.5l7.5 5.5 7.5-5.5" />
      <path d="M15 19l2.5 2.5L22 17" />
    </svg>
  ),
};

const Arrow = () => (
  <span className="ovh-phase-chain__arrow" aria-hidden="true">
    <svg {...svg} width={20} height={20} aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  </span>
);

export interface PhaseChainItem {
  /** Card heading, e.g. "Identity and security". */
  title: string;
  /** One short line under the heading. */
  desc?: string;
  /** Small label above the heading, e.g. "Phase 1 · steps 1–6". */
  label?: string;
  /** In-page anchor (`#phase-1`) or guide path (`/guides/…`, localised at render). */
  href?: string;
  /** Key of the built-in icon set: shield, card, users, rocket, archive, transfer, mail-check. */
  icon?: string;
  /** `goal` draws the card as the end point of the chain. */
  variant?: 'goal';
}

interface PhaseChainProps {
  items: PhaseChainItem[];
}

/**
 * A left-to-right chain of linked cards for a sequence (phases, stages), in
 * the style of the DNS landing's chain. The text comes from the MDX of each
 * locale, so the component holds no copy of its own. Stacks vertically under
 * 900 px; in the `.md` export it becomes a numbered list (see MdLinkItem).
 */
export function PhaseChain({ items }: PhaseChainProps) {
  const localizeHref = useLocalizeHref();
  const resolve = (href?: string) =>
    href?.startsWith('/') ? localizeHref(href) : href;

  if (process.env.__SSR_MD__) {
    return (
      <ol>
        {items.map((item) => {
          const title = item.label
            ? `${item.label} – ${item.title}`
            : item.title;
          const href = resolve(item.href);
          return href ? (
            <MdLinkItem
              key={item.title}
              href={href}
              title={title}
              description={item.desc}
            />
          ) : (
            <li key={item.title}>
              {title}
              {item.desc ? <>: {item.desc}</> : null}
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <div className="ovh-phase-chain">
      {items.map((item, i) => {
        const body = (
          <>
            {item.icon && ICONS[item.icon] ? (
              <span className="ovh-phase-chain__icon">{ICONS[item.icon]}</span>
            ) : null}
            {item.label ? (
              <span className="ovh-phase-chain__label">{item.label}</span>
            ) : null}
            <span className="ovh-phase-chain__title">{item.title}</span>
            {item.desc ? (
              <span className="ovh-phase-chain__desc">{item.desc}</span>
            ) : null}
          </>
        );
        const href = resolve(item.href);
        return (
          <Fragment key={item.title}>
            {href ? (
              <a
                className="ovh-phase-chain__node"
                data-variant={item.variant}
                href={href}
              >
                {body}
              </a>
            ) : (
              <div
                className="ovh-phase-chain__node"
                data-variant={item.variant}
              >
                {body}
              </div>
            )}
            {i < items.length - 1 && <Arrow />}
          </Fragment>
        );
      })}
    </div>
  );
}

export default PhaseChain;
