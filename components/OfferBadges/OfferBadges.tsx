import { useLang } from '@rspress/core/runtime';
import type { CSSProperties, ReactNode } from 'react';
import { useLocalizeHref } from '../../theme/hooks/useLocalizedHref';
import { WebmailIcon } from '../WebmailIcon';
import { useZone, type Zone } from '../Zone/ZoneContext';
import './OfferBadges.css';

type OfferKey =
  | 'mx-plan'
  | 'zimbra-starter'
  | 'hosted-exchange'
  | 'private-exchange'
  | 'email-pro';

interface OfferDef {
  /** Product name: a proper noun, never localized. */
  name: string;
  /** Commercial zones where the offer is sold; the badge is hidden elsewhere. */
  zones: Zone[];
  href: string;
  /** Same accent as the webmail cards (<WebmailOffers />). */
  accent: string;
  icon: () => ReactNode;
}

const MailIcon = () => (
  <svg
    width={18}
    height={18}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3.5 6.5 8.5 6 8.5-6" />
  </svg>
);

// Zones checked on the public order catalogue (2026-12-18): Zimbra Starter is
// sold in the EU subsidiaries only; MX Plan in every zone. Checked 2026-12-23:
// Hosted Exchange is sold in EU and CA, Private Exchange and Email Pro in EU
// only.
const OFFERS: Record<OfferKey, OfferDef> = {
  'mx-plan': {
    name: 'MX Plan',
    zones: ['eu', 'ca', 'apac'],
    href: '/guides/web-cloud/email-and-collaborative-solutions/mx-plan/landing-page-mx-plan',
    // MX Plan runs on Roundcube, Zimbra or OWA: no logo of its own, the
    // envelope of the webmail cards.
    accent: '#6696e7',
    icon: () => <MailIcon />,
  },
  'zimbra-starter': {
    name: 'Zimbra Starter',
    zones: ['eu'],
    href: '/guides/web-cloud/email-and-collaborative-solutions/zimbra/landing-page-zimbra',
    accent: '#e8884a',
    icon: () => <WebmailIcon name="zimbra" size={18} />,
  },
  // Same glyph and accent as the OWA webmail card, the webmail of these offers.
  'hosted-exchange': {
    name: 'Hosted Exchange',
    zones: ['eu', 'ca'],
    href: '/guides/web-cloud/email-and-collaborative-solutions/microsoft-exchange/landing-page-microsoft-exchange',
    accent: '#6696e7',
    icon: () => <WebmailIcon name="owa" size={18} />,
  },
  'private-exchange': {
    name: 'Private Exchange',
    zones: ['eu'],
    href: '/guides/web-cloud/email-and-collaborative-solutions/microsoft-exchange/landing-page-microsoft-exchange',
    accent: '#6696e7',
    icon: () => <WebmailIcon name="owa" size={18} />,
  },
  'email-pro': {
    name: 'Email Pro',
    zones: ['eu'],
    href: '/guides/web-cloud/email-and-collaborative-solutions/email-pro/landing-page-email-pro',
    accent: '#6696e7',
    icon: () => <WebmailIcon name="owa" size={18} />,
  },
};

// [one offer, several offers]
const LABELS: Record<string, [string, string]> = {
  fr: ['Offre concernée', 'Offres concernées'],
  en: ['Applies to', 'Applies to'],
  de: ['Betroffenes Angebot', 'Betroffene Angebote'],
  es: ['Oferta afectada', 'Ofertas afectadas'],
  it: ['Offerta interessata', 'Offerte interessate'],
  pl: ['Powiązana oferta', 'Powiązane oferty'],
  pt: ['Oferta abrangida', 'Ofertas abrangidas'],
};

interface OfferBadgesProps {
  offers: OfferKey[];
}

/**
 * The email offers a guide applies to, as badges right under the title. Each
 * badge shows only in the zones where its offer is sold, and links to the
 * offer's landing page.
 */
export function OfferBadges({ offers }: OfferBadgesProps) {
  const lang = useLang();
  const { effectiveZone } = useZone();
  const localizeHref = useLocalizeHref();
  const labels = LABELS[lang] ?? LABELS.en;

  // `.md` export (llms): every offer, with the zones it is sold in.
  if (process.env.__SSR_MD__) {
    const list = offers
      .map((k) => {
        const o = OFFERS[k];
        return o.zones.length === 3
          ? o.name
          : `${o.name} (${o.zones.join(', ').toUpperCase()})`;
      })
      .join(', ');
    return <p>{`**${labels[offers.length > 1 ? 1 : 0]}** : ${list}`}</p>;
  }

  const shown = offers.filter((k) => OFFERS[k].zones.includes(effectiveZone));
  if (shown.length === 0) return null;

  return (
    <div className="ovh-offer-badges rp-not-doc">
      <span className="ovh-offer-badges__label">
        {labels[shown.length > 1 ? 1 : 0]}
      </span>
      <ul className="ovh-offer-badges__list">
        {shown.map((k) => (
          <li key={k}>
            <a
              className="ovh-offer-badges__badge"
              href={localizeHref(OFFERS[k].href)}
              style={{ '--ob-accent': OFFERS[k].accent } as CSSProperties}
            >
              <span className="ovh-offer-badges__icon">{OFFERS[k].icon()}</span>
              {OFFERS[k].name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
