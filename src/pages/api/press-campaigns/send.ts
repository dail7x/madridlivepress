import type { APIRoute } from 'astro';
import { requireApiSharedSecret } from '@/lib/apiSharedSecret';
import {
  directusFetch,
  fetchCampaignFull,
  fetchDefaultTemplate,
  getCampaignSmtpTransporter,
  renderPressCampaignEmail,
  resolveCampaignRecipients,
  type PressContactRecord,
} from '@/lib/pressMailer';

export const prerender = false;

const DIRECTUS_URL = (process.env.DIRECTUS_URL || 'https://mlpdirectus.116.203.118.1.sslip.io').replace(/\/$/, '');
const DIRECTUS_TOKEN = process.env.DIRECTUS_STATIC_TOKEN || 'mlp_secret_directus_token_2026';

function getEnv(key: string): string {
  return (process.env[key] ?? (import.meta as any).env?.[key] ?? '').toString().trim();
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const POST: APIRoute = async ({ request }) => {
  const authFailure = requireApiSharedSecret(request);
  if (authFailure) return authFailure;

  try {
    const body = await request.json().catch(() => ({}));
    const rawId =
      body.campaignId ||
      body.key ||
      (Array.isArray(body.keys) && body.keys[0]) ||
      body.payload?.id ||
      body.id;
    const mode: 'test' | 'send' = body.mode === 'test' ? 'test' : 'send';

    if (!rawId || String(rawId).includes('{')) {
      return new Response(JSON.stringify({ error: 'Missing campaignId' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const campaign = await fetchCampaignFull(rawId);
    const comunicado = campaign.comunicado;
    if (!comunicado) {
      return new Response(JSON.stringify({ error: 'La campaña no tiene ningún comunicado vinculado.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const plantilla = campaign.plantilla || (await fetchDefaultTemplate());
    if (!plantilla) {
      return new Response(JSON.stringify({ error: 'No hay plantilla de email configurada.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const isEn = campaign.idioma === 'en';
    const pdfMeta = isEn && comunicado.archivo_pdf_en ? comunicado.archivo_pdf_en : comunicado.archivo_pdf;
    const pdfId = typeof pdfMeta === 'object' ? pdfMeta?.id : pdfMeta;

    let attachments: Array<{ filename: string; content: Buffer; contentType: string }> = [];
    if (campaign.adjuntar_pdf !== false && pdfId) {
      const pdfRes = await fetch(`${DIRECTUS_URL}/assets/${pdfId}`, {
        headers: { Authorization: `Bearer ${DIRECTUS_TOKEN}` },
      });
      if (pdfRes.ok) {
        const buffer = Buffer.from(await pdfRes.arrayBuffer());
        const filename = pdfMeta?.filename_download || `nota-prensa-${comunicado.slug || comunicado.id}.pdf`;
        attachments = [{ filename, content: buffer, contentType: 'application/pdf' }];
      }
    }

    let recipients: PressContactRecord[] = [];
    if (mode === 'test') {
      const testEmail = campaign.email_prueba?.trim() || getEnv('SMTP_USER');
      if (!testEmail) {
        return new Response(JSON.stringify({ error: 'Indica un email_prueba válido en la campaña.' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      recipients = [{ email: testEmail, nombre: 'Equipo Editorial (Prueba)', medio: 'Noche Madrid Press' }];
    } else {
      recipients = await resolveCampaignRecipients(campaign);
      if (recipients.length === 0) {
        return new Response(
          JSON.stringify({ error: 'No hay destinatarios en las listas ni en contactos_extra.' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    const transporter = getCampaignSmtpTransporter();
    const fromAddress = getEnv('SMTP_FROM') || `Noche Madrid Press <${getEnv('SMTP_USER')}>`;

    let sentCount = 0;
    let failedCount = 0;
    const errors: string[] = [];

    for (let i = 0; i < recipients.length; i++) {
      const contact = recipients[i];
      try {
        const rendered = renderPressCampaignEmail({
          campaign,
          comunicado,
          plantilla,
          contact,
          idioma: campaign.idioma || 'es',
        });
        const subject = mode === 'test' ? `[PRUEBA] ${rendered.subject}` : rendered.subject;

        await transporter.sendMail({
          from: fromAddress,
          to: contact.email,
          subject,
          text: rendered.text,
          html: rendered.html,
          attachments,
        });
        sentCount++;
      } catch (err: any) {
        failedCount++;
        errors.push(`${contact.email}: ${err?.message || 'error SMTP'}`);
      }

      if (i < recipients.length - 1) {
        await delay(250);
      }
    }

    const resumen = [
      `Modo: ${mode === 'test' ? 'PRUEBA' : 'ENVÍO REAL'} (${new Date().toISOString()})`,
      `Destinatarios: ${recipients.length} | Enviados: ${sentCount} | Fallidos: ${failedCount}`,
      attachments.length > 0 ? `PDF adjunto: ${attachments[0].filename}` : 'Sin PDF adjunto',
      errors.length > 0 ? `Errores:\n${errors.slice(0, 10).join('\n')}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    await directusFetch(`/items/campanas_prensa/${campaign.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        estado: failedCount > 0 && sentCount === 0 ? 'error' : mode === 'test' ? 'prueba_enviada' : 'enviada',
        fecha_envio: new Date().toISOString(),
        total_enviados: mode === 'test' ? campaign.total_enviados || 0 : sentCount,
        total_fallidos: mode === 'test' ? campaign.total_fallidos || 0 : failedCount,
        resumen_envio: resumen,
      }),
    });

    return new Response(
      JSON.stringify({
        success: sentCount > 0,
        mode,
        sent: sentCount,
        failed: failedCount,
        attachedPdf: attachments[0]?.filename || null,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error in /api/press-campaigns/send:', error);
    return new Response(JSON.stringify({ error: error.message || 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
