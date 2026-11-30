import nodemailer from 'nodemailer';

const DIRECTUS_URL = (process.env.DIRECTUS_URL || 'https://mlpdirectus.116.203.118.1.sslip.io').replace(/\/$/, '');
const DIRECTUS_TOKEN = process.env.DIRECTUS_STATIC_TOKEN || 'mlp_secret_directus_token_2026';
const PUBLIC_SITE_URL = (process.env.PUBLIC_SITE_URL || 'https://nochemadridpress.com').replace(/\/$/, '');

export interface PressContactRecord {
  id?: number;
  nombre?: string;
  apellidos?: string;
  medio?: string;
  email?: string;
  pais_mercado?: string;
  tipo_medio?: string;
}

export interface EmailTemplateRecord {
  id: number;
  nombre?: string;
  es_predeterminada?: boolean;
  asunto_template?: string;
  cabecera_etiqueta?: string;
  subtitulo_auspicio?: string;
  logo_auspiciante_url?: string;
  cuerpo_html?: string;
  pie_texto?: string;
}

export interface PressCampaignRecord {
  id: number;
  estado?: string;
  titulo_interno?: string;
  idioma?: 'es' | 'en';
  adjuntar_pdf?: boolean;
  asunto_personalizado?: string;
  email_prueba?: string;
  comunicado?: any;
  plantilla?: any;
  listas?: Array<{ listas_prensa_id?: any }>;
  contactos_extra?: Array<{ contactos_prensa_id?: PressContactRecord }>;
}

function getEnv(key: string): string {
  return (process.env[key] ?? (import.meta as any).env?.[key] ?? '').toString().trim();
}

function directusHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${DIRECTUS_TOKEN}`,
    'Content-Type': 'application/json',
  };
}

/**
 * Fetches JSON from Directus using the static admin token.
 */
export async function directusFetch<T = any>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${DIRECTUS_URL}${path}`, {
    ...init,
    headers: {
      ...directusHeaders(),
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    throw new Error(`Directus ${init?.method || 'GET'} ${path} failed (${res.status}): ${await res.text()}`);
  }
  const json = await res.json();
  return json.data as T;
}

/**
 * Creates a Nodemailer SMTP transporter from runtime environment variables.
 */
export function getCampaignSmtpTransporter() {
  const host = getEnv('SMTP_HOST');
  const port = Number(getEnv('SMTP_PORT') || '587');
  const user = getEnv('SMTP_USER');
  const pass = getEnv('SMTP_PASS');

  if (!host || !user || !pass) {
    throw new Error('SMTP no configurado (faltan SMTP_HOST, SMTP_USER o SMTP_PASS).');
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function replaceVars(template: string, vars: Record<string, string>): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key) => vars[key] ?? '');
}

/**
 * Fetches the campaign with expanded comunicado, plantilla, listas and contactos_extra.
 */
export async function fetchCampaignFull(campaignId: number | string): Promise<PressCampaignRecord> {
  const fields = [
    '*',
    'comunicado.*',
    'comunicado.imagen_portada.*',
    'comunicado.archivo_pdf.*',
    'comunicado.archivo_pdf_en.*',
    'plantilla.*',
    'listas.listas_prensa_id.*',
    'listas.listas_prensa_id.contactos.contactos_prensa_id.*',
    'contactos_extra.contactos_prensa_id.*',
  ].join(',');
  return directusFetch<PressCampaignRecord>(`/items/campanas_prensa/${campaignId}?fields=${encodeURIComponent(fields)}`);
}

/**
 * Fetches the default email template (or the first available template).
 */
export async function fetchDefaultTemplate(): Promise<EmailTemplateRecord | null> {
  const items = await directusFetch<EmailTemplateRecord[]>(
    '/items/plantillas_email?sort=-es_predeterminada,id&limit=1'
  );
  return items?.[0] || null;
}

/**
 * Deduplicates and resolves all recipient contacts from selected lists (manual + dynamic filters) and extra contacts.
 */
export async function resolveCampaignRecipients(campaign: PressCampaignRecord): Promise<PressContactRecord[]> {
  const byEmail = new Map<string, PressContactRecord>();
  const addContact = (c?: PressContactRecord | null) => {
    const email = c?.email?.trim().toLowerCase();
    if (!email || !email.includes('@')) return;
    if (!byEmail.has(email)) {
      byEmail.set(email, { ...c, email });
    }
  };

  for (const rel of campaign.listas || []) {
    const list = rel?.listas_prensa_id;
    if (!list) continue;

    for (const cRel of list.contactos || []) {
      addContact(cRel?.contactos_prensa_id);
    }

    const filters: any[] = [];
    if (Array.isArray(list.filtro_paises) && list.filtro_paises.length > 0) {
      filters.push({ pais_mercado: { _in: list.filtro_paises } });
    }
    if (Array.isArray(list.filtro_tipos_medio) && list.filtro_tipos_medio.length > 0) {
      filters.push({ tipo_medio: { _in: list.filtro_tipos_medio } });
    }

    if (filters.length > 0) {
      const filterObj = filters.length === 1 ? filters[0] : { _and: filters };
      const matched = await directusFetch<PressContactRecord[]>(
        `/items/contactos_prensa?filter=${encodeURIComponent(JSON.stringify(filterObj))}&limit=-1&fields=id,nombre,apellidos,medio,email,pais_mercado,tipo_medio`
      );
      for (const c of matched || []) {
        addContact(c);
      }
    }
  }

  for (const rel of campaign.contactos_extra || []) {
    addContact(rel?.contactos_prensa_id);
  }

  return Array.from(byEmail.values());
}

/**
 * Renders the branded HTML, plain text, and subject for a press release email.
 */
export function renderPressCampaignEmail(params: {
  campaign?: PressCampaignRecord | null;
  comunicado?: any;
  plantilla: EmailTemplateRecord;
  contact?: PressContactRecord;
  idioma?: 'es' | 'en';
}): { subject: string; html: string; text: string } {
  const { campaign, comunicado, plantilla, contact } = params;
  const lang = params.idioma || campaign?.idioma || 'es';
  const isEn = lang === 'en';

  const titulo =
    (isEn ? comunicado?.titulo_en : comunicado?.titulo) ||
    comunicado?.titulo ||
    'Nota de Prensa Oficial — Noche Madrid Press';
  const bajada =
    (isEn ? comunicado?.bajada_en : comunicado?.bajada) ||
    comunicado?.bajada ||
    'Comunicado oficial del gabinete de prensa de Noche Madrid para medios de comunicación.';
  const slug = (isEn ? comunicado?.slug_en : comunicado?.slug) || comunicado?.slug || '';
  const enlaceNota = slug
    ? `${PUBLIC_SITE_URL}${isEn ? '/en/press-releases/' : '/notasdeprensa/'}${slug}`
    : `${PUBLIC_SITE_URL}${isEn ? '/en/press-releases' : '/notasdeprensa'}`;

  const rawPoints = (isEn ? comunicado?.puntos_clave_en : comunicado?.puntos_clave) || comunicado?.puntos_clave || [];
  const puntosHtml =
    Array.isArray(rawPoints) && rawPoints.length > 0
      ? `<ul style="margin:14px 0;padding-left:18px;color:#27272a;font-size:14px;line-height:1.6;">${rawPoints
          .map((pt: string) => `<li style="margin-bottom:6px;">${escapeHtml(String(pt))}</li>`)
          .join('')}</ul>`
      : '';

  const coverId = typeof comunicado?.imagen_portada === 'object' ? comunicado?.imagen_portada?.id : comunicado?.imagen_portada;
  const rawCoverUrl = coverId ? `${PUBLIC_SITE_URL}/api/media/${coverId}?width=1200&quality=82` : comunicado?.imagen_url_externa || '';
  const coverUrl = rawCoverUrl.includes('sslip.io') ? '' : rawCoverUrl;
  const imagenPortadaHtml = coverUrl
    ? `<div style="margin:18px 0;"><img src="${escapeHtml(coverUrl)}" alt="${escapeHtml(titulo)}" style="width:100%;max-height:320px;object-fit:cover;display:block;border:1px solid #e4e4e7;" /></div>`
    : '';

  const pdfObj = isEn && comunicado?.archivo_pdf_en ? comunicado.archivo_pdf_en : comunicado?.archivo_pdf;
  const pdfId = typeof pdfObj === 'object' ? pdfObj?.id : pdfObj;
  const enlacePdf = pdfId ? `${PUBLIC_SITE_URL}/api/media/${pdfId}` : '';

  const nombreContacto = [contact?.nombre, contact?.apellidos].filter(Boolean).join(' ').trim() || (isEn ? 'Editorial Team' : 'Redacción');
  const medioContacto = contact?.medio || (isEn ? 'Press' : 'Medio de comunicación');

  const vars: Record<string, string> = {
    nombre: escapeHtml(nombreContacto),
    medio: escapeHtml(medioContacto),
    titulo: escapeHtml(titulo),
    bajada: escapeHtml(bajada),
    puntos_clave: puntosHtml,
    imagen_portada: imagenPortadaHtml,
    enlace_nota: enlaceNota,
    enlace_pdf: enlacePdf,
  };

  const subjectTpl = campaign?.asunto_personalizado?.trim() || plantilla.asunto_template || '[Nota de Prensa] {{titulo}}';
  const subject = replaceVars(subjectTpl, {
    nombre: nombreContacto,
    medio: medioContacto,
    titulo,
  });

  const defaultBody = `
<p>Hola <strong>{{nombre}}</strong> ({{medio}}),</p>
<p>Te compartimos la nueva nota de prensa oficial de <strong>Noche Madrid Press</strong>:</p>
<h2 style="margin:16px 0 8px 0;font-size:22px;line-height:1.25;color:#09090b;">{{titulo}}</h2>
<p style="font-size:15px;line-height:1.6;color:#3f3f46;">{{bajada}}</p>
{{imagen_portada}}
{{puntos_clave}}
<p style="margin:24px 0 8px 0;">
  <a href="{{enlace_nota}}" style="display:inline-block;background:#09090b;color:#ffffff;text-decoration:none;padding:12px 24px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Leer nota completa en la Sala de Prensa →</a>
</p>
`;

  const bodyHtml = replaceVars(plantilla.cuerpo_html?.trim() || defaultBody, vars);
  const cabecera = escapeHtml(plantilla.cabecera_etiqueta || 'GABINETE DE PRENSA OFICIAL');
  const auspicio = escapeHtml(plantilla.subtitulo_auspicio || 'Auspiciado por Noche Madrid');
  const logoUrl = plantilla.logo_auspiciante_url || 'https://media.nochemadridpress.com/brand/logo-noche-madrid.png';
  const pieTexto = escapeHtml(
    plantilla.pie_texto || 'Noche Madrid Press · Asociación de Empresarios de Ocio y Espectáculos de la Comunidad de Madrid'
  );

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#09090b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e4e4e7;">
    <tr>
      <td style="padding:24px 28px;border-bottom:3px solid #09090b;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td style="vertical-align:middle;">
              <div style="font-size:18px;font-weight:900;letter-spacing:0.12em;text-transform:uppercase;color:#09090b;">NOCHE MADRID <span style="color:#E11D48;">PRESS</span></div>
              <div style="font-family:monospace;font-size:10px;letter-spacing:0.14em;text-transform:uppercase;color:#71717a;margin-top:4px;">${cabecera}</div>
            </td>
            <td style="vertical-align:middle;text-align:right;">
              <div style="font-family:monospace;font-size:9px;letter-spacing:0.1em;text-transform:uppercase;color:#71717a;margin-bottom:4px;">${auspicio}</div>
              <img src="${escapeHtml(logoUrl)}" alt="Noche Madrid" height="28" style="height:28px;width:auto;display:inline-block;vertical-align:middle;" />
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;">
        ${bodyHtml}
      </td>
    </tr>
    <tr>
      <td style="padding:18px 28px;background:#fafafa;border-top:1px solid #e4e4e7;font-family:monospace;font-size:11px;line-height:1.5;color:#71717a;">
        ${pieTexto}<br />
        <a href="${PUBLIC_SITE_URL}" style="color:#09090b;text-decoration:underline;">${PUBLIC_SITE_URL}</a>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = `${titulo}\n\n${bajada}\n\nLeer nota completa: ${enlaceNota}${enlacePdf ? `\nPDF: ${enlacePdf}` : ''}\n\n${pieTexto}`;

  return { subject, html, text };
}
