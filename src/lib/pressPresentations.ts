export interface PressPresentation {
  url: string;
  filename: string;
  titleEs: string;
  titleEn: string;
  subtitleEs?: string;
  subtitleEn?: string;
  /** Optional heading text after whose first paragraph the viewer is embedded. */
  insertAfterHeadingEs?: string;
  insertAfterHeadingEn?: string;
}

/** Shared editorial typography classes for article & press release HTML bodies. */
export const ARTICLE_BODY_CLASSES =
  'prose prose-zinc max-w-none font-serif text-base sm:text-lg text-zinc-800 leading-relaxed space-y-4 [&>p]:leading-relaxed [&>blockquote]:border-l-2 [&>blockquote]:border-vermilion [&>blockquote]:pl-4 [&>blockquote]:italic [&>blockquote]:text-zinc-900 [&>h2]:font-display [&>h2]:text-2xl [&>h2]:sm:text-3xl [&>h2]:font-bold [&>h2]:text-zinc-950 [&>h2]:pt-6 [&>h2]:pb-1 [&>h2]:leading-tight [&>h2]:tracking-tight [&>h3]:font-display [&>h3]:text-xl [&>h3]:sm:text-2xl [&>h3]:font-bold [&>h3]:text-zinc-950 [&>h3]:pt-6 [&>h3]:pb-1 [&>h3]:leading-snug [&>h3]:tracking-tight [&>h4]:font-display [&>h4]:text-lg [&>h4]:font-bold [&>h4]:text-zinc-950 [&>h4]:pt-4 [&>h4]:leading-snug [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:space-y-1.5 [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:space-y-1.5 [&_strong]:font-bold [&_strong]:text-zinc-950';

const PRESENTATIONS_BY_SLUG: Record<string, PressPresentation> = {
  'casi-ocho-de-cada-diez-usuarios-en-madrid-piden-reforzar-el-transporte-publico-nocturno-en-navidad': {
    url: 'https://xn--espaadenoche-dhb.es/wp-content/uploads/barometro-movilidad-nocturna-presentacion-prensa.pdf',
    filename: 'barometro-movilidad-nocturna-presentacion-prensa.pdf',
    titleEs: 'Presentación de prensa · Barómetro de Movilidad Nocturna',
    titleEn: 'Press presentation · Nighttime Mobility Barometer',
    subtitleEs: 'Diapositivas interactivas con los principales datos y gráficos del estudio.',
    subtitleEn: 'Interactive slides featuring the study’s key data and charts.',
    insertAfterHeadingEs: 'Sobre el Barómetro de Movilidad Nocturna',
    insertAfterHeadingEn: 'About the Nighttime Mobility Barometer',
  },
};

export function getPressPresentation(slug?: string | null): PressPresentation | null {
  if (!slug) return null;
  return PRESENTATIONS_BY_SLUG[slug] || null;
}

function filenameFromUrl(rawUrl: string): string {
  try {
    const pathname = new URL(rawUrl).pathname;
    const base = pathname.split('/').pop() || 'presentacion.pdf';
    return base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`;
  } catch {
    return 'presentacion.pdf';
  }
}

export interface ResolvedPresentation {
  presentation: PressPresentation;
  before: string;
  after: string;
}

const SHORTCODE_REGEX = /<p[^>]*>\s*\[pdf-viewer\s+([^\]]+)\]\s*<\/p>|\[pdf-viewer\s+([^\]]+)\]/i;

function parseShortcodeAttr(attrs: string, name: string): string | undefined {
  const regex = new RegExp(`${name}\\s*=\\s*["']([^"']+)["']`, 'i');
  return regex.exec(attrs)?.[1]?.trim();
}

/**
 * Resolves an embeddable PDF slide deck for any article or press release using:
 * 1. An inline `[pdf-viewer url="https://..." title="..." subtitle="..."]` shortcode in the HTML body
 * 2. A slug-keyed entry in `PRESENTATIONS_BY_SLUG` (positioned after its target heading if set)
 *
 * Returns `{ presentation, before, after }` ready to render inline in any template.
 */
export function resolveArticlePresentation(
  slug: string | null | undefined,
  html: string,
  lang: 'es' | 'en' = 'es'
): ResolvedPresentation | null {
  // 1. Check inline shortcode anywhere inside the article HTML (works for any future article in Directus)
  const scMatch = SHORTCODE_REGEX.exec(html);
  if (scMatch) {
    const rawAttrs = scMatch[1] || scMatch[2] || '';
    const url = parseShortcodeAttr(rawAttrs, 'url');
    if (url && /^https:\/\//i.test(url)) {
      const title = parseShortcodeAttr(rawAttrs, 'title');
      const subtitle = parseShortcodeAttr(rawAttrs, 'subtitle');
      const filename = parseShortcodeAttr(rawAttrs, 'filename') || filenameFromUrl(url);
      return {
        presentation: {
          url,
          filename,
          titleEs: title || 'Presentación de prensa',
          titleEn: title || 'Press presentation',
          subtitleEs: subtitle,
          subtitleEn: subtitle,
        },
        before: html.slice(0, scMatch.index),
        after: html.slice(scMatch.index + scMatch[0].length),
      };
    }
  }

  // 2. Fallback to slug registry
  const registered = getPressPresentation(slug);
  if (!registered) return null;

  const heading = lang === 'en' ? registered.insertAfterHeadingEn : registered.insertAfterHeadingEs;
  const { before, after } = splitBodyAfterHeading(html, heading);
  return { presentation: registered, before, after };
}

/**
 * Splits article HTML immediately after the first `<p>...</p>` paragraph
 * following the requested heading, so an embedded viewer sits neatly beneath
 * that section without interrupting the top of the article.
 */
export function splitBodyAfterHeading(
  html: string,
  headingText?: string
): { before: string; after: string } {
  if (!html || !headingText) {
    return { before: html, after: '' };
  }

  const escaped = headingText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const headingRegex = new RegExp(`<h[2-4][^>]*>\\s*${escaped}\\s*</h[2-4]>`, 'i');
  const match = headingRegex.exec(html);
  if (!match) {
    return { before: html, after: '' };
  }

  const afterHeadingIdx = match.index + match[0].length;
  const rest = html.slice(afterHeadingIdx);
  const pEndMatch = /<\/p>/i.exec(rest);
  if (!pEndMatch) {
    return {
      before: html.slice(0, afterHeadingIdx),
      after: rest,
    };
  }

  const splitIdx = afterHeadingIdx + pEndMatch.index + pEndMatch[0].length;
  return {
    before: html.slice(0, splitIdx),
    after: html.slice(splitIdx),
  };
}
