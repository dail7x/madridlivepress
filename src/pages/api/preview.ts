import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = async ({ url, cookies, redirect }) => {
  const exit = url.searchParams.get('exit') === 'true';
  const slug = url.searchParams.get('slug') || '/';
  const token = url.searchParams.get('token') || '';

  if (exit) {
    cookies.delete('mlp_preview', { path: '/' });
    const cleanUrl = new URL(slug.startsWith('/') ? slug : `/${slug}`, url.origin);
    return redirect(cleanUrl.toString(), 307);
  }

  cookies.set('mlp_preview', 'true', {
    path: '/',
    httpOnly: true,
    sameSite: 'none',
    secure: url.protocol === 'https:',
    maxAge: 60 * 60,
  });

  const targetUrl = new URL(slug.startsWith('/') ? slug : `/${slug}`, url.origin);
  targetUrl.searchParams.set('preview', 'true');
  if (token) {
    targetUrl.searchParams.set('token', token);
  }

  return redirect(targetUrl.toString(), 307);
};
