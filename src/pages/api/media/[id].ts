import type { APIRoute } from 'astro';

export const prerender = false;

const DIRECTUS_URL = (process.env.DIRECTUS_URL || 'https://mlpdirectus.116.203.118.1.sslip.io').replace(/\/$/, '');

export const GET: APIRoute = async ({ params, url }) => {
  const id = params.id;
  if (!id || !/^[a-f0-9-]+$/i.test(id)) {
    return new Response('Not found', { status: 404 });
  }

  const upstream = new URL(`${DIRECTUS_URL}/assets/${id}`);
  url.searchParams.forEach((value, key) => {
    upstream.searchParams.set(key, value);
  });

  const res = await fetch(upstream.toString());
  if (!res.ok) {
    return new Response('Asset not found', { status: res.status });
  }

  return new Response(res.body, {
    status: 200,
    headers: {
      'Content-Type': res.headers.get('content-type') || 'application/octet-stream',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};
