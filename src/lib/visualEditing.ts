import { setAttr } from '@directus/visual-editing';
import type { Pagina } from '@/lib/directus';

export function directusAttr(
  collection: string,
  item: string | number | { id?: string | number } | null | undefined,
  fields: string | string[],
  mode: 'popover' | 'modal' | 'drawer' = 'popover'
): string | undefined {
  const id = typeof item === 'object' && item !== null ? item.id : item;
  if (id === undefined || id === null || id === '') return undefined;
  return setAttr({ collection, item: String(id), fields, mode });
}

export function directusPageAttr(
  page: Pagina | null | undefined,
  fields: string | string[],
  mode: 'popover' | 'modal' | 'drawer' = 'popover'
): string | undefined {
  return directusAttr('paginas', page, fields, mode);
}
