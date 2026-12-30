export type ChromeLang = 'es' | 'en' | 'it' | 'fr' | 'de' | 'pt';

export interface ChromeCopy {
  news: string;
  kits: string;
  studies: string;
  archive: string;
  about: string;
  venues: string;
  directory: string;
  pressDirectory: string;
  pressOffice: string;
  headquarters: string;
  newsLink: string;
  articlesLink: string;
  studiesLink: string;
  coverageLink: string;
  archiveLink: string;
  kitsLink: string;
  eventsLink: string;
  accreditationLink: string;
  pressPassLink: string;
  associationBlurb: string;
  sharedVoice: string;
  rights: string;
  associationShort: string;
  sector: string;
}

export const CHROME_COPY: Record<ChromeLang, ChromeCopy> = {
  es: {
    news: 'NOTICIAS',
    kits: 'PRESS KITS',
    studies: 'ESTUDIOS',
    archive: 'ARCHIVO',
    about: 'NOSOTROS',
    venues: 'DIRECTORIO',
    directory: 'DIRECTORIO',
    pressDirectory: 'DIRECTORIO DE PRENSA',
    pressOffice: 'GABINETE DE COMUNICACIÓN',
    headquarters: 'Sede',
    newsLink: 'Notas de prensa',
    articlesLink: 'Artículos',
    studiesLink: 'Estudios y campañas',
    coverageLink: 'Cobertura en Medios',
    archiveLink: 'Archivo Histórico',
    kitsLink: 'Media Kits (Alta Resolución)',
    eventsLink: 'Agenda de Medios',
    accreditationLink: 'Oficina de Acreditación',
    pressPassLink: 'Pase de prensa digital',
    associationBlurb:
      'Sala de prensa del ocio nocturno y los espectáculos de Madrid, gestionada por Noche Madrid, asociación de empresarios del ocio nocturno de la Comunidad de Madrid.',
    sharedVoice: 'ESPACIOS ASOCIADOS · UNA VOZ COMPARTIDA',
    rights: 'Todos los derechos reservados.',
    associationShort: 'Asociación de empresarios del ocio nocturno de la Comunidad de Madrid',
    sector: 'Sector: ocio nocturno y espectáculos',
  },
  en: {
    news: 'NEWS',
    kits: 'KITS',
    studies: 'STUDIES',
    archive: 'ARCHIVE',
    about: 'ABOUT',
    venues: 'VENUES',
    directory: 'VENUES',
    pressDirectory: 'PRESS DIRECTORY',
    pressOffice: 'PRESS OFFICE',
    headquarters: 'Headquarters',
    newsLink: 'News & Press Releases',
    articlesLink: 'Articles',
    studiesLink: 'Studies and campaigns',
    coverageLink: 'Media Coverage & Clipping',
    archiveLink: 'Historical Archive',
    kitsLink: 'Media Kits (High-Res)',
    eventsLink: 'Media Agenda',
    accreditationLink: 'Accreditation Office',
    pressPassLink: 'Digital press pass',
    associationBlurb:
      'Virtual press room for Madrid nightlife and shows, run by Noche Madrid, the association of nightlife business owners in the Community of Madrid.',
    sharedVoice: 'ASSOCIATED VENUES · ONE SHARED VOICE',
    rights: 'All rights reserved.',
    associationShort: 'Association of nightlife business owners in the Community of Madrid',
    sector: 'Sector: nightlife and shows',
  },
  it: {
    news: 'NOTIZIE',
    kits: 'PRESS KIT',
    studies: 'STUDI',
    archive: 'ARCHIVIO',
    about: 'CHI SIAMO',
    venues: 'LOCALI',
    directory: 'LOCALI',
    pressDirectory: 'ELENCO STAMPA',
    pressOffice: 'UFFICIO STAMPA',
    headquarters: 'Sede',
    newsLink: 'Note stampa',
    articlesLink: 'Articoli',
    studiesLink: 'Studi e campagne',
    coverageLink: 'Rassegna stampa',
    archiveLink: 'Archivio storico',
    kitsLink: 'Media kit (alta risoluzione)',
    eventsLink: 'Agenda media',
    accreditationLink: 'Ufficio accrediti',
    pressPassLink: 'Pass stampa digitale',
    associationBlurb:
      'Sala stampa della vita notturna e degli spettacoli di Madrid, gestita da Noche Madrid, associazione degli imprenditori della vita notturna della Comunità di Madrid.',
    sharedVoice: 'SPAZI ASSOCIATI · UNA VOCE CONDIVISA',
    rights: 'Tutti i diritti riservati.',
    associationShort: 'Associazione degli imprenditori della vita notturna della Comunità di Madrid',
    sector: 'Settore: vita notturna e spettacoli',
  },
  fr: {
    news: 'ACTUS',
    kits: 'KITS',
    studies: 'ÉTUDES',
    archive: 'ARCHIVES',
    about: 'À PROPOS',
    venues: 'LIEUX',
    directory: 'LIEUX',
    pressDirectory: 'ANNUAIRE PRESSE',
    pressOffice: 'SERVICE DE PRESSE',
    headquarters: 'Siège',
    newsLink: 'Communiqués de presse',
    articlesLink: 'Articles',
    studiesLink: 'Études et campagnes',
    coverageLink: 'Revue de presse',
    archiveLink: 'Archives historiques',
    kitsLink: 'Kits média (haute résolution)',
    eventsLink: 'Agenda médias',
    accreditationLink: 'Bureau d’accréditation',
    pressPassLink: 'Pass presse numérique',
    associationBlurb:
      'Salle de presse de la vie nocturne et des spectacles de Madrid, gérée par Noche Madrid, association des entrepreneurs de la vie nocturne de la Communauté de Madrid.',
    sharedVoice: 'LIEUX ASSOCIÉS · UNE VOIX COMMUNE',
    rights: 'Tous droits réservés.',
    associationShort: 'Association des entrepreneurs de la vie nocturne de la Communauté de Madrid',
    sector: 'Secteur : vie nocturne et spectacles',
  },
  de: {
    news: 'NEWS',
    kits: 'KITS',
    studies: 'STUDIEN',
    archive: 'ARCHIV',
    about: 'ÜBER UNS',
    venues: 'ORTE',
    directory: 'ORTE',
    pressDirectory: 'PRESSEVERZEICHNIS',
    pressOffice: 'PRESSESTELLE',
    headquarters: 'Sitz',
    newsLink: 'Pressemitteilungen',
    articlesLink: 'Artikel',
    studiesLink: 'Studien und Kampagnen',
    coverageLink: 'Pressespiegel',
    archiveLink: 'Historisches Archiv',
    kitsLink: 'Media Kits (hochauflösend)',
    eventsLink: 'Medientermine',
    accreditationLink: 'Akkreditierungsbüro',
    pressPassLink: 'Digitaler Presseausweis',
    associationBlurb:
      'Pressestelle für Madrids Nachtleben und Veranstaltungen, geführt von Noche Madrid, dem Verband der Nachtleben-Unternehmer der Gemeinschaft Madrid.',
    sharedVoice: 'PARTNERLOCATIONS · EINE GEMEINSAME STIMME',
    rights: 'Alle Rechte vorbehalten.',
    associationShort: 'Verband der Nachtleben-Unternehmer der Gemeinschaft Madrid',
    sector: 'Branche: Nachtleben und Veranstaltungen',
  },
  pt: {
    news: 'NOTÍCIAS',
    kits: 'KITS',
    studies: 'ESTUDOS',
    archive: 'ARQUIVO',
    about: 'SOBRE',
    venues: 'ESPAÇOS',
    directory: 'ESPAÇOS',
    pressDirectory: 'DIRETÓRIO DE IMPRENSA',
    pressOffice: 'GABINETE DE COMUNICAÇÃO',
    headquarters: 'Sede',
    newsLink: 'Notas de imprensa',
    articlesLink: 'Artigos',
    studiesLink: 'Estudos e campanhas',
    coverageLink: 'Cobertura mediática',
    archiveLink: 'Arquivo histórico',
    kitsLink: 'Media kits (alta resolução)',
    eventsLink: 'Agenda de meios',
    accreditationLink: 'Gabinete de acreditação',
    pressPassLink: 'Passe de imprensa digital',
    associationBlurb:
      'Sala de imprensa da noite e dos espetáculos de Madrid, gerida pela Noche Madrid, associação de empresários da noite da Comunidade de Madrid.',
    sharedVoice: 'ESPAÇOS ASSOCIADOS · UMA VOZ COMUM',
    rights: 'Todos os direitos reservados.',
    associationShort: 'Associação de empresários da noite da Comunidade de Madrid',
    sector: 'Setor: noite e espetáculos',
  },
};

export function chromeLang(lang?: string | null): ChromeLang {
  if (lang === 'en' || lang === 'it' || lang === 'fr' || lang === 'de' || lang === 'pt') return lang;
  return 'es';
}

export function chromeCopy(lang?: string | null): ChromeCopy {
  return CHROME_COPY[chromeLang(lang)];
}

export function isEnglishChrome(lang?: string | null): boolean {
  return chromeLang(lang) === 'en';
}
