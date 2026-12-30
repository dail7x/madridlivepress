import type { Comunicado } from '@/lib/directus';
import { isListedPressNote, OFFICIAL_PRESS_CATEGORY_ID } from '@/lib/pressNotes';

function categoryId(value: Comunicado['categoria']): string | null {
  if (value == null) return null;
  if (typeof value === 'number' || typeof value === 'string') {
    const text = String(value).trim();
    return text || null;
  }
  if (typeof value === 'object' && value.id != null) {
    const text = String(value.id).trim();
    return text || null;
  }
  return null;
}

/** Nota de prensa canónica: listado oficial o categoría 1. El resto vive en Artículos. */
export function isPressNoteContent(item: Comunicado): boolean {
  if (isListedPressNote(item)) return true;
  return categoryId(item.categoria) === OFFICIAL_PRESS_CATEGORY_ID;
}

export function spanishContentPath(item: Comunicado): string {
  const slug = encodeURIComponent(item.slug);
  return isPressNoteContent(item) ? `/notasdeprensa/${slug}` : `/articulos/${slug}`;
}

export function englishContentPath(item: Comunicado): string {
  const slug = encodeURIComponent(item.slug_en || item.slug);
  return isPressNoteContent(item) ? `/en/news/${slug}` : `/en/articles/${slug}`;
}

export const CONTENT_ROUTE_FIELDS = [
  'categoria',
  'archivo_pdf.id',
  'archivo_pdf.filename_download',
  'archivo_pdf_en.id',
  'categorias_adicionales.categorias_id',
] as const;
