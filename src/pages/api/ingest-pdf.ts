import type { APIRoute } from 'astro';
import { requireApiSharedSecret } from '@/lib/apiSharedSecret';
import { ingestPdfToPressRelease } from '@/lib/pdfIngestor';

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
      // empty body
    }

    let fileId =
      body.fileId ||
      body.key ||
      (Array.isArray(body.keys) && body.keys[0]) ||
      body.payload?.id ||
      body.id ||
      url.searchParams.get('key') ||
      url.searchParams.get('id');

    if (typeof fileId === 'string' && (fileId.includes('{') || fileId.trim() === '')) {
      fileId = null;
    }

    if (!fileId) {
      return new Response(JSON.stringify({ error: 'Missing fileId / key' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Verify file metadata is PDF
    const metaRes = await fetch(`${DIRECTUS_URL}/files/${fileId}`, {
      headers: { Authorization: `Bearer ${DIRECTUS_TOKEN}` },
    });
    if (!metaRes.ok) {
      return new Response(JSON.stringify({ error: 'File not found in Directus', fileId }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    const fileMeta = (await metaRes.json()).data;
    const isPdf =
      fileMeta?.type === 'application/pdf' ||
      String(fileMeta?.filename_download || '').toLowerCase().endsWith('.pdf');

    if (!isPdf) {
      return new Response(
        JSON.stringify({ skipped: true, reason: 'Uploaded file is not a PDF', type: fileMeta?.type }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Idempotency check: skip if a comunicado already references this archivo_pdf
    const dupRes = await fetch(
      `${DIRECTUS_URL}/items/comunicados?filter[archivo_pdf][_eq]=${encodeURIComponent(fileId)}&limit=1&fields=id,slug`,
      { headers: { Authorization: `Bearer ${DIRECTUS_TOKEN}` } }
    );
    const dupData = dupRes.ok ? (await dupRes.json()).data : [];
    if (dupData && dupData.length > 0) {
      return new Response(
        JSON.stringify({
          skipped: true,
          reason: 'Press release already exists for this PDF',
          id: dupData[0].id,
          slug: dupData[0].slug,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const result = await ingestPdfToPressRelease(fileId);
    return new Response(JSON.stringify({ success: true, ...result }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    console.error('Error in ingest-pdf endpoint:', err);
    return new Response(JSON.stringify({ error: 'Internal Server Error', message: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
