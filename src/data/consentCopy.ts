import type { LegalLocale } from '@/lib/legal';
import { LEGAL_PATHS } from '@/lib/legal';

export interface ConsentCopy {
  title: string;
  description: string;
  accept: string;
  reject: string;
  configure: string;
  save: string;
  close: string;
  preferencesTitle: string;
  preferencesIntro: string;
  necessaryTitle: string;
  necessaryDesc: string;
  analyticsTitle: string;
  analyticsDesc: string;
  adsTitle: string;
  adsDesc: string;
  moreTitle: string;
  moreDesc: string;
  footerNotice: string;
  footerPrivacy: string;
  footerCookies: string;
  settings: string;
}

export const CONSENT_COPY: Record<LegalLocale, ConsentCopy> = {
  es: {
    title: 'Cookies en Noche Madrid Press',
    description:
      'Usamos cookies técnicas necesarias para que la web funcione. Las cookies analíticas y publicitarias solo se activan si las aceptas. Puedes aceptar, rechazar o configurar con la misma facilidad.',
    accept: 'Aceptar',
    reject: 'Rechazar',
    configure: 'Configurar',
    save: 'Guardar preferencias',
    close: 'Cerrar',
    preferencesTitle: 'Configurar cookies',
    preferencesIntro:
      'Las cookies técnicas permanecen siempre activas. Las categorías analítica y publicitaria están desactivadas hasta que las aceptes.',
    necessaryTitle: 'Técnicas (siempre activas)',
    necessaryDesc:
      'Necesarias para la seguridad, la sesión de acreditación, recordar tu elección de cookies y conservar el identificador del clic del anuncio durante la visita.',
    analyticsTitle: 'Analíticas',
    analyticsDesc:
      'Google Analytics 4 y Microsoft Clarity, para medir el uso de la sala de prensa. Clarity solo se carga si aceptas esta categoría.',
    adsTitle: 'Publicitarias',
    adsDesc:
      'Google Ads y etiquetas asociadas a través de Google Tag Manager, para medir campañas y conversiones.',
    moreTitle: 'Más información',
    moreDesc: 'Consulta la política de cookies y la política de privacidad. Puedes cambiar tu elección en cualquier momento desde el pie de página.',
    footerNotice: 'Aviso legal',
    footerPrivacy: 'Privacidad',
    footerCookies: 'Cookies',
    settings: 'Configurar cookies',
  },
  en: {
    title: 'Cookies on Noche Madrid Press',
    description:
      'We use necessary technical cookies so the site can work. Analytics and advertising cookies are used only if you accept them. You can accept, reject or configure them with equal ease.',
    accept: 'Accept',
    reject: 'Reject',
    configure: 'Configure',
    save: 'Save preferences',
    close: 'Close',
    preferencesTitle: 'Configure cookies',
    preferencesIntro:
      'Technical cookies stay on at all times. Analytics and advertising categories remain off until you accept them.',
    necessaryTitle: 'Technical (always on)',
    necessaryDesc:
      'Required for security, the accreditation session, remembering your cookie choice and keeping the ad click identifier for this visit.',
    analyticsTitle: 'Analytics',
    analyticsDesc:
      'Google Analytics 4 and Microsoft Clarity, used to measure how the press room is used. Clarity loads only if you accept this category.',
    adsTitle: 'Advertising',
    adsDesc:
      'Google Ads and related tags through Google Tag Manager, used to measure campaigns and conversions.',
    moreTitle: 'More information',
    moreDesc: 'Read the cookie policy and the privacy policy. You can change your choice at any time from the footer.',
    footerNotice: 'Legal notice',
    footerPrivacy: 'Privacy',
    footerCookies: 'Cookies',
    settings: 'Configure cookies',
  },
  it: {
    title: 'Cookie su Noche Madrid Press',
    description:
      'Usiamo cookie tecnici necessari al funzionamento del sito. I cookie analitici e pubblicitari si attivano solo se li accetti. Puoi accettare, rifiutare o configurare con la stessa facilità.',
    accept: 'Accetta',
    reject: 'Rifiuta',
    configure: 'Configura',
    save: 'Salva preferenze',
    close: 'Chiudi',
    preferencesTitle: 'Configura i cookie',
    preferencesIntro:
      'I cookie tecnici restano sempre attivi. Le categorie analitica e pubblicitaria restano disattivate finché non le accetti.',
    necessaryTitle: 'Tecnici (sempre attivi)',
    necessaryDesc:
      'Necessari per la sicurezza, la sessione di accredito, ricordare la tua scelta sui cookie e conservare l’identificativo del clic dell’annuncio durante la visita.',
    analyticsTitle: 'Analitici',
    analyticsDesc:
      'Google Analytics 4 e Microsoft Clarity, per misurare l’uso della sala stampa. Clarity si carica solo se accetti questa categoria.',
    adsTitle: 'Pubblicitari',
    adsDesc:
      'Google Ads e tag collegati tramite Google Tag Manager, per misurare campagne e conversioni.',
    moreTitle: 'Ulteriori informazioni',
    moreDesc: 'Consulta l’informativa cookie e l’informativa privacy. Puoi modificare la scelta in qualsiasi momento dal piè di pagina.',
    footerNotice: 'Note legali',
    footerPrivacy: 'Privacy',
    footerCookies: 'Cookie',
    settings: 'Configura cookie',
  },
  fr: {
    title: 'Cookies sur Noche Madrid Press',
    description:
      'Nous utilisons des cookies techniques nécessaires au fonctionnement du site. Les cookies analytiques et publicitaires ne sont activés que si vous les acceptez. Vous pouvez accepter, refuser ou configurer aussi facilement.',
    accept: 'Accepter',
    reject: 'Refuser',
    configure: 'Configurer',
    save: 'Enregistrer les préférences',
    close: 'Fermer',
    preferencesTitle: 'Configurer les cookies',
    preferencesIntro:
      'Les cookies techniques restent toujours actifs. Les catégories analytique et publicitaire restent désactivées tant que vous ne les acceptez pas.',
    necessaryTitle: 'Techniques (toujours actifs)',
    necessaryDesc:
      'Nécessaires à la sécurité, à la session d’accréditation, à la mémorisation de votre choix et à la conservation de l’identifiant du clic publicitaire pendant la visite.',
    analyticsTitle: 'Analytiques',
    analyticsDesc:
      'Google Analytics 4 et Microsoft Clarity, pour mesurer l’usage de la salle de presse. Clarity ne se charge que si vous acceptez cette catégorie.',
    adsTitle: 'Publicitaires',
    adsDesc:
      'Google Ads et balises associées via Google Tag Manager, pour mesurer les campagnes et les conversions.',
    moreTitle: 'Plus d’informations',
    moreDesc: 'Consultez la politique de cookies et la politique de confidentialité. Vous pouvez modifier votre choix à tout moment depuis le pied de page.',
    footerNotice: 'Mentions légales',
    footerPrivacy: 'Confidentialité',
    footerCookies: 'Cookies',
    settings: 'Configurer les cookies',
  },
  de: {
    title: 'Cookies auf Noche Madrid Press',
    description:
      'Wir verwenden technisch notwendige Cookies, damit die Website funktioniert. Analyse- und Werbe-Cookies werden nur gesetzt, wenn Sie zustimmen. Sie können ebenso leicht akzeptieren, ablehnen oder konfigurieren.',
    accept: 'Akzeptieren',
    reject: 'Ablehnen',
    configure: 'Konfigurieren',
    save: 'Einstellungen speichern',
    close: 'Schließen',
    preferencesTitle: 'Cookies konfigurieren',
    preferencesIntro:
      'Technische Cookies bleiben immer aktiv. Analyse und Werbung bleiben deaktiviert, bis Sie zustimmen.',
    necessaryTitle: 'Technisch (immer aktiv)',
    necessaryDesc:
      'Erforderlich für Sicherheit, die Akkreditierungssitzung, das Speichern Ihrer Cookie-Wahl und das Behalten der Anzeigenklick-Kennung während des Besuchs.',
    analyticsTitle: 'Analyse',
    analyticsDesc:
      'Google Analytics 4 und Microsoft Clarity zur Messung der Nutzung der Pressestelle. Clarity wird nur geladen, wenn Sie diese Kategorie akzeptieren.',
    adsTitle: 'Werbung',
    adsDesc:
      'Google Ads und zugehörige Tags über Google Tag Manager zur Messung von Kampagnen und Conversions.',
    moreTitle: 'Weitere Informationen',
    moreDesc: 'Lesen Sie die Cookie-Richtlinie und die Datenschutzerklärung. Sie können Ihre Wahl jederzeit über die Fußzeile ändern.',
    footerNotice: 'Impressum',
    footerPrivacy: 'Datenschutz',
    footerCookies: 'Cookies',
    settings: 'Cookies konfigurieren',
  },
  'pt-br': {
    title: 'Cookies na Noche Madrid Press',
    description:
      'Usamos cookies técnicos necessários para o site funcionar. Cookies analíticos e publicitários só são ativados se você aceitar. Você pode aceitar, recusar ou configurar com a mesma facilidade.',
    accept: 'Aceitar',
    reject: 'Recusar',
    configure: 'Configurar',
    save: 'Salvar preferências',
    close: 'Fechar',
    preferencesTitle: 'Configurar cookies',
    preferencesIntro:
      'Os cookies técnicos permanecem sempre ativos. As categorias analítica e publicitária ficam desativadas até você aceitar.',
    necessaryTitle: 'Técnicos (sempre ativos)',
    necessaryDesc:
      'Necessários para a segurança, a sessão de credenciamento, lembrar sua escolha de cookies e conservar o identificador do clique do anúncio durante a visita.',
    analyticsTitle: 'Analíticos',
    analyticsDesc:
      'Google Analytics 4 e Microsoft Clarity, para medir o uso da sala de imprensa. O Clarity só é carregado se você aceitar esta categoria.',
    adsTitle: 'Publicitários',
    adsDesc:
      'Google Ads e tags associadas por meio do Google Tag Manager, para medir campanhas e conversões.',
    moreTitle: 'Mais informações',
    moreDesc: 'Consulte a política de cookies e a política de privacidade. Você pode alterar sua escolha a qualquer momento no rodapé.',
    footerNotice: 'Aviso legal',
    footerPrivacy: 'Privacidade',
    footerCookies: 'Cookies',
    settings: 'Configurar cookies',
  },
  'pt-pt': {
    title: 'Cookies na Noche Madrid Press',
    description:
      'Utilizamos cookies técnicos necessários para o sítio funcionar. Os cookies analíticos e publicitários só são ativados se os aceitar. Pode aceitar, recusar ou configurar com a mesma facilidade.',
    accept: 'Aceitar',
    reject: 'Recusar',
    configure: 'Configurar',
    save: 'Guardar preferências',
    close: 'Fechar',
    preferencesTitle: 'Configurar cookies',
    preferencesIntro:
      'Os cookies técnicos permanecem sempre ativos. As categorias analítica e publicitária ficam desativadas até as aceitar.',
    necessaryTitle: 'Técnicos (sempre ativos)',
    necessaryDesc:
      'Necessários para a segurança, a sessão de acreditação, recordar a sua escolha de cookies e conservar o identificador do clique do anúncio durante a visita.',
    analyticsTitle: 'Analíticos',
    analyticsDesc:
      'Google Analytics 4 e Microsoft Clarity, para medir a utilização da sala de imprensa. O Clarity só é carregado se aceitar esta categoria.',
    adsTitle: 'Publicitários',
    adsDesc:
      'Google Ads e etiquetas associadas através do Google Tag Manager, para medir campanhas e conversões.',
    moreTitle: 'Mais informações',
    moreDesc: 'Consulte a política de cookies e a política de privacidade. Pode alterar a sua escolha em qualquer momento no rodapé.',
    footerNotice: 'Aviso legal',
    footerPrivacy: 'Privacidade',
    footerCookies: 'Cookies',
    settings: 'Configurar cookies',
  },
};

export function consentLinks(locale: LegalLocale) {
  return LEGAL_PATHS[locale];
}
