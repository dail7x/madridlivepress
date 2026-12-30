import { defineMiddleware } from 'astro:middleware';
import { verifySessionToken, isSearchOrAiBot } from '@/lib/pressAuth';
import { SHOW_MEMBER_DIRECTORY } from '@/lib/features';
import { isPreviewRequest } from '@/lib/directus';

const HIDDEN_DIRECTORY_PREFIXES = [
  '/directorio',
  '/salas',
  '/en/directory',
  '/en/directorio',
];

function isHiddenDirectoryPath(pathname: string): boolean {
  const normalized = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  return HIDDEN_DIRECTORY_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

const RATE_LIMIT_PATHS = new Set([
  '/api/press-auth/request-otp',
  '/api/press-auth/register',
  '/api/acreditacion',
  '/api/newsletter',
]);

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 10;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string, path: string): boolean {
  const now = Date.now();
  const key = `${ip}:${path}`;
  const current = rateBuckets.get(key);
  if (!current || current.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (current.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  current.count += 1;
  return true;
}

export const onRequest = defineMiddleware(async ({ request, cookies, locals, url }, next) => {
  // Canonical URLs have no trailing slash, except the site root.
  if (
    (request.method === 'GET' || request.method === 'HEAD') &&
    url.pathname.length > 1 &&
    url.pathname.endsWith('/')
  ) {
    const destination = `${url.pathname.replace(/\/+$/, '')}${url.search}`;
    return new Response(null, {
      status: 301,
      headers: { Location: destination },
    });
  }

  // 0. Temporarily redirect hidden directory routes to home (302) unless in Directus preview
  if (!SHOW_MEMBER_DIRECTORY && !isPreviewRequest(url, cookies) && isHiddenDirectoryPath(url.pathname)) {
    const targetPath = url.pathname.toLowerCase().startsWith('/en/') ? '/en' : '/';
    return new Response(null, {
      status: 302,
      headers: { Location: targetPath },
    });
  }

  // 1. Rate-limit public form & OTP endpoints
  if (request.method === 'POST' && RATE_LIMIT_PATHS.has(url.pathname)) {
    const clientIp =
      request.headers.get('cf-connecting-ip') ||
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      'unknown';
    if (!checkRateLimit(clientIp, url.pathname)) {
      return new Response(
        JSON.stringify({ success: false, message: 'Demasiadas solicitudes. Espera un minuto e inténtalo de nuevo.' }),
        { status: 429, headers: { 'Content-Type': 'application/json', 'Retry-After': '60' } }
      );
    }
  }

  // 2. Detect AI / Search Bots
  const userAgent = request.headers.get('user-agent') || '';
  locals.isBot = isSearchOrAiBot(userAgent);

  // 3. Validate Press Session Cookie
  const sessionCookie = cookies.get('mlp_press_session')?.value;
  if (sessionCookie) {
    const user = verifySessionToken(sessionCookie);
    locals.pressUser = user;
  } else {
    locals.pressUser = null;
  }

  const response = await next();

  if (url.pathname.startsWith('/preview-ads-13862c98bc6e')) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    response.headers.set('Cache-Control', 'private, no-store');
  }

  // 4. Security headers + Directus Live Preview iframe allowance
  response.headers.set(
    'Content-Security-Policy',
    "frame-ancestors 'self' https://mlpdirectus.116.203.118.1.sslip.io"
  );
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.delete('x-frame-options');
  response.headers.delete('X-Frame-Options');

  return response;
});
