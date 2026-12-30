export interface PressPassRoute {
  locale: string;
  hreflang: string;
  path: string;
  label: string;
  htmlLang: 'es' | 'en' | 'it' | 'fr' | 'de' | 'pt';
}

/** Destinos reales de las 7 landings del pase. Coincide con el sitemap. */
export const PRESS_PASS_ROUTES: PressPassRoute[] = [
  { locale: 'es-latam', hreflang: 'es-419', path: '/latam/pase-prensa', label: 'ES', htmlLang: 'es' },
  { locale: 'en', hreflang: 'en', path: '/en/press-pass', label: 'EN', htmlLang: 'en' },
  { locale: 'it', hreflang: 'it', path: '/it/pass-stampa', label: 'IT', htmlLang: 'it' },
  { locale: 'fr', hreflang: 'fr', path: '/fr/pass-presse', label: 'FR', htmlLang: 'fr' },
  { locale: 'de', hreflang: 'de', path: '/de/presseausweis', label: 'DE', htmlLang: 'de' },
  { locale: 'pt-br', hreflang: 'pt-BR', path: '/pt-br/passe-imprensa', label: 'BR', htmlLang: 'pt' },
  { locale: 'pt-pt', hreflang: 'pt-PT', path: '/pt/passe-imprensa', label: 'PT', htmlLang: 'pt' },
];

export const PRESS_PASS_X_DEFAULT = '/en/press-pass';

export function normalizePathname(pathname: string): string {
  const trimmed = (pathname || '/').replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export function isPressPassPath(pathname: string): boolean {
  const path = normalizePathname(pathname);
  return PRESS_PASS_ROUTES.some((route) => route.path === path);
}

export function getPressPassRoute(pathname: string): PressPassRoute | undefined {
  const path = normalizePathname(pathname);
  return PRESS_PASS_ROUTES.find((route) => route.path === path);
}

export function pressPassPathForLang(lang: string | undefined): string {
  if (lang === 'en') return '/en/press-pass';
  if (lang === 'it') return '/it/pass-stampa';
  if (lang === 'fr') return '/fr/pass-presse';
  if (lang === 'de') return '/de/presseausweis';
  if (lang === 'pt') return '/pt/passe-imprensa';
  return '/latam/pase-prensa';
}

export function withSearch(path: string, search: string | undefined): string {
  if (!search) return path;
  return `${path}${search.startsWith('?') ? search : `?${search}`}`;
}
