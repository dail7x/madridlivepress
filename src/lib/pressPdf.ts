import { getAssetUrl, type DirectusFile } from '@/lib/directus';

/**
 * PDF de una nota de prensa.
 *
 * 1. Principal: campos en Directus `comunicados.archivo_pdf` (ES) y
 *    `comunicados.archivo_pdf_en` (EN, generado automáticamente o subido).
 * 2. Alternativa, sin tocar Directus: dejar el PDF en
 *    `src/assets/notas-prensa/2026/<slug>.pdf` y volver a desplegar.
 */
type PressPdfItem = {
  slug?: string | null;
  slug_en?: string | null;
  archivo_pdf?: string | DirectusFile | null;
  archivo_pdf_en?: string | DirectusFile | null;
};

const localPdfModules = import.meta.glob('../assets/notas-prensa/**/*.pdf', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const localPdfBySlug: Record<string, string> = {};
const localPdfFilenameBySlug: Record<string, string> = {};
for (const [path, url] of Object.entries(localPdfModules)) {
  const file = path.split('/').pop() || '';
  const filename = decodeURIComponent(file);
  const slug = filename.replace(/\.pdf$/i, '');
  if (slug && typeof url === 'string') {
    localPdfBySlug[slug] = url;
    localPdfFilenameBySlug[slug] = filename;
  }
}

export function resolvePressPdfUrl(item: PressPdfItem, lang: 'es' | 'en' = 'es'): string | null {
  if (lang === 'en') {
    if (item.archivo_pdf_en) {
      const fromDirectusEn = getAssetUrl(item.archivo_pdf_en);
      if (fromDirectusEn) return fromDirectusEn;
    }
    if (item.slug_en && localPdfBySlug[item.slug_en]) return localPdfBySlug[item.slug_en];
  }
  if (item.archivo_pdf) {
    const fromDirectus = getAssetUrl(item.archivo_pdf);
    if (fromDirectus) return fromDirectus;
  }
  if (item.slug && localPdfBySlug[item.slug]) return localPdfBySlug[item.slug];
  return null;
}

/** Hay PDF descargable, en Directus o en src/assets/notas-prensa. */
export function hasPressPdf(item: PressPdfItem, lang: 'es' | 'en' = 'es'): boolean {
  return resolvePressPdfUrl(item, lang) != null;
}

/**
 * Nombre del PDF que se publica.
 * Si Directus tiene archivo, manda `filename_download`.
 * Si el PDF es solo el respaldo local, manda el nombre de ese archivo.
 */
export function pressPdfFilename(item: PressPdfItem): string | null {
  const file = item.archivo_pdf;
  if (file && typeof file === 'object') {
    const name = typeof file.filename_download === 'string' ? file.filename_download.trim() : '';
    if (name) return name;
    if (file.id) return null;
  }
  if (typeof file === 'string' && file.trim()) return null;
  const slug = item.slug?.trim();
  if (slug && localPdfFilenameBySlug[slug]) return localPdfFilenameBySlug[slug];
  return null;
}

/** «NDP» en el nombre del archivo, sin distinguir mayúsculas. */
export function pdfFilenameHasNdp(filename: string | null | undefined): boolean {
  return typeof filename === 'string' && filename.toLowerCase().includes('ndp');
}
