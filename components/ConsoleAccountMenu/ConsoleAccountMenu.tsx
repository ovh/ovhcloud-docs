import { useLang } from '@rspress/core/runtime';
import './ConsoleAccountMenu.css';

// Exact Console (v8) strings, read on 2026-12-03 from manager-web-cloud 9c2112ac
// (code: packages/libs/email; strings: packages/apps/webcloud/public/locales/
// <ll_LL>/web-cloud/email/<offer>/index.json and accounts.json, zimbra/common.json),
// for a standard account (MX Plan: not Roundcube, so no Responders tab):
// each offer's tabs, summary cards, toolbar, columns and the row menu of an
// account in the order the Console renders it (Accounts.page.tsx,
// EmailAccounts.page.tsx, AccountsPage.tsx). The left-menu entry (`emails`) is
// the label the guide uses in that language. Falls back to English.
const STRINGS: Record<Offer, OfferSpec> = {
  mxplan: {
    product: 'MX Plan',
    title: 'domain.tld',
    active: 1,
    target: 0,
    danger: 4,
    search: true,
    icons: [null, null, null, null, null],
    buttonIcons: ['plus', 'swap', 'download'],
    primary: [1, 0, 0],
    cellKinds: ['email', 'dash', 'bar', 'dash'],
    cardBar: [0.06, null],
    cardValue: ['6 / 100', 'https://webmail.mail.ovh.net'],
    loc: {
      fr: {
        emails: 'Emails',
        tabs: [
          "Vue d'ensemble",
          'Compte email',
          'Mailing-lists',
          'Redirections',
          'Délégations',
          'Paramètres',
          'Opérations',
        ],
        sub: [],
        cards: [['Quota de comptes e-mail', 'configurés'], ['Webmail']],
        buttons: ['Ajouter un compte', 'Migrer des comptes', 'Exporter en CSV'],
        cols: ['Adresse e-mail', "Nom d'affichage", 'Quota utilisé', 'Statut'],
        cells: [null, null, null, null],
        menu: [
          'Modifier',
          'Gérer le quota',
          'Gérer les alias',
          'Gérer les délégations',
          'Réinitialiser',
        ],
      },
      en: {
        emails: 'Emails',
        tabs: [
          'Overview',
          'Email account',
          'Mailing lists',
          'Redirections',
          'Delegations',
          'Settings',
          'Operations',
        ],
        sub: [],
        cards: [['Email accounts quota', 'configured'], ['Webmail']],
        buttons: ['Add account', 'Migrate accounts', 'Export as CSV'],
        cols: ['Email address', 'Display name', 'Used quota', 'Status'],
        cells: [null, null, null, null],
        menu: [
          'Edit',
          'Manage quota',
          'Manage aliases',
          'Manage delegations',
          'Reset',
        ],
      },
      de: {
        emails: 'Emails',
        tabs: [
          'Übersicht',
          'E-Mail-Account',
          'Mailinglisten',
          'Weiterleitungen',
          'Delegierungen',
          'Einstellungen',
          'Vorgänge',
        ],
        sub: [],
        cards: [['Quota der E-Mail-Konten', 'konfiguriert'], ['Webmail']],
        buttons: [
          'Den Account hinzufügen',
          'Konten migrieren',
          'Als CSV exportieren',
        ],
        cols: [
          'E-Mail-Adresse',
          'Anzeigename',
          'Genutztes Kontingent',
          'Status',
        ],
        cells: [null, null, null, null],
        menu: [
          'Ändern',
          'Quota verwalten',
          'Aliase verwalten',
          'Delegierungen verwalten',
          'Zurücksetzen',
        ],
      },
      es: {
        emails: 'Emails',
        tabs: [
          'Visión general',
          'Cuenta de correo',
          'Listas de correo',
          'Redirecciones',
          'Delegaciones',
          'Configuración',
          'Operaciones',
        ],
        sub: [],
        cards: [['Cuota de cuentas de correo', 'configuradas'], ['Webmail']],
        buttons: ['Añadir la cuenta', 'Migrar cuentas', 'Exportar como CSV'],
        cols: [
          'Dirección de correo electrónico',
          'Nombre mostrado',
          'Cuota utilizada',
          'Estado',
        ],
        cells: [null, null, null, null],
        menu: [
          'Modificar',
          'Gestionar la capacidad',
          'Gestionar los alias',
          'Gestionar las delegaciones',
          'Restablecer',
        ],
      },
      it: {
        emails: 'Emails',
        tabs: [
          'Panoramica',
          'Account email',
          'Mailing list',
          'Reindirizzamenti',
          'Deleghe',
          'Impostazioni',
          'Operazioni',
        ],
        sub: [],
        cards: [['Quota account email', 'configurati'], ['Webmail']],
        buttons: ["Aggiungi l'account", 'Migra account', 'Esporta come CSV'],
        cols: [
          'Indirizzo email',
          'Nome da visualizzare',
          'Quota utilizzata',
          'Stato',
        ],
        cells: [null, null, null, null],
        menu: [
          'Modificare',
          'Gestisci la quota',
          'Gestisci gli alias',
          'Gestisci le deleghe',
          'Reimposta',
        ],
      },
      pl: {
        emails: 'Emails',
        tabs: [
          'Przegląd',
          'Konto e-mail',
          'Listy mailingowe',
          'Przekierowania',
          'Delegacje',
          'Ustawienia',
          'Operacje',
        ],
        sub: [],
        cards: [['Limit kont e-mail', 'skonfigurowanych'], ['Webmail']],
        buttons: ['Dodaj konto', 'Migruj konta', 'Eksportuj jako CSV'],
        cols: [
          'Adres e-mail',
          'Wyświetlana nazwa',
          'Wykorzystany limit',
          'Status',
        ],
        cells: [null, null, null, null],
        menu: [
          'Edytuj',
          'Zarządzaj limitem',
          'Zarządzaj aliasami',
          'Zarządzaj delegacjami',
          'Zresetuj',
        ],
      },
      pt: {
        emails: 'Emails',
        tabs: [
          'Visão geral',
          'Conta de e-mail',
          'Listas de e-mail',
          'Redirecionamentos',
          'Delegações',
          'Configurações',
          'Operações',
        ],
        sub: [],
        cards: [['Cota de contas de e-mail', 'configuradas'], ['Webmail']],
        buttons: ['Adicionar a conta', 'Migrar contas', 'Exportar como CSV'],
        cols: [
          'Endereço de e-mail',
          'Nome a mostrar',
          'Quota utilizada',
          'Estado',
        ],
        cells: [null, null, null, null],
        menu: [
          'Alterar',
          'Gerir o limite',
          'Gerir os aliases',
          'Gerir as delegações',
          'Reinicializar',
        ],
      },
    },
  },
  mxplanLegacy: {
    product: 'MX Plan',
    title: 'domain.tld',
    active: 1,
    target: 1,
    danger: 6,
    search: true,
    icons: [null, null, null, null, null, null, null],
    buttonIcons: ['plus', 'swap', 'download'],
    primary: [1, 0, 0],
    cellKinds: ['email', 'dash', 'bar', 'dash'],
    cardBar: [0.06, null],
    cardValue: ['6 / 100', 'https://webmail.mail.ovh.net'],
    loc: {
      fr: {
        emails: 'Emails',
        tabs: [
          "Vue d'ensemble",
          'Compte email',
          'Mailing-lists',
          'Redirections',
          'Répondeurs',
          'Délégations',
          'Opérations',
        ],
        sub: [],
        cards: [['Quota de comptes e-mail', 'configurés'], ['Webmail']],
        buttons: ['Ajouter un compte', 'Migrer des comptes', 'Exporter en CSV'],
        cols: ['Adresse e-mail', 'Description', 'Quota utilisé', 'Statut'],
        cells: [null, null, null, null],
        menu: [
          'Modifier',
          'Changer le mot de passe',
          'Gérer les délégations',
          'Gérer les filtres',
          'Gérer le quota',
          'Migrer le compte',
          'Supprimer',
        ],
      },
      en: {
        emails: 'Emails',
        tabs: [
          'Overview',
          'Email account',
          'Mailing lists',
          'Redirections',
          'Responders',
          'Delegations',
          'Operations',
        ],
        sub: [],
        cards: [['Email accounts quota', 'configured'], ['Webmail']],
        buttons: ['Add account', 'Migrate accounts', 'Export as CSV'],
        cols: ['Email address', 'Description', 'Used quota', 'Status'],
        cells: [null, null, null, null],
        menu: [
          'Edit',
          'Change password',
          'Manage delegations',
          'Manage filters',
          'Manage quota',
          'Migrate account',
          'Delete',
        ],
      },
      de: {
        emails: 'Emails',
        tabs: [
          'Übersicht',
          'E-Mail-Account',
          'Mailinglisten',
          'Weiterleitungen',
          'Automatische Antworten',
          'Delegierungen',
          'Vorgänge',
        ],
        sub: [],
        cards: [['Quota der E-Mail-Konten', 'konfiguriert'], ['Webmail']],
        buttons: [
          'Den Account hinzufügen',
          'Konten migrieren',
          'Als CSV exportieren',
        ],
        cols: [
          'E-Mail-Adresse',
          'Beschreibung',
          'Genutztes Kontingent',
          'Status',
        ],
        cells: [null, null, null, null],
        menu: [
          'Bearbeiten',
          'Passwort ändern',
          'Delegierungen verwalten',
          'Filter verwalten',
          'Quota verwalten',
          'Konto migrieren',
          'Löschen',
        ],
      },
      es: {
        emails: 'Emails',
        tabs: [
          'Visión general',
          'Cuenta de correo',
          'Listas de correo',
          'Redirecciones',
          'Contestadores',
          'Delegaciones',
          'Operaciones',
        ],
        sub: [],
        cards: [['Cuota de cuentas de correo', 'configuradas'], ['Webmail']],
        buttons: ['Añadir la cuenta', 'Migrar cuentas', 'Exportar como CSV'],
        cols: [
          'Dirección de correo electrónico',
          'Descripción',
          'Cuota utilizada',
          'Estado',
        ],
        cells: [null, null, null, null],
        menu: [
          'Modificar',
          'Cambiar la contraseña',
          'Gestionar las delegaciones',
          'Gestionar los filtros',
          'Gestionar la capacidad',
          'Migrar cuenta',
          'Eliminar',
        ],
      },
      it: {
        emails: 'Emails',
        tabs: [
          'Panoramica',
          'Account email',
          'Mailing list',
          'Reindirizzamenti',
          'Risponditori automatici',
          'Deleghe',
          'Operazioni',
        ],
        sub: [],
        cards: [['Quota account email', 'configurati'], ['Webmail']],
        buttons: ["Aggiungi l'account", 'Migra account', 'Esporta come CSV'],
        cols: ['Indirizzo email', 'Descrizione', 'Quota utilizzata', 'Stato'],
        cells: [null, null, null, null],
        menu: [
          'Modifica',
          'Modifica la password',
          'Gestisci le deleghe',
          'Gestisci i filtri',
          'Gestisci la quota',
          'Migra account',
          'Elimina',
        ],
      },
      pl: {
        emails: 'Emails',
        tabs: [
          'Przegląd',
          'Konto e-mail',
          'Listy mailingowe',
          'Przekierowania',
          'Autoodpowiedzi',
          'Delegacje',
          'Operacje',
        ],
        sub: [],
        cards: [['Limit kont e-mail', 'skonfigurowanych'], ['Webmail']],
        buttons: ['Dodaj konto', 'Migruj konta', 'Eksportuj jako CSV'],
        cols: ['Adres e-mail', 'Opis', 'Wykorzystany limit', 'Status'],
        cells: [null, null, null, null],
        menu: [
          'Edytuj',
          'Zmień hasło',
          'Zarządzaj delegacjami',
          'Zarządzaj filtrami',
          'Zarządzaj limitem',
          'Migruj konto',
          'Usuń',
        ],
      },
      pt: {
        emails: 'Emails',
        tabs: [
          'Visão geral',
          'Conta de e-mail',
          'Listas de e-mail',
          'Redirecionamentos',
          'Respostas automáticas',
          'Delegações',
          'Operações',
        ],
        sub: [],
        cards: [['Cota de contas de e-mail', 'configuradas'], ['Webmail']],
        buttons: ['Adicionar a conta', 'Migrar contas', 'Exportar como CSV'],
        cols: ['Endereço de e-mail', 'Descrição', 'Quota utilizada', 'Estado'],
        cells: [null, null, null, null],
        menu: [
          'Modificar',
          'Alterar palavra-passe',
          'Gerir as delegações',
          'Gerir os filtros',
          'Gerir o limite',
          'Migrar conta',
          'Eliminar',
        ],
      },
    },
  },
  emailpro: {
    product: 'Exchange',
    title: 'service-1',
    active: 1,
    target: 0,
    danger: -1,
    search: true,
    icons: [null, null, null, null, null],
    buttonIcons: ['cart', 'swap'],
    primary: [1, 0],
    cellKinds: ['email', 'bar', 'num', 'pill'],
    cardBar: [1.0, null],
    cardValue: ['2 / 2', 'https://pro2.mail.ovh.net'],
    loc: {
      fr: {
        emails: 'Emails',
        tabs: [
          "Vue d'ensemble",
          'Comptes',
          'Domaines associés',
          'Paramètres',
          'Opérations',
        ],
        sub: [],
        cards: [['Compte email', 'configurés'], ['Webmail :']],
        buttons: ['Commander des comptes', 'Migrer des comptes'],
        cols: ['Compte email', 'Quota utilisé', 'Alias', 'Statut'],
        cells: [null, null, null, 'Actif'],
        menu: [
          'Modifier',
          'Gérer les alias',
          'Gérer les délégations',
          'Réinitialiser',
          'Gérer mon service',
        ],
      },
      en: {
        emails: 'Emails',
        tabs: [
          'Overview',
          'Accounts',
          'Associated domains',
          'Settings',
          'Operations',
        ],
        sub: [],
        cards: [['Email account', 'configured'], ['Webmail:']],
        buttons: ['Order accounts', 'Migrate accounts'],
        cols: ['Email account', 'Used quota', 'Alias', 'Status'],
        cells: [null, null, null, 'Active'],
        menu: [
          'Edit',
          'Manage aliases',
          'Manage delegations',
          'Reset',
          'Manage my service',
        ],
      },
      de: {
        emails: 'Emails',
        tabs: [
          'Übersicht',
          'Accounts',
          'Zugehörige Domains',
          'Einstellungen',
          'Vorgänge',
        ],
        sub: [],
        cards: [['E-Mail-Account', 'konfiguriert'], ['Webmail:']],
        buttons: ['Accounts bestellen', 'Accounts migrieren'],
        cols: ['E-Mail-Account', 'Genutztes Kontingent', 'Alias', 'Status'],
        cells: [null, null, null, 'Aktiv'],
        menu: [
          'Bearbeiten',
          'Aliase verwalten',
          'Delegierungen verwalten',
          'Zurücksetzen',
          'Mein Dienst verwalten',
        ],
      },
      es: {
        emails: 'Emails',
        tabs: [
          'Visión general',
          'Cuentas',
          'Dominios asociados',
          'Configuración',
          'Operaciones',
        ],
        sub: [],
        cards: [['Cuenta de correo', 'configuradas'], ['Webmail:']],
        buttons: ['Contratar cuentas', 'Migrar cuentas'],
        cols: ['Cuenta de correo', 'Cuota utilizada', 'Alias', 'Estado'],
        cells: [null, null, null, 'Activa'],
        menu: [
          'Editar',
          'Gestionar los alias',
          'Gestionar las delegaciones',
          'Restablecer',
          'Gestionar mi servicio',
        ],
      },
      it: {
        emails: 'Emails',
        tabs: [
          'Panoramica',
          'Account',
          'Domini associati',
          'Impostazioni',
          'Operazioni',
        ],
        sub: [],
        cards: [['Account email', 'configurati'], ['Webmail:']],
        buttons: ['Ordina account', 'Migra account'],
        cols: ['Account email', 'Quota utilizzata', 'Alias', 'Stato'],
        cells: [null, null, null, 'Attivo'],
        menu: [
          'Modifica',
          'Gestisci gli alias',
          'Gestisci le deleghe',
          'Reimposta',
          'Gestisci il mio servizio',
        ],
      },
      pl: {
        emails: 'Emails',
        tabs: [
          'Przegląd',
          'Konta',
          'Powiązane domeny',
          'Ustawienia',
          'Operacje',
        ],
        sub: [],
        cards: [
          ['Konto e-mail', 'skonfigurowanych'],
          ['Webmail - dostęp do poczty przez przeglądarkę:'],
        ],
        buttons: ['Zamów konta', 'Migruj konta'],
        cols: ['Konto e-mail', 'Wykorzystany limit', 'Alias', 'Status'],
        cells: [null, null, null, 'Aktywne'],
        menu: [
          'Edytuj',
          'Zarządzaj aliasami',
          'Zarządzaj delegacjami',
          'Zresetuj',
          'Zarządzaj moją usługą',
        ],
      },
      pt: {
        emails: 'Emails',
        tabs: [
          'Visão geral',
          'Contas',
          'Domínios associados',
          'Configurações',
          'Operações',
        ],
        sub: [],
        cards: [['Conta de e-mail', 'configuradas'], ['Webmail:']],
        buttons: ['Encomendar contas', 'Migrar contas'],
        cols: ['Conta de e-mail', 'Quota utilizada', 'Alias', 'Estado'],
        cells: [null, null, null, 'Ativa'],
        menu: [
          'Editar',
          'Gerir os aliases',
          'Gerir as delegações',
          'Reinicializar',
          'Gerenciar meu serviço',
        ],
      },
    },
  },
  exchange: {
    product: 'Exchange',
    title: 'service-1',
    active: 1,
    target: 0,
    danger: -1,
    search: false,
    icons: [
      'pencil',
      'at',
      'users',
      'download',
      'upload',
      'cart',
      'shield',
      'rotate',
      'gear',
    ],
    buttonIcons: ['cart', 'chevron'],
    primary: [1, 0],
    cellKinds: ['email', 'text', 'bar', 'num', 'pill'],
    cardBar: [0.83, null],
    cardValue: ['5 / 6', 'https://ex3.mail.ovh.net'],
    loc: {
      fr: {
        emails: 'Emails',
        tabs: [
          "Vue d'ensemble",
          'Gestion des comptes',
          'Domaines associés',
          'Diagnostics',
          'Paramètres',
          'Opérations',
        ],
        sub: ['Compte email', 'Comptes partagés', 'Groupes', 'Ressources'],
        cards: [['Compte email', 'configurés'], ['Webmail :']],
        buttons: ['Commander des comptes', 'Actions'],
        cols: ['Compte email', 'Type', 'Quota utilisé', 'Alias', 'Statut'],
        cells: [null, 'Standard', null, null, 'Actif'],
        menu: [
          'Modifier',
          'Configurer les alias',
          'Configurer les délégations',
          'Exporter au format PST',
          'Augmenter la capacité',
          'Commander une licence Outlook',
          'Activer la double authentification',
          'Réinitialiser ce compte',
          'Gérer mon service',
        ],
      },
      en: {
        emails: 'Emails',
        tabs: [
          'Overview',
          'Account management',
          'Associated domains',
          'Diagnostics',
          'Settings',
          'Operations',
        ],
        sub: ['Email account', 'Shared accounts', 'Groups', 'Resources'],
        cards: [['Email account', 'configured'], ['Webmail:']],
        buttons: ['Order accounts', 'Actions'],
        cols: ['Email account', 'Type', 'Used quota', 'Alias', 'Status'],
        cells: [null, 'Standard', null, null, 'Active'],
        menu: [
          'Edit',
          'Configure aliases',
          'Configure delegations',
          'Export as PST',
          'Increase capacity',
          'Order an Outlook license',
          'Enable two-factor authentication',
          'Reset this account',
          'Manage my service',
        ],
      },
      de: {
        emails: 'Emails',
        tabs: [
          'Übersicht',
          'Verwaltung der Accounts',
          'Zugehörige Domains',
          'Diagnosen',
          'Einstellungen',
          'Vorgänge',
        ],
        sub: [
          'E-Mail-Account',
          'Freigegebene Postfächer',
          'Gruppen',
          'Ressourcen',
        ],
        cards: [['E-Mail-Account', 'konfiguriert'], ['Webmail:']],
        buttons: ['Accounts bestellen', 'Aktionen'],
        cols: [
          'E-Mail-Account',
          'Typ',
          'Genutztes Kontingent',
          'Alias',
          'Status',
        ],
        cells: [null, 'Standard', null, null, 'Aktiv'],
        menu: [
          'Ändern',
          'Aliase konfigurieren',
          'Berechtigungen konfigurieren',
          'Als PST exportieren',
          'Kapazität erhöhen',
          'Outlook-Lizenz bestellen',
          'Zwei-Faktor-Authentifizierung aktivieren',
          'Diesen Account zurücksetzen',
          'Mein Dienst verwalten',
        ],
      },
      es: {
        emails: 'Emails',
        tabs: [
          'Visión general',
          'Gestión de las cuentas',
          'Dominios asociados',
          'Diagnóstico',
          'Configuración',
          'Operaciones',
        ],
        sub: ['Cuenta de correo', 'Cuentas compartidas', 'Grupos', 'Recursos'],
        cards: [['Cuenta de correo', 'configuradas'], ['Webmail:']],
        buttons: ['Contratar cuentas', 'Acciones'],
        cols: [
          'Cuenta de correo',
          'Tipo',
          'Cuota utilizada',
          'Alias',
          'Estado',
        ],
        cells: [null, 'Standard', null, null, 'Activo'],
        menu: [
          'Modificar',
          'Configurar los alias',
          'Configurar las delegaciones',
          'Exportar en formato PST',
          'Aumentar la capacidad',
          'Contratar una licencia Outlook',
          'Activar la autenticación de doble factor',
          'Restaurar la cuenta',
          'Gestionar mi servicio',
        ],
      },
      it: {
        emails: 'Emails',
        tabs: [
          'Panoramica',
          'Gestione degli account',
          'Domini associati',
          'Diagnostica',
          'Impostazioni',
          'Operazioni',
        ],
        sub: ['Account email', 'Account condivisi ', 'Gruppi', 'Risorse'],
        cards: [['Account email', 'configurati'], ['Webmail:']],
        buttons: ['Ordina account', 'Azioni'],
        cols: ['Account email', 'Tipo', 'Quota utilizzata', 'Alias', 'Stato'],
        cells: [null, 'Standard', null, null, 'Attivo'],
        menu: [
          'Modificare',
          'Configura gli alias',
          'Configura le deleghe',
          'Esporta in formato PST',
          'Aumenta la capacità',
          'Ordina una licenza Outlook',
          "Attiva l'autenticazione a due fattori",
          'Reimposta questo account',
          'Gestisci il mio servizio',
        ],
      },
      pl: {
        emails: 'Emails',
        tabs: [
          'Przegląd',
          'Zarządzanie kontami',
          'Powiązane domeny',
          'Raporty diagnostyczne',
          'Ustawienia',
          'Operacje',
        ],
        sub: ['Konto e-mail', 'Konta współdzielone', 'Grupy', 'Zasoby'],
        cards: [
          ['Konto e-mail', 'skonfigurowanych'],
          ['Webmail - dostęp do poczty przez przeglądarkę:'],
        ],
        buttons: ['Zamówienie kont', 'Operacje'],
        cols: ['Konto e-mail', 'Typ', 'Wykorzystany limit', 'Alias', 'Status'],
        cells: [null, 'Standard', null, null, 'Aktywna'],
        menu: [
          'Edytuj',
          'Skonfiguruj aliasy',
          'Skonfiguruj delegowanie',
          'Eksportuj do formatu PST',
          'Zwiększ rozmiar',
          'Zamów licencję Outlook',
          'Włącz uwierzytelnianie dwuskładnikowe',
          'Zresetuj to konto',
          'Zarządzaj moją usługą',
        ],
      },
      pt: {
        emails: 'Emails',
        tabs: [
          'Visão geral',
          'Gestão das contas',
          'Domínios associados',
          'Diagnósticos',
          'Configurações',
          'Operações',
        ],
        sub: ['Conta de e-mail', 'Contas partilhadas', 'Grupos', 'Recursos'],
        cards: [['Conta de e-mail', 'configuradas'], ['Webmail:']],
        buttons: ['Encomendar contas', 'Ações'],
        cols: ['Conta de e-mail', 'Tipo', 'Quota utilizada', 'Alias', 'Estado'],
        cells: [null, 'Standard', null, null, 'Ativo'],
        menu: [
          'Alterar',
          'Configurar os alias',
          'Configurar as delegações',
          'Exportar em formato PST',
          'Aumentar a capacidade',
          'Encomendar uma licença Outlook',
          'Ativar a autenticação de duplo fator',
          'Reinicializar esta conta',
          'Gerenciar meu serviço',
        ],
      },
    },
  },
  zimbra: {
    product: 'Zimbra',
    title: 'service-1',
    active: 1,
    target: 0,
    danger: 6,
    search: true,
    icons: ['pencil', 'updown', 'share', 'gauge', 'gear', 'xcircle', 'trash'],
    buttonIcons: ['plus'],
    primary: [1],
    cellKinds: ['email', 'org', 'bar', 'pill'],
    cardBar: [],
    cardValue: [],
    loc: {
      fr: {
        emails: 'Emails',
        tabs: [
          "Vue d'ensemble",
          'Compte email',
          'Domaines associés',
          'Redirections',
        ],
        sub: [],
        cards: [],
        buttons: ['Nouveau compte'],
        cols: ['Compte email', 'Organisation', 'Quota utilisé', 'Statut'],
        cells: [null, null, null, 'Actif'],
        menu: [
          'Paramètres',
          "Changer d'offre",
          'Alias',
          'Gérer le quota',
          'Gérer mon service',
          'Résilier',
          'Supprimer',
        ],
      },
      en: {
        emails: 'Emails',
        tabs: ['Overview', 'Email account', 'Associated domains', 'Redirects'],
        sub: [],
        cards: [],
        buttons: ['New account'],
        cols: ['Email account', 'Organisation', 'Used quota', 'Status'],
        cells: [null, null, null, 'Active'],
        menu: [
          'Settings',
          'Change plan',
          'Alias',
          'Manage quota',
          'Manage service',
          'Terminate',
          'Delete',
        ],
      },
      de: {
        emails: 'Emails',
        tabs: [
          'Übersicht',
          'E-Mail-Account',
          'Zugehörige Domains',
          'Weiterleitungen',
        ],
        sub: [],
        cards: [],
        buttons: ['Neues Konto'],
        cols: [
          'E-Mail-Account',
          'Organisation',
          'Genutztes Kontingent',
          'Status',
        ],
        cells: [null, null, null, 'Aktiv'],
        menu: [
          'Einstellungen',
          'Angebot wechseln',
          'Alias',
          'Quota verwalten',
          'Meinen Dienst verwalten',
          'Kündigen',
          'Löschen',
        ],
      },
      es: {
        emails: 'Emails',
        tabs: [
          'Visión general',
          'Cuenta de correo',
          'Dominios asociados',
          'Redirecciones',
        ],
        sub: [],
        cards: [],
        buttons: ['Nueva cuenta'],
        cols: ['Cuenta de correo', 'Organización', 'Cuota utilizada', 'Estado'],
        cells: [null, null, null, 'Activo'],
        menu: [
          'Configuración',
          'Cambiar de plan',
          'Alias',
          'Gestionar la capacidad',
          'Gestionar mi servicio',
          'Cancelar',
          'Eliminar',
        ],
      },
      it: {
        emails: 'Emails',
        tabs: [
          'Panoramica',
          'Account email',
          'Domini associati',
          'Reindirizzamenti',
        ],
        sub: [],
        cards: [],
        buttons: ['Nuovo account'],
        cols: ['Account email', 'Organizzazione', 'Quota utilizzata', 'Stato'],
        cells: [null, null, null, 'Attivo'],
        menu: [
          'Impostazioni',
          'Modificare soluzione',
          'Alias',
          'Gestisci la quota',
          'Gestire il mio servizio',
          'Disattiva',
          'Eliminare',
        ],
      },
      pl: {
        emails: 'Emails',
        tabs: [
          'Przegląd',
          'Konto e-mail',
          'Powiązane domeny',
          'Przekierowania',
        ],
        sub: [],
        cards: [],
        buttons: ['Nowe konto'],
        cols: ['Konto e-mail', 'Organizacja', 'Wykorzystany limit', 'Status'],
        cells: [null, null, null, 'Aktywna'],
        menu: [
          'Ustawienia',
          'Zmień ofertę',
          'Alias',
          'Zarządzaj limitem',
          'Zarządzaj usługą',
          'Zrezygnuj',
          'Usuń',
        ],
      },
      pt: {
        emails: 'Emails',
        tabs: [
          'Visão geral',
          'Conta de e-mail',
          'Domínios associados',
          'Reencaminhamentos',
        ],
        sub: [],
        cards: [],
        buttons: ['Nova conta'],
        cols: ['Conta de e-mail', 'Organização', 'Quota utilizada', 'Estado'],
        cells: [null, null, null, 'Ativo'],
        menu: [
          'Definições',
          'Mudar de oferta',
          'Alias',
          'Gerir o limite',
          'Gerir o meu serviço',
          'Rescindir',
          'Eliminar',
        ],
      },
    },
  },
};

// Lucide-style icons (24 × 24, stroke): "M…" a path, "Ccx cy r" a circle,
// "Dcx cy" a dot (no space after the letter).
const ICONS: Record<string, string[]> = {
  pencil: ['M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z'],
  at: ['M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8', 'C12 12 4'],
  users: [
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
    'C9 7 4',
    'M22 21v-2a4 4 0 0 0-3-3.87',
    'M16 3.13a4 4 0 0 1 0 7.75',
  ],
  download: [
    'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4',
    'M7 10l5 5 5-5',
    'M12 15V3',
  ],
  upload: [
    'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4',
    'M17 8l-5-5-5 5',
    'M12 3v12',
  ],
  cart: [
    'C8 21 1',
    'C19 21 1',
    'M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12',
  ],
  shield: [
    'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z',
    'm9 12 2 2 4-4',
  ],
  rotate: ['M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8', 'M3 3v5h5'],
  gear: [
    'C12 12 3',
    'M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1',
  ],
  updown: ['m21 16-4 4-4-4', 'M17 20V4', 'm3 8 4-4 4 4', 'M7 4v16'],
  share: [
    'C18 5 3',
    'C6 12 3',
    'C18 19 3',
    'M8.59 13.51l6.83 3.98',
    'M15.41 6.51l-6.82 3.98',
  ],
  gauge: ['m12 14 4-4', 'M3.34 19a10 10 0 1 1 17.32 0'],
  xcircle: ['C12 12 10', 'm15 9-6 6', 'm9 9 6 6'],
  trash: [
    'M3 6h18',
    'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6',
    'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2',
  ],
  plus: ['M5 12h14', 'M12 5v14'],
  swap: ['M8 3 4 7l4 4', 'M4 7h16', 'm16 21 4-4-4-4', 'M20 17H4'],
  chevron: ['m6 9 6 6 6-6'],
  ext: [
    'M15 3h6v6',
    'M10 14 21 3',
    'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6',
  ],
  search: ['C11 11 8', 'm21 21-4.3-4.3'],
  home: [
    'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8',
    'M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  ],
  mail: [
    'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    'm22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7',
  ],
  kebab: ['D12 5', 'D12 12', 'D12 19'],
};

type Offer = 'mxplan' | 'mxplanLegacy' | 'emailpro' | 'exchange' | 'zimbra';

interface LocaleStrings {
  emails: string;
  tabs: string[];
  sub: string[];
  cards: string[][];
  buttons: string[];
  cols: string[];
  cells: (string | null)[];
  menu: string[];
}

interface OfferSpec {
  product: string;
  title: string;
  active: number;
  target: number;
  danger: number;
  search: boolean;
  icons: (string | null)[];
  buttonIcons: string[];
  primary: number[];
  cellKinds: string[];
  cardBar: (number | null)[];
  cardValue: string[];
  loc: Record<string, LocaleStrings>;
}

const ROWS = ['user@example.com', 'user2@example.com', 'user3@example.com'];
const BARS = [0.12, 0.05, 0.3];

function Icon({ name }: { name: string | null }) {
  const parts = name ? ICONS[name] : undefined;
  if (!parts) return null;
  return (
    <svg
      className="cam__icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      {parts.map((p) => {
        if (p.startsWith('C')) {
          const [cx, cy, r] = p.slice(1).trim().split(' ').map(Number);
          return <circle key={p} cx={cx} cy={cy} r={r} />;
        }
        if (p.startsWith('D')) {
          const [cx, cy] = p.slice(1).trim().split(' ').map(Number);
          return (
            <circle key={p} cx={cx} cy={cy} r={1.6} className="cam__dot" />
          );
        }
        return <path key={p} d={p} />;
      })}
    </svg>
  );
}

/**
 * A crop of the OVHcloud Console at its real scale, as the guides' Console
 * screenshots show it: the offer's tabs (and Exchange sub-tabs), the accounts
 * table (email, used quota, status) and the row menu (⋮) of the first account
 * open, with the ⋮ button and the entry to click framed in blue. Real,
 * localized Console strings; example addresses from the examples charter;
 * Console sizes measured on the 1280 px screenshots (14 px text, 52 px rows,
 * 32 px menu entries). Fixed light palette so it reads as a screenshot in
 * both doc themes; tabs that run out of room are cut, like a cropped screenshot.
 */
export function ConsoleAccountMenu({ offer }: { offer: Offer }) {
  const lang = useLang();
  const spec = STRINGS[offer];
  // `.md` export: a picture of the interface, the steps already say it.
  if (!spec || process.env.__SSR_MD__) return null;
  const s = spec.loc[lang] ?? spec.loc.en;
  const statusCol = s.cols.length - 1;
  const quotaCol = spec.cellKinds.indexOf('bar');
  const pill = s.cells[statusCol];
  return (
    <div
      className="cam"
      role="img"
      aria-label={`${s.tabs[spec.active]} — ⋮ — ${s.menu[spec.target]}`}
      style={{ ['--cam-items' as string]: String(s.menu.length) }}
    >
      <div className="cam__crop" aria-hidden="true">
        <div className="cam__tabs">
          {s.tabs.map((tab, i) => (
            <span
              key={tab}
              className={
                i === spec.active ? 'cam__tab cam__tab--on' : 'cam__tab'
              }
            >
              {tab}
            </span>
          ))}
        </div>
        {s.sub.length > 0 && (
          <div className="cam__tabs cam__tabs--sub">
            {s.sub.map((tab, i) => (
              <span
                key={tab}
                className={i === 0 ? 'cam__tab cam__tab--on' : 'cam__tab'}
              >
                {tab}
              </span>
            ))}
          </div>
        )}
        <div className="cam__table">
          <div className="cam__tr cam__tr--head">
            <span>{s.cols[0]}</span>
            <span>{quotaCol >= 0 ? s.cols[quotaCol] : ''}</span>
            <span>{s.cols[statusCol]}</span>
            <span />
          </div>
          {ROWS.map((email, row) => (
            <div key={email} className="cam__tr">
              <span>{email}</span>
              <span className="cam__bar">
                <span style={{ width: `${BARS[row] * 100}%` }} />
              </span>
              <span>
                {pill ? (
                  <span className="cam__pill">
                    <span className="cam__pill-dot" />
                    {pill}
                  </span>
                ) : (
                  '-'
                )}
              </span>
              <span
                className={row === 0 ? 'cam__kebab cam__lit' : 'cam__kebab'}
              >
                <Icon name="kebab" />
              </span>
            </div>
          ))}
          <div className="cam__menu">
            {s.menu.map((item, i) => (
              <span
                key={item}
                className={[
                  'cam__item',
                  i === spec.target && 'cam__lit',
                  i === spec.danger && 'cam__item--danger',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <Icon name={spec.icons[i]} />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConsoleAccountMenu;
