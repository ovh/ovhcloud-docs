import { useLang } from '@rspress/core/runtime';
import { useLocalizeHref } from '../../theme/hooks/useLocalizedHref';
import { MdLinkItem } from '../LlmsMarkdown/MdLinkItem';
import { MigrationIcon } from '../MigrationIcon';
import './MigrationPaths.css';

type Zone = 'eu' | 'ca' | 'apac';
type SourceKey = 'external' | 'computer' | 'ovhcloud' | 'mxplan';
type OfferKey = 'mx-plan' | 'email-pro' | 'exchange' | 'zimbra';

const BASE = '/guides/web-cloud/email-and-collaborative-solutions';

interface Method {
  key: string;
  href: string;
  zones: Zone[];
}

interface SourceDef {
  key: SourceKey;
  icon: 'external-provider' | 'local-files' | 'switch-offer' | 'automatic';
  zones: Zone[];
  methods: Method[];
}

// Where the reader's emails are today, and the guide that takes them to an
// OVHcloud offer: one method per source, so every arrow carries one pill.
// Zones follow each guide's `availableIn`.
const SOURCES: SourceDef[] = [
  {
    key: 'external',
    icon: 'external-provider',
    zones: ['eu', 'ca', 'apac'],
    methods: [
      {
        key: 'omm',
        href: `${BASE}/migrating/omm-migrate-email-account-to-ovhcloud`,
        zones: ['eu', 'ca', 'apac'],
      },
    ],
  },
  {
    key: 'computer',
    icon: 'local-files',
    zones: ['eu', 'ca', 'apac'],
    methods: [
      {
        key: 'manual',
        href: `${BASE}/migrating/manual-email-migration`,
        zones: ['eu', 'ca', 'apac'],
      },
    ],
  },
  {
    key: 'ovhcloud',
    icon: 'switch-offer',
    zones: ['eu', 'ca'],
    methods: [
      {
        key: 'platform',
        href: `${BASE}/migrating/migration-platform`,
        zones: ['eu', 'ca'],
      },
    ],
  },
  {
    key: 'mxplan',
    icon: 'automatic',
    zones: ['eu'],
    methods: [
      {
        key: 'automatic',
        href: `${BASE}/migrating/migration-control-panel`,
        zones: ['eu'],
      },
    ],
  },
];

interface OfferDef {
  key: OfferKey;
  name: string;
  href: string;
  zones: Zone[];
}

// Offers sold per zone (order catalogue and sales pages, checked 2026-12-22).
// Offer names are proper nouns: not localized.
const OFFERS: OfferDef[] = [
  {
    key: 'mx-plan',
    name: 'MX Plan',
    href: `${BASE}/mx-plan/landing-page-mx-plan`,
    zones: ['eu', 'ca', 'apac'],
  },
  {
    key: 'email-pro',
    name: 'Email Pro',
    href: `${BASE}/email-pro/landing-page-email-pro`,
    zones: ['eu'],
  },
  {
    key: 'exchange',
    name: 'Microsoft Exchange',
    href: `${BASE}/microsoft-exchange/landing-page-microsoft-exchange`,
    zones: ['eu', 'ca'],
  },
  {
    key: 'zimbra',
    name: 'Zimbra',
    href: `${BASE}/zimbra/landing-page-zimbra`,
    zones: ['eu'],
  },
];

const COMPARE_HREF = `${BASE}/landing-page-email-offers`;

interface Strings {
  ariaLabel: string;
  fromLabel: string;
  viaLabel: string;
  toLabel: string;
  sources: Record<SourceKey, { title: string; detail: string }>;
  methods: Record<string, string>;
  offerTagline: Record<OfferKey, string>;
  compare: string;
}

// Localized copy; falls back to English.
const STRINGS: Record<string, Strings> = {
  fr: {
    ariaLabel:
      'Chemins de migration vers une offre e-mail OVHcloud, selon l’endroit où se trouvent vos e-mails aujourd’hui.',
    fromLabel: 'Vos e-mails aujourd’hui',
    viaLabel: 'Le guide de migration',
    toLabel: 'Votre offre e-mail OVHcloud',
    sources: {
      external: {
        title: 'Chez un autre fournisseur',
        detail: 'Gmail, Yahoo, tout service IMAP ou POP',
      },
      computer: {
        title: 'Sur votre ordinateur',
        detail: 'Outlook, Mail, Thunderbird, fichier PST',
      },
      ovhcloud: {
        title: 'Sur une autre offre OVHcloud',
        detail: 'Changer d’offre en gardant vos adresses',
      },
      mxplan: {
        title: 'Sur MX Plan (webmail Roundcube)',
        detail: 'Vers Email Pro ou Exchange',
      },
    },
    methods: {
      omm: 'OVHcloud Mail Migrator',
      manual: 'Export puis import',
      platform: 'Changement d’offre',
      automatic: 'Migration automatique',
    },
    offerTagline: {
      'mx-plan': 'Incluse avec les hébergements web',
      'email-pro': 'Messagerie professionnelle basée sur Exchange',
      exchange: 'La messagerie collaborative Microsoft',
      zimbra: 'Messagerie collaborative open source',
    },
    compare: 'Comparer les offres e-mail',
  },
  en: {
    ariaLabel:
      'Migration paths to an OVHcloud email offer, depending on where your emails are today.',
    fromLabel: 'Your emails today',
    viaLabel: 'The migration guide',
    toLabel: 'Your OVHcloud email offer',
    sources: {
      external: {
        title: 'With another provider',
        detail: 'Gmail, Yahoo, any IMAP or POP service',
      },
      computer: {
        title: 'On your computer',
        detail: 'Outlook, Mail, Thunderbird, PST file',
      },
      ovhcloud: {
        title: 'On another OVHcloud offer',
        detail: 'Change offer and keep your addresses',
      },
      mxplan: {
        title: 'On MX Plan (Roundcube webmail)',
        detail: 'To Email Pro or Exchange',
      },
    },
    methods: {
      omm: 'OVHcloud Mail Migrator',
      manual: 'Export, then import',
      platform: 'Offer change',
      automatic: 'Automatic migration',
    },
    offerTagline: {
      'mx-plan': 'Included with web hosting plans',
      'email-pro': 'Professional email based on Exchange',
      exchange: 'Microsoft collaborative email',
      zimbra: 'Open-source collaborative email',
    },
    compare: 'Compare email offers',
  },
  de: {
    ariaLabel:
      'Migrationswege zu einem OVHcloud E-Mail-Angebot, je nachdem, wo sich Ihre E-Mails heute befinden.',
    fromLabel: 'Ihre E-Mails heute',
    viaLabel: 'Die Migrationsanleitung',
    toLabel: 'Ihr OVHcloud E-Mail-Angebot',
    sources: {
      external: {
        title: 'Bei einem anderen Anbieter',
        detail: 'Gmail, Yahoo, jeder IMAP- oder POP-Dienst',
      },
      computer: {
        title: 'Auf Ihrem Computer',
        detail: 'Outlook, Mail, Thunderbird, PST-Datei',
      },
      ovhcloud: {
        title: 'Auf einem anderen OVHcloud Angebot',
        detail: 'Angebot wechseln und Adressen behalten',
      },
      mxplan: {
        title: 'Auf MX Plan (Webmail Roundcube)',
        detail: 'Zu Email Pro oder Exchange',
      },
    },
    methods: {
      omm: 'OVHcloud Mail Migrator',
      manual: 'Export, dann Import',
      platform: 'Angebotswechsel',
      automatic: 'Automatische Migration',
    },
    offerTagline: {
      'mx-plan': 'In den Webhosting-Angeboten enthalten',
      'email-pro': 'Professionelle E-Mail auf Basis von Exchange',
      exchange: 'Die kollaborative E-Mail-Lösung von Microsoft',
      zimbra: 'Kollaborative Open-Source-E-Mail-Lösung',
    },
    compare: 'E-Mail-Angebote vergleichen',
  },
  es: {
    ariaLabel:
      'Caminos de migración a una oferta de correo de OVHcloud, según dónde se encuentren hoy sus correos electrónicos.',
    fromLabel: 'Sus correos hoy',
    viaLabel: 'La guía de migración',
    toLabel: 'Su oferta de correo de OVHcloud',
    sources: {
      external: {
        title: 'En otro proveedor',
        detail: 'Gmail, Yahoo, cualquier servicio IMAP o POP',
      },
      computer: {
        title: 'En su ordenador',
        detail: 'Outlook, Mail, Thunderbird, archivo PST',
      },
      ovhcloud: {
        title: 'En otra oferta de OVHcloud',
        detail: 'Cambiar de oferta conservando sus direcciones',
      },
      mxplan: {
        title: 'En MX Plan (webmail Roundcube)',
        detail: 'A Email Pro o Exchange',
      },
    },
    methods: {
      omm: 'OVHcloud Mail Migrator',
      manual: 'Exportar y luego importar',
      platform: 'Cambio de oferta',
      automatic: 'Migración automática',
    },
    offerTagline: {
      'mx-plan': 'Incluida en los planes de alojamiento web',
      'email-pro': 'Correo profesional basado en Exchange',
      exchange: 'El correo colaborativo de Microsoft',
      zimbra: 'Correo colaborativo de código abierto',
    },
    compare: 'Comparar las ofertas de correo',
  },
  it: {
    ariaLabel:
      'Percorsi di migrazione verso un’offerta email OVHcloud, in base a dove si trovano oggi le vostre email.',
    fromLabel: 'Le vostre email oggi',
    viaLabel: 'La guida di migrazione',
    toLabel: 'La vostra offerta email OVHcloud',
    sources: {
      external: {
        title: 'Presso un altro provider',
        detail: 'Gmail, Yahoo, qualsiasi servizio IMAP o POP',
      },
      computer: {
        title: 'Sul vostro computer',
        detail: 'Outlook, Mail, Thunderbird, file PST',
      },
      ovhcloud: {
        title: 'Su un’altra offerta OVHcloud',
        detail: 'Cambiare offerta mantenendo i vostri indirizzi',
      },
      mxplan: {
        title: 'Su MX Plan (webmail Roundcube)',
        detail: 'Verso Email Pro o Exchange',
      },
    },
    methods: {
      omm: 'OVHcloud Mail Migrator',
      manual: 'Esportazione e importazione',
      platform: 'Cambio di offerta',
      automatic: 'Migrazione automatica',
    },
    offerTagline: {
      'mx-plan': 'Inclusa negli Hosting Web',
      'email-pro': 'Email professionale basata su Exchange',
      exchange: 'La soluzione email collaborativa di Microsoft',
      zimbra: 'Soluzione email collaborativa open source',
    },
    compare: 'Confrontare le offerte email',
  },
  pl: {
    ariaLabel:
      'Ścieżki migracji do oferty e-mail OVHcloud w zależności od tego, gdzie obecnie znajdują się Twoje e-maile.',
    fromLabel: 'Twoje e-maile dziś',
    viaLabel: 'Przewodnik migracji',
    toLabel: 'Twoja oferta e-mail OVHcloud',
    sources: {
      external: {
        title: 'U innego dostawcy',
        detail: 'Gmail, Yahoo, dowolna usługa IMAP lub POP',
      },
      computer: {
        title: 'Na Twoim komputerze',
        detail: 'Outlook, Mail, Thunderbird, plik PST',
      },
      ovhcloud: {
        title: 'W innej ofercie OVHcloud',
        detail: 'Zmiana oferty z zachowaniem adresów',
      },
      mxplan: {
        title: 'Na MX Plan (webmail Roundcube)',
        detail: 'Do Email Pro lub Exchange',
      },
    },
    methods: {
      omm: 'OVHcloud Mail Migrator',
      manual: 'Eksport, a następnie import',
      platform: 'Zmiana oferty',
      automatic: 'Automatyczna migracja',
    },
    offerTagline: {
      'mx-plan': 'Zawarta w hostingu',
      'email-pro': 'Profesjonalna poczta oparta na Exchange',
      exchange: 'Poczta do pracy zespołowej firmy Microsoft',
      zimbra: 'Poczta do pracy zespołowej typu open source',
    },
    compare: 'Porównaj oferty e-mail',
  },
  pt: {
    ariaLabel:
      'Caminhos de migração para uma oferta de e-mail OVHcloud, consoante o local onde os seus e-mails se encontram hoje.',
    fromLabel: 'Os seus e-mails hoje',
    viaLabel: 'O guia de migração',
    toLabel: 'A sua oferta de e-mail OVHcloud',
    sources: {
      external: {
        title: 'Noutro fornecedor',
        detail: 'Gmail, Yahoo, qualquer serviço IMAP ou POP',
      },
      computer: {
        title: 'No seu computador',
        detail: 'Outlook, Mail, Thunderbird, ficheiro PST',
      },
      ovhcloud: {
        title: 'Noutra oferta OVHcloud',
        detail: 'Mudar de oferta mantendo os seus endereços',
      },
      mxplan: {
        title: 'No MX Plan (webmail Roundcube)',
        detail: 'Para o Email Pro ou o Exchange',
      },
    },
    methods: {
      omm: 'OVHcloud Mail Migrator',
      manual: 'Exportar e depois importar',
      platform: 'Mudança de oferta',
      automatic: 'Migração automática',
    },
    offerTagline: {
      'mx-plan': 'Incluída nos alojamentos web',
      'email-pro': 'E-mail profissional baseado no Exchange',
      exchange: 'O e-mail colaborativo da Microsoft',
      zimbra: 'E-mail colaborativo open source',
    },
    compare: 'Comparar as ofertas de e-mail',
  },
};

/** Open-book glyph: tells the method pill opens a guide. */
function GuideGlyph() {
  return (
    <svg
      className="ovh-mpaths__glyph"
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" />
      <path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

interface MigrationPathsProps {
  /** Commercial zone this variant is for; wrap each variant in a <Region>. */
  zone: Zone;
}

/**
 * Flow diagram of the email migration landing page: where the reader's emails
 * are today (left), the method that moves them (middle, a link to its guide)
 * and the OVHcloud offers they land on (right, each a link to its landing
 * page). Rows and offers are filtered by `zone`.
 */
export function MigrationPaths({ zone }: MigrationPathsProps) {
  const lang = useLang();
  const t = STRINGS[lang] ?? STRINGS.en;
  const localizeHref = useLocalizeHref();
  const sources = SOURCES.filter((s) => s.zones.includes(zone)).map((s) => ({
    ...s,
    methods: s.methods.filter((m) => m.zones.includes(zone)),
  }));
  const offers = OFFERS.filter((o) => o.zones.includes(zone));

  if (process.env.__SSR_MD__) {
    return (
      <>
        <ul>
          {sources.flatMap((s) =>
            s.methods.map((m) => (
              <MdLinkItem
                key={`${s.key}-${m.key}`}
                href={localizeHref(m.href)}
                title={`${t.sources[s.key].title} → ${t.methods[m.key]}`}
                description={t.sources[s.key].detail}
              />
            )),
          )}
        </ul>
        <ul>
          {offers.map((o) => (
            <MdLinkItem
              key={o.key}
              href={localizeHref(o.href)}
              title={o.name}
              description={t.offerTagline[o.key]}
            />
          ))}
        </ul>
      </>
    );
  }

  return (
    <figure
      className="ovh-mpaths"
      aria-label={t.ariaLabel}
      style={{ '--mp-rows': sources.length } as React.CSSProperties}
    >
      <p className="ovh-mpaths__head ovh-mpaths__head--from">{t.fromLabel}</p>
      <p className="ovh-mpaths__head ovh-mpaths__head--via">{t.viaLabel}</p>
      <p className="ovh-mpaths__head ovh-mpaths__head--to">{t.toLabel}</p>

      {sources.map((s, i) => (
        <div className="ovh-mpaths__row" key={s.key} style={{ gridRow: i + 2 }}>
          <div className="ovh-mpaths__source">
            <span className="ovh-mpaths__icon">
              <MigrationIcon name={s.icon} size={26} />
            </span>
            <span>
              <strong>{t.sources[s.key].title}</strong>
              <small>{t.sources[s.key].detail}</small>
            </span>
          </div>
          <div className="ovh-mpaths__methods">
            {s.methods.map((m) => (
              <a
                className="ovh-mpaths__method"
                key={m.key}
                href={localizeHref(m.href)}
              >
                <GuideGlyph />
                <span>{t.methods[m.key]}</span>
                <span className="ovh-mpaths__go" aria-hidden="true">
                  →
                </span>
              </a>
            ))}
          </div>
        </div>
      ))}

      <div className="ovh-mpaths__dest">
        <div className="ovh-mpaths__offers">
          {offers.map((o) => (
            <a
              className="ovh-mpaths__offer"
              key={o.key}
              href={localizeHref(o.href)}
            >
              <strong>{o.name}</strong>
              <small>{t.offerTagline[o.key]}</small>
            </a>
          ))}
        </div>
        <a className="ovh-mpaths__compare" href={localizeHref(COMPARE_HREF)}>
          {t.compare} <span aria-hidden="true">→</span>
        </a>
      </div>
    </figure>
  );
}

export default MigrationPaths;
