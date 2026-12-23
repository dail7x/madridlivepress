import type { APIRoute } from 'astro';

export const prerender = false;

const ALLOWED_HOSTS = new Set([
  'xn--espaadenoche-dhb.es',
  'www.xn--espaadenoche-dhb.es',
  'mlpdirectus.116.203.118.1.sslip.io',
  'nochemadridpress.com',
  'www.nochemadridpress.com',
  'nochemadridpress.org',
  'www.nochemadridpress.org',
]);

function sanitizeFilename(raw: string | null, fallback = 'presentacion.pdf'): string {
  const base = (raw || fallback).split('/').pop() || fallback;
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '-').replace(/-+/g, '-');
  return cleaned.toLowerCase().endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
}

export const GET: APIRoute = async ({ url }) => {
  const rawUrl = url.searchParams.get('url');
  if (!rawUrl) {
    return new Response('Missing url parameter', { status: 400 });
  }

  let target: URL;
  try {
    target = new URL(rawUrl);
  } catch {
    return new Response('Invalid url parameter', { status: 400 });
  }

  if (target.protocol !== 'https:' || !ALLOWED_HOSTS.has(target.hostname.toLowerCase())) {
    return new Response('Host not allowed', { status: 403 });
  }

  try {
    const upstream = await fetch(target.toString(), {
      headers: { Accept: 'application/pdf,*/*;q=0.8' },
    });

    if (!upstream.ok) {
      return new Response(`Upstream error: ${upstream.status}`, { status: upstream.status });
    }

    const contentType = upstream.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('pdf') && !target.pathname.toLowerCase().endsWith('.pdf')) {
      return new Response('Target resource is not a PDF', { status: 415 });
    }

    const download = url.searchParams.get('download') === '1';
    const filename = sanitizeFilename(
      url.searchParams.get('filename') || target.pathname.split('/').pop() || 'presentacion.pdf'
    );

    const headers = new Headers({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${filename}"`,
      'Cache-Control': 'public, max-age=3600',
    });

    const contentLength = upstream.headers.get('content-length');
    if (contentLength) {
      headers.set('Content-Length', contentLength);
    }

    return new Response(upstream.body, {
      status: 200,
      headers,
    });
  } catch (err) {
    console.error('Error proxying PDF:', err);
    return new Response('Failed to fetch PDF', { status: 502 });
  }
};
