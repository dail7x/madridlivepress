import PDFDocument from 'pdfkit';
import { extractText, getDocumentProxy } from 'unpdf';
import { pressOffice } from '@/lib/contacts';

const DIRECTUS_URL = (process.env.DIRECTUS_URL || 'https://mlpdirectus.116.203.118.1.sslip.io').replace(/\/$/, '');
const DIRECTUS_TOKEN = process.env.DIRECTUS_STATIC_TOKEN || 'mlp_secret_directus_token_2026';
const CF_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID || (import.meta as any).env?.CLOUDFLARE_ACCOUNT_ID;
const CF_AI_TOKEN = process.env.CLOUDFLARE_AI_TOKEN || (import.meta as any).env?.CLOUDFLARE_AI_TOKEN;

export interface PdfTranslationInput {
  id: string | number;
  slug?: string;
  slug_en?: string;
  titulo?: string;
  titulo_en?: string;
  bajada?: string;
  bajada_en?: string;
  cuerpo?: string;
  cuerpo_en?: string;
  puntos_clave?: string[];
  puntos_clave_en?: string[];
  fecha_publicacion?: string;
  archivo_pdf?: string | { id: string } | null;
  archivo_pdf_en?: string | { id: string } | null;
  categoria?: string | { nombre?: string; nombre_en?: string } | null;
  portavoz?: string | { nombre?: string; cargo?: string } | null;
}

export interface PdfTranslationResult {
  archivo_pdf_en: string;
  filename: string;
  extractedFromPdf: boolean;
}

function getFileId(file: string | { id: string } | null | undefined): string | null {
  if (!file) return null;
  if (typeof file === 'string') return file;
  return file.id || null;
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

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&ldquo;|&rdquo;/gi, '"')
    .replace(/&lsquo;|&rsquo;/gi, "'")
    .replace(/&hellip;/gi, '...')
    .replace(/&euro;/gi, '€')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

interface TextBlock {
  type: 'heading' | 'quote' | 'list' | 'paragraph';
  text: string;
}

function htmlToBlocks(html: string): TextBlock[] {
  if (!html) return [];

  const normalized = html
    .replace(/\r\n/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h1|h2|h3|h4|h5|h6|blockquote|li|tr)>/gi, '</$1>\n');

  const blocks: TextBlock[] = [];
  const blockRegex = /<(h[1-6]|blockquote|li|p)[^>]*>([\s\S]*?)<\/\1>/gi;
  let match: RegExpExecArray | null;
  let lastIndex = 0;

  while ((match = blockRegex.exec(normalized)) !== null) {
    const tag = match[1].toLowerCase();
    const rawInner = match[2].replace(/<[^>]+>/g, ' ');
    const clean = decodeHtmlEntities(rawInner).replace(/\s+/g, ' ').trim();
    if (clean) {
      if (tag.startsWith('h')) blocks.push({ type: 'heading', text: clean });
      else if (tag === 'blockquote') blocks.push({ type: 'quote', text: clean });
      else if (tag === 'li') blocks.push({ type: 'list', text: clean });
      else blocks.push({ type: 'paragraph', text: clean });
    }
    lastIndex = blockRegex.lastIndex;
  }

  if (blocks.length === 0) {
    const plain = decodeHtmlEntities(normalized.replace(/<[^>]+>/g, ' '));
    for (const para of plain.split(/\n{2,}/)) {
      const clean = para.replace(/\s+/g, ' ').trim();
      if (clean) blocks.push({ type: 'paragraph', text: clean });
    }
  } else if (lastIndex < normalized.length) {
    const tail = decodeHtmlEntities(normalized.slice(lastIndex).replace(/<[^>]+>/g, ' '))
      .replace(/\s+/g, ' ')
      .trim();
    if (tail) blocks.push({ type: 'paragraph', text: tail });
  }

  return blocks;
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

async function extractTextFromDirectusPdf(fileId: string): Promise<string> {
  const res = await fetch(`${DIRECTUS_URL}/assets/${fileId}`, {
    headers: { Authorization: `Bearer ${DIRECTUS_TOKEN}` },
  });
  if (!res.ok) {
    throw new Error(`Failed to download Spanish PDF (${fileId}): HTTP ${res.status}`);
  }
  const arrayBuffer = await res.arrayBuffer();
  const pdf = await getDocumentProxy(new Uint8Array(arrayBuffer));
  const { text } = await extractText(pdf, { mergePages: true });
  return (text || '').trim();
}

async function translateTextWithCloudflare(
  sourceText: string,
  fallbackTitle: string
): Promise<{
  titulo_en: string;
  bajada_en: string;
  cuerpo_en: string;
  puntos_clave_en: string[];
}> {
  if (!CF_ACCOUNT_ID || !CF_AI_TOKEN) {
    throw new Error('CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_AI_TOKEN not configured');
  }

  const systemPrompt = `You are a bilingual press editor for Noche Madrid Press.
Translate the provided Spanish press release PDF text into clean, accurate English.
Output ONLY a valid JSON object with these exact keys:
{
  "titulo_en": "English headline",
  "bajada_en": "Short 1-2 sentence English lead summary",
  "cuerpo_en": "<p>Full translated English body in clean HTML paragraphs</p>",
  "puntos_clave_en": ["Key takeaway 1", "Key takeaway 2"]
}
Output raw JSON only, without markdown code fences.`;

  const cfUrl = `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/@cf/meta/llama-3.1-8b-instruct`;
  const cfRes = await fetch(cfUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${CF_AI_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: sourceText.slice(0, 12000) },
      ],
      max_tokens: 2800,
      temperature: 0.15,
    }),
  });

  if (!cfRes.ok) {
    const errText = await cfRes.text();
    throw new Error(`Cloudflare AI error ${cfRes.status}: ${errText}`);
  }

  const cfData = await cfRes.json();
  const rawOutput = cfData.result?.response || cfData.result?.choices?.[0]?.message?.content || '';
  const parsed = extractJson(rawOutput);
  if (!parsed || !parsed.cuerpo_en) {
    throw new Error('Failed to parse English translation JSON from Cloudflare AI');
  }

  return {
    titulo_en: parsed.titulo_en || fallbackTitle,
    bajada_en: parsed.bajada_en || '',
    cuerpo_en: parsed.cuerpo_en,
    puntos_clave_en: Array.isArray(parsed.puntos_clave_en) ? parsed.puntos_clave_en : [],
  };
}

function buildEnglishPdfBuffer(params: {
  tituloEn: string;
  bajadaEn?: string;
  cuerpoEn: string;
  puntosClaveEn?: string[];
  categoryEn?: string;
  dateEn?: string;
  spokesperson?: string;
}): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 52, bottom: 56, left: 54, right: 54 },
      info: {
        Title: params.tituloEn,
        Author: 'Noche Madrid Press',
        Creator: 'Noche Madrid Press Auto-Translate',
      },
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;

    // Top masthead bar
    doc.font('Helvetica-Bold').fontSize(10).fillColor('#18181b').text('NOCHE MADRID PRESS', {
      continued: true,
    });
    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#71717a')
      .text(`   |   ${(params.categoryEn || 'OFFICIAL PRESS RELEASE').toUpperCase()}`, {
        continued: Boolean(params.dateEn),
      });
    if (params.dateEn) {
      doc.text(`   |   ${params.dateEn}`, { align: 'left' });
    }

    doc.moveDown(0.5);
    doc
      .strokeColor('#18181b')
      .lineWidth(1.5)
      .moveTo(doc.page.margins.left, doc.y)
      .lineTo(doc.page.margins.left + pageWidth, doc.y)
      .stroke();
    doc.moveDown(1);

    // Headline
    doc.font('Helvetica-Bold').fontSize(20).fillColor('#09090b').text(params.tituloEn, {
      align: 'left',
      lineGap: 3,
    });
    doc.moveDown(0.5);

    // Lead / subtitle
    if (params.bajadaEn) {
      doc.font('Helvetica-Oblique').fontSize(11.5).fillColor('#3f3f46').text(params.bajadaEn, {
        align: 'left',
        lineGap: 3,
      });
      doc.moveDown(0.8);
    }

    // Key takeaways
    if (params.puntosClaveEn && params.puntosClaveEn.length > 0) {
      const boxTop = doc.y;
      doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#dc2626').text('KEY TAKEAWAYS', {
        characterSpacing: 0.8,
      });
      doc.moveDown(0.3);
      for (const point of params.puntosClaveEn) {
        doc.font('Helvetica').fontSize(9.5).fillColor('#27272a').text(`•  ${point}`, {
          indent: 6,
          lineGap: 2,
        });
      }
      doc.moveDown(0.4);
      doc
        .strokeColor('#e4e4e7')
        .lineWidth(0.75)
        .moveTo(doc.page.margins.left, boxTop - 4)
        .lineTo(doc.page.margins.left + pageWidth, boxTop - 4)
        .stroke();
      doc
        .moveTo(doc.page.margins.left, doc.y)
        .lineTo(doc.page.margins.left + pageWidth, doc.y)
        .stroke();
      doc.moveDown(0.8);
    }

    // Body blocks
    const blocks = htmlToBlocks(params.cuerpoEn);
    for (const block of blocks) {
      if (block.type === 'heading') {
        doc.moveDown(0.4);
        doc.font('Helvetica-Bold').fontSize(12.5).fillColor('#09090b').text(block.text, {
          lineGap: 2,
        });
        doc.moveDown(0.3);
      } else if (block.type === 'quote') {
        doc.moveDown(0.2);
        doc.font('Helvetica-Oblique').fontSize(10.5).fillColor('#3f3f46').text(`“${block.text}”`, {
          indent: 14,
          lineGap: 3,
        });
        doc.moveDown(0.4);
      } else if (block.type === 'list') {
        doc.font('Helvetica').fontSize(10.5).fillColor('#27272a').text(`•  ${block.text}`, {
          indent: 10,
          lineGap: 3,
        });
        doc.moveDown(0.25);
      } else {
        doc.font('Helvetica').fontSize(10.5).fillColor('#27272a').text(block.text, {
          align: 'left',
          lineGap: 3.5,
        });
        doc.moveDown(0.55);
      }
    }

    if (params.spokesperson) {
      doc.moveDown(0.4);
      doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#18181b').text(`Spokesperson: ${params.spokesperson}`);
    }

    // Footer divider & press office details
    doc.moveDown(1);
    doc
      .strokeColor('#d4d4d8')
      .lineWidth(0.75)
      .moveTo(doc.page.margins.left, doc.y)
      .lineTo(doc.page.margins.left + pageWidth, doc.y)
      .stroke();
    doc.moveDown(0.5);
    doc
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .fillColor('#52525b')
      .text('Noche Madrid Press — Association of Nightlife Business Owners of the Community of Madrid');
    doc
      .font('Helvetica')
      .fontSize(8.5)
      .fillColor('#71717a')
      .text(`${pressOffice.lineEn} · https://nochemadridpress.com`);

    doc.end();
  });
}

async function uploadPdfToDirectus(pdfBuffer: Buffer, filename: string, title: string): Promise<string> {
  const form = new FormData();
  form.append('title', title);
  form.append('file', new Blob([new Uint8Array(pdfBuffer)], { type: 'application/pdf' }), filename);

  const res = await fetch(`${DIRECTUS_URL}/files`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${DIRECTUS_TOKEN}`,
    },
    body: form,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Directus /files upload failed (${res.status}): ${err}`);
  }

  const json = await res.json();
  const fileId = json?.data?.id;
  if (!fileId) {
    throw new Error('Directus /files response missing file id');
  }
  return fileId;
}

export async function translateAndGenerateEnglishPdf(
  item: PdfTranslationInput
): Promise<PdfTranslationResult> {
  let tituloEn = item.titulo_en?.trim() || '';
  let bajadaEn = item.bajada_en?.trim() || '';
  let cuerpoEn = item.cuerpo_en?.trim() || '';
  let puntosClaveEn = Array.isArray(item.puntos_clave_en) ? item.puntos_clave_en : [];
  let extractedFromPdf = false;

  const sourcePdfId = getFileId(item.archivo_pdf);

  // If English body is missing, extract text from Spanish PDF (if present) or fallback to Spanish fields
  if (!cuerpoEn || !tituloEn) {
    let textToTranslate = '';
    if (sourcePdfId) {
      try {
        textToTranslate = await extractTextFromDirectusPdf(sourcePdfId);
        extractedFromPdf = Boolean(textToTranslate);
      } catch (err) {
        console.warn('PDF text extraction fallback to Spanish fields:', err);
      }
    }

    if (!textToTranslate) {
      textToTranslate = [item.titulo, item.bajada, item.cuerpo].filter(Boolean).join('\n\n');
    }

    if (!textToTranslate) {
      throw new Error(`Article ${item.id} has neither English text nor Spanish content/PDF to translate`);
    }

    const translated = await translateTextWithCloudflare(textToTranslate, item.titulo || `Press Release ${item.id}`);
    tituloEn = tituloEn || translated.titulo_en;
    bajadaEn = bajadaEn || translated.bajada_en;
    cuerpoEn = cuerpoEn || translated.cuerpo_en;
    if (puntosClaveEn.length === 0) {
      puntosClaveEn = translated.puntos_clave_en;
    }
  }

  const catObj = typeof item.categoria === 'object' && item.categoria !== null ? item.categoria : null;
  const categoryEn = catObj?.nombre_en || catObj?.nombre || 'OFFICIAL PRESS RELEASE';

  const portObj = typeof item.portavoz === 'object' && item.portavoz !== null ? item.portavoz : null;
  const spokesperson = portObj?.nombre ? `${portObj.nombre}${portObj.cargo ? ` (${portObj.cargo})` : ''}` : undefined;

  const dateEn = item.fecha_publicacion
    ? new Date(item.fecha_publicacion).toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : undefined;

  const pdfBuffer = await buildEnglishPdfBuffer({
    tituloEn,
    bajadaEn,
    cuerpoEn,
    puntosClaveEn,
    categoryEn,
    dateEn,
    spokesperson,
  });

  const slugBase = item.slug_en || slugify(tituloEn) || item.slug || `press-release-${item.id}`;
  const filename = `${slugBase}-en.pdf`;
  const uploadedFileId = await uploadPdfToDirectus(pdfBuffer, filename, `${tituloEn} (EN PDF)`);

  const patchPayload: Record<string, any> = {
    archivo_pdf_en: uploadedFileId,
  };
  if (!item.titulo_en && tituloEn) patchPayload.titulo_en = tituloEn;
  if (!item.bajada_en && bajadaEn) patchPayload.bajada_en = bajadaEn;
  if (!item.cuerpo_en && cuerpoEn) patchPayload.cuerpo_en = cuerpoEn;
  if ((!item.puntos_clave_en || item.puntos_clave_en.length === 0) && puntosClaveEn.length > 0) {
    patchPayload.puntos_clave_en = puntosClaveEn;
  }

  const patchRes = await fetch(`${DIRECTUS_URL}/items/comunicados/${item.id}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${DIRECTUS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(patchPayload),
  });

  if (!patchRes.ok) {
    const patchErr = await patchRes.text();
    throw new Error(`Directus PATCH comunicados/${item.id} failed (${patchRes.status}): ${patchErr}`);
  }

  return {
    archivo_pdf_en: uploadedFileId,
    filename,
    extractedFromPdf,
  };
}
