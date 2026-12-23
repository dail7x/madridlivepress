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
