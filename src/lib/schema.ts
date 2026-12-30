export const SITE_ORIGIN = 'https://nochemadridpress.com';
export const PRESS_ORG_NAME = 'Noche Madrid Press';
export const PRESS_DESK_NAME = 'Redacción Noche Madrid Press';
export const PRESS_X_URL = 'https://x.com/NocheMadPress';
export const PRESS_X_HANDLE = '@NocheMadPress';

export function publisherJsonLd(origin = SITE_ORIGIN) {
  return {
    '@type': 'NewsMediaOrganization',
    name: PRESS_ORG_NAME,
    url: origin.replace(/\/$/, '') || SITE_ORIGIN,
    logo: {
      '@type': 'ImageObject',
      url: 'https://media.nochemadridpress.com/brand/logo-noche-madrid.png',
    },
  };
}

export function authorJsonLd(personName?: string | null) {
  const name = (personName || '').trim();
  if (name) {
    return { '@type': 'Person', name };
  }
  return {
    '@type': 'Organization',
    name: PRESS_DESK_NAME,
    url: SITE_ORIGIN,
  };
}

/** Fechas de Directus sin zona se interpretan como hora de Madrid. */
export function toIso8601Madrid(value?: string | null): string | undefined {
  if (!value) return undefined;
  const raw = String(value).trim();
  if (!raw) return undefined;
  if (/[zZ]|[+-]\d{2}:\d{2}$/.test(raw)) return raw;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return `${raw}T00:00:00+01:00`;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(raw)) {
    const withSeconds = raw.length === 16 ? `${raw}:00` : raw;
    return `${withSeconds}+01:00`;
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toISOString();
}

export function isPastEventDate(value?: string | null, now = new Date()): boolean {
  if (!value) return false;
  const iso = toIso8601Madrid(value);
  if (!iso) return false;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  return date.getTime() < now.getTime();
}
