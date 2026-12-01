import type { APIRoute } from 'astro';
import { requireApiSharedSecret } from '@/lib/apiSharedSecret';
import { submitUrlsToIndexNow } from '@/lib/indexNow';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const authFailure = requireApiSharedSecret(request);
  if (authFailure) return authFailure;

  const body = await request.json().catch(() => ({}));
  const urls: string[] = Array.isArray(body?.urls) ? body.urls : [];
  if (urls.length === 0) {
    return new Response(JSON.stringify({ error: 'Provide { "urls": ["https://nochemadridpress.com/..."] }' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const result = await submitUrlsToIndexNow(urls);
  return new Response(JSON.stringify(result), {
    status: result.ok ? 200 : 502,
    headers: { 'Content-Type': 'application/json' },
  });
};
