export type LegalLocale = 'es' | 'en' | 'it' | 'fr' | 'de' | 'pt-br' | 'pt-pt';

export type LegalDocId = 'notice' | 'privacy' | 'cookies';

export const LEGAL_LOCALES: LegalLocale[] = ['es', 'en', 'it', 'fr', 'de', 'pt-br', 'pt-pt'];

export const LEGAL_HREFLANG: Record<LegalLocale, string> = {
  es: 'es',
  en: 'en',
  it: 'it',
  fr: 'fr',
  de: 'de',
  'pt-br': 'pt-BR',
  'pt-pt': 'pt-PT',
};

export const LEGAL_HTML_LANG: Record<LegalLocale, string> = {
  es: 'es',
  en: 'en',
  it: 'it',
  fr: 'fr',
  de: 'de',
  'pt-br': 'pt-BR',
  'pt-pt': 'pt-PT',
};

export const LEGAL_PATHS: Record<LegalLocale, Record<LegalDocId, string>> = {
  es: {
    notice: '/aviso-legal',
    privacy: '/politica-privacidad',
    cookies: '/politica-cookies',
  },
  en: {
    notice: '/en/legal-notice',
    privacy: '/en/privacy-policy',
    cookies: '/en/cookie-policy',
  },
  it: {
    notice: '/it/note-legali',
    privacy: '/it/privacy',
    cookies: '/it/cookie',
  },
  fr: {
    notice: '/fr/mentions-legales',
    privacy: '/fr/confidentialite',
    cookies: '/fr/cookies',
  },
  de: {
    notice: '/de/impressum',
    privacy: '/de/datenschutz',
    cookies: '/de/cookies',
  },
  'pt-br': {
    notice: '/pt-br/aviso-legal',
    privacy: '/pt-br/politica-de-privacidade',
    cookies: '/pt-br/politica-de-cookies',
  },
  'pt-pt': {
    notice: '/pt/aviso-legal',
    privacy: '/pt/politica-de-privacidade',
    cookies: '/pt/politica-de-cookies',
  },
};

/**
 * Datos publicados por Noche Madrid. No completar los marcadores pendientes
 * con valores no contrastados.
 *
 * Fuentes:
 * - https://nochemadrid.org/politicas-de-privacidad-y-aviso-legal/
 * - https://nochemadrid.org/politica-de-cookies
 * - https://nochemadrid.org/contacto/
 * - https://nochemadrid.org/
 */
export const controller = {
  shortName: 'NOCHE MADRID',
  legalName: 'Asociación de Empresarios de Ocio y Espectáculos de la Comunidad de Madrid',
  cif: 'G28966059',
  addressLegal: 'C/ Valverde, 13, 3º, 28004 Madrid, España',
  addressContact: 'C/ Valverde 13, 3º D, 28004 Madrid, España',
  email: 'info@nochemadrid.org',
  privacyEmail: 'administracion@nochemadrid.org',
  phone: '91 542 23 04',
  pressSite: 'https://nochemadridpress.com',
  associationSite: 'https://nochemadrid.org',
  pressEmail: 'acreditaciones@nochemadridpress.com',
  sources: {
    legal: 'https://nochemadrid.org/politicas-de-privacidad-y-aviso-legal/',
    cookies: 'https://nochemadrid.org/politica-de-cookies',
    contact: 'https://nochemadrid.org/contacto/',
    home: 'https://nochemadrid.org/',
  },
  pending: {
    registry: '[PENDIENTE: número de inscripción en el Registro de Asociaciones]',
    dpo: '[PENDIENTE: Delegado de Protección de Datos, si está designado]',
    hosting: '[PENDIENTE: proveedor de alojamiento]',
    retention: '[PENDIENTE: plazo de conservación de las solicitudes de acreditación]',
    transfer: '[PENDIENTE: mecanismo contractual concreto de transferencia internacional, si se dispone de DPA firmado]',
  },
} as const;

export function detectLegalLocale(pathname: string, lang?: string): LegalLocale {
  const path = (pathname || '/').toLowerCase();
  if (path === '/pt-br' || path.startsWith('/pt-br/')) return 'pt-br';
  if (path === '/pt' || path.startsWith('/pt/')) return 'pt-pt';
  if (path === '/en' || path.startsWith('/en/')) return 'en';
  if (path === '/it' || path.startsWith('/it/')) return 'it';
  if (path === '/fr' || path.startsWith('/fr/')) return 'fr';
  if (path === '/de' || path.startsWith('/de/')) return 'de';
  if (lang === 'en' || lang === 'it' || lang === 'fr' || lang === 'de') return lang;
  if (lang === 'pt') return 'pt-pt';
  return 'es';
}

export function legalPath(locale: LegalLocale, doc: LegalDocId): string {
  return LEGAL_PATHS[locale][doc];
}

export function layoutLang(locale: LegalLocale): 'es' | 'en' | 'it' | 'fr' | 'de' | 'pt' {
  if (locale === 'pt-br' || locale === 'pt-pt') return 'pt';
  return locale;
}

export const CONSENT_COOKIE = 'nmp_consent';
export const CLICK_IDS_KEY = 'nmp_click_ids';
