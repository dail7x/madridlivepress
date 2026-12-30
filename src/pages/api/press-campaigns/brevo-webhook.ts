import type { APIRoute } from 'astro';
import { directusFetch } from '@/lib/pressMailer';

export const prerender = false;

const BOUNCE_EVENTS = new Set([
  'hard_bounce',
  'hardbounce',
  'invalid_email',
  'blocked',
  'error',
]);

const UNSUB_EVENTS = new Set([
  'spam',
  'complaint',
  'unsubscribed',
  'unsubscribe',
]);

function getWebhookToken(): string {
  return (
    process.env.BREVO_WEBHOOK_SECRET ||
    (import.meta as any).env?.BREVO_WEBHOOK_SECRET ||
    process.env.API_SHARED_SECRET ||
    (import.meta as any).env?.API_SHARED_SECRET ||
    ''
  ).trim();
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
    let updated = 0;

    for (const ev of events) {
      const eventName = String(ev?.event || '').trim().toLowerCase();
      const email = String(ev?.email || '').trim().toLowerCase();
      if (!email || !email.includes('@')) continue;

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
        updated++;
      }
    }

    return new Response(JSON.stringify({ success: true, processed: events.length, updated }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    console.error('Error in /api/press-campaigns/brevo-webhook:', err);
    return new Response(JSON.stringify({ error: err?.message || 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
