import PDFDocumentKit from 'pdfkit';
import { PDFDict, PDFDocument, PDFName, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import { getDocumentProxy } from 'unpdf';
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
  preservedOriginalLayout: boolean;
}

interface FontStyle {
  bold: boolean;
  italic: boolean;
}

interface RawTextItem {
  x: number;
  y: number;
  width: number;
  fontSize: number;
  bold: boolean;
  italic: boolean;
  str: string;
}

interface StyledRun {
  text: string;
  bold: boolean;
  italic: boolean;
}

interface TextLine {
  x: number;
  y: number;
  width: number;
  fontSize: number;
  runs: StyledRun[];
  plainText: string;
}

type BlockAlignment = 'left' | 'center' | 'justify';

interface TextBlock {
  x: number;
  yTop: number;
  yBottom: number;
  maxWidth: number;
  fontSize: number;
  lineHeight: number;
  alignment: BlockAlignment;
  markupText: string;
  plainText: string;
  lines: TextLine[];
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

function sanitizeForWinAnsi(text: string): string {
  return text
    .replace(/\u200B|\uFEFF/g, '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/\u2212/g, '-')
    .replace(/[\u25CF\u25AA\u25A0\u2023]/g, '•')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF\u20AC\u2013\u2014\u2022]/g, ' ');
}

function extractDocumentFontStyles(pdfDoc: PDFDocument): FontStyle[] {
  const styles: FontStyle[] = [];
  const seenRefs = new Set<string>();
  for (const page of pdfDoc.getPages()) {
    try {
      const res = page.node.Resources();
      const fonts = res?.lookup(PDFName.of('Font'), PDFDict);
      if (!fonts) continue;
      for (const [, val] of fonts.entries()) {
        const refKey = val.toString();
        if (seenRefs.has(refKey)) continue;
        seenRefs.add(refKey);
        const fdict = pdfDoc.context.lookup(val, PDFDict);
        const baseFont = (fdict?.get(PDFName.of('BaseFont'))?.toString() || '').toLowerCase();
        styles.push({
          bold: /bold|black|heavy|semibold|demi/.test(baseFont),
          italic: /italic|oblique/.test(baseFont),
        });
      }
    } catch {
      // ignore
    }
  }
  return styles;
}

function resolveItemStyle(
  fontName: string | undefined,
  pageFontStyles: FontStyle[],
  pdfjsStyles: Record<string, any>
): FontStyle {
  if (fontName) {
    const match = /_f(\d+)$/.exec(fontName);
    if (match) {
      const idx = Number(match[1]) - 1;
      if (idx >= 0 && idx < pageFontStyles.length) {
        return pageFontStyles[idx];
      }
    }
    const family = (pdfjsStyles?.[fontName]?.fontFamily || fontName).toLowerCase();
    return {
      bold: /bold|black|heavy/.test(family),
      italic: /italic|oblique/.test(family),
    };
  }
  return { bold: false, italic: false };
}

function buildLinesFromItems(
  items: any[],
  pageFontStyles: FontStyle[],
  pdfjsStyles: Record<string, any>
): TextLine[] {
  const raw: RawTextItem[] = [];
  for (const it of items) {
    if (!it || typeof it.str !== 'string') continue;
    const str = it.str;
    if (!str.trim()) continue;
    const tr = it.transform || [1, 0, 0, 1, 0, 0];
    const fontSize = Math.max(6, Math.hypot(tr[2], tr[3]) || it.height || 10);
    const style = resolveItemStyle(it.fontName, pageFontStyles, pdfjsStyles);
    raw.push({
      x: tr[4],
      y: tr[5],
      width: Math.max(it.width || 0, fontSize * 0.35 * str.length),
      fontSize,
      bold: style.bold,
      italic: style.italic,
      str,
    });
  }

  raw.sort((a, b) => b.y - a.y || a.x - b.x);

  const lines: TextLine[] = [];
  for (const item of raw) {
    const prev = lines[lines.length - 1];
    if (prev && Math.abs(prev.y - item.y) <= Math.max(3, prev.fontSize * 0.45)) {
      const gap = item.x - (prev.x + prev.width);
      const sep = gap > prev.fontSize * 0.15 ? ' ' : '';
      const lastRun = prev.runs[prev.runs.length - 1];
      if (lastRun && lastRun.bold === item.bold && lastRun.italic === item.italic) {
        lastRun.text = `${lastRun.text}${sep}${item.str}`;
      } else {
        if (sep && lastRun) lastRun.text += sep;
        prev.runs.push({ text: item.str, bold: item.bold, italic: item.italic });
      }
      prev.width = Math.max(prev.width, item.x + item.width - prev.x);
      if (item.fontSize > prev.fontSize) prev.fontSize = item.fontSize;
    } else {
      lines.push({
        x: item.x,
        y: item.y,
        width: item.width,
        fontSize: item.fontSize,
        runs: [{ text: item.str.trimStart(), bold: item.bold, italic: item.italic }],
        plainText: '',
      });
    }
  }

  for (const l of lines) {
    l.plainText = l.runs.map((r) => r.text).join('').replace(/\s+/g, ' ').trim();
  }
  return lines.filter((l) => l.plainText.length > 0);
}

function runsToMarkup(runs: StyledRun[]): string {
  const merged: StyledRun[] = [];
  for (const r of runs) {
    const clean = r.text.replace(/\s+/g, ' ');
    if (!clean) continue;
    const prev = merged[merged.length - 1];
    if (prev && prev.bold === r.bold && prev.italic === r.italic) {
      prev.text += clean;
    } else {
      merged.push({ text: clean, bold: r.bold, italic: r.italic });
    }
  }

  return merged
    .map((r) => {
      const leadSpace = /^\s/.test(r.text) ? ' ' : '';
      const trailSpace = /\s$/.test(r.text) ? ' ' : '';
      let core = r.text.trim();
      if (!core) return r.text;
      if (r.bold && r.italic) core = `<b><i>${core}</i></b>`;
      else if (r.bold) core = `<b>${core}</b>`;
      else if (r.italic) core = `<i>${core}</i>`;
      return `${leadSpace}${core}${trailSpace}`;
    })
    .join('')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectBlockAlignment(block: TextBlock, pageWidth: number): BlockAlignment {
  const firstPlain = block.lines[0]?.plainText || '';
  if (/^[•●\-–*]\s+/.test(firstPlain)) return 'left';

  // Estimate left margin from lines; centered lines have midpoints near pageWidth/2
  const allCentered = block.lines.every(
    (l) => Math.abs(l.x + l.width / 2 - pageWidth / 2) <= 22 && l.width < pageWidth * 0.85
  );
  if (allCentered) {
    if (block.lines.length > 1) {
      // Multi-line centered blocks have varying left-x when line widths differ; justified/left blocks share the same left-x
      const avgX = block.lines.reduce((s, l) => s + l.x, 0) / block.lines.length;
      if (block.lines.some((l) => Math.abs(l.x - avgX) > 6)) {
        return 'center';
      }
    } else if (block.lines[0].x > 95) {
      return 'center';
    }
  }

  // Justified: >= 2 lines, and most non-last lines reach close to the block's right edge
  if (block.lines.length >= 2) {
    const rightEdge = Math.max(...block.lines.map((l) => l.x + l.width));
    const nonLast = block.lines.slice(0, -1);
    const rightAlignedCount = nonLast.filter((l) => Math.abs(l.x + l.width - rightEdge) <= 18).length;
    const alignedRight = rightAlignedCount >= Math.ceil(nonLast.length * 0.65);
    const alignedLeft = nonLast.every((l) => Math.abs(l.x - block.x) <= 10);
    if (alignedRight && alignedLeft && block.maxWidth > pageWidth * 0.25) {
      return 'justify';
    }
  }

  return 'left';
}

function groupLinesIntoBlocks(lines: TextLine[], pageWidth: number): TextBlock[] {
  const blocks: TextBlock[] = [];
  let current: TextBlock | null = null;
  let currentRuns: StyledRun[] = [];

  const finalize = () => {
    if (current) {
      current.markupText = runsToMarkup(currentRuns);
      current.plainText = current.lines.map((l) => l.plainText).join(' ').replace(/\s+/g, ' ').trim();
      current.alignment = detectBlockAlignment(current, pageWidth);
    }
  };

  for (const line of lines) {
    const isBullet = /^[•●\-–*]\s+/.test(line.plainText);
    const lineCentered = Math.abs(line.x + line.width / 2 - pageWidth / 2) <= 22 && line.width < pageWidth * 0.82;

    if (current) {
      const prevLine = current.lines[current.lines.length - 1];
      const yGap = prevLine.y - line.y;
      const sameFont = Math.abs(current.fontSize - line.fontSize) <= 1.5;
      const reasonableGap = yGap > 0 && yGap <= current.fontSize * 1.95;
      const prevCentered =
        Math.abs(prevLine.x + prevLine.width / 2 - pageWidth / 2) <= 22 && prevLine.width < pageWidth * 0.82;
      const sameColumn = Math.abs(current.x - line.x) <= 22 || (prevCentered && lineCentered);

      const prevIsAllBoldHeading =
        current.lines.length <= 2 &&
        current.lines.every((l) => l.runs.every((r) => r.bold || !r.text.trim())) &&
        current.lines[current.lines.length - 1].plainText.length < 75;
      const nextStartsRegular = line.runs.some((r) => !r.bold && r.text.trim().length > 0);
      const headingBoundary = prevIsAllBoldHeading && nextStartsRegular;

      if (!isBullet && !headingBoundary && sameFont && reasonableGap && sameColumn) {
        current.lines.push(line);
        current.yBottom = line.y;
        current.x = Math.min(current.x, line.x);
        current.maxWidth = Math.max(current.maxWidth, line.width);
        const lastPrevRun = currentRuns[currentRuns.length - 1];
        const firstNextRun = line.runs[0];
        const sameStyleJoin =
          lastPrevRun &&
          firstNextRun &&
          lastPrevRun.bold === firstNextRun.bold &&
          lastPrevRun.italic === firstNextRun.italic;
        currentRuns.push(
          {
            text: ' ',
            bold: sameStyleJoin ? lastPrevRun.bold : false,
            italic: sameStyleJoin ? lastPrevRun.italic : false,
          },
          ...line.runs
        );
        current.lineHeight =
          current.lines.length > 1
            ? (current.yTop - current.yBottom) / (current.lines.length - 1)
            : current.fontSize * 1.3;
        continue;
      }
    }

    finalize();
    currentRuns = [...line.runs];
    current = {
      x: line.x,
      yTop: line.y,
      yBottom: line.y,
      maxWidth: line.width,
      fontSize: line.fontSize,
      lineHeight: line.fontSize * 1.32,
      alignment: 'left',
      markupText: '',
      plainText: '',
      lines: [line],
    };
    blocks.push(current);
  }

  finalize();
  return blocks;
}

function extractJsonArray(raw: any): string[] | null {
  if (Array.isArray(raw)) return raw.map((x) => String(x));
  if (typeof raw !== 'string') return null;
  const match = raw.match(/\[[\s\S]*\]/);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[0]);
    if (Array.isArray(parsed)) return parsed.map((x) => String(x));
  } catch {
    return null;
  }
  return null;
}

async function translateBlocksBatch(texts: string[]): Promise<string[]> {
  if (texts.length === 0) return [];
  if (!CF_ACCOUNT_ID || !CF_AI_TOKEN) {
    throw new Error('CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_AI_TOKEN not configured');
  }

  const cfUrlPrimary = `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast`;
  const cfUrlFallback = `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/@cf/meta/llama-3.1-8b-instruct`;
  const systemPrompt = `You are a professional bilingual press translator for Noche Madrid Press.
Translate each Spanish text string in the input JSON array into natural, accurate English.
Rules:
- Return ONLY a valid JSON array of strings with the EXACT SAME number of elements (${texts.length}) and in the exact same order.
- CRITICAL: Preserve all inline <b>...</b> and <i>...</i> tags around the corresponding translated words, names, dates, laws, acronyms, titles, and emphasized phrases!
- Preserve bullet symbols (● / •), proper nouns, organization names (Noche Madrid, ASFYDIS, ECO, IFEMA, etc.), dates, and numbers accurately.
- Translate "madrileño/madrileña" as "Madrid's" or "of Madrid" (NEVER "Madrileñan" or "Madrilenian"; avoid "ñ" in English words).
- Keep translations concise so they fit the same PDF layout space, with proper spacing between words.
- Output raw JSON array only, no markdown fences or commentary.`;

  let cfRes = await fetch(cfUrlPrimary, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${CF_AI_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: JSON.stringify(texts) },
      ],
      max_tokens: 3800,
      temperature: 0.1,
    }),
  });
  if (!cfRes.ok) {
    cfRes = await fetch(cfUrlFallback, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${CF_AI_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: JSON.stringify(texts) },
        ],
        max_tokens: 3800,
        temperature: 0.1,
      }),
    });
  }
  const cfUrl = cfUrlFallback;

  if (!cfRes.ok) {
    const errText = await cfRes.text();
    throw new Error(`Cloudflare AI error ${cfRes.status}: ${errText}`);
  }

  const cfData = await cfRes.json();
  const rawOutput = cfData.result?.response || cfData.result?.choices?.[0]?.message?.content || '';
  const arr = extractJsonArray(rawOutput);
  if (arr && arr.length === texts.length) {
    return arr;
  }

  if (texts.length > 4) {
    const mid = Math.ceil(texts.length / 2);
    const left = await translateBlocksBatch(texts.slice(0, mid));
    const right = await translateBlocksBatch(texts.slice(mid));
    return [...left, ...right];
  }

  const out: string[] = [];
  for (let i = 0; i < texts.length; i++) {
    if (arr && arr[i]) {
      out.push(arr[i]);
      continue;
    }
    const singleRes = await fetch(cfUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${CF_AI_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content:
              'Translate this Spanish press release text to concise English, preserving all <b> and <i> tags. Output ONLY the translated text.',
          },
          { role: 'user', content: texts[i] },
        ],
        max_tokens: 900,
        temperature: 0.1,
      }),
    });
    if (singleRes.ok) {
      const sj = await singleRes.json();
      out.push((sj.result?.response || texts[i]).trim());
    } else {
      out.push(texts[i]);
    }
  }
  return out;
}

interface StyledWord {
  word: string;
  bold: boolean;
  italic: boolean;
}

function parseMarkupToWords(markup: string): StyledWord[] {
  // Ensure space after comma/semicolon before letters and between adjacent tags if LLM omitted it
  const normalizedMarkup = markup
    .replace(/(<\/(?:b|i)>)(<(?:b|i)>)/gi, '$1 $2')
    .replace(/([,;:])(<\/?(?:b|i)>)?([A-Za-zÀ-ÿ])/g, '$1$2 $3')
    .replace(/(^|\s)([«"])\s+/g, '$1$2')
    .replace(/\s+([»"])(?=\s|[,.;:!?]|$)/g, '$1');
  const tokens = normalizedMarkup.split(/(<\/?(?:b|i)>)/gi);
  let bold = false;
  let italic = false;
  const words: StyledWord[] = [];
  let attachNext = false;

  for (const tok of tokens) {
    const low = tok.toLowerCase();
    if (low === '<b>') bold = true;
    else if (low === '</b>') bold = false;
    else if (low === '<i>') italic = true;
    else if (low === '</i>') italic = false;
    else if (tok) {
      const clean = sanitizeForWinAnsi(tok);
      const hasLeadingSpace = /^\s/.test(clean);
      const hasTrailingSpace = /\s$/.test(clean);
      const parts = clean.split(/\s+/).filter(Boolean);
      for (let pi = 0; pi < parts.length; pi++) {
        const w = parts[pi];
        if (pi === 0 && !hasLeadingSpace && (/^[,.;:!?)\]]+$/.test(w) || attachNext) && words.length > 0) {
          words[words.length - 1].word += w;
          attachNext = false;
        } else {
          words.push({ word: w, bold, italic });
          attachNext = false;
        }
      }
      if (!hasTrailingSpace && parts.length > 0 && /^[(\[]+$/.test(parts[parts.length - 1])) {
        attachNext = true;
      }
    }
  }
  return words;
}

function pickFont(
  bold: boolean,
  italic: boolean,
  fonts: { regular: PDFFont; bold: PDFFont; italic: PDFFont; boldItalic: PDFFont }
): PDFFont {
  if (bold && italic) return fonts.boldItalic;
  if (bold) return fonts.bold;
  if (italic) return fonts.italic;
  return fonts.regular;
}

function wrapStyledWords(
  words: StyledWord[],
  fonts: { regular: PDFFont; bold: PDFFont; italic: PDFFont; boldItalic: PDFFont },
  fontSize: number,
  maxWidth: number
): StyledWord[][] {
  if (words.length === 0) return [];
  const lines: StyledWord[][] = [];
  let currentLine: StyledWord[] = [];
  let currentWidth = 0;
  const spaceW = fonts.regular.widthOfTextAtSize(' ', fontSize);

  for (const w of words) {
    const f = pickFont(w.bold, w.italic, fonts);
    const wordW = f.widthOfTextAtSize(w.word, fontSize);
    const addedW = currentLine.length > 0 ? spaceW + wordW : wordW;

    if (currentLine.length > 0 && currentWidth + addedW > maxWidth) {
      lines.push(currentLine);
      currentLine = [w];
      currentWidth = wordW;
    } else {
      currentLine.push(w);
      currentWidth += addedW;
    }
  }
  if (currentLine.length > 0) lines.push(currentLine);
  return lines;
}

async function translateOriginalPdfInPlace(sourcePdfId: string): Promise<Buffer> {
  const res = await fetch(`${DIRECTUS_URL}/assets/${sourcePdfId}`, {
    headers: { Authorization: `Bearer ${DIRECTUS_TOKEN}` },
  });
  if (!res.ok) {
    throw new Error(`Failed to download source PDF (${sourcePdfId}): HTTP ${res.status}`);
  }
  const rawBuffer = await res.arrayBuffer();
  const pdfDocBytes = new Uint8Array(rawBuffer.slice(0));
  const proxyBytes = new Uint8Array(rawBuffer.slice(0));

  const [pdfDoc, pdfProxy] = await Promise.all([
    PDFDocument.load(pdfDocBytes, { ignoreEncryption: true }),
    getDocumentProxy(proxyBytes),
  ]);

  const fonts = {
    regular: await pdfDoc.embedFont(StandardFonts.Helvetica),
    bold: await pdfDoc.embedFont(StandardFonts.HelveticaBold),
    italic: await pdfDoc.embedFont(StandardFonts.HelveticaOblique),
    boldItalic: await pdfDoc.embedFont(StandardFonts.HelveticaBoldOblique),
  };

  const docFontStyles = extractDocumentFontStyles(pdfDoc);
  const pages = pdfDoc.getPages();

  for (let pageIdx = 0; pageIdx < pages.length; pageIdx++) {
    const pdfLibPage = pages[pageIdx];
    const { width: pageWidth } = pdfLibPage.getSize();

    const proxyPage = await pdfProxy.getPage(pageIdx + 1);
    const textContent = await proxyPage.getTextContent();
    const lines = buildLinesFromItems(
      textContent.items as any[],
      docFontStyles,
      (textContent as any).styles || {}
    );
    if (lines.length === 0) continue;

    const blocks = groupLinesIntoBlocks(lines, pageWidth);
    const spanishMarkups = blocks.map((b) => b.markupText);
    const englishMarkups = await translateBlocksBatch(spanishMarkups);

    // 1. Cover only the original Spanish text line boxes (preserving logos, headers, box borders, inline images)
    for (const block of blocks) {
      for (const line of block.lines) {
        pdfLibPage.drawRectangle({
          x: Math.max(0, line.x - 1),
          y: Math.max(0, line.y - Math.max(2, line.fontSize * 0.22)),
          width: line.width + 2,
          height: line.fontSize * 1.05 + 1.5,
          color: rgb(1, 1, 1),
        });
      }
    }

    // 2. Render translated English text with preserved bolds & italics
    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i];
      const translatedMarkup = englishMarkups[i] || block.markupText;
      const styledWords = parseMarkupToWords(translatedMarkup);
      if (styledWords.length === 0) continue;

      const rightEdge = Math.max(...block.lines.map((l) => l.x + l.width));
      const availableWidth =
        block.alignment === 'justify'
          ? Math.max(block.maxWidth, rightEdge - block.x)
          : Math.max(block.maxWidth + 6, Math.min(pageWidth - block.x - 40, block.maxWidth * 1.12));
      const availableHeight = Math.max(block.fontSize * 1.3, block.yTop - block.yBottom + block.fontSize * 1.4);

      let fontSize = block.fontSize;
      let wrappedLines = wrapStyledWords(styledWords, fonts, fontSize, availableWidth);
      let lineHeight = block.lines.length > 1 ? block.lineHeight : fontSize * 1.25;

      while (wrappedLines.length * lineHeight > availableHeight + 4 && fontSize > Math.max(6.5, block.fontSize * 0.7)) {
        fontSize -= 0.5;
        lineHeight = fontSize * 1.25;
        wrappedLines = wrapStyledWords(styledWords, fonts, fontSize, availableWidth);
      }

      const spaceW = fonts.regular.widthOfTextAtSize(' ', fontSize);

      for (let li = 0; li < wrappedLines.length; li++) {
        const lineWords = wrappedLines[li];
        const drawY = block.yTop - li * lineHeight;
        const isLastLine = li === wrappedLines.length - 1;

        const wordsOnlyWidth = lineWords.reduce(
          (acc, w) => acc + pickFont(w.bold, w.italic, fonts).widthOfTextAtSize(w.word, fontSize),
          0
        );
        const totalLineWidth = wordsOnlyWidth + Math.max(0, lineWords.length - 1) * spaceW;

        let wordGap = spaceW;
        if (block.alignment === 'justify' && !isLastLine && lineWords.length > 1) {
          const extra = availableWidth - wordsOnlyWidth;
          const justifiedGap = extra / (lineWords.length - 1);
          if (justifiedGap >= spaceW * 0.75) {
            wordGap = Math.min(justifiedGap, spaceW * 6.5);
          }
        }

        let cursorX =
          block.alignment === 'center' ? Math.max(20, (pageWidth - totalLineWidth) / 2) : block.x;

        for (let wi = 0; wi < lineWords.length; wi++) {
          const w = lineWords[wi];
          const font = pickFont(w.bold, w.italic, fonts);
          pdfLibPage.drawText(w.word, {
            x: cursorX,
            y: drawY,
            size: fontSize,
            font,
            color: rgb(0.08, 0.08, 0.09),
          });
          const effectiveGap =
            wordGap === spaceW && w.bold
              ? Math.max(wordGap, font.widthOfTextAtSize(' ', fontSize) * (w.word === w.word.toUpperCase() ? 1.2 : 1.05))
              : wordGap;
          cursorX += font.widthOfTextAtSize(w.word, fontSize) + effectiveGap;
        }
      }
    }
  }

  const outBytes = await pdfDoc.save();
  return Buffer.from(outBytes);
}

function buildFallbackEditorialPdf(params: {
  tituloEn: string;
  bajadaEn?: string;
  cuerpoEn: string;
}): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocumentKit({ size: 'A4', margins: { top: 52, bottom: 56, left: 54, right: 54 } });
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.font('Helvetica-Bold').fontSize(10).text('NOCHE MADRID PRESS | OFFICIAL PRESS RELEASE');
    doc.moveDown(0.8);
    doc.font('Helvetica-Bold').fontSize(18).text(params.tituloEn);
    if (params.bajadaEn) {
      doc.moveDown(0.5);
      doc.font('Helvetica-Oblique').fontSize(11).text(params.bajadaEn);
    }
    doc.moveDown(0.8);
    const plain = params.cuerpoEn.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    doc.font('Helvetica').fontSize(10.5).text(plain, { lineGap: 3 });
    doc.moveDown(1);
    doc.font('Helvetica').fontSize(8.5).text(`${pressOffice.lineEn} · https://nochemadridpress.com`);
    doc.end();
  });
}

async function uploadPdfToDirectus(pdfBuffer: Buffer, filename: string, title: string): Promise<string> {
  const form = new FormData();
  form.append('title', title);
  form.append('file', new Blob([new Uint8Array(pdfBuffer)], { type: 'application/pdf' }), filename);

  const res = await fetch(`${DIRECTUS_URL}/files`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${DIRECTUS_TOKEN}` },
    body: form,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Directus /files upload failed (${res.status}): ${err}`);
  }

  const json = await res.json();
  const fileId = json?.data?.id;
  if (!fileId) throw new Error('Directus /files response missing file id');
  return fileId;
}

export async function translateAndGenerateEnglishPdf(
  item: PdfTranslationInput
): Promise<PdfTranslationResult> {
  const sourcePdfId = getFileId(item.archivo_pdf);
  const tituloEn = item.titulo_en?.trim() || item.titulo || `Press Release ${item.id}`;
  const slugBase = item.slug_en || slugify(tituloEn) || item.slug || `press-release-${item.id}`;
  const filename = `${slugBase}-en.pdf`;

  let pdfBuffer: Buffer;
  let preservedOriginalLayout = false;

  if (sourcePdfId) {
    pdfBuffer = await translateOriginalPdfInPlace(sourcePdfId);
    preservedOriginalLayout = true;
  } else {
    pdfBuffer = await buildFallbackEditorialPdf({
      tituloEn,
      bajadaEn: item.bajada_en || item.bajada,
      cuerpoEn: item.cuerpo_en || item.cuerpo || '',
    });
  }

  const uploadedFileId = await uploadPdfToDirectus(pdfBuffer, filename, `${tituloEn} (EN PDF)`);

  const patchRes = await fetch(`${DIRECTUS_URL}/items/comunicados/${item.id}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${DIRECTUS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ archivo_pdf_en: uploadedFileId }),
  });

  if (!patchRes.ok) {
    const patchErr = await patchRes.text();
    throw new Error(`Directus PATCH comunicados/${item.id} failed (${patchRes.status}): ${patchErr}`);
  }

  return {
    archivo_pdf_en: uploadedFileId,
    filename,
    preservedOriginalLayout,
  };
}
