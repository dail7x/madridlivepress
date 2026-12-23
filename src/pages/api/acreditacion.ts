import type { APIRoute } from 'astro';
import { directus } from '@/lib/directus';
import { createItem } from '@directus/sdk';

export const prerender = false;

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const {
      medio,
      periodista_nombre,
      periodista_email,
      periodista_telefono,
      pais,
      tipo_medio,
      evento,
      observaciones,
      url_medio,
      cargo,
      locale,
      utm_source,
      utm_medium,
      utm_campaign,
      utm_content,
      utm_term,
      require_url,
    } = body || {};

    const cleanMedio = typeof medio === 'string' ? medio.trim() : '';
    const cleanNombre = typeof periodista_nombre === 'string' ? periodista_nombre.trim() : '';
    const cleanEmail = typeof periodista_email === 'string' ? periodista_email.trim() : '';
    const cleanUrlMedio = typeof url_medio === 'string' ? url_medio.trim() : '';
    const cleanCargo = typeof cargo === 'string' ? cargo.trim() : '';
    const cleanLocale = typeof locale === 'string' ? locale.trim() : '';

    if (!cleanMedio || !cleanNombre || !cleanEmail) {
      return new Response(
        JSON.stringify({ success: false, message: 'Faltan campos obligatorios para procesar la acreditación.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (require_url && (!cleanUrlMedio || !isValidHttpUrl(cleanUrlMedio))) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Debes indicar una URL válida (con https://) de tu medio de comunicación o perfil social principal.',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const utmParts = [
      utm_source ? `source=${String(utm_source).trim()}` : '',
      utm_medium ? `medium=${String(utm_medium).trim()}` : '',
      utm_campaign ? `campaign=${String(utm_campaign).trim()}` : '',
      utm_content ? `content=${String(utm_content).trim()}` : '',
      utm_term ? `term=${String(utm_term).trim()}` : '',
    ].filter(Boolean);

    const metaLines: string[] = [];
    if (cleanUrlMedio) metaLines.push(`URL Medio/Perfil: ${cleanUrlMedio}`);
    if (cleanCargo) metaLines.push(`Cargo: ${cleanCargo}`);
    if (cleanLocale) metaLines.push(`Locale: ${cleanLocale}`);
    if (utmParts.length > 0) metaLines.push(`UTMs: ${utmParts.join(' | ')}`);

    const baseObservaciones = typeof observaciones === 'string' ? observaciones.trim() : '';
    const enrichedObservaciones = [
      baseObservaciones,
      metaLines.length > 0 ? `---\n${metaLines.join('\n')}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    await directus.request(
      createItem('solicitudes_acreditacion' as any, {
        medio: cleanMedio,
        periodista_nombre: cleanNombre,
        periodista_email: cleanEmail,
        periodista_telefono: typeof periodista_telefono === 'string' ? periodista_telefono.trim() : '',
        pais: typeof pais === 'string' && pais.trim() ? pais.trim() : 'España',
        tipo_medio: typeof tipo_medio === 'string' && tipo_medio.trim() ? tipo_medio.trim() : 'Digital',
        evento: evento ? Number(evento) : null,
        observaciones: enrichedObservaciones,
        estado: 'pendiente',
      })
    );

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Solicitud de acreditación registrada con éxito. NocheMadrid contactará con su redacción en menos de 24 horas.',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error in /api/acreditacion:', error);
    return new Response(
      JSON.stringify({ success: false, message: 'Error al registrar la solicitud de acreditación.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
