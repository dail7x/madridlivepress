import type { APIRoute } from 'astro';
import { directusFetch } from '@/lib/pressMailer';

export const prerender = false;

const BOUNCE_EVENTS = new Set([
  'hard_bounce',
  'hardbounce',
  'invalid_email',
  'invalid',
  'blocked',
  'error',
]);

const UNSUB_EVENTS = new Set([
  'spam',
  'complaint',
  'unsubscribed',
  'unsubscribe',
]);

const EVENT_MAP: Record<string, string> = {
  delivered: 'delivered',
  opened: 'opened',
  unique_opened: 'uniqueOpened',
  uniqueopened: 'uniqueOpened',
  proxy_open: 'proxyOpen',
  proxyopen: 'proxyOpen',
  click: 'click',
  clicks: 'click',
  soft_bounce: 'softBounce',
  softbounce: 'softBounce',
  hard_bounce: 'hardBounce',
  hardbounce: 'hardBounce',
  deferred: 'deferred',
  invalid_email: 'invalid',
  invalid: 'invalid',
  blocked: 'blocked',
  spam: 'spam',
  complaint: 'spam',
  unsubscribed: 'unsubscribed',
  unsubscribe: 'unsubscribed',
  error: 'error',
};

function getWebhookToken(): string {
  return (
    process.env.BREVO_WEBHOOK_SECRET ||
    (import.meta as any).env?.BREVO_WEBHOOK_SECRET ||
    process.env.API_SHARED_SECRET ||
    (import.meta as any).env?.API_SHARED_SECRET ||
    ''
  ).trim();
}

function classifySegment(tag: string): string {
  const t = tag.toLowerCase();
  if (t.includes('-es') || t.includes('espana')) return 'es';
  if (t.includes('latam')) return 'latam';
  if (t.includes('intl') || t.includes('-en')) return 'intl';
  return 'otro';
}

function classifyLink(link: string): string | null {
  if (!link) return null;
  if (link.includes('unsubscribe')) return 'unsubscribe';
  if (link.includes('cta-pdf') || link.includes('/api/media/')) return 'cta-pdf';
  if (link.includes('cta-nota') || link.includes('/notasdeprensa/') || link.includes('/en/news/')) return 'cta-nota';
  if (link.includes('footer-home')) return 'footer-home';
  return 'otro';
}

function extractTag(ev: any): string {
  if (typeof ev?.tag === 'string' && ev.tag.trim()) return ev.tag.trim();
  if (Array.isArray(ev?.tags) && ev.tags.length > 0) return String(ev.tags[0]).trim();
  return '';
}

function normalizeTimestamp(ev: any): string {
  if (typeof ev?.date === 'string' && ev.date.trim()) {
    const parsed = new Date(ev.date.trim().replace(' ', 'T'));
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  if (typeof ev?.ts_event === 'number' && ev.ts_event > 0) {
    return new Date(ev.ts_event * 1000).toISOString();
  }
  return new Date().toISOString();
}

function buildPayloadKey(ev: any, evento: string, email: string, tag: string, enlace: string, fechaEvento: string): string {
  const msgId = String(ev?.['message-id'] || ev?.messageId || ev?.ts_event || fechaEvento).trim();
  const base = `${evento}|${email}|${tag}|${msgId}|${enlace}`;
  return base.slice(0, 250);
}

export const POST: APIRoute = async ({ request, url }) => {
  const expectedToken = getWebhookToken();
  const providedToken = url.searchParams.get('token')?.trim() || '';

  if (expectedToken && providedToken !== expectedToken) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const raw = await request.json().catch(() => null);
    const events = Array.isArray(raw) ? raw : raw ? [raw] : [];
    let updatedContacts = 0;
    let loggedEvents = 0;

    for (const ev of events) {
      const eventName = String(ev?.event || '').trim().toLowerCase();
      const email = String(ev?.email || '').trim().toLowerCase();
      if (!email || !email.includes('@')) continue;

      // 1. Log event to Directus eventos_email for Insights dashboards
      const mappedEvento = EVENT_MAP[eventName];
      if (mappedEvento) {
        const tag = extractTag(ev);
        const enlace = typeof ev?.link === 'string' ? ev.link.trim().slice(0, 990) : '';
        const fechaEvento = normalizeTimestamp(ev);
        const payloadKey = buildPayloadKey(ev, mappedEvento, email, tag, enlace, fechaEvento);
        const esPrueba = email === 'dailmarin@gmail.com' || tag.toLowerCase().includes('test');

        try {
          await directusFetch('/items/eventos_email', {
            method: 'POST',
            body: JSON.stringify({
              evento: mappedEvento,
              email,
              tag: tag || null,
              segmento: classifySegment(tag),
              enlace: enlace || null,
              tipo_enlace: classifyLink(enlace),
              es_prueba: esPrueba,
              fecha_evento: fechaEvento,
              payload_key: payloadKey,
            }),
          });
          loggedEvents++;
        } catch (err: any) {
          // Ignore duplicate payload_key errors gracefully
          const msg = String(err?.message || '');
          if (!msg.includes('UNIQUE') && !msg.includes('RECORD_NOT_UNIQUE') && !msg.includes('duplicate')) {
            console.warn('Could not log Brevo event:', msg);
          }
        }
      }

      // 2. Keep updating contactos_prensa verification status on hard bounce / spam / unsubscribe
      let targetStatus: 'rebote' | 'baja' | null = null;
      if (BOUNCE_EVENTS.has(eventName)) targetStatus = 'rebote';
      else if (UNSUB_EVENTS.has(eventName)) targetStatus = 'baja';
      if (!targetStatus) continue;

      const filter = encodeURIComponent(JSON.stringify({ email: { _eq: email } }));
      const matches = await directusFetch<Array<{ id: number; estado_verificacion?: string }>>(
        `/items/contactos_prensa?filter=${filter}&fields=id,estado_verificacion&limit=10`
      );

      for (const row of matches || []) {
        if (row.estado_verificacion === targetStatus) continue;
        await directusFetch(`/items/contactos_prensa/${row.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ estado_verificacion: targetStatus }),
        });
        updatedContacts++;
      }
    }

    return new Response(
      JSON.stringify({ success: true, processed: events.length, loggedEvents, updatedContacts }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (err: any) {
    console.error('Error in /api/press-campaigns/brevo-webhook:', err);
    return new Response(JSON.stringify({ error: err?.message || 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
