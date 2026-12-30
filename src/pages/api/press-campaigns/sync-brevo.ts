import type { APIRoute } from 'astro';
import { requireApiSharedSecret } from '@/lib/apiSharedSecret';
import { directusFetch } from '@/lib/pressMailer';

export const prerender = false;

const BREVO_LIST_ES = Number(process.env.BREVO_LIST_ES || 3);
const BREVO_LIST_LATAM = Number(process.env.BREVO_LIST_LATAM || 4);
const BREVO_LIST_INTL = Number(process.env.BREVO_LIST_INTL || 5);

const LATAM_COUNTRIES = new Set(['ar', 'mx', 'co', 've', 'cl', 'pe', 'uy', 'py', 'ec', 'bo', 'cr', 'pa', 'do', 'cu', 'gt', 'hn', 'ni', 'sv']);
const BLACKLIST_STATUSES = new Set(['baja', 'rebote', 'invalido']);

interface DirectusContact {
  id: number;
  email?: string | null;
  nombre?: string | null;
  apellidos?: string | null;
  cargo?: string | null;
  medio?: string | null;
  pais_mercado?: string | null;
  tipo_medio?: string | null;
  estado_verificacion?: string | null;
}

function getBrevoApiKey(): string {
  return (process.env.BREVO_API_KEY || (import.meta as any).env?.BREVO_API_KEY || '').toString().trim();
}

function resolveListIds(pais: string | null | undefined): number[] {
  const code = String(pais || '').trim().toLowerCase();
  if (code === 'es') return [BREVO_LIST_ES];
  if (LATAM_COUNTRIES.has(code)) return [BREVO_LIST_LATAM];
  if (code) return [BREVO_LIST_INTL];
  return [];
}

async function upsertContactToBrevo(apiKey: string, contact: DirectusContact): Promise<{ ok: boolean; status: number; email: string; error?: string }> {
  const email = String(contact.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    return { ok: false, status: 0, email, error: 'invalid_email' };
  }

  const estado = String(contact.estado_verificacion || '').trim().toLowerCase();
  const listIds = resolveListIds(contact.pais_mercado);
  const allManagedLists = [BREVO_LIST_ES, BREVO_LIST_LATAM, BREVO_LIST_INTL];
  const unlinkListIds = allManagedLists.filter((id) => !listIds.includes(id));

  const attributes: Record<string, string> = {
    DIRECTUS_ID: String(contact.id),
  };
  if (contact.nombre) attributes.NOMBRE = String(contact.nombre).trim();
  if (contact.apellidos) attributes.APELLIDOS = String(contact.apellidos).trim();
  if (contact.cargo) attributes.CARGO = String(contact.cargo).trim();
  if (contact.medio) attributes.MEDIO = String(contact.medio).trim();
  if (contact.pais_mercado) attributes.PAIS_MERCADO = String(contact.pais_mercado).trim().toLowerCase();
  if (contact.tipo_medio) attributes.TIPO_MEDIO = String(contact.tipo_medio).trim();
  if (estado) attributes.ESTADO_VERIFICACION = estado;

  const payload: Record<string, any> = {
    email,
    attributes,
    updateEnabled: true,
    emailBlacklisted: BLACKLIST_STATUSES.has(estado),
  };
  if (listIds.length > 0) payload.listIds = listIds;
  if (unlinkListIds.length > 0) payload.unlinkListIds = unlinkListIds;

  const res = await fetch('https://api.brevo.com/v3/contacts', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (res.ok || res.status === 204) {
    return { ok: true, status: res.status, email };
  }

  const text = await res.text().catch(() => '');
  return { ok: false, status: res.status, email, error: text.slice(0, 200) };
}

export const POST: APIRoute = async ({ request }) => {
  const authFailure = requireApiSharedSecret(request);
  if (authFailure) return authFailure;

  const apiKey = getBrevoApiKey();
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'BREVO_API_KEY is not configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const mode = body.mode === 'full' ? 'full' : 'single';
    const fields = 'id,email,nombre,apellidos,cargo,medio,pais_mercado,tipo_medio,estado_verificacion';

    let contacts: DirectusContact[] = [];
    if (mode === 'full') {
      contacts = (await directusFetch<DirectusContact[]>(`/items/contactos_prensa?fields=${fields}&limit=2000`)) || [];
    } else {
      const rawIds: number[] = [];
      if (body.contactId) rawIds.push(Number(body.contactId));
      if (body.key) rawIds.push(Number(body.key));
      if (Array.isArray(body.keys)) {
        for (const k of body.keys) rawIds.push(Number(k));
      }
      if (body.payload?.id) rawIds.push(Number(body.payload.id));

      const ids = [...new Set(rawIds.filter((n) => Number.isFinite(n) && n > 0))];
      if (ids.length > 0) {
        const filter = encodeURIComponent(JSON.stringify({ id: { _in: ids } }));
        contacts = (await directusFetch<DirectusContact[]>(`/items/contactos_prensa?fields=${fields}&filter=${filter}&limit=${ids.length}`)) || [];
      } else if (body.email) {
        const email = String(body.email).trim().toLowerCase();
        const filter = encodeURIComponent(JSON.stringify({ email: { _eq: email } }));
        contacts = (await directusFetch<DirectusContact[]>(`/items/contactos_prensa?fields=${fields}&filter=${filter}&limit=5`)) || [];
      }
    }

    if (contacts.length === 0) {
      return new Response(JSON.stringify({ success: true, mode, synced: 0, failed: 0, message: 'No contacts matched' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    let synced = 0;
    let failed = 0;
    const errors: Array<{ email: string; status: number; error?: string }> = [];

    for (const c of contacts) {
      const r = await upsertContactToBrevo(apiKey, c);
      if (r.ok) synced++;
      else {
        failed++;
        if (errors.length < 15) errors.push({ email: r.email, status: r.status, error: r.error });
      }
    }

    return new Response(JSON.stringify({ success: true, mode, total: contacts.length, synced, failed, errors }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    console.error('Error in /api/press-campaigns/sync-brevo:', err);
    return new Response(JSON.stringify({ error: err?.message || 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
