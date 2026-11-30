import { createDirectus, rest, staticToken, readItems, readItem, createItem, updateItem } from '@directus/sdk';
export { readItems, readItem, createItem, updateItem };

export const DIRECTUS_URL = import.meta.env.DIRECTUS_URL || import.meta.env.PUBLIC_DIRECTUS_URL || 'https://mlpdirectus.116.203.118.1.sslip.io';
export const DIRECTUS_TOKEN = import.meta.env.DIRECTUS_STATIC_TOKEN || 'mlp_secret_directus_token_2026';

// Directus Client for SSR
export const directus = createDirectus(DIRECTUS_URL)
  .with(staticToken(DIRECTUS_TOKEN))
  .with(rest());

// Type Definitions
export interface DirectusFile {
  id: string;
  filename_download?: string;
  title?: string;
  type?: string;
  filesize?: number;
  width?: number;
  height?: number;
}

export interface Categoria {
  id: string;
  nombre: string;
  nombre_en?: string;
  slug: string;
  slug_en?: string;
  descripcion?: string;
  color?: string;
}

export interface Portavoz {
  id: string;
  nombre: string;
  cargo: string;
  bio?: string;
  avatar?: string | DirectusFile;
  email_prensa?: string;
}

export interface ComunicadoTranslation {
  id?: number;
  comunicados_id?: string | number;
  languages_code: string; // 'es-ES' | 'en-US' | 'it-IT' | 'fr-FR'
  titulo: string;
  slug: string;
  bajada?: string;
  cuerpo?: string;
  audio_script?: string;
  puntos_clave?: string[];
}

export interface Comunicado {
  id: string;
  status: 'published' | 'draft' | 'archived';
  fecha_publicacion: string;
  slug: string;
  slug_en?: string;
  titulo: string;
  titulo_en?: string;
  bajada?: string;
  bajada_en?: string;
  cuerpo?: string;
  cuerpo_en?: string;
  imagen_portada?: string | DirectusFile;
  imagen_url_externa?: string;
  archivo_pdf?: string | DirectusFile;
  archivo_pdf_en?: string | DirectusFile;
  categoria?: string | number | Categoria;
  /** M2M hacia categorías (`comunicados_categorias_adicionales`). */
  categorias_adicionales?: Array<{
    id?: number | string;
    comunicados_id?: number | string;
    categorias_id?: number | string | { id?: number | string | null };
  }> | null;
  portavoz?: string | Portavoz;
  audio_video_url?: string;
  audio_habilitado?: boolean;
  audio_url?: string;
  audio_duracion?: string;
  audio_script_es?: string;
  audio_script_en?: string;
  puntos_clave?: string[];
  puntos_clave_en?: string[];
  destacado?: boolean;
  tags?: string[];
  translations?: ComunicadoTranslation[];
}

export interface Sala {
  id: string;
  status: 'published' | 'draft' | 'archived';
  nombre: string;
  slug: string;
  tipo_espacio: string;
  tipo_espacio_en?: string;
  distrito: string;
  direccion: string;
  aforo?: number;
  descripcion?: string;
  descripcion_en?: string;
  logo?: string | DirectusFile;
  imagen_portada?: string | DirectusFile;
  contacto_prensa_nombre?: string;
  contacto_prensa_email?: string;
  contacto_prensa_telefono?: string;
  dossier_pdf?: string | DirectusFile;
  sitio_web?: string;
  instagram?: string;
  destacado?: boolean;
}

export interface RecursoPrensa {
  id: string;
  status: string;
  titulo: string;
  titulo_en?: string;
  categoria_recurso?: string;
  descripcion?: string;
  descripcion_en?: string;
  archivo?: string | DirectusFile;
  formato?: string;
  peso?: string;
  imagen_previa?: string | DirectusFile;
  tipo_recurso?: string;
  resolucion_formato?: string;
  tamano_mb?: string;
  derechos_creditos?: string;
}

export interface Evento {
  id: string;
  status: string;
  titulo: string;
  titulo_en?: string;
  slug: string;
  slug_en?: string;
  fecha_evento: string;
  sala?: string | Sala;
  categoria?: string;
  descripcion?: string;
  descripcion_en?: string;
  imagen_portada?: string | DirectusFile;
  pases_prensa_disponibles?: boolean;
  fecha_limite_acreditacion?: string;
}

// Block Types for Page Builder (Many-to-Any)
export interface BlockHero {
  id: string;
  titular: string;
  subtitulo?: string;
  tipo_fondo: 'imagen' | 'video';
  fondo?: string | DirectusFile;
  cta_texto?: string;
  cta_enlace?: string;
  nota_prioritaria?: string | Comunicado;
}

export interface BlockPressGrid {
  id: string;
  titular: string;
  mostrar_filtro_categorias?: boolean;
  mostrar_descarga_pdf?: boolean;
  limite?: number;
  categoria_destacada?: string | Categoria;
}

export interface BlockRichText {
  id: string;
  titulo?: string;
  contenido?: string;
  cita_texto?: string;
  cita_autor?: string;
  cita_cargo?: string;
  cita_avatar?: string | DirectusFile;
}

export interface BlockMediaKit {
  id: string;
  titulo: string;
  descripcion?: string;
  archivo_zip?: string | DirectusFile;
  tamanio_formato?: string;
  imagen_previa?: string | DirectusFile;
  especificaciones?: string;
}

export interface BlockVenuesMap {
  id: string;
  titulo: string;
  descripcion?: string;
  distrito_defecto?: string;
  tipo_local_defecto?: string;
}

export interface BlockNewsletter {
  id: string;
  titulo: string;
  descripcion?: string;
  placeholder_input?: string;
  texto_boton?: string;
  texto_privacidad?: string;
}

export type PageBlockItem =
  | ({ collection: 'block_hero'; item: BlockHero })
  | ({ collection: 'block_press_grid'; item: BlockPressGrid })
  | ({ collection: 'block_rich_text'; item: BlockRichText })
  | ({ collection: 'block_media_kit'; item: BlockMediaKit })
  | ({ collection: 'block_venues_map'; item: BlockVenuesMap })
  | ({ collection: 'block_newsletter'; item: BlockNewsletter });

export interface Pagina {
  id: string;
  status: 'published' | 'draft' | 'archived';
  title: string;
  title_en?: string;
  slug: string;
  slug_en?: string;
  subtitle?: string;
  subtitle_en?: string;
  badge?: string;
  badge_en?: string;
  updated_time?: string;
  kicker?: string;
  kicker_en?: string;
  contenido?: string;
  contenido_en?: string;
  seo_title?: string;
  seo_title_en?: string;
  seo_description?: string;
  seo_description_en?: string;
  seo_image?: string | DirectusFile;
  bloques?: PageBlockItem[];
}

/**
 * Helper to build Directus Asset URL with transformation options
 */
export function getAssetUrl(
  fileOrId: string | DirectusFile | null | undefined,
  options?: { width?: number; height?: number; quality?: number; format?: string }
): string {
  if (!fileOrId) return '';
  const id = typeof fileOrId === 'string' ? fileOrId : fileOrId.id;
  if (!id) return '';

  const params = new URLSearchParams();
  if (options?.width) params.set('width', options.width.toString());
  if (options?.height) params.set('height', options.height.toString());
  if (options?.quality) params.set('quality', options.quality.toString());
  if (options?.format) params.set('format', options.format);

  const query = params.toString();
  return `${DIRECTUS_URL}/assets/${id}${query ? `?${query}` : ''}`;
}

export function isPreviewRequest(
  url: URL,
  cookies?: { get: (name: string) => { value?: string } | undefined }
): boolean {
  return url.searchParams.get('preview') === 'true' || cookies?.get('mlp_preview')?.value === 'true';
}

export interface PressKitItem {
  id: number;
  status: string;
  sort?: number;
  tipo: 'campana' | 'fototeca' | 'logos';
  titulo: string;
  titulo_en?: string;
  badge?: string;
  badge_en?: string;
  meta?: string;
  meta_en?: string;
  descripcion?: string;
  descripcion_en?: string;
  imagen?: string | DirectusFile | null;
  imagen_url?: string;
  fit_mode?: 'cover' | 'contain';
  url_externa?: string;
  link_label?: string;
  link_label_en?: string;
  archivo_zip?: string | DirectusFile | null;
  archivo_zip_url?: string | null;
}

export interface ClippingItem {
  id: number;
  status: string;
  medio: string;
  fecha: string;
  titular: string;
  titular_en?: string;
  url: string;
  origen?: string;
}

/**
 * Fetch a Page with its M2A Blocks
 */
export async function getPageBySlug(slug: string, preview = false): Promise<Pagina | null> {
  try {
    const formattedSlug = slug.startsWith('/') ? slug : `/${slug}`;
    const cleanSlug = formattedSlug === '//' ? '/' : formattedSlug;

    const filter: Record<string, any> = {
      _or: [
        { slug: { _eq: cleanSlug } },
        { slug_en: { _eq: cleanSlug } },
      ],
    };
    if (!preview) {
      filter.status = { _eq: 'published' };
    }

    const items = await directus.request(
      readItems('paginas' as any, {
        filter,
        fields: [
          'id',
          'status',
          'title',
          'title_en',
          'slug',
          'slug_en',
          'subtitle',
          'subtitle_en',
          'badge',
          'badge_en',
          'updated_time',
          'kicker',
          'kicker_en',
          'contenido',
          'contenido_en',
          'seo_title',
          'seo_title_en',
          'seo_description',
          'seo_description_en',
          'seo_image.*',
          {
            bloques: [
              'id',
              'collection',
              'sort',
              {
                item: {
                  block_hero: ['id', 'titular', 'subtitulo', 'tipo_fondo', 'fondo.*', 'cta_texto', 'cta_enlace', { nota_prioritaria: ['id', 'titulo', 'slug', 'fecha_publicacion', 'bajada', 'imagen_portada.*'] }],
                  block_press_grid: ['id', 'titular', 'mostrar_filtro_categorias', 'mostrar_descarga_pdf', 'limite', { categoria_destacada: ['id', 'nombre', 'slug'] }],
                  block_rich_text: ['id', 'titulo', 'contenido', 'cita_texto', 'cita_autor', 'cita_cargo', 'cita_avatar.*'],
                  block_media_kit: ['id', 'titulo', 'descripcion', 'archivo_zip.*', 'tamanio_formato', 'imagen_previa.*', 'especificaciones'],
                  block_venues_map: ['id', 'titulo', 'descripcion', 'distrito_defecto', 'tipo_local_defecto'],
                  block_newsletter: ['id', 'titulo', 'descripcion', 'placeholder_input', 'texto_boton', 'texto_privacidad'],
                },
              },
            ],
          },
        ],
        limit: 1,
      })
    );

    return (items && (items as any)[0]) || null;
  } catch (error) {
    console.error(`Error fetching page with slug "${slug}":`, error);
    return null;
  }
}

export interface LocalizedComunicadoResult {
  comunicado: Comunicado;
  title: string;
  subtitle: string;
  body: string;
  audioScript: string;
  keyPoints: string[];
  slug: string;
  isFallback: boolean;
  fallbackLang?: 'es' | 'en';
}

export async function getComunicadoForLocale(
  slug: string,
  targetLang: 'es' | 'en' | 'it' | 'fr'
): Promise<LocalizedComunicadoResult | null> {
  try {
    const langCodeMap: Record<string, string> = {
      es: 'es-ES',
      en: 'en-US',
      it: 'it-IT',
      fr: 'fr-FR'
    };
    const targetCode = langCodeMap[targetLang] || 'es-ES';

    // Fetch release matching slug either in root (slug, slug_en) or in any translation
    const items = await directus.request(
      readItems('comunicados' as any, {
        filter: {
          _or: [
            { slug: { _eq: slug } },
            { slug_en: { _eq: slug } },
            { translations: { slug: { _eq: slug } } }
          ],
          status: { _eq: 'published' }
        },
        fields: [
          'id',
          'status',
          'fecha_publicacion',
          'slug',
          'slug_en',
          'titulo',
          'titulo_en',
          'bajada',
          'bajada_en',
          'cuerpo',
          'cuerpo_en',
          'destacado',
          'imagen_url_externa',
          'imagen_portada.*',
          'archivo_pdf.*',
          'audio_habilitado',
          'audio_url',
          'audio_duracion',
          'audio_script_es',
          'audio_script_en',
          'puntos_clave',
          'puntos_clave_en',
          'tags',
          { categoria: ['id', 'nombre', 'nombre_en', 'slug', 'slug_en'] },
          { portavoz: ['id', 'nombre', 'cargo', 'bio', 'avatar.*', 'email_prensa'] },
          {
            translations: [
              'id',
              'languages_code',
              'titulo',
              'slug',
              'bajada',
              'cuerpo',
              'audio_script',
              'puntos_clave'
            ]
          }
        ],
        limit: 1
      })
    );

    const com = (items && (items as any)[0]) as Comunicado | undefined;
    if (!com) return null;

    // Check if translation exists in translations collection
    const trans = com.translations?.find((t) => t.languages_code === targetCode);

    if (trans && trans.titulo && trans.cuerpo) {
      return {
        comunicado: com,
        title: trans.titulo,
        subtitle: trans.bajada || '',
        body: trans.cuerpo || '',
        audioScript: trans.audio_script || trans.bajada || trans.titulo,
        keyPoints: trans.puntos_clave && trans.puntos_clave.length > 0 ? trans.puntos_clave : [],
        slug: trans.slug || com.slug,
        isFallback: false
      };
    }

    // Check flat fallback for English
    if (targetLang === 'en' && (com.titulo_en || com.cuerpo_en)) {
      return {
        comunicado: com,
        title: com.titulo_en || com.titulo,
        subtitle: com.bajada_en || com.bajada || '',
        body: com.cuerpo_en || com.cuerpo || '',
        audioScript: com.audio_script_en || com.bajada_en || com.titulo_en || com.titulo,
        keyPoints: com.puntos_clave_en && com.puntos_clave_en.length > 0 ? com.puntos_clave_en : com.puntos_clave || [],
        slug: com.slug_en || com.slug,
        isFallback: false
      };
    }

    // If targetLang is Spanish
    if (targetLang === 'es') {
      return {
        comunicado: com,
        title: com.titulo,
        subtitle: com.bajada || '',
        body: com.cuerpo || '',
        audioScript: com.audio_script_es || com.bajada || com.titulo,
        keyPoints: com.puntos_clave && com.puntos_clave.length > 0 ? com.puntos_clave : [],
        slug: com.slug,
        isFallback: false
      };
    }

    // Fallback logic for IT or FR when translation is missing:
    // Prefer English if available, otherwise Spanish
    if (com.titulo_en && com.cuerpo_en) {
      return {
        comunicado: com,
        title: com.titulo_en,
        subtitle: com.bajada_en || '',
        body: com.cuerpo_en || '',
        audioScript: com.audio_script_en || com.bajada_en || com.titulo_en,
        keyPoints: com.puntos_clave_en || com.puntos_clave || [],
        slug: com.slug_en || com.slug,
        isFallback: true,
        fallbackLang: 'en'
      };
    }

    return {
      comunicado: com,
      title: com.titulo,
      subtitle: com.bajada || '',
      body: com.cuerpo || '',
      audioScript: com.audio_script_es || com.bajada || com.titulo,
      keyPoints: com.puntos_clave || [],
      slug: com.slug,
      isFallback: true,
      fallbackLang: 'es'
    };
  } catch (error) {
    console.error(`Error loading localized comunicado for ${slug} (${targetLang}):`, error);
    return null;
  }
}

export async function getPressKits(preview = false): Promise<PressKitItem[]> {
  try {
    const items = await directus.request(
      readItems('press_kits' as any, {
        filter: preview ? {} : { status: { _eq: 'published' } },
        sort: ['sort', 'id'],
        limit: 50,
        fields: ['*', 'archivo_zip.*'],
      })
    );
    return (items as PressKitItem[]) || [];
  } catch (e) {
    console.error('Error fetching press_kits:', e);
    return [];
  }
}

export async function getClippings(preview = false): Promise<ClippingItem[]> {
  try {
    const items = await directus.request(
      readItems('clippings_prensa' as any, {
        filter: preview ? {} : { status: { _eq: 'published' } },
        sort: ['-fecha', '-id'],
        limit: 500,
        fields: ['id', 'status', 'medio', 'fecha', 'titular', 'titular_en', 'url', 'origen'],
      })
    );
    return (items as ClippingItem[]) || [];
  } catch (e) {
    console.error('Error fetching clippings_prensa:', e);
    return [];
  }
}

