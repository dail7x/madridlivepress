import type { APIRoute } from 'astro';
import { directusFetch, verifyUnsubscribeToken } from '@/lib/pressMailer';

export const prerender = false;

async function markContactUnsubscribed(email: string): Promise<number> {
  const normalized = email.trim().toLowerCase();
  const filter = encodeURIComponent(JSON.stringify({ email: { _eq: normalized } }));
  const matches = await directusFetch<Array<{ id: number }>>(
    `/items/contactos_prensa?filter=${filter}&fields=id&limit=10`
  );

  let updated = 0;
  for (const row of matches || []) {
    await directusFetch(`/items/contactos_prensa/${row.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ estado_verificacion: 'baja' }),
    });
    updated++;
  }
  return updated;
}

function renderHtmlPage(title: string, bodyHtml: string, status: number): Response {
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title} | Noche Madrid Press</title>
</head>
<body style="margin:0;padding:48px 16px;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#09090b;">
  <main style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #09090b;padding:32px;">
    <div style="font-size:13px;font-weight:900;letter-spacing:0.14em;text-transform:uppercase;margin-bottom:20px;">
      NOCHE MADRID <span style="color:#E11D48;">PRESS</span>
    </div>
    <h1 style="font-size:22px;line-height:1.25;margin:0 0 12px 0;">${title}</h1>
    ${bodyHtml}
  </main>
</body>
</html>`;

  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * GET NEVER mutates Directus state — corporate email scanners (Safe Links,
 * Mimecast, Barracuda) pre-fetch links automatically via GET. Real users click
 * the "Confirmar baja" button which submits a POST request.
 */
export const GET: APIRoute = async ({ url }) => {
  const email = url.searchParams.get('email')?.trim().toLowerCase() || '';
  const token = url.searchParams.get('token')?.trim() || '';

  if (!email || !token || !verifyUnsubscribeToken(email, token)) {
    return renderHtmlPage(
      'Enlace de baja no válido',
      `<p style="font-size:15px;line-height:1.6;color:#3f3f46;margin:0 0 24px 0;">No pudimos verificar este enlace de baja. Si deseas dejar de recibir notas de prensa, responde a cualquiera de nuestros correos o escríbenos desde nochemadridpress.com.</p>
       <a href="https://nochemadridpress.com" style="display:inline-block;background:#09090b;color:#ffffff;text-decoration:none;padding:10px 18px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Volver a la Sala de Prensa →</a>`,
      400
    );
  }

  const safeEmail = escapeHtml(email);
  const actionUrl = `/api/press-campaigns/unsubscribe?email=${encodeURIComponent(email)}&token=${encodeURIComponent(token)}`;

  return renderHtmlPage(
    'Confirmar baja de envíos',
    `<p style="font-size:15px;line-height:1.6;color:#3f3f46;margin:0 0 24px 0;">¿Confirmas que deseas dar de baja la dirección <strong>${safeEmail}</strong> de las notas de prensa de Noche Madrid Press?</p>
     <form method="POST" action="${actionUrl}" style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;">
       <button type="submit" style="cursor:pointer;background:#E11D48;border:1px solid #E11D48;color:#ffffff;padding:11px 20px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Confirmar baja</button>
       <a href="https://nochemadridpress.com" style="display:inline-block;color:#3f3f46;text-decoration:underline;font-size:12px;">Cancelar</a>
     </form>`,
    200
  );
};

/**
 * Handles both:
 * 1. RFC 8058 One-Click Unsubscribe (`List-Unsubscribe-Post: List-Unsubscribe=One-Click`)
 * 2. Confirmation button POST from the GET page above
 */
export const POST: APIRoute = async ({ request, url }) => {
  const email = url.searchParams.get('email')?.trim().toLowerCase() || '';
  const token = url.searchParams.get('token')?.trim() || '';
  const accept = request.headers.get('accept') || '';
  const wantsHtml = accept.includes('text/html');

  if (!email || !token || !verifyUnsubscribeToken(email, token)) {
    if (wantsHtml) {
      return renderHtmlPage(
        'Enlace de baja no válido',
        `<p style="font-size:15px;line-height:1.6;color:#3f3f46;margin:0 0 24px 0;">No pudimos verificar este enlace de baja.</p>
         <a href="https://nochemadridpress.com" style="display:inline-block;background:#09090b;color:#ffffff;text-decoration:none;padding:10px 18px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Volver a la Sala de Prensa →</a>`,
        400
      );
    }
    return new Response(JSON.stringify({ error: 'Invalid unsubscribe token' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const updated = await markContactUnsubscribed(email);
    if (wantsHtml) {
      return renderHtmlPage(
        'Baja confirmada',
        `<p style="font-size:15px;line-height:1.6;color:#3f3f46;margin:0 0 24px 0;">La dirección <strong>${escapeHtml(email)}</strong> ha sido dada de baja de futuros envíos de notas de prensa de Noche Madrid Press.</p>
         <a href="https://nochemadridpress.com" style="display:inline-block;background:#09090b;color:#ffffff;text-decoration:none;padding:10px 18px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Volver a la Sala de Prensa →</a>`,
        200
      );
    }
    return new Response(JSON.stringify({ success: true, updated }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Error processing unsubscribe POST:', err);
    if (wantsHtml) {
      return renderHtmlPage(
        'Error al procesar la baja',
        `<p style="font-size:15px;line-height:1.6;color:#3f3f46;margin:0 0 24px 0;">Ocurrió un problema temporal al actualizar tu estado. Por favor, inténtalo de nuevo más tarde.</p>`,
        500
      );
    }
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
