import type { APIRoute } from 'astro';
import {
  directusFetch,
  fetchCampaignFull,
  fetchDefaultTemplate,
  renderPressCampaignEmail,
  type EmailTemplateRecord,
} from '@/lib/pressMailer';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  try {
    const campaignId = url.searchParams.get('campaign');
    const templateId = url.searchParams.get('template');
    const langParam = url.searchParams.get('lang') as 'es' | 'en' | null;

    let campaign = null;
    let comunicado = null;
    let plantilla: EmailTemplateRecord | null = null;

    if (campaignId && !campaignId.includes('{')) {
      campaign = await fetchCampaignFull(campaignId);
      comunicado = campaign.comunicado || null;
      plantilla = campaign.plantilla || null;
    }

    if (!plantilla && templateId && !templateId.includes('{')) {
      plantilla = await directusFetch<EmailTemplateRecord>(`/items/plantillas_email/${templateId}`);
    }

    if (!plantilla) {
      plantilla = await fetchDefaultTemplate();
    }

    if (!plantilla) {
      return new Response('No hay ninguna plantilla de email configurada en Directus.', { status: 404 });
    }

    if (!comunicado) {
      const latest = await directusFetch<any[]>(
        '/items/comunicados?filter[status][_eq]=published&sort=-fecha_publicacion&limit=1&fields=*,imagen_portada.*,archivo_pdf.*,archivo_pdf_en.*'
      );
      comunicado = latest?.[0] || null;
    }

    const rendered = renderPressCampaignEmail({
      campaign,
      comunicado,
      plantilla,
      contact: { nombre: 'Redacción', medio: 'Medio de Ejemplo' },
      idioma: langParam || campaign?.idioma || 'es',
    });

    return new Response(rendered.html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': "frame-ancestors 'self' https://mlpdirectus.116.203.118.1.sslip.io",
      },
    });
  } catch (error: any) {
    console.error('Error in /api/press-campaigns/preview:', error);
    return new Response(`Error generando vista previa: ${error.message}`, { status: 500 });
  }
};
