import type { APIRoute } from 'astro';
import { directus } from '@/lib/directus';
import { readItems } from '@directus/sdk';

export const prerender = false;

function xmlEscape(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const GET: APIRoute = async ({ site }) => {
  const origin = (site?.toString() || 'https://nochemadridpress.com').replace(/\/$/, '');

  let items: any[] = [];
  try {
    items = await directus.request(
      readItems('comunicados', {
        filter: { status: { _eq: 'published' } },
        sort: ['-fecha_publicacion', '-id'],
        limit: 30,
        fields: ['id', 'titulo', 'slug', 'bajada', 'fecha_publicacion', 'categoria.slug', 'categoria.nombre'],
      })
    );
  } catch {
    items = [];
  }

  const rssItems = items
    .filter((item) => item?.slug && item?.titulo)
    .map((item) => {
      const isArticle = item.categoria?.slug === 'articulos';
      const path = isArticle ? `/articulos/${encodeURIComponent(item.slug)}` : `/notasdeprensa/${encodeURIComponent(item.slug)}`;
      const link = `${origin}${path}`;
      const pubDate = item.fecha_publicacion ? new Date(item.fecha_publicacion).toUTCString() : new Date().toUTCString();
      const category = item.categoria?.nombre || 'Nota de Prensa';

      return `    <item>
      <title>${xmlEscape(item.titulo)}</title>
      <link>${xmlEscape(link)}</link>
      <guid isPermaLink="true">${xmlEscape(link)}</guid>
      <pubDate>${xmlEscape(pubDate)}</pubDate>
      <category>${xmlEscape(category)}</category>
      <description>${xmlEscape(item.bajada || item.titulo)}</description>
    </item>`;
    })
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Noche Madrid Press — Notas de Prensa y Actualidad</title>
    <link>${xmlEscape(origin)}</link>
    <description>Sala de prensa oficial de Noche Madrid: comunicados, estudios del sector, ocio nocturno y cultura de Madrid.</description>
    <language>es-ES</language>
    <atom:link href="${xmlEscape(`${origin}/rss.xml`)}" rel="self" type="application/rss+xml" />
${rssItems}
  </channel>
</rss>
`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=1800',
    },
  });
};
