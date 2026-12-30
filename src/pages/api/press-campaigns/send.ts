import type { APIRoute } from 'astro';
import { requireApiSharedSecret } from '@/lib/apiSharedSecret';
import {
  directusFetch,
  fetchCampaignFull,
  fetchDefaultTemplate,
  getCampaignSmtpTransporter,
  isEligibleForResendFallback,
  renderPressCampaignEmail,
  resolveCampaignRecipients,
  sendViaBrevoApi,
  sendViaResendApi,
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
    const offset = Math.max(0, Number(body.offset) || 0);
    const limit = Number(body.limit) > 0 ? Math.min(300, Number(body.limit)) : 0;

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

    // Default to NOT attaching heavy PDFs (links are included in the template to protect deliverability).
    let attachments: Array<{ filename: string; content: Buffer; contentType: string }> = [];
    if (campaign.adjuntar_pdf === true && pdfId) {
      const pdfRes = await fetch(`${DIRECTUS_URL}/assets/${pdfId}`, {
        headers: { Authorization: `Bearer ${DIRECTUS_TOKEN}` },
      });
      if (pdfRes.ok) {
        const buffer = Buffer.from(await pdfRes.arrayBuffer());
        const filename = pdfMeta?.filename_download || `nota-prensa-${comunicado.slug || comunicado.id}.pdf`;
        attachments = [{ filename, content: buffer, contentType: 'application/pdf' }];
      }
    }

    let allRecipients: PressContactRecord[] = [];
    let recipients: PressContactRecord[] = [];
    if (mode === 'test') {
      const testEmail = campaign.email_prueba?.trim() || getEnv('PRESS_REPLY_TO') || getEnv('SMTP_USER');
      if (!testEmail) {
        return new Response(JSON.stringify({ error: 'Indica un email_prueba válido en la campaña.' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      allRecipients = [{ email: testEmail, nombre: 'Equipo Editorial (Prueba)', medio: 'Noche Madrid Press' }];
      recipients = allRecipients;
    } else {
      allRecipients = await resolveCampaignRecipients(campaign);
      if (allRecipients.length === 0) {
        return new Response(
          JSON.stringify({ error: 'No hay destinatarios activos en las listas ni en contactos_extra.' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      recipients = limit > 0 ? allRecipients.slice(offset, offset + limit) : allRecipients.slice(offset);
      if (recipients.length === 0) {
        return new Response(
          JSON.stringify({
            success: true,
            mode,
            totalRecipients: allRecipients.length,
            offset,
            limit,
            sent: 0,
            failed: 0,
            hasMore: false,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    const requestedProvider: 'auto' | 'brevo' | 'resend' =
      body.provider === 'resend' ? 'resend' : body.provider === 'brevo' ? 'brevo' : 'auto';
    const hasBrevo = Boolean(getEnv('BREVO_API_KEY'));
    const hasResend = Boolean(getEnv('RESEND_API_KEY'));
    const useBrevoPrimary = requestedProvider !== 'resend' && hasBrevo;
    const useResendPrimary = requestedProvider === 'resend' && hasResend;
    const transporter = !useBrevoPrimary && !useResendPrimary ? getCampaignSmtpTransporter() : null;

    const brevoFrom =
      getEnv('BREVO_FROM') || getEnv('SMTP_FROM') || `Noche Madrid Press <${getEnv('SMTP_USER')}>`;
    const resendFrom =
      getEnv('RESEND_FROM') || brevoFrom;
    const replyTo = getEnv('PRESS_REPLY_TO') || getEnv('SMTP_REPLY_TO') || undefined;

    let sentCount = 0;
    let sentViaBrevo = 0;
    let sentViaResend = 0;
    let sentViaSmtp = 0;
    let skippedForResendSafety = 0;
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
        const headers: Record<string, string> = {};
        if (rendered.unsubscribeUrl) {
          headers['List-Unsubscribe'] = `<${rendered.unsubscribeUrl}>`;
          headers['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click';
        }
        const resendTags = rendered.utmCampaign
          ? [{ name: 'campaign', value: rendered.utmCampaign.replace(/[^a-zA-Z0-9_-]/g, '_') }]
          : undefined;

        if (useResendPrimary) {
          if (mode === 'send' && !isEligibleForResendFallback(contact)) {
            skippedForResendSafety++;
            continue;
          }
          await sendViaResendApi({
            from: resendFrom,
            replyTo,
            to: contact.email!,
            subject,
            text: rendered.text,
            html: rendered.html,
            headers,
            tags: resendTags,
            attachments,
          });
          sentViaResend++;
        } else if (useBrevoPrimary) {
          const toName = [contact.nombre, contact.apellidos].filter(Boolean).join(' ').trim() || undefined;
          try {
            await sendViaBrevoApi({
              from: brevoFrom,
              replyTo,
              to: contact.email!,
              toName,
              subject,
              text: rendered.text,
              html: rendered.html,
              headers,
              tags: rendered.utmCampaign ? [rendered.utmCampaign] : undefined,
              attachments,
            });
            sentViaBrevo++;
          } catch (brevoErr: any) {
            const canFallbackToResend =
              hasResend && (mode === 'test' || isEligibleForResendFallback(contact));
            if (!canFallbackToResend) {
              throw brevoErr;
            }
            console.warn(`[MLP SEND] Brevo falló para ${contact.email}, usando fallback Resend (contacto válido):`, brevoErr?.message);
            await sendViaResendApi({
              from: resendFrom,
              replyTo,
              to: contact.email!,
              subject,
              text: rendered.text,
              html: rendered.html,
              headers,
              tags: resendTags,
              attachments,
            });
            sentViaResend++;
          }
        } else {
          await transporter!.sendMail({
            from: brevoFrom,
            replyTo,
            to: contact.email,
            subject,
            text: rendered.text,
            html: rendered.html,
            headers,
            attachments,
          });
          sentViaSmtp++;
        }
        sentCount++;
      } catch (err: any) {
        failedCount++;
        errors.push(`${contact.email}: ${err?.message || 'error de envío'}`);
      }

      if (i < recipients.length - 1) {
        await delay(useBrevoPrimary || useResendPrimary ? 100 : 250);
      }
    }

    const nextOffset = offset + recipients.length;
    const hasMore = mode === 'send' && nextOffset < allRecipients.length;
    const totalSent = mode === 'test' ? campaign.total_enviados || 0 : (campaign.total_enviados || 0) + sentCount;
    const totalFailed = mode === 'test' ? campaign.total_fallidos || 0 : (campaign.total_fallidos || 0) + failedCount;
    const activeProvider = useResendPrimary
      ? 'resend-api'
      : useBrevoPrimary
        ? sentViaResend > 0
          ? 'brevo-api+resend-fallback'
          : 'brevo-api'
        : 'smtp';

    const resumen = [
      `Modo: ${mode === 'test' ? 'PRUEBA' : 'ENVÍO REAL'} via ${activeProvider} (${new Date().toISOString()})`,
      mode === 'send'
        ? `Lote: ${offset + 1}-${nextOffset} de ${allRecipients.length} | Enviados: ${sentCount} (Brevo: ${sentViaBrevo}, Resend: ${sentViaResend}, SMTP: ${sentViaSmtp}) | Omitidos seguridad Resend: ${skippedForResendSafety} | Fallidos: ${failedCount}`
        : `Destinatarios: ${recipients.length} | Enviados: ${sentCount} | Fallidos: ${failedCount}`,
      attachments.length > 0 ? `PDF adjunto: ${attachments[0].filename}` : 'Sin PDF adjunto (enlace en el cuerpo)',
      errors.length > 0 ? `Errores:\n${errors.slice(0, 10).join('\n')}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    await directusFetch(`/items/campanas_prensa/${campaign.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        estado: failedCount > 0 && sentCount === 0 ? 'error' : mode === 'test' ? 'prueba_enviada' : hasMore ? 'en_progreso' : 'enviada',
        fecha_envio: new Date().toISOString(),
        total_enviados: totalSent,
        total_fallidos: totalFailed,
        resumen_envio: resumen,
      }),
    });

    return new Response(
      JSON.stringify({
        success: sentCount > 0,
        provider: activeProvider,
        mode,
        totalRecipients: allRecipients.length,
        offset,
        limit: limit || allRecipients.length,
        nextOffset: hasMore ? nextOffset : null,
        hasMore,
        sent: sentCount,
        sentViaBrevo,
        sentViaResend,
        sentViaSmtp,
        skippedForResendSafety,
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
