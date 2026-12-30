import type { APIRoute } from 'astro';
import { directus } from '@/lib/directus';
import { readItems } from '@directus/sdk';

export const prerender = false;

const STATIC_PAIRS: Array<[string, string]> = [
  ['/', '/en'],
  ['/notasdeprensa', '/en/news'],
  ['/articulos', '/en/articles'],
  ['/estudios', '/en/studies'],
  ['/cobertura', '/en/coverage'],
  ['/archivo', '/en/archive'],
  ['/press-kits', '/en/press-kits'],
  ['/eventos', '/en/events'],
  ['/acreditaciones', '/en/accreditation'],
  ['/sobre-nosotros', '/en/about'],
];

const LEGAL_CLUSTERS: Array<Array<{ hreflang: string; path: string }>> = [
  [
    { hreflang: 'es', path: '/aviso-legal' },
    { hreflang: 'en', path: '/en/legal-notice' },
    { hreflang: 'it', path: '/it/note-legali' },
    { hreflang: 'fr', path: '/fr/mentions-legales' },
    { hreflang: 'de', path: '/de/impressum' },
    { hreflang: 'pt-BR', path: '/pt-br/aviso-legal' },
    { hreflang: 'pt-PT', path: '/pt/aviso-legal' },
  ],
  [
    { hreflang: 'es', path: '/politica-privacidad' },
    { hreflang: 'en', path: '/en/privacy-policy' },
    { hreflang: 'it', path: '/it/privacy' },
    { hreflang: 'fr', path: '/fr/confidentialite' },
    { hreflang: 'de', path: '/de/datenschutz' },
    { hreflang: 'pt-BR', path: '/pt-br/politica-de-privacidade' },
    { hreflang: 'pt-PT', path: '/pt/politica-de-privacidade' },
  ],
  [
    { hreflang: 'es', path: '/politica-cookies' },
    { hreflang: 'en', path: '/en/cookie-policy' },
    { hreflang: 'it', path: '/it/cookie' },
    { hreflang: 'fr', path: '/fr/cookies' },
    { hreflang: 'de', path: '/de/cookies' },
    { hreflang: 'pt-BR', path: '/pt-br/politica-de-cookies' },
    { hreflang: 'pt-PT', path: '/pt/politica-de-cookies' },
  ],
];

const PRESS_PASS_CLUSTER: Array<{ hreflang: string; path: string }> = [
  { hreflang: 'es-419', path: '/latam/pase-prensa' },
  { hreflang: 'en', path: '/en/press-pass' },
  { hreflang: 'it', path: '/it/pass-stampa' },
  { hreflang: 'fr', path: '/fr/pass-presse' },
  { hreflang: 'de', path: '/de/presseausweis' },
  { hreflang: 'pt-BR', path: '/pt-br/passe-imprensa' },
  { hreflang: 'pt-PT', path: '/pt/passe-imprensa' },
];

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function absolute(origin: string, path: string): string {
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

export const GET: APIRoute = async ({ site }) => {
  const origin = (site?.toString() || 'https://nochemadridpress.com').replace(/\/$/, '');

  const [comunicados, eventos] = await Promise.all([
    directus
      .request(
        readItems('comunicados', {
          filter: { status: { _eq: 'published' } },
          sort: ['-fecha_publicacion', '-id'],
          limit: -1,
          fields: ['slug', 'slug_en', 'fecha_publicacion', 'categoria.slug'],
        })
      )
      .catch(() => [] as any[]),
    directus
      .request(
        readItems('eventos', {
          filter: { status: { _eq: 'published' } },
          sort: ['-fecha_evento', '-id'],
          limit: -1,
          fields: ['slug', 'slug_en', 'fecha_evento'],
        })
      )
      .catch(() => [] as any[]),
  ]);

  const pairs: Array<{ es: string; en: string; lastmod?: string }> = STATIC_PAIRS.map(([es, en]) => ({ es, en }));

  for (const item of comunicados || []) {
    if (!item?.slug) continue;
    const isArticle = item.categoria?.slug === 'articulos';
    const baseEs = isArticle ? '/articulos/' : '/notasdeprensa/';
    const baseEn = isArticle ? '/en/articles/' : '/en/news/';
    const es = `${baseEs}${encodeURIComponent(item.slug)}`;
    const en = `${baseEn}${encodeURIComponent(item.slug_en || item.slug)}`;
    const lastmod = item.fecha_publicacion ? String(item.fecha_publicacion).slice(0, 10) : undefined;
    pairs.push({ es, en, lastmod });
  }

  for (const ev of eventos || []) {
    if (!ev?.slug) continue;
    const es = `/eventos/${encodeURIComponent(ev.slug)}`;
    const en = `/en/events/${encodeURIComponent(ev.slug_en || ev.slug)}`;
    const lastmod = ev.fecha_evento ? String(ev.fecha_evento).slice(0, 10) : undefined;
    pairs.push({ es, en, lastmod });
  }

  const urls = pairs.flatMap(({ es, en, lastmod }) => {
    const esUrl = absolute(origin, es);
    const enUrl = absolute(origin, en);
    const alternates = `
    <xhtml:link rel="alternate" hreflang="es" href="${xmlEscape(esUrl)}" />
    <xhtml:link rel="alternate" hreflang="en" href="${xmlEscape(enUrl)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(esUrl)}" />`;
    const lastmodTag = lastmod ? `\n    <lastmod>${xmlEscape(lastmod)}</lastmod>` : '';
    return [esUrl, enUrl].map((loc) => `  <url>
    <loc>${xmlEscape(loc)}</loc>${lastmodTag}${alternates}
  </url>`);
  });

  const pressPassAlternates = [
    ...PRESS_PASS_CLUSTER.map(
      ({ hreflang, path }) =>
        `\n    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${xmlEscape(absolute(origin, path))}" />`
    ),
    `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(absolute(origin, '/en/press-pass'))}" />`,
  ].join('');

  urls.push(
    ...PRESS_PASS_CLUSTER.map(({ path }) => `  <url>
    <loc>${xmlEscape(absolute(origin, path))}</loc>${pressPassAlternates}
  </url>`)
  );

  for (const cluster of LEGAL_CLUSTERS) {
    const legalAlternates = [
      ...cluster.map(
        ({ hreflang, path }) =>
          `\n    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${xmlEscape(absolute(origin, path))}" />`
      ),
      `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(absolute(origin, cluster[0].path))}" />`,
    ].join('');
    urls.push(
      ...cluster.map(({ path }) => `  <url>
    <loc>${xmlEscape(absolute(origin, path))}</loc>
    <lastmod>2026-12-30</lastmod>${legalAlternates}
  </url>`)
    );
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
