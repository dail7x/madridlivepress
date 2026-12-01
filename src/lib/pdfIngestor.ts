import zlib from 'node:zlib';
import { PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream } from 'pdf-lib';
import { extractText, getDocumentProxy } from 'unpdf';
import { translateAndGenerateEnglishPdf } from '@/lib/pdfTranslator';
import { submitUrlsToIndexNow } from '@/lib/indexNow';

const DIRECTUS_URL = (process.env.DIRECTUS_URL || 'https://mlpdirectus.116.203.118.1.sslip.io').replace(/\/$/, '');
const DIRECTUS_TOKEN = process.env.DIRECTUS_STATIC_TOKEN || 'mlp_secret_directus_token_2026';
const CF_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID || (import.meta as any).env?.CLOUDFLARE_ACCOUNT_ID;
const CF_AI_TOKEN = process.env.CLOUDFLARE_AI_TOKEN || (import.meta as any).env?.CLOUDFLARE_AI_TOKEN;

export interface IngestPdfResult {
  id: string | number;
  slug: string;
  slug_en?: string;
  archivo_pdf: string;
  archivo_pdf_en?: string;
  imagen_portada?: string | null;
}

function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-');
}

function extractJson(raw: any): any {
  if (typeof raw === 'object' && raw !== null) return raw;
  if (typeof raw !== 'string') return null;
  const match = raw.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
  return null;
}

// Pure-JS PNG encoder for FlateDecode RGB/Gray images extracted from PDFs
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodeRawPixelsToPng(raw: Buffer, width: number, height: number, channels: 1 | 3 | 4): Buffer {
  const stride = width * channels;
  const scanlines = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const srcOff = y * stride;
    const dstOff = y * (stride + 1);
    scanlines[dstOff] = 0; // filter type 0
    if (srcOff + stride <= raw.length) {
      raw.copy(scanlines, dstOff + 1, srcOff, srcOff + stride);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = channels === 1 ? 0 : channels === 3 ? 2 : 6; // Gray / RGB / RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(scanlines)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

async function extractBestImageFromPdf(
  pdfBytes: Uint8Array
): Promise<{ buffer: Buffer; mimeType: string; ext: string } | null> {
  try {
    const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    let best: { area: number; buffer: Buffer; mimeType: string; ext: string } | null = null;

    for (const page of pdfDoc.getPages()) {
      const res = page.node.Resources();
      const xObjects = res?.lookup(PDFName.of('XObject'), PDFDict);
      if (!xObjects) continue;

      for (const [, ref] of xObjects.entries()) {
        const obj = pdfDoc.context.lookup(ref);
        if (!(obj instanceof PDFRawStream)) continue;

        const dict = obj.dict;
        const subtype = dict.get(PDFName.of('Subtype'))?.toString();
        if (subtype !== '/Image') continue;

        const isMask = dict.get(PDFName.of('ImageMask'))?.toString() === 'true';
        if (isMask) continue;

        const wObj = dict.get(PDFName.of('Width'));
        const hObj = dict.get(PDFName.of('Height'));
        const width = wObj instanceof PDFNumber ? wObj.asNumber() : 0;
        const height = hObj instanceof PDFNumber ? hObj.asNumber() : 0;
        // Skip small header logos / icons
        if (width < 220 || height < 150) continue;

        const area = width * height;
        if (best && area <= best.area) continue;

        const filter = dict.get(PDFName.of('Filter'))?.toString() || '';
        const rawContents = Buffer.from(obj.getContents());

        if (filter.includes('DCTDecode')) {
          best = { area, buffer: rawContents, mimeType: 'image/jpeg', ext: 'jpg' };
        } else if (filter.includes('FlateDecode')) {
          try {
            const decompressed = zlib.inflateSync(rawContents);
            const cs = dict.get(PDFName.of('ColorSpace'))?.toString() || '';
            let channels: 1 | 3 | 4 = 3;
            if (cs.includes('DeviceGray')) channels = 1;
            else if (decompressed.length >= width * height * 4) channels = 4;
            else if (decompressed.length >= width * height * 3) channels = 3;
            else if (decompressed.length >= width * height) channels = 1;

            const png = encodeRawPixelsToPng(decompressed, width, height, channels);
            best = { area, buffer: png, mimeType: 'image/png', ext: 'png' };
          } catch {
            // skip unsupported flate image
          }
        }
      }
    }

    return best ? { buffer: best.buffer, mimeType: best.mimeType, ext: best.ext } : null;
  } catch (err) {
    console.warn('Could not extract image from PDF:', err);
    return null;
  }
}

async function callCloudflareJson(systemPrompt: string, userPrompt: string): Promise<any> {
  if (!CF_ACCOUNT_ID || !CF_AI_TOKEN) {
    throw new Error('CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_AI_TOKEN not configured');
  }
  const models = [
    '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
    '@cf/meta/llama-3.1-8b-instruct',
  ];

  for (const model of models) {
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/${model}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${CF_AI_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 3500,
        temperature: 0.15,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const raw = data.result?.response || data.result?.choices?.[0]?.message?.content || '';
      const parsed = extractJson(raw);
      if (parsed) return parsed;
    }
  }
  throw new Error('Failed to get valid JSON from Cloudflare Workers AI');
}

async function uploadFileToDirectus(buffer: Buffer, filename: string, mimeType: string, title: string): Promise<string> {
  const form = new FormData();
  form.append('title', title);
  form.append('file', new Blob([new Uint8Array(buffer)], { type: mimeType }), filename);

  const res = await fetch(`${DIRECTUS_URL}/files`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${DIRECTUS_TOKEN}` },
    body: form,
  });
  if (!res.ok) {
    throw new Error(`Directus /files upload failed (${res.status}): ${await res.text()}`);
  }
  const json = await res.json();
  return json.data.id;
}

async function ensureUniqueSlug(baseSlug: string): Promise<string> {
  let candidate = baseSlug || `nota-prensa-${Date.now()}`;
  for (let i = 0; i < 5; i++) {
    const check = await fetch(
      `${DIRECTUS_URL}/items/comunicados?filter[slug][_eq]=${encodeURIComponent(candidate)}&limit=1&fields=id`,
      { headers: { Authorization: `Bearer ${DIRECTUS_TOKEN}` } }
    );
    const data = check.ok ? (await check.json()).data : [];
    if (!data || data.length === 0) return candidate;
    candidate = `${baseSlug}-${i + 2}`;
  }
  return `${baseSlug}-${Date.now()}`;
}

export async function ingestPdfToPressRelease(fileId: string): Promise<IngestPdfResult> {
  // 1. Download PDF from Directus
  const fileRes = await fetch(`${DIRECTUS_URL}/assets/${fileId}`, {
    headers: { Authorization: `Bearer ${DIRECTUS_TOKEN}` },
  });
  if (!fileRes.ok) {
    throw new Error(`Failed to fetch PDF asset ${fileId}: HTTP ${fileRes.status}`);
  }
  const rawBuffer = await fileRes.arrayBuffer();
  const pdfBytesForText = new Uint8Array(rawBuffer.slice(0));
  const pdfBytesForImg = new Uint8Array(rawBuffer.slice(0));

  // 2. Extract text and best image in parallel
  const [proxy, extractedImg] = await Promise.all([
    getDocumentProxy(pdfBytesForText),
    extractBestImageFromPdf(pdfBytesForImg),
  ]);
  const { text: pdfText } = await extractText(proxy, { mergePages: true });
  const cleanText = (pdfText || '').trim();
  if (!cleanText) {
    throw new Error(`No extractable text found in PDF ${fileId}`);
  }

  // 3. Structure Spanish press release using Cloudflare Workers AI
  const esPrompt = `Eres editor jefe de Noche Madrid Press.
A partir del texto extraído de un PDF de nota de prensa en español, genera un JSON válido con EXACTAMENTE estas claves:
{
  "titulo": "Titular exacto de la nota de prensa",
  "slug": "slug-en-espanol-en-kebab-case",
  "bajada": "Entradilla periodística de 1-2 frases",
  "cuerpo": "<p>Cuerpo completo de la nota en HTML limpio (<p>, <strong>, <blockquote>, <ul><li>), manteniendo fielmente todos los datos, citas y cifras del PDF.</p>",
  "puntos_clave": ["Punto clave 1", "Punto clave 2", "Punto clave 3"],
  "audio_script_es": "Resumen locutable en español de 100-130 palabras",
  "fecha_publicacion": "YYYY-MM-DDTHH:mm:ss",
  "tags": ["tag1", "tag2", "tag3"]
}
Si no hay fecha clara en el texto, usa la fecha actual ISO. Responde SOLO con JSON válido sin markdown.`;

  const esData = await callCloudflareJson(esPrompt, cleanText.slice(0, 14000));
  const tituloEs = esData.titulo || 'Nota de prensa Noche Madrid';
  const slugEs = await ensureUniqueSlug(slugify(esData.slug || tituloEs));

  // 4. Upload extracted cover image if found
  let imagenPortadaId: string | null = null;
  if (extractedImg) {
    imagenPortadaId = await uploadFileToDirectus(
      extractedImg.buffer,
      `${slugEs}.${extractedImg.ext}`,
      extractedImg.mimeType,
      `${tituloEs} (Portada)`
    );
  }

  // 5. Create published press release in Directus (categoria 1 = Nota de Prensa oficial)
  const createPayload = {
    status: 'published',
    categoria: 1,
    titulo: tituloEs,
    slug: slugEs,
    bajada: esData.bajada || '',
    cuerpo: esData.cuerpo || `<p>${cleanText}</p>`,
    puntos_clave: Array.isArray(esData.puntos_clave) ? esData.puntos_clave : [],
    audio_script_es: esData.audio_script_es || esData.bajada || tituloEs,
    fecha_publicacion: esData.fecha_publicacion || new Date().toISOString().slice(0, 19),
    tags: Array.isArray(esData.tags) ? esData.tags : [],
    archivo_pdf: fileId,
    ...(imagenPortadaId ? { imagen_portada: imagenPortadaId } : {}),
  };

  const createRes = await fetch(`${DIRECTUS_URL}/items/comunicados`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${DIRECTUS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(createPayload),
  });
  if (!createRes.ok) {
    throw new Error(`Directus POST /items/comunicados failed (${createRes.status}): ${await createRes.text()}`);
  }
  const createdItem = (await createRes.json()).data;
  const articleId = createdItem.id;

  // 6. Translate article fields to English
  const enPrompt = `You are a bilingual journalist for Noche Madrid Press.
Translate the provided Spanish press release JSON into English.
Output ONLY valid JSON with EXACTLY these keys:
{
  "titulo_en": "English news headline",
  "slug_en": "kebab-case-slug-in-english",
  "bajada_en": "English lead excerpt",
  "cuerpo_en": "<p>Full English HTML body preserving <p>, <strong>, <blockquote>, <ul><li></p>",
  "audio_script_en": "Spoken English brief (100-130 words)",
  "puntos_clave_en": ["Key takeaway 1", "Key takeaway 2"]
}`;

  const enData = await callCloudflareJson(
    enPrompt,
    JSON.stringify({
      titulo: createPayload.titulo,
      bajada: createPayload.bajada,
      cuerpo: createPayload.cuerpo,
      audio_script_es: createPayload.audio_script_es,
      puntos_clave: createPayload.puntos_clave,
    })
  );

  const slugEn = slugify(enData.slug_en || enData.titulo_en || slugEs);
  const enUpdate = {
    titulo_en: enData.titulo_en || tituloEs,
    slug_en: slugEn,
    bajada_en: enData.bajada_en || '',
    cuerpo_en: enData.cuerpo_en || createPayload.cuerpo,
    audio_script_en: enData.audio_script_en || '',
    puntos_clave_en: Array.isArray(enData.puntos_clave_en) ? enData.puntos_clave_en : [],
  };

  await fetch(`${DIRECTUS_URL}/items/comunicados/${articleId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${DIRECTUS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(enUpdate),
  });

  // Sync en-US to comunicados_translations
  await fetch(`${DIRECTUS_URL}/items/comunicados_translations`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${DIRECTUS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      comunicados_id: articleId,
      languages_code: 'en-US',
      titulo: enUpdate.titulo_en,
      slug: slugEn,
      bajada: enUpdate.bajada_en,
      cuerpo: enUpdate.cuerpo_en,
      audio_script: enUpdate.audio_script_en,
      puntos_clave: enUpdate.puntos_clave_en,
    }),
  }).catch(() => {});

  // 7. Generate & attach layout-preserving English PDF
  const pdfResult = await translateAndGenerateEnglishPdf({
    ...createdItem,
    ...enUpdate,
    id: articleId,
    archivo_pdf: fileId,
  });

  // 8. Auto-create a draft press distribution campaign in campanas_prensa
  let campaignId: number | null = null;
  try {
    const tplRes = await fetch(`${DIRECTUS_URL}/items/plantillas_email?sort=-es_predeterminada,id&limit=1&fields=id`, {
      headers: { Authorization: `Bearer ${DIRECTUS_TOKEN}` },
    });
    const tplData = tplRes.ok ? (await tplRes.json()).data : [];
    const defaultTplId = tplData?.[0]?.id || null;

    const campRes = await fetch(`${DIRECTUS_URL}/items/campanas_prensa`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${DIRECTUS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        titulo_interno: `Envío: ${tituloEs}`,
        estado: 'borrador',
        comunicado: articleId,
        idioma: 'es',
        ...(defaultTplId ? { plantilla: defaultTplId } : {}),
        adjuntar_pdf: true,
        email_prueba: 'acreditaciones@nochemadridpress.com',
      }),
    });
    if (campRes.ok) {
      campaignId = (await campRes.json()).data?.id ?? null;
    }
  } catch (err) {
    console.warn('Auto-create campanas_prensa draft skipped:', err);
  }

  // 9. Notify IndexNow (Bing / AI Search) of new ES + EN URLs
  await submitUrlsToIndexNow([
    `https://nochemadridpress.com/notasdeprensa/${encodeURIComponent(slugEs)}`,
    `https://nochemadridpress.com/en/news/${encodeURIComponent(slugEn)}`,
    'https://nochemadridpress.com/notasdeprensa',
    'https://nochemadridpress.com/en/news',
  ]).catch(() => {});

  return {
    id: articleId,
    slug: slugEs,
    slug_en: slugEn,
    archivo_pdf: fileId,
    archivo_pdf_en: pdfResult.archivo_pdf_en,
    imagen_portada: imagenPortadaId,
    campaign_id: campaignId,
  };
}
