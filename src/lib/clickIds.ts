const CLICK_ID_KEYS = ['gclid', 'gbraid', 'wbraid'] as const;

export type ClickIdKey = (typeof CLICK_ID_KEYS)[number];

export type ClickIds = Partial<Record<ClickIdKey, string>>;

const CLICK_ID_PATTERN = /^[A-Za-z0-9._-]{1,200}$/;

export function sanitizeClickId(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  return CLICK_ID_PATTERN.test(trimmed) ? trimmed : '';
}

export function readClickIds(source: Record<string, unknown> | null | undefined): ClickIds {
  const result: ClickIds = {};
  if (!source) return result;
  for (const key of CLICK_ID_KEYS) {
    const clean = sanitizeClickId(source[key]);
    if (clean) result[key] = clean;
  }
  return result;
}

export function formatClickIds(ids: ClickIds): string {
  return CLICK_ID_KEYS.filter((key) => ids[key])
    .map((key) => `${key}=${ids[key]}`)
    .join(' | ');
}
