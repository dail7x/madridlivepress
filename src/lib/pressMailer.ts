import crypto from 'node:crypto';
import nodemailer from 'nodemailer';

const DIRECTUS_URL = (process.env.DIRECTUS_URL || 'https://mlpdirectus.116.203.118.1.sslip.io').replace(/\/$/, '');
const DIRECTUS_TOKEN = process.env.DIRECTUS_STATIC_TOKEN || 'mlp_secret_directus_token_2026';
const PUBLIC_SITE_URL = (process.env.PUBLIC_SITE_URL || 'https://nochemadridpress.com').replace(/\/$/, '');

const EXCLUDED_CONTACT_STATUSES = new Set(['baja', 'rebote', 'rebotado', 'invalido', 'unsubscribed', 'bounced']);

export interface PressContactRecord {
  id?: number;
  nombre?: string;
  apellidos?: string;
  medio?: string;
  email?: string;
  pais_mercado?: string;
  tipo_medio?: string;
  estado_verificacion?: string;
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
  total_enviados?: number;
  total_fallidos?: number;
  comunicado?: any;
  plantilla?: any;
  listas?: Array<{ listas_prensa_id?: any }>;
  contactos_extra?: Array<{ contactos_prensa_id?: PressContactRecord }>;
}

function getEnv(key: string): string {
  return (process.env[key] ?? (import.meta as any).env?.[key] ?? '').toString().trim();
}

function getUnsubscribeSecret(): string {
  return getEnv('UNSUBSCRIBE_SECRET') || getEnv('API_SHARED_SECRET') || DIRECTUS_TOKEN;
}

/**
 * Generates an HMAC-SHA256 token proving an unsubscribe request came from a real campaign email.
 */
export function createUnsubscribeToken(email: string): string {
  const normalized = email.trim().toLowerCase();
  return crypto
    .createHmac('sha256', getUnsubscribeSecret())
    .update(`unsubscribe:${normalized}`)
    .digest('hex')
    .slice(0, 32);
}

/**
 * Constant-time verification of an unsubscribe token.
 */
export function verifyUnsubscribeToken(email: string, token: string): boolean {
  if (!email || !token) return false;
  const expected = createUnsubscribeToken(email);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(token.trim(), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Builds the signed 1-click unsubscribe URL for a recipient email address.
 */
export function buildUnsubscribeUrl(email: string): string {
  const normalized = email.trim().toLowerCase();
  const token = createUnsubscribeToken(normalized);
  return `${PUBLIC_SITE_URL}/api/press-campaigns/unsubscribe?email=${encodeURIComponent(normalized)}&token=${encodeURIComponent(token)}`;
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

function parseFromHeader(raw: string): { name?: string; email: string } {
  const match = raw.match(/^(?:"?([^"<]+)"?\s*)?<([^>]+)>$/);
  if (match) {
    return { name: match[1]?.trim() || undefined, email: match[2].trim() };
  }
  return { email: raw.trim() };
}

/**
 * Sends a single press email via Brevo HTTP API (`POST https://api.brevo.com/v3/smtp/email`).
 * Supports RFC 8058 One-Click `List-Unsubscribe`, `Reply-To`, and optional attachments.
 */
export async function sendViaBrevoApi(params: {
  from: string;
  replyTo?: string;
  to: string;
  toName?: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
  tags?: string[];
  attachments?: Array<{ filename: string; content: Buffer; contentType: string }>;
}): Promise<{ messageId?: string }> {
  const apiKey = getEnv('BREVO_API_KEY');
  if (!apiKey) {
    throw new Error('BREVO_API_KEY no configurada.');
  }

  const sender = parseFromHeader(params.from);
  const payload: Record<string, any> = {
    sender,
    to: [{ email: params.to, ...(params.toName ? { name: params.toName } : {}) }],
    subject: params.subject,
    htmlContent: params.html,
    textContent: params.text,
  };

  if (params.replyTo) {
    payload.replyTo = parseFromHeader(params.replyTo);
  }
  if (params.headers && Object.keys(params.headers).length > 0) {
    payload.headers = params.headers;
  }
  if (params.tags && params.tags.length > 0) {
    payload.tags = params.tags;
  }
  if (params.attachments && params.attachments.length > 0) {
    payload.attachment = params.attachments.map((att) => ({
      name: att.filename,
      content: att.content.toString('base64'),
    }));
  }

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Brevo API error (${res.status}): ${errText.slice(0, 300)}`);
  }

  return res.json().catch(() => ({}));
}

/**
 * Resend enforces strict <4% bounce and <0.08% spam limits.
 * Only contacts explicitly marked as `valido` (excluding `riesgoso`, `rebote`, `invalido`, `baja`, or empty)
 * are eligible to be sent through Resend as a fallback or opt-in campaign.
 */
export function isEligibleForResendFallback(contact: PressContactRecord): boolean {
  const status = String(contact?.estado_verificacion || '').trim().toLowerCase();
  return status === 'valido';
}

/**
 * Sends a single email via Resend HTTP API (`POST https://api.resend.com/emails`).
 * Used as primary for 100% opt-in transactional emails (OTP/Magic Link) and as a safe
 * fallback for Brevo strictly on `valido` contacts.
 */
export async function sendViaResendApi(params: {
  from: string;
  replyTo?: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
  tags?: Array<{ name: string; value: string }>;
  attachments?: Array<{ filename: string; content: Buffer; contentType: string }>;
}): Promise<{ id?: string }> {
  const apiKey = getEnv('RESEND_API_KEY');
  if (!apiKey) {
    throw new Error('RESEND_API_KEY no configurada.');
  }

  const payload: Record<string, any> = {
    from: params.from,
    to: [params.to],
    subject: params.subject,
    html: params.html,
    text: params.text,
  };

  if (params.replyTo) {
    payload.reply_to = params.replyTo;
  }
  if (params.headers && Object.keys(params.headers).length > 0) {
    payload.headers = params.headers;
  }
  if (params.tags && params.tags.length > 0) {
    payload.tags = params.tags;
  }
  if (params.attachments && params.attachments.length > 0) {
    payload.attachments = params.attachments.map((att) => ({
      filename: att.filename,
      content: att.content.toString('base64'),
    }));
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Resend API error (${res.status}): ${errText.slice(0, 300)}`);
  }

  return res.json().catch(() => ({}));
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
 * Deduplicates and resolves all active recipient contacts from selected lists
 * (manual + dynamic filters) and extra contacts, skipping unsubscribed or bounced entries.
 */
export async function resolveCampaignRecipients(campaign: PressCampaignRecord): Promise<PressContactRecord[]> {
  const byEmail = new Map<string, PressContactRecord>();
  const addContact = (c?: PressContactRecord | null) => {
    const email = c?.email?.trim().toLowerCase();
    if (!email || !email.includes('@')) return;
    const status = (c?.estado_verificacion || '').trim().toLowerCase();
    if (status && EXCLUDED_CONTACT_STATUSES.has(status)) return;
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
        `/items/contactos_prensa?filter=${encodeURIComponent(JSON.stringify(filterObj))}&limit=-1&fields=id,nombre,apellidos,medio,email,pais_mercado,tipo_medio,estado_verificacion`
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
 * Renders the branded HTML, plain text, subject, and unsubscribe URL for a press release email.
 */
export function renderPressCampaignEmail(params: {
  campaign?: PressCampaignRecord | null;
  comunicado?: any;
  plantilla: EmailTemplateRecord;
  contact?: PressContactRecord;
  idioma?: 'es' | 'en';
}): { subject: string; html: string; text: string; unsubscribeUrl?: string; utmCampaign?: string } {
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
  const utmCampaign = (campaign?.titulo_interno || slug || `campaign-${campaign?.id || 'nmp'}`)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'press-release';

  const appendUtm = (rawUrl: string, contentTag: string): string => {
    if (!rawUrl) return '';
    try {
      const u = new URL(rawUrl);
      u.searchParams.set('utm_source', 'brevo');
      u.searchParams.set('utm_medium', 'email');
      u.searchParams.set('utm_campaign', utmCampaign);
      u.searchParams.set('utm_content', contentTag);
      return u.toString();
    } catch {
      return rawUrl;
    }
  };

  const baseEnlaceNota = slug
    ? `${PUBLIC_SITE_URL}${isEn ? '/en/news/' : '/notasdeprensa/'}${slug}`
    : `${PUBLIC_SITE_URL}${isEn ? '/en/news' : '/notasdeprensa'}`;
  const enlaceNota = appendUtm(baseEnlaceNota, 'cta-nota');

  const rawPoints = (isEn ? comunicado?.puntos_clave_en : comunicado?.puntos_clave) || comunicado?.puntos_clave || [];
  const puntosHtml =
    Array.isArray(rawPoints) && rawPoints.length > 0
      ? `<ul style="margin:10px 0 14px 0;padding-left:18px;color:#27272a;font-size:13px;line-height:1.48;">${rawPoints
          .map((pt: string) => `<li style="margin-bottom:5px;">${escapeHtml(String(pt))}</li>`)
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
  const enlacePdf = pdfId ? appendUtm(`${PUBLIC_SITE_URL}/api/media/${pdfId}`, 'cta-pdf') : '';

  const GENERIC_NAMES = new Set(['redacción', 'redaccion', 'prensa', 'press', 'editorial', 'info', 'hola', 'equipo', 'comunicación', 'comunicacion', 'contacto']);
  const rawNombre = (contact?.nombre || '').trim();
  const rawApellidos = (contact?.apellidos || '').trim();
  const rawMedio = (contact?.medio || '').trim();
  const isGenericFirst = !rawNombre || GENERIC_NAMES.has(rawNombre.toLowerCase());
  const isSurnameSameAsMedio = rawMedio && rawApellidos.toLowerCase() === rawMedio.toLowerCase();

  let saludoHtml: string;
  let nombreContacto: string;
  const medioContacto = rawMedio || (isEn ? 'Press' : 'Medio de comunicación');

  if (isGenericFirst || isSurnameSameAsMedio) {
    if (rawMedio) {
      nombreContacto = isEn ? `${rawMedio} team` : `equipo de ${rawMedio}`;
      saludoHtml = isEn
        ? `Hello <strong>${escapeHtml(rawMedio)}</strong> team,`
        : `Hola equipo de <strong>${escapeHtml(rawMedio)}</strong>,`;
    } else {
      nombreContacto = isEn ? 'Editorial Team' : 'Redacción';
      saludoHtml = isEn ? 'Hello <strong>Editorial Team</strong>,' : 'Hola <strong>Redacción</strong>,';
    }
  } else {
    nombreContacto = [rawNombre, rawApellidos].filter(Boolean).join(' ').trim();
    saludoHtml = rawMedio
      ? (isEn
          ? `Hello <strong>${escapeHtml(nombreContacto)}</strong> (${escapeHtml(rawMedio)}),`
          : `Hola <strong>${escapeHtml(nombreContacto)}</strong> (${escapeHtml(rawMedio)}),`)
      : (isEn ? `Hello <strong>${escapeHtml(nombreContacto)}</strong>,` : `Hola <strong>${escapeHtml(nombreContacto)}</strong>,`);
  }

  const unsubscribeUrl = contact?.email ? buildUnsubscribeUrl(contact.email) : undefined;

  const vars: Record<string, string> = {
    saludo: saludoHtml,
    nombre: escapeHtml(nombreContacto),
    medio: escapeHtml(medioContacto),
    titulo: escapeHtml(titulo),
    bajada: escapeHtml(bajada),
    puntos_clave: puntosHtml,
    imagen_portada: imagenPortadaHtml,
    enlace_nota: enlaceNota,
    enlace_pdf: enlacePdf,
    enlace_baja: unsubscribeUrl || PUBLIC_SITE_URL,
  };

  const subjectTpl = campaign?.asunto_personalizado?.trim() || plantilla.asunto_template || '[Nota de Prensa] {{titulo}}';
  const subject = replaceVars(subjectTpl, {
    nombre: nombreContacto,
    medio: medioContacto,
    titulo,
  });

  const defaultBody = `
<p style="margin:0 0 8px 0;font-size:13.5px;line-height:1.5;color:#18181b;">{{saludo}}</p>
<p style="margin:0 0 12px 0;font-size:13.5px;line-height:1.5;color:#3f3f46;">${isEn ? 'Latest official press release from <strong>Noche Madrid Press</strong>:' : 'Desde el gabinete de prensa de <strong>Noche Madrid Press</strong> os remitimos esta nota oficial:'}</p>
<h2 style="margin:12px 0 8px 0;font-size:19px;line-height:1.25;color:#09090b;">{{titulo}}</h2>
<p style="margin:0 0 12px 0;font-size:13.5px;line-height:1.5;color:#3f3f46;">{{bajada}}</p>
{{imagen_portada}}
{{puntos_clave}}
<p style="margin:18px 0 8px 0;">
  <a href="{{enlace_nota}}" style="display:inline-block;background:#E11D48;border:1px solid #E11D48;color:#ffffff;text-decoration:none;padding:10px 16px;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;margin:0 6px 6px 0;">${isEn ? 'Read full release →' : 'Leer nota completa →'}</a>
  ${enlacePdf ? `<a href="{{enlace_pdf}}" style="display:inline-block;background:#27272a;border:1px solid #52525b;color:#ffffff;text-decoration:none;padding:10px 14px;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;">${isEn ? 'Download PDF ↓' : 'Descargar PDF ↓'}</a>` : ''}
</p>
`;

  const bodyHtml = replaceVars(plantilla.cuerpo_html?.trim() || defaultBody, vars);
  const cabecera = escapeHtml(plantilla.cabecera_etiqueta || 'GABINETE DE PRENSA OFICIAL');
  const auspicio = escapeHtml(plantilla.subtitulo_auspicio || 'Auspiciado por');
  const logoUrl = plantilla.logo_auspiciante_url || 'https://media.nochemadridpress.com/brand/logo-noche-madrid.png';
  const pieTexto = escapeHtml(
    plantilla.pie_texto || 'Noche Madrid Press · Asociación de Empresarios de Ocio y Espectáculos de la Comunidad de Madrid'
  );
  const preheaderText = escapeHtml(bajada.slice(0, 140));

  const unsubscribeFooterHtml = unsubscribeUrl
    ? `<div style="margin-top:10px;padding-top:8px;border-top:1px solid #e4e4e7;color:#71717a;font-size:10px;line-height:1.5;">
          ${
            isEn
              ? 'Legal notice: You receive this press release under <strong>legitimate journalistic interest</strong> (GDPR Art. 6.1.f and applicable data protection laws), as your address appears as a public media/newsroom contact on your outlet’s website.'
              : 'Información legal: Recibes este comunicado bajo el <strong>interés legítimo informativo y periodístico</strong> (RGPD art. 6.1.f y normativa aplicable de protección de datos), al figurar tu dirección como contacto público de prensa/redacción obtenido de la web pública del medio.'
          }
        </div>
        <div style="margin-top:8px;">
          <a href="${escapeHtml(unsubscribeUrl)}" style="color:#09090b;text-decoration:underline;font-weight:700;">${
            isEn ? 'Unsubscribe from future press releases' : 'Darme de baja de futuros envíos'
          }</a>
        </div>`
    : '';

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <style>
    @media only screen and (max-width: 600px) {
      .nmp-outer { padding: 0 !important; }
      .nmp-card { border-left: 0 !important; border-right: 0 !important; }
      .nmp-pad { padding: 14px 14px !important; }
      .nmp-brand { font-size: 13px !important; }
      .nmp-eyebrow { font-size: 8.5px !important; }
    }
  </style>
</head>
<body class="nmp-outer" style="margin:0;padding:12px 8px;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#09090b;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${preheaderText}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
  <table class="nmp-card" role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e4e4e7;">
    <tr>
      <td class="nmp-pad" style="padding:14px 20px;border-bottom:3px solid #09090b;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td style="vertical-align:middle;white-space:nowrap;">
              <div class="nmp-brand" style="font-size:15px;font-weight:900;letter-spacing:0.08em;text-transform:uppercase;color:#09090b;line-height:1.15;white-space:nowrap;">NOCHE MADRID <span style="color:#E11D48;">PRESS</span></div>
              <div class="nmp-eyebrow" style="font-family:monospace;font-size:9px;letter-spacing:0.1em;text-transform:uppercase;color:#71717a;margin-top:3px;white-space:nowrap;">${cabecera}</div>
            </td>
            <td style="vertical-align:middle;text-align:right;white-space:nowrap;padding-left:10px;">
              <span style="display:inline-block;background:#ffffff;padding:3px 6px;border-radius:3px;vertical-align:middle;">
                <img src="${escapeHtml(logoUrl)}" alt="${auspicio}" height="22" style="height:22px;width:auto;display:block;" />
              </span>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td class="nmp-pad" style="padding:18px 22px;font-size:13.5px;line-height:1.5;color:#18181b;">
        ${bodyHtml}
      </td>
    </tr>
    <tr>
      <td class="nmp-pad" style="padding:14px 22px;background:#fafafa;border-top:1px solid #e4e4e7;font-family:monospace;font-size:10px;line-height:1.5;color:#71717a;">
        ${pieTexto}<br />
        <a href="${escapeHtml(appendUtm(PUBLIC_SITE_URL, 'footer-home'))}" style="color:#09090b;text-decoration:underline;">${PUBLIC_SITE_URL}</a>${unsubscribeFooterHtml}
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    titulo,
    '',
    bajada,
    '',
    `${isEn ? 'Read full press release' : 'Leer nota completa'}: ${enlaceNota}`,
    enlacePdf ? `PDF: ${enlacePdf}` : '',
    '',
    pieTexto,
    unsubscribeUrl ? `${isEn ? 'Unsubscribe' : 'Darse de baja'}: ${unsubscribeUrl}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return { subject, html, text, unsubscribeUrl, utmCampaign };
}
