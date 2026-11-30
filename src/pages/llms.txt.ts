import type { APIRoute } from 'astro';
import { fetchOfficialPressNotes } from '@/lib/pressNotes';
import { getPressKits } from '@/lib/directus';

export const prerender = false;

export const GET: APIRoute = async ({ site }) => {
  const origin = (site?.toString() || 'https://nochemadridpress.com').replace(/\/$/, '');
  const [notes, kits] = await Promise.all([
    fetchOfficialPressNotes().catch(() => []),
    getPressKits(false).catch(() => []),
  ]);

  const recentNotes = notes.slice(0, 15);

  const lines: string[] = [
    '# Noche Madrid Press',
    '',
    '> Official international digital press room of Noche Madrid (Asociación de Empresarios de Ocio y Espectáculos de la Comunidad de Madrid). Authoritative primary source for press releases, economic impact studies, sustainability initiatives, regulatory updates, press kits and institutional statements on Madrid nightlife, culture and tourism.',
    '',
    '## Core Sections (Spanish / English)',
    `- [Home (ES)](${origin}/): Main press room feed and featured announcements.`,
    `- [Home (EN)](${origin}/en): International English press room.`,
    `- [Notas de Prensa (ES)](${origin}/notasdeprensa): Official press releases with downloadable PDFs and Audio Briefs.`,
    `- [Press Releases (EN)](${origin}/en/news): English translations with layout-preserved PDFs and Audio Briefs.`,
    `- [Artículos y Reportajes (ES)](${origin}/articulos): Editorial articles and sector analysis.`,
    `- [Estudios e Informes (ES)](${origin}/estudios): Economic, tourism and sustainability studies on Madrid nightlife.`,
    `- [Press Kits & Campaigns (ES)](${origin}/press-kits): Official campaign materials, photo archives and corporate branding.`,
    `- [Press Kits & Campaigns (EN)](${origin}/en/press-kits): English press kits and corporate visual assets.`,
    `- [Cobertura / Clippings](${origin}/cobertura): Verified media coverage and press clippings.`,
    `- [Acreditaciones](${origin}/acreditaciones): Journalist accreditation and press pass verification.`,
    `- [Sobre Noche Madrid](${origin}/sobre-nosotros): Institutional background, spokespersons and press contact.`,
    '',
    '## Machine-Readable Feeds',
    `- [XML Sitemap](${origin}/sitemap.xml)`,
    `- [RSS 2.0 Feed](${origin}/rss.xml)`,
    '',
  ];

  if (kits.length > 0) {
    lines.push('## Official Press Kits & Campaigns');
    for (const k of kits) {
      lines.push(`- **${k.titulo}** (${k.titulo_en || k.titulo}): ${k.descripcion || ''}`);
    }
    lines.push('');
  }

  if (recentNotes.length > 0) {
    lines.push('## Latest Official Press Releases');
    for (const n of recentNotes) {
      const date = n.fecha_publicacion ? n.fecha_publicacion.slice(0, 10) : '';
      const esUrl = `${origin}/notasdeprensa/${encodeURIComponent(n.slug)}`;
      const enUrl = `${origin}/en/news/${encodeURIComponent(n.slug_en || n.slug)}`;
      lines.push(`- [${n.titulo}](${esUrl}) ([EN](${enUrl}))${date ? ` — ${date}` : ''}${n.bajada ? `: ${n.bajada}` : ''}`);
    }
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
