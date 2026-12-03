import { useLang } from '@rspress/core/runtime';
import type { ReactNode } from 'react';
import './WebmailScreen.css';

type Screen =
  | 'owa-gear-menu'
  | 'owa-my-account'
  | 'owa-change-password'
  | 'zimbra-account-menu';
type Ui = 'owa' | 'zimbra';

// Interface labels of the two webmails, per language. Zimbra: the modern
// webmail's own translation files (zimbra1.mail.ovh.net/modern, bundle
// 9f6826efab6056d57762, read on 2026-12-03), quoted as they are. OWA: its own
// translation files (Exchange 15.2.2562.57, scripts/<lang>/, read on 2026-12-03
// from a signed-in session; pt = pt-pt): the Options page and the password
// panel use options.strings, the gear menu the shell strings (keys suffixed
// #menu where the two differ). English from OVHcloud's screenshots. A label
// with no source in a language is null and drawn as a neutral shape.
const STRINGS: Record<Ui, Record<string, Record<string, string | null>>> = {
  owa: {
    Options: {
      fr: 'Options',
      de: 'Optionen',
      es: 'Opciones',
      it: 'Opzioni',
      pl: 'Opcje',
      pt: 'Opções',
    },
    'Automatic replies': {
      fr: 'Réponses automatiques',
      de: 'Automatische Antworten',
      es: 'Respuestas automáticas',
      it: 'Risposte automatiche',
      pl: 'Odpowiedzi automatyczne',
      pt: 'Respostas automáticas',
    },
    'Inbox and sweep rules': {
      fr: 'Règles de boîte de réception et de rangement',
      de: 'Posteingangs- und Aufräumregeln',
      es: 'Reglas de la bandeja de entrada y limpieza',
      it: 'Regole Posta in arrivo e organizzazione',
      pl: 'Skrzynka odbiorcza i reguły oczyszczania',
      pt: 'Regras da caixa de entrada e de varrer',
    },
    General: {
      fr: 'Général',
      de: 'Allgemein',
      es: 'General',
      it: 'Generale',
      pl: 'Ogólne',
      pt: 'Geral',
    },
    'My account': {
      fr: 'Mon compte',
      de: 'Mein Konto',
      es: 'Mi cuenta',
      it: 'Il mio account',
      pl: 'Moje konto',
      pt: 'A minha conta',
    },
    'Change your password': {
      fr: 'Modifier votre mot de passe',
      de: 'Ihr Kennwort ändern',
      es: 'Cambie su contraseña',
      it: 'Modifica password',
      pl: 'Zmień hasło',
      pt: 'Alterar a palavra-passe',
    },
    Save: {
      fr: 'Enregistrer',
      de: 'Speichern',
      es: 'Guardar',
      it: 'Salva',
      pl: 'Zapisz',
      pt: 'Guardar',
    },
    Mail: {
      fr: 'Courrier',
      de: 'E-Mail',
      es: 'Correo',
      it: 'Posta',
      pl: 'Poczta',
      pt: 'Correio',
    },
    'Automatic processing': {
      fr: 'Traitement automatique',
      de: 'Automatische Verarbeitung',
      es: 'Procesamiento automático',
      it: 'Elaborazione automatica',
      pl: 'Automatyczne przetwarzanie',
      pt: 'Processamento automático',
    },
    'Change password': {
      fr: 'Changer le mot de passe',
      de: 'Kennwort ändern',
      es: 'Cambiar contraseña',
      it: 'Cambia password',
      pl: 'Zmienianie hasła',
      pt: 'Alterar palavra-passe',
    },
    'First name': {
      fr: 'Prénom',
      de: 'Vorname',
      es: 'Nombre',
      it: 'Nome',
      pl: 'Imię',
      pt: 'Nome próprio',
    },
    'Last name': {
      fr: 'Nom',
      de: 'Nachname',
      es: 'Apellidos',
      it: 'Cognome',
      pl: 'Nazwisko',
      pt: 'Apelido',
    },
    'Email address': {
      fr: 'Adresse de courrier',
      de: 'E-Mail-Adresse',
      es: 'Dirección de correo electrónico',
      it: 'Indirizzo di posta elettronica',
      pl: 'Adres e-mail',
      pt: 'Endereço de e-mail',
    },
    Refresh: {
      fr: 'Actualiser',
      de: 'Aktualisieren',
      es: 'Actualizar',
      it: 'Aggiorna',
      pl: 'Odśwież',
      pt: 'Atualizar',
    },
    'Offline settings': {
      fr: 'Paramètres hors connexion',
      de: 'Offlineeinstellungen',
      es: 'Configuración sin conexión',
      it: 'Impostazioni offline',
      pl: 'Ustawienia trybu offline',
      pt: 'Definições offline',
    },
    'Change theme': {
      fr: 'Modifier le thème',
      de: 'Design ändern',
      es: 'Cambiar tema',
      it: 'Cambia tema',
      pl: 'Zmiana motywu',
      pt: 'Alterar tema',
    },
    Shortcuts: {
      fr: 'Raccourcis',
      de: 'Verknüpfungen',
      es: 'Accesos directos',
      it: 'Collegamenti',
      pl: 'Skróty',
      pt: 'Atalhos',
    },
    'Keyboard shortcuts': {
      fr: 'Raccourcis clavier',
      de: 'Tastenkombinationen',
      es: 'Métodos abreviados de teclado',
      it: 'Scelte rapide da tastiera',
      pl: 'Skróty klawiaturowe',
      pt: 'Atalhos de teclado',
    },
    Discard: {
      fr: 'Ignorer',
      de: 'Verwerfen',
      es: 'Descartar',
      it: 'Rimuovi',
      pl: 'Odrzuć',
      pt: 'Eliminar',
    },
    'Email address:': {
      fr: 'Adresse de courrier :',
      de: 'E-Mail-Adresse:',
      es: 'Dirección de correo electrónico:',
      it: 'Indirizzo di posta elettronica:',
      pl: 'Adres e-mail:',
      pt: 'Endereço de e-mail:',
    },
    'Current password:': {
      fr: 'Mot de passe actuel :',
      de: 'Aktuelles Kennwort:',
      es: 'Contraseña actual:',
      it: 'Password corrente:',
      pl: 'Bieżące hasło:',
      pt: 'Palavra-passe atual:',
    },
    'New password:': {
      fr: 'Nouveau mot de passe :',
      de: 'Neues Kennwort:',
      es: 'Nueva contraseña:',
      it: 'Nuova password:',
      pl: 'Nowe hasło:',
      pt: 'Nova palavra-passe:',
    },
    'Confirm new password:': {
      fr: 'Confirmer le nouveau mot de passe :',
      de: 'Neues Kennwort bestätigen:',
      es: 'Confirmar contraseña nueva:',
      it: 'Conferma la nuova password:',
      pl: 'Potwierdź nowe hasło:',
      pt: 'Confirme a nova palavra-passe:',
    },
    'Enter your current password, type a new password, and then type it again to confirm it.':
      {
        fr: 'Saisissez votre mot de passe actuel ainsi qu’un nouveau mot de passe, puis entrez à nouveau ce dernier pour confirmation.',
        de: 'Geben Sie das aktuelle Kennwort und dann ein neues Kennwort ein. Geben Sie das neue Kennwort anschließend zur Bestätigung ein weiteres Mal ein.',
        es: 'Introduzca la contraseña actual, escriba una nueva contraseña y escríbala de nuevo para confirmarla.',
        it: 'Immetti la password corrente, digita la nuova password e quindi digitala di nuovo per confermarla.',
        pl: 'Podaj bieżące hasło, później wpisz nowe, po czym powtórz je w celu potwierdzenia.',
        pt: 'Introduza a sua palavra-passe atual, introduza uma palavra-passe nova e, em seguida, escreva-a novamente para a confirmar.',
      },
    'Display name': {
      fr: 'Nom d’affichage',
      de: 'Anzeigename',
      es: 'Nombre para mostrar',
      it: 'Nome visualizzato',
      pl: 'Nazwa wyświetlana',
      pt: 'Nome a apresentar',
    },
    'Display settings': {
      fr: "Paramètres d'affichage",
      de: 'Anzeigeeinstellungen',
      es: 'Configuración de visualización',
      it: 'Impostazioni di visualizzazione',
      pl: 'Ustawienia wyświetlania',
      pt: 'Definições de apresentação',
    },
    'Manage add-ins': {
      fr: 'Gérer les compléments',
      de: 'Add-Ins verwalten',
      es: 'Administrar complementos',
      it: 'Gestisci componenti aggiuntivi',
      pl: 'Zarządzaj dodatkami',
      pt: 'Gerir suplementos',
    },
    'Change theme#menu': {
      fr: 'Modifier le thème',
      de: 'Design ändern',
      es: 'Cambiar tema',
      it: 'Cambia il tema',
      pl: 'Zmień motyw',
      pt: 'Alterar tema',
    },
    'Offline settings#menu': {
      fr: 'Paramètres hors connexion',
      de: 'Offlineeinstellungen',
      es: 'Configuración sin conexión',
      it: 'Impostazioni offline',
      pl: 'Ustawienia trybu offline',
      pt: 'Definições offline',
    },
  },
  zimbra: {
    Inbox: {
      fr: 'Boîte de réception',
      de: 'Posteingang',
      es: 'Bandeja de entrada',
      it: 'In arrivo',
      pl: 'Skrzynka odbiorcza',
      pt: 'Caixa de entrada',
    },
    Drafts: {
      fr: 'Brouillons',
      de: 'Entwürfe',
      es: 'Borradores',
      it: 'Bozze',
      pl: 'Kopie robocze',
      pt: 'Rascunhos',
    },
    Sent: {
      fr: 'Envoyés',
      de: 'Gesendet',
      es: 'Enviados',
      it: 'Posta inviata',
      pl: 'Wysłane',
      pt: 'Enviados',
    },
    Archive: {
      fr: 'Archive',
      de: 'Archiv',
      es: 'Archivo',
      it: 'Archivio',
      pl: 'Archiwum',
      pt: 'Arquivo',
    },
    Spam: {
      fr: 'Spam',
      de: 'Spam',
      es: 'Spam',
      it: 'Spam',
      pl: 'Spam',
      pt: 'Spam',
    },
    Trash: {
      fr: 'Corbeille',
      de: 'Papierkorb',
      es: 'Papelera',
      it: 'Cestino',
      pl: 'Kosz',
      pt: 'Lixo',
    },
    'NEW MESSAGE': {
      fr: 'Nouveau e-mail',
      de: 'Neue Mail',
      es: 'Nuevo mensaje',
      it: 'Nuovo messaggio',
      pl: 'Nowa wiadomość',
      pt: 'Nova mensagem',
    },
    'Change Password': {
      fr: 'Changer le mot de passe',
      de: 'Passwort ändern',
      es: 'Cambiar contraseña',
      it: 'Cambia password',
      pl: 'Zmień hasło',
      pt: 'Alterar palavra-passe',
    },
    'Change Profile Image': {
      fr: "Changer l'image du profil",
      de: 'Profilbild ändern',
      es: 'Cambiar la imagen de perfil',
      it: 'Cambia immagine del profilo',
      pl: 'Zmień zdjęcie profilowe',
      pt: 'Alterar imagem do perfil',
    },
    Logout: {
      fr: 'Déconnexion',
      de: 'Abmelden',
      es: 'Cerrar sesión',
      it: 'Esci',
      pl: 'Wyloguj',
      pt: 'Terminar sessão',
    },
    Settings: {
      fr: 'Paramètres',
      de: 'Einstellungen',
      es: 'Configuración',
      it: 'Impostazioni',
      pl: 'Ustawienia',
      pt: 'Definições',
    },
    Language: {
      fr: 'Langue',
      de: 'Sprache',
      es: 'Idioma',
      it: 'Lingua',
      pl: 'Język',
      pt: 'Idioma',
    },
    Help: {
      fr: 'Aide',
      de: 'Hilfe',
      es: 'Ayuda',
      it: 'Aiuto',
      pl: 'Pomoc',
      pt: 'Ajuda',
    },
    'Search your mailbox': {
      fr: 'Rechercher dans boîte aux lettres',
      de: 'Postfach durchsuchen',
      es: 'Buscar en buzón de correo',
      it: 'Cerca casella di posta',
      pl: 'Wyszukaj skrzynka pocztowa',
      pt: 'Pesquisar caixa de correio',
    },
    mail: {
      fr: 'Messagerie',
      de: 'Mail',
      es: 'Correo',
      it: 'Email',
      pl: 'Poczta',
      pt: 'Correio',
    },
    About: {
      fr: 'À propos',
      de: 'Info',
      es: 'Acerca de',
      it: 'Informazioni su',
      pl: 'Informacje',
      pt: 'Sobre',
    },
  },
};

interface WebmailScreenProps {
  screen: Screen;
  /** The entry to click, as the guide names it in this language. */
  target: string;
  /** owa-my-account: the expanded group (General) and the selected page (My account). */
  group?: string;
  page?: string;
}

const Svg = ({ d, className }: { d: string[]; className?: string }) => (
  <svg
    className={className ?? 'wms__icon'}
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
  >
    {d.map((p) => (
      <path key={p} d={p} />
    ))}
  </svg>
);

const GEAR = [
  'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z',
  'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
];
const BELL = [
  'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9',
  'M10.3 21a1.94 1.94 0 0 0 3.4 0',
];
const SEARCH = ['M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0z', 'm21 21-4.3-4.3'];
const CHECK = ['M20 6 9 17l-5-5'];
const CROSS = ['M18 6 6 18', 'm6 6 12 12'];
const BACK = ['M12 8l-4 4 4 4', 'M16 12H8'];
const SAVE = [
  'M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z',
  'M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7',
  'M7 3v4a1 1 0 0 0 1 1h7',
];

/** A label, or — only where no source gave one — a neutral shape of about its width. */
function Label({
  text,
  w,
}: {
  text: string | null | undefined;
  w: number;
}): ReactNode {
  if (text) return text;
  return <span className="wms__skel" style={{ width: w }} />;
}

/** The entries of a list that have a label in this language: unsourced ones are left out. */
function only(
  t: (key: string) => string | null,
  keys: string[],
): [string, string][] {
  return keys.flatMap((k) => {
    const v = t(k);
    return v ? [[k, v] as [string, string]] : [];
  });
}

function useT(ui: Ui) {
  const lang = useLang();
  return (key: string): string | null => {
    const row = STRINGS[ui][key];
    if (!row) return null;
    return row[lang] ?? (lang === 'en' ? key.replace(/#.*$/, '') : null);
  };
}

/** OWA (Outlook Web App, the webmail of MX Plan OWA, Email Pro and Exchange). */
function OwaBar({ gearLit }: { gearLit?: boolean }) {
  const t = useT('owa');
  return (
    <div className="wms__owa-bar">
      <span className="wms__owa-waffle">
        {['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'].map((k) => (
          <span key={k} />
        ))}
      </span>
      <span className="wms__owa-app">
        <Label text={t('Mail')} w={48} />
      </span>
      <span className="wms__owa-tools">
        <span className="wms__owa-tool">
          <Svg d={BELL} />
        </span>
        <span
          className={
            gearLit ? 'wms__owa-tool wms__lit wms__lit--dark' : 'wms__owa-tool'
          }
        >
          <Svg d={GEAR} />
        </span>
        <span className="wms__owa-tool wms__owa-help">?</span>
        <span className="wms__owa-avatar" />
      </span>
    </div>
  );
}

function OwaGearMenu({ target }: { target: string }) {
  const t = useT('owa');
  return (
    <div className="wms__frame wms__frame--owa">
      <OwaBar gearLit />
      <div className="wms__owa-under">
        <div className="wms__owa-list">
          {['John SMITH', 'Jane SMITH', 'My Company'].map((who) => (
            <span key={who} className="wms__owa-mail">
              <span className="wms__owa-from">{who}</span>
              <span className="wms__skel" style={{ width: 150 }} />
            </span>
          ))}
        </div>
        <div className="wms__owa-menu">
          {only(t, [
            'Refresh',
            'Automatic replies',
            'Display settings',
            'Manage add-ins',
          ]).map(([k, v]) => (
            <span key={k} className="wms__owa-item">
              {v}
            </span>
          ))}
          <span className="wms__owa-sep" />
          {only(t, ['Offline settings#menu', 'Change theme#menu']).map(
            ([k, v]) => (
              <span key={k} className="wms__owa-item">
                {v}
              </span>
            ),
          )}
          <span className="wms__owa-item wms__lit">{target}</span>
        </div>
      </div>
    </div>
  );
}

function OwaMyAccount({
  target,
  group,
  page,
}: {
  target: string;
  group?: string;
  page?: string;
}) {
  const t = useT('owa');
  return (
    <div className="wms__frame wms__frame--owa-options">
      <div className="wms__owa-nav">
        <span className="wms__owa-back">
          <Svg d={BACK} className="wms__icon wms__icon--circle" />
          <Label text={t('Options')} w={56} />
        </span>
        {only(t, ['Shortcuts']).map(([k, v]) => (
          <span key={k} className="wms__owa-navitem">
            {v}
          </span>
        ))}
        <span className="wms__owa-navgroup wms__lit">▴ {group}</span>
        <span className="wms__owa-navitem wms__owa-navitem--sub wms__owa-navitem--on wms__lit">
          {page}
        </span>
        {only(t, ['Change theme', 'Keyboard shortcuts']).map(([k, v]) => (
          <span key={k} className="wms__owa-navitem wms__owa-navitem--sub">
            {v}
          </span>
        ))}
        <span className="wms__owa-navgroup">
          ▴ <Label text={t('Mail')} w={40} />
        </span>
        <span className="wms__owa-navitem wms__owa-navitem--sub">
          ▴ <Label text={t('Automatic processing')} w={110} />
        </span>
        {['Automatic replies', 'Inbox and sweep rules'].map((k) => (
          <span key={k} className="wms__owa-navitem wms__owa-navitem--subsub">
            <Label text={t(k)} w={110} />
          </span>
        ))}
      </div>
      <div className="wms__owa-page">
        <span className="wms__owa-actions">
          <span className="wms__owa-action wms__owa-action--muted">
            <Svg d={SAVE} />
            <Label text={t('Save')} w={36} />
          </span>
          {t('Discard') && (
            <span className="wms__owa-action wms__owa-action--muted">
              <Svg d={CROSS} />
              {t('Discard')}
            </span>
          )}
        </span>
        <span className="wms__owa-title">{page}</span>
        <span className="wms__owa-photo" />
        {[
          ['First name', 'John'],
          ['Last name', 'SMITH'],
          ['Display name', 'John SMITH'],
          ['Email address', 'user@example.com'],
        ].map(([k, v]) => (
          <span key={k} className="wms__owa-field">
            <span className="wms__owa-label">
              <Label text={t(k)} w={70} />
            </span>
            <span className="wms__owa-input">{v}</span>
          </span>
        ))}
        <span className="wms__owa-link wms__lit">{target}</span>
      </div>
    </div>
  );
}

function OwaChangePassword({ target }: { target: string }) {
  const t = useT('owa');
  return (
    <div className="wms__frame wms__frame--owa-panel">
      <div className="wms__owa-panel">
        <span className="wms__owa-actions wms__owa-actions--panel">
          <span className="wms__owa-action wms__lit">
            <Svg d={CHECK} />
            {target}
          </span>
          {t('Discard') && (
            <span className="wms__owa-action">
              <Svg d={CROSS} />
              {t('Discard')}
            </span>
          )}
        </span>
        <span className="wms__owa-panel-title">
          <Label text={t('Change password')} w={190} />
        </span>
        {t(
          'Enter your current password, type a new password, and then type it again to confirm it.',
        ) && (
          <span className="wms__owa-text">
            {t(
              'Enter your current password, type a new password, and then type it again to confirm it.',
            )}
          </span>
        )}
        <span className="wms__owa-pwrow">
          {t('Email address:') ?? t('Email address')}
          <span className="wms__owa-value">user@example.com</span>
        </span>
        {['Current password:', 'New password:', 'Confirm new password:'].map(
          (k) => (
            <span key={k} className="wms__owa-pwrow">
              <Label text={t(k)} w={110} />
              <span className="wms__owa-input wms__owa-input--pw">
                ••••••••••
              </span>
            </span>
          ),
        )}
      </div>
    </div>
  );
}

/** Zimbra webmail (MX Plan Zimbra, Zimbra Starter and Pro). */
function ZimbraAccountMenu({ target }: { target: string }) {
  const t = useT('zimbra');
  return (
    <div className="wms__frame wms__frame--zimbra">
      <div className="wms__zim-bar">
        <span className="wms__zim-logo">zimbra</span>
        <span className="wms__zim-app">
          <svg
            className="wms__icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
            <path d="m3 7 9 6 9-6" />
          </svg>
        </span>
        <span className="wms__zim-search">
          <Svg d={SEARCH} />
          <span className="wms__zim-placeholder">
            {t('Search your mailbox')}
          </span>
        </span>
        <span className="wms__zim-user wms__lit">
          <span className="wms__zim-avatar" />
          user ▾
        </span>
        <span className="wms__zim-gear">
          <Svg d={GEAR} />
        </span>
      </div>
      <div className="wms__zim-sub">{t('mail')}</div>
      <div className="wms__zim-under">
        <div className="wms__zim-folders">
          <span className="wms__zim-new">
            <Label text={t('NEW MESSAGE')} w={90} />
          </span>
          {['Inbox', 'Drafts', 'Sent', 'Archive', 'Spam', 'Trash'].map(
            (k, i) => (
              <span
                key={k}
                className={
                  i === 0
                    ? 'wms__zim-folder wms__zim-folder--on'
                    : 'wms__zim-folder'
                }
              >
                <Label text={t(k)} w={50} />
              </span>
            ),
          )}
        </div>
        <div className="wms__zim-menu">
          <span className="wms__zim-item wms__lit">{target}</span>
          <span className="wms__zim-item">
            <Label text={t('Change Profile Image')} w={150} />
          </span>
          <span className="wms__zim-item">
            <Label text={t('Logout')} w={60} />
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * A crop of the webmail at its real scale, as the guides' webmail screenshots
 * show it (OWA 2016-style interface, Zimbra's modern interface), with the
 * element to click framed in blue like ConsoleAccountMenu. The entry to click
 * is the label the guide names in its own language (props); the rest of the
 * interface uses the sourced labels above.
 */
export function WebmailScreen({
  screen,
  target,
  group,
  page,
}: WebmailScreenProps) {
  // `.md` export: a picture of the interface, the steps already say it.
  if (process.env.__SSR_MD__) return null;
  const label = [group, page, target].filter(Boolean).join(' — ');
  return (
    <div className="wms" role="img" aria-label={label}>
      <div className="wms__crop" aria-hidden="true">
        {screen === 'owa-gear-menu' && <OwaGearMenu target={target} />}
        {screen === 'owa-my-account' && (
          <OwaMyAccount target={target} group={group} page={page} />
        )}
        {screen === 'owa-change-password' && (
          <OwaChangePassword target={target} />
        )}
        {screen === 'zimbra-account-menu' && (
          <ZimbraAccountMenu target={target} />
        )}
      </div>
    </div>
  );
}

export default WebmailScreen;
