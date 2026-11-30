import type { APIRoute } from 'astro';
import { requireApiSharedSecret } from '@/lib/apiSharedSecret';
import { translateAndGenerateEnglishPdf } from '@/lib/pdfTranslator';

export const prerender = false;

const DIRECTUS_URL = (process.env.DIRECTUS_URL || 'https://mlpdirectus.116.203.118.1.sslip.io').replace(/\/$/, '');
const DIRECTUS_TOKEN = process.env.DIRECTUS_STATIC_TOKEN || 'mlp_secret_directus_token_2026';

export const POST: APIRoute = async ({ request, url }) => {
  const authFailure = requireApiSharedSecret(request);
  if (authFailure) return authFailure;

  try {
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      // empty body allowed for query params
    }

    // Batch backfill mode: generate English PDFs for published notes that have archivo_pdf but no archivo_pdf_en
    if (body.backfill) {
      const limit = Math.min(Math.max(Number(body.limit) || 10, 1), 50);
      const listRes = await fetch(
        `${DIRECTUS_URL}/items/comunicados?filter[status][_eq]=published&filter[archivo_pdf][_nnull]=true&filter[archivo_pdf_en][_null]=true&sort=-fecha_publicacion&limit=${limit}&fields=*,categoria.nombre,categoria.nombre_en,portavoz.nombre,portavoz.cargo`,
        { headers: { Authorization: `Bearer ${DIRECTUS_TOKEN}` } }
      );

      if (!listRes.ok) {
        const err = await listRes.text();
        return new Response(JSON.stringify({ error: 'Directus query failed', detail: err }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      const items = (await listRes.json()).data || [];
      const results: Array<{ id: string | number; status: string; archivo_pdf_en?: string; error?: string }> = [];

      for (const item of items) {
        try {
          const res = await translateAndGenerateEnglishPdf(item);
          results.push({ id: item.id, status: 'ok', archivo_pdf_en: res.archivo_pdf_en });
        } catch (err: any) {
          results.push({ id: item.id, status: 'error', error: err.message });
        }
      }

      return new Response(JSON.stringify({ success: true, processed: results.length, results }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Single article mode
    let articleId =
      body.key ||
      (Array.isArray(body.keys) && body.keys[0]) ||
      body.keys ||
      body.payload?.id ||
      body.id ||
      url.searchParams.get('key') ||
      url.searchParams.get('id');

    if (typeof articleId === 'string' && (articleId.includes('{') || articleId.trim() === '')) {
      articleId = null;
    }

    if (!articleId) {
      return new Response(JSON.stringify({ error: 'Missing article id/key' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const itemRes = await fetch(
      `${DIRECTUS_URL}/items/comunicados/${articleId}?fields=*,categoria.nombre,categoria.nombre_en,portavoz.nombre,portavoz.cargo`,
      { headers: { Authorization: `Bearer ${DIRECTUS_TOKEN}` } }
    );

    if (!itemRes.ok) {
      return new Response(JSON.stringify({ error: 'Article not found in Directus', id: articleId }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const item = (await itemRes.json()).data;
    if (!item) {
      return new Response(JSON.stringify({ error: 'Article not found in Directus', id: articleId }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (item.archivo_pdf_en && !body.force) {
      return new Response(
        JSON.stringify({
          success: true,
          skipped: true,
          reason: 'archivo_pdf_en already exists (pass force: true to regenerate)',
          id: item.id,
          archivo_pdf_en: typeof item.archivo_pdf_en === 'object' ? item.archivo_pdf_en.id : item.archivo_pdf_en,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const result = await translateAndGenerateEnglishPdf(item);

    return new Response(JSON.stringify({ success: true, id: item.id, ...result }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    console.error('Error in translate-pdf endpoint:', err);
    return new Response(JSON.stringify({ error: 'Internal Server Error', message: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
