export interface PressPassBenefit {
  number: string;
  title: string;
  description: string;
}

export interface PressPassMediaTypeOption {
  value: string;
  label: string;
}

export interface PressPassLocaleConfig {
  locale: string;
  htmlLang: 'es' | 'en' | 'it' | 'fr' | 'de' | 'pt';
  wireframeTitle?: string;
  meta: {
    title: string;
    description: string;
  };
  hero: {
    eyebrow: string;
    eyebrowCode?: string;
    statusLabel?: string;
    statusSubLabel?: string;
    title: string;
    titleHighlight: string;
    subtitle: string;
    preQualification: string;
    ctaLabel: string;
    secondaryCtaLabel?: string;
    metadataStrip?: string[];
    secondaryNote: string;
    socialProof: string;
    midCtaLabel: string;
  };
  passCard: {
    badge: string;
    title: string;
    subtitle: string;
    holderLabel: string;
    holderValue: string;
    accessLabel: string;
    accessValue: string;
    idLabel: string;
    idValue: string;
    validLabel: string;
    validValue: string;
    verifiedTag: string;
    walletApple: string;
    walletGoogle: string;
  };
  benefitsSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: PressPassBenefit[];
  };
  qualificationSection: {
    eyebrow: string;
    title: string;
    eligibleTitle: string;
    eligibleItems: string[];
    notEligibleTitle: string;
    notEligibleDescription: string;
    notEligibleItems: string[];
  };
  formSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    notice: string;
    fields: {
      nombreLabel: string;
      nombrePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      medioLabel: string;
      medioPlaceholder: string;
      tipoMedioLabel: string;
      tipoMedioPlaceholder: string;
      urlMedioLabel: string;
      urlMedioPlaceholder: string;
      urlMedioHelp: string;
      paisLabel: string;
      paisPlaceholder: string;
      telefonoLabel: string;
      telefonoPlaceholder: string;
      observacionesLabel: string;
      observacionesPlaceholder: string;
    };
    mediaTypes: PressPassMediaTypeOption[];
    countries: string[];
    submitLabel: string;
    submittingLabel: string;
    privacyNote: string;
    validationRequiredError?: string;
    validationUrlError: string;
    genericError: string;
    successTitle: string;
    successMessage: string;
    successStepsTitle: string;
    successSteps: string[];
    successResetLabel: string;
  };
}

export const PRESS_PASS_LOCALES: Record<string, PressPassLocaleConfig> = {
  'es-latam': {
    locale: 'es-latam',
    htmlLang: 'es',
    meta: {
      title: 'Pase de Prensa Digital Gratuito (LATAM) | Noche Madrid Press',
      description:
        'Solicita tu Pase de Prensa Digital oficial y gratuito de Noche Madrid Press. Exclusivo para periodistas, corresponsales y creadores de contenido verificados de Latinoamérica que cubren la noche y la cultura de Madrid.',
    },
    hero: {
      eyebrow: 'NOCHE MADRID PRESS · PASE DIGITAL OFICIAL',
      title: 'Cubre la noche y la cultura de Madrid con ',
      titleHighlight: 'acceso oficial.',
      subtitle:
        'La credencial digital gratuita para periodistas, corresponsales y creadores de viajes, cultura y entretenimiento de Latinoamérica. Material oficial, primicias bajo embargo y pase verificable en tu móvil.',
      preQualification: '100% GRATUITO · SOLO PRENSA, MEDIOS Y CREADORES VERIFICADOS · VALIDACIÓN < 24H',
      ctaLabel: 'Solicitar pase gratuito',
      secondaryNote: 'Sin costos ni suscripciones. Requiere perfil o medio activo verificable.',
      socialProof: 'Lo emite Noche Madrid, asociación de 96 empresas de ocio y espectáculos de Madrid.',
      midCtaLabel: 'Solicitar pase gratuito',
    },
    passCard: {
      badge: 'OFFICIAL PRESS PASS · 2026/27',
      title: 'NOCHE MADRID PRESS',
      subtitle: 'DIGITAL ACCREDITATION',
      holderLabel: 'TITULAR',
      holderValue: 'PRENSA INTERNACIONAL',
      accessLabel: 'CATEGORÍA',
      accessValue: 'MEDIA & CREATOR',
      idLabel: 'CREDENCIAL',
      idValue: 'NMP-LATAM-2026',
      validLabel: 'VIGENCIA',
      validValue: '2026 / 2027',
      verifiedTag: 'VERIFIED MEDIA & CREATOR',
      walletApple: 'Apple Wallet',
      walletGoogle: 'Google Wallet',
    },
    benefitsSection: {
      eyebrow: 'BENEFICIOS',
      title: 'Todo lo que incluye tu Pase Digital de Prensa.',
      subtitle:
        'Una sola acreditación gratuita para trabajar con información de primera mano desde la sala de prensa oficial del ocio nocturno y la cultura de Madrid.',
      items: [
        {
          number: '01',
          title: 'Press Kits y material oficial',
          description:
            'Acceso directo a dossieres, fotografías en alta resolución, vídeos y recursos de prensa de todas las campañas de Noche Madrid.',
        },
        {
          number: '02',
          title: 'Exclusivas, primicias y embargos',
          description:
            'Acceso prioritario a noticias bajo embargo, adelantos editoriales y anuncios clave del sector antes de su publicación general.',
        },
        {
          number: '03',
          title: 'Datos y estudios del sector',
          description:
            'Informes propios, encuestas, tendencias de consumo y cifras oficiales del ocio nocturno y la cultura en Madrid.',
        },
        {
          number: '04',
          title: 'Credencial Digital QR / Wallet',
          description:
            'Pase de prensa digital verificable en el móvil (QR / Apple & Google Wallet) listo para acreditarte de forma ágil.',
        },
        {
          number: '05',
          title: 'Invitaciones a coberturas y eventos',
          description:
            'Convocatorias exclusivas, presentaciones, ruedas de prensa y coberturas en salas y eventos asociados.',
        },
        {
          number: '06',
          title: 'Jurado de los Noche Madrid Awards',
          description:
            'Posibilidad de participar en la votación oficial de los premios del sector.',
        },
        {
          number: '07',
          title: 'Banco de B-Roll vertical (9:16) y foto editorial libre de derechos',
          description:
            'Clips cortos de ambiente y salas de Madrid listos para Reels, TikTok, Shorts o televisión, junto a fotografía en alta resolución de uso editorial.',
        },
        {
          number: '08',
          title: 'Calendario editorial mensual (Madrid Nightlife Press Calendar)',
          description:
            'Resumen mensual enviado con 15 días de antelación con los hitos, aperturas, conciertos y festivales clave para planificar coberturas y viajes.',
        },
        {
          number: '09',
          title: 'Acceso a portavoces expertos bajo demanda',
          description:
            'Gestión ágil de entrevistas y declaraciones oficiales con portavoces y referentes del sector del ocio nocturno madrileño para tus reportajes.',
        },
        {
          number: '10',
          title: 'Visibilidad y mención en nuestra sección de Cobertura',
          description:
            'Difusión y enlace editorial en nochemadridpress.com/cobertura a los reportajes, artículos o vídeos publicados por medios y creadores acreditados.',
        },
      ],
    },
    qualificationSection: {
      eyebrow: 'CRITERIOS DE ADMISIÓN',
      title: '¿Para quién es esta credencial?',
      eligibleTitle: 'Sí califican (validación en < 24h)',
      eligibleItems: [
        'Periodistas y redactores de prensa escrita o digital',
        'Corresponsales internacionales que cubren Madrid desde o para LATAM',
        'Equipos de televisión, audiovisual, radio y podcast',
        'Fotoperiodistas independientes con portafolio verificable',
        'Influencers y creadores de contenido de viajes, cultura y nightlife con audiencia activa',
      ],
      notEligibleTitle: 'Importante: No es para público general',
      notEligibleDescription:
        'Esta credencial es una herramienta estrictamente profesional de prensa y comunicación editorial. No incluye ni tramita:',
      notEligibleItems: [
        'Listas de invitados ni accesos de ocio personal a discotecas',
        'Entradas gratuitas para público general o acompañantes',
        'Perfiles privados o cuentas sin actividad editorial verificable',
      ],
    },
    formSection: {
      eyebrow: 'SOLICITUD OFICIAL · GRATUITA',
      title: 'Solicita tu Pase de Prensa Digital',
      subtitle:
        'Completa tus datos profesionales. Nuestro equipo editorial verificará tu medio o perfil y te responderá en menos de 24 horas.',
      notice: '100% GRATUITO · SOLO PRENSA, MEDIOS Y CREADORES VERIFICADOS · VALIDACIÓN < 24H',
      fields: {
        nombreLabel: 'Nombre y apellidos *',
        nombrePlaceholder: 'Ej. Sofía Morales',
        emailLabel: 'Email profesional *',
        emailPlaceholder: 'redaccion@tumedio.com',
        medioLabel: 'Medio de comunicación o Canal *',
        medioPlaceholder: 'Ej. Revista Viajes / @tuperfil',
        tipoMedioLabel: 'Tipo de medio o perfil *',
        tipoMedioPlaceholder: 'Selecciona una categoría',
        urlMedioLabel: 'URL del medio o perfil social *',
        urlMedioPlaceholder: 'https://instagram.com/tuperfil o https://tumedio.com',
        urlMedioHelp: 'Obligatorio para validar tu actividad editorial antes de emitir el pase digital.',
        paisLabel: 'País de residencia / audiencia *',
        paisPlaceholder: 'Selecciona tu país',
        telefonoLabel: 'WhatsApp / Teléfono (opcional)',
        telefonoPlaceholder: '+52 55 1234 5678',
        observacionesLabel: 'Enfoque editorial / cobertura prevista en Madrid (opcional)',
        observacionesPlaceholder:
          'Cuéntanos brevemente qué temas cubres, fechas estimadas de visita o interés editorial.',
      },
      mediaTypes: [
        { value: 'Influencer / Creador de contenido', label: 'Influencer / Creador de contenido' },
        { value: 'Prensa Escrita / Digital', label: 'Prensa Escrita / Digital' },
        { value: 'Televisión / Audiovisual', label: 'Televisión / Audiovisual' },
        { value: 'Radio / Podcast', label: 'Radio / Podcast' },
        { value: 'Agencia de Noticias Internacional', label: 'Agencia de Noticias Internacional' },
        { value: 'Fotoperiodista Independiente', label: 'Fotoperiodista Independiente' },
      ],
      countries: [
        'México',
        'Colombia',
        'Argentina',
        'Chile',
        'Perú',
        'Uruguay',
        'Ecuador',
        'Costa Rica',
        'Panamá',
        'República Dominicana',
        'Estados Unidos',
        'Otro',
      ],
      submitLabel: 'Solicitar Pase de Prensa Gratuito',
      submittingLabel: 'Enviando solicitud...',
      privacyNote:
        'Al enviar este formulario aceptas que Noche Madrid Press revise tu perfil profesional exclusivamente para la verificación de tu acreditación.',
      validationUrlError:
        'Por favor introduce una URL válida que comience por https:// o http:// (ej. https://instagram.com/tuperfil).',
      genericError: 'No se pudo enviar la solicitud. Verifica tus datos e inténtalo nuevamente.',
      successTitle: '¡Solicitud recibida con éxito!',
      successMessage:
        'Hemos registrado tu solicitud de Pase de Prensa Digital. Nuestro equipo verificará tu medio o perfil en menos de 24 horas.',
      successStepsTitle: 'Próximos pasos',
      successSteps: [
        'Revisión editorial del enlace de tu medio o perfil social (< 24h hábiles).',
        'Envío por email de tu credencial digital con código QR y opción de añadir a Apple / Google Wallet.',
        'Activación de acceso a Press Kits, primicias bajo embargo y convocatorias en Madrid.',
      ],
      successResetLabel: 'Enviar otra solicitud',
    },
  },

  en: {
    locale: 'en',
    htmlLang: 'en',
    wireframeTitle: 'PRESS PASS',
    meta: {
      title: 'Free Digital Press Pass (UK & International) | Noche Madrid Press',
      description:
        'Apply for your free official Noche Madrid Press Digital Press Pass. Exclusive to verified journalists, correspondents and content creators across the UK, US and international markets covering Madrid nightlife and culture.',
    },
    hero: {
      eyebrow: 'NOCHE MADRID PRESS · OFFICIAL DIGITAL PASS',
      eyebrowCode: 'DIGITAL PASS / 001',
      statusLabel: 'LIVE PRESSROOM',
      statusSubLabel: '100% FREE · VALIDATION < 24H',
      title: 'Cover Madrid nightlife and culture with ',
      titleHighlight: 'official access.',
      subtitle:
        'The free digital credential for journalists, correspondents, and travel, culture and entertainment creators worldwide. Official press kits, embargoed exclusives and a verifiable pass in your mobile wallet.',
      preQualification: '100% FREE · PRESS, MEDIA & VERIFIED CREATORS ONLY · VALIDATION < 24H',
      ctaLabel: 'Request free pass',
      secondaryCtaLabel: 'VIEW BENEFITS',
      metadataStrip: ['100% FREE', 'PRESS & CREATORS ONLY', 'QR / WALLET', 'VALIDATION < 24H'],
      secondaryNote: 'No fees or subscriptions. Requires an active, verifiable outlet or profile.',
      socialProof: 'Issued by Noche Madrid, an association of 96 nightlife and live-entertainment companies in Madrid.',
      midCtaLabel: 'Request free pass',
    },
    passCard: {
      badge: 'OFFICIAL PRESS PASS · 2026/27',
      title: 'NOCHE MADRID PRESS',
      subtitle: 'DIGITAL ACCREDITATION',
      holderLabel: 'HOLDER',
      holderValue: 'INTERNATIONAL PRESS',
      accessLabel: 'CATEGORY',
      accessValue: 'MEDIA & CREATOR',
      idLabel: 'CREDENTIAL',
      idValue: 'NMP-INTL-2026',
      validLabel: 'VALIDITY',
      validValue: '2026 / 2027',
      verifiedTag: 'VERIFIED MEDIA & CREATOR',
      walletApple: 'Apple Wallet',
      walletGoogle: 'Google Wallet',
    },
    benefitsSection: {
      eyebrow: 'BENEFITS',
      title: 'Everything included with your Digital Press Pass.',
      subtitle:
        'One free credential to report with first-hand material straight from the official pressroom for Madrid nightlife and culture.',
      items: [
        {
          number: '01',
          title: 'Official Press Kits & Assets',
          description:
            'Direct access to dossiers, high-resolution photography, video assets and press materials from every Noche Madrid campaign.',
        },
        {
          number: '02',
          title: 'Exclusives, Scoops & Embargoes',
          description:
            'Priority access to embargoed stories, editorial previews and major industry announcements ahead of general release.',
        },
        {
          number: '03',
          title: 'Industry Data & Research',
          description:
            'Proprietary reports, surveys, consumer trend analyses and official figures on Madrid nightlife and cultural tourism.',
        },
        {
          number: '04',
          title: 'Digital QR / Wallet Credential',
          description:
            'Verifiable mobile press pass (QR / Apple & Google Wallet) ready for fast accreditation on the ground.',
        },
        {
          number: '05',
          title: 'Event & Press Coverage Invitations',
          description:
            'Exclusive press calls, launches, briefings and media coverage opportunities across partner venues and festivals.',
        },
        {
          number: '06',
          title: 'Noche Madrid Awards Jury',
          description:
            'Eligibility to take part in the official voting panel for the sector’s annual awards.',
        },
        {
          number: '07',
          title: 'Vertical B-Roll (9:16) & Rights-Cleared Editorial Photos',
          description:
            'Short venue and atmosphere clips formatted for Reels, TikTok, Shorts or broadcast, alongside high-resolution editorial photography.',
        },
        {
          number: '08',
          title: 'Monthly Editorial Calendar (Madrid Nightlife Press Calendar)',
          description:
            'A monthly briefing delivered 15 days in advance with key openings, concerts, festivals and milestones to plan your coverage and trips.',
        },
        {
          number: '09',
          title: 'Expert Spokespeople on Demand',
          description:
            'Streamlined access to interviews and official commentary from leading voices in Madrid’s nightlife and cultural sector.',
        },
        {
          number: '10',
          title: 'Feature & Backlink in Our Coverage Section',
          description:
            'Editorial promotion and link on nochemadridpress.com/cobertura for stories, articles and videos published by accredited media and creators.',
        },
      ],
    },
    qualificationSection: {
      eyebrow: 'ELIGIBILITY CRITERIA',
      title: 'Who is this credential for?',
      eligibleTitle: 'Eligible applicants (validated in < 24h)',
      eligibleItems: [
        'Print and digital journalists, editors and contributors',
        'International correspondents covering Madrid for global audiences',
        'TV, video, radio and podcast production teams',
        'Independent photojournalists with a verifiable portfolio',
        'Travel, culture and nightlife influencers and creators with an active audience',
      ],
      notEligibleTitle: 'Important: Not for the general public',
      notEligibleDescription:
        'This credential is strictly a professional press and editorial tool. It does not include or process:',
      notEligibleItems: [
        'Club guest lists or personal leisure access',
        'Free tickets for the general public or plus-ones',
        'Private profiles or accounts with no verifiable editorial activity',
      ],
    },
    formSection: {
      eyebrow: 'OFFICIAL APPLICATION · FREE',
      title: 'Apply for Your Digital Press Pass',
      subtitle:
        'Submit your professional details below. Our editorial team will verify your outlet or profile and reply within 24 hours.',
      notice: '100% FREE · PRESS, MEDIA & VERIFIED CREATORS ONLY · VALIDATION < 24H',
      fields: {
        nombreLabel: 'Full name *',
        nombrePlaceholder: 'e.g. Oliver Bennett',
        emailLabel: 'Work email *',
        emailPlaceholder: 'desk@youroutlet.com',
        medioLabel: 'Media outlet or Channel *',
        medioPlaceholder: 'e.g. Time Out / @yourhandle',
        tipoMedioLabel: 'Media or profile type *',
        tipoMedioPlaceholder: 'Select a category',
        urlMedioLabel: 'Outlet or social profile URL *',
        urlMedioPlaceholder: 'https://instagram.com/yourhandle or https://youroutlet.com',
        urlMedioHelp: 'Required to verify your editorial activity before issuing your digital pass.',
        paisLabel: 'Country of residence / audience *',
        paisPlaceholder: 'Select your country',
        telefonoLabel: 'Phone / WhatsApp (optional)',
        telefonoPlaceholder: '+44 20 7946 0958',
        observacionesLabel: 'Editorial focus / planned Madrid coverage (optional)',
        observacionesPlaceholder:
          'Briefly tell us what you cover, planned travel dates or story angle.',
      },
      mediaTypes: [
        { value: 'Influencer / Creador de contenido', label: 'Influencer / Content Creator' },
        { value: 'Prensa Escrita / Digital', label: 'Print / Digital Press' },
        { value: 'Televisión / Audiovisual', label: 'TV / Video Production' },
        { value: 'Radio / Podcast', label: 'Radio / Podcast' },
        { value: 'Agencia de Noticias Internacional', label: 'International News Agency' },
        { value: 'Fotoperiodista Independiente', label: 'Independent Photojournalist' },
      ],
      countries: [
        'United Kingdom',
        'United States',
        'Ireland',
        'Netherlands',
        'Sweden',
        'Canada',
        'Australia',
        'Other',
      ],
      submitLabel: 'Request Free Press Pass',
      submittingLabel: 'Submitting request...',
      privacyNote:
        'By submitting this form, you agree that Noche Madrid Press may review your professional profile solely to verify your accreditation.',
      validationRequiredError: 'Please complete all required fields marked with *.',
      validationUrlError:
        'Please enter a valid URL starting with https:// or http:// (e.g. https://instagram.com/yourhandle).',
      genericError: 'Could not submit your application. Please check your details and try again.',
      successTitle: 'Application received!',
      successMessage:
        'We have logged your Digital Press Pass request. Our editorial team will verify your outlet or profile within 24 hours.',
      successStepsTitle: 'Next steps',
      successSteps: [
        'Editorial review of your outlet or social profile link (< 24 business hours).',
        'Email delivery of your digital credential with QR code and Apple / Google Wallet pass.',
        'Instant access to Press Kits, embargoed exclusives and Madrid press calls.',
      ],
      successResetLabel: 'Submit another application',
    },
  },

  it: {
    locale: 'it',
    htmlLang: 'it',
    wireframeTitle: 'PASS STAMPA',
    meta: {
      title: 'Pass Stampa Digitale Gratuito (Italia) | Noche Madrid Press',
      description:
        'Richiedi il tuo Pass Stampa Digitale ufficiale e gratuito di Noche Madrid Press. Riservato a giornalisti, corrispondenti e creator verificati in Italia, Svizzera e San Marino che raccontano la notte e la cultura di Madrid.',
    },
    hero: {
      eyebrow: 'NOCHE MADRID PRESS · PASS DIGITALE UFFICIALE',
      eyebrowCode: 'PASS DIGITALE / 001',
      statusLabel: 'SALA STAMPA IN DIRETTA',
      statusSubLabel: '100% GRATUITO · VALIDAZIONE < 24H',
      title: 'Racconta la notte e la cultura di Madrid con ',
      titleHighlight: 'accesso ufficiale.',
      subtitle:
        'La credenziale digitale gratuita per giornalisti, corrispondenti e creator di viaggi, cultura e intrattenimento. Materiali ufficiali, anteprime sotto embargo e pass verificabile sul tuo smartphone.',
      preQualification: '100% GRATUITO · SOLO STAMPA, MEDIA E CREATOR VERIFICATI · VALIDAZIONE < 24H',
      ctaLabel: 'Richiedi pass gratuito',
      secondaryCtaLabel: 'SCOPRI I VANTAGGI',
      metadataStrip: ['100% GRATUITO', 'SOLO STAMPA E CREATOR', 'QR / WALLET', 'VALIDAZIONE < 24H'],
      secondaryNote: 'Nessun costo o abbonamento. È richiesto un media o profilo attivo verificabile.',
      socialProof: 'Lo rilascia Noche Madrid, associazione di 96 imprese della vita notturna e dello spettacolo di Madrid.',
      midCtaLabel: 'Richiedi pass gratuito',
    },
    passCard: {
      badge: 'OFFICIAL PRESS PASS · 2026/27',
      title: 'NOCHE MADRID PRESS',
      subtitle: 'DIGITAL ACCREDITATION',
      holderLabel: 'TITOLARE',
      holderValue: 'STAMPA INTERNAZIONALE',
      accessLabel: 'CATEGORIA',
      accessValue: 'MEDIA & CREATOR',
      idLabel: 'CREDENZIALE',
      idValue: 'NMP-IT-2026',
      validLabel: 'VALIDITÀ',
      validValue: '2026 / 2027',
      verifiedTag: 'VERIFIED MEDIA & CREATOR',
      walletApple: 'Apple Wallet',
      walletGoogle: 'Google Wallet',
    },
    benefitsSection: {
      eyebrow: 'VANTAGGI',
      title: 'Tutto ciò che include il tuo Pass Stampa Digitale.',
      subtitle:
        'Un’unica credenziale gratuita per lavorare con fonti e materiali di prima mano dalla sala stampa ufficiale della vita notturna e culturale di Madrid.',
      items: [
        {
          number: '01',
          title: 'Press Kit e materiali ufficiali',
          description:
            'Accesso diretto a dossier, fotografie in alta risoluzione, video e risorse stampa di tutte le campagne di Noche Madrid.',
        },
        {
          number: '02',
          title: 'Esclusive, anteprime ed embargo',
          description:
            'Accesso prioritario a notizie sotto embargo, anticipazioni editoriali e annunci chiave del settore prima della pubblicazione ufficiale.',
        },
        {
          number: '03',
          title: 'Dati e studi di settore',
          description:
            'Report proprietari, sondaggi, trend di consumo e cifre ufficiali sulla vita notturna e il turismo culturale a Madrid.',
        },
        {
          number: '04',
          title: 'Credenziale Digitale QR / Wallet',
          description:
            'Pass stampa digitale verificabile su smartphone (QR / Apple & Google Wallet) pronto per accreditarti in modo rapido.',
        },
        {
          number: '05',
          title: 'Inviti a eventi e coperture stampa',
          description:
            'Convocazioni esclusive, presentazioni, conferenze stampa e opportunità di copertura nei locali ed eventi partner.',
        },
        {
          number: '06',
          title: 'Giuria dei Noche Madrid Awards',
          description:
            'Possibilità di partecipare alla votazione ufficiale dei premi del settore.',
        },
        {
          number: '07',
          title: 'B-Roll verticale (9:16) e foto editoriali libere da diritti',
          description:
            'Clip brevi di locali e atmosfera pronte per Reels, TikTok, Shorts o TV, insieme a fotografie editoriali in alta risoluzione.',
        },
        {
          number: '08',
          title: 'Calendario editoriale mensile (Madrid Nightlife Press Calendar)',
          description:
            'Riepilogo mensile inviato con 15 giorni di anticipo con aperture, concerti, festival e appuntamenti chiave per pianificare servizi e viaggi.',
        },
        {
          number: '09',
          title: 'Portavoce esperti su richiesta',
          description:
            'Accesso rapido a interviste e dichiarazioni ufficiali dei principali referenti del settore notturno e culturale madrileno.',
        },
        {
          number: '10',
          title: 'Visibilità e link nella nostra sezione Copertura',
          description:
            'Promozione editoriale e backlink su nochemadridpress.com/cobertura per articoli, servizi o video pubblicati da media e creator accreditati.',
        },
      ],
    },
    qualificationSection: {
      eyebrow: 'CRITERI DI AMMISSIONE',
      title: 'A chi è riservata questa credenziale?',
      eligibleTitle: 'Profili ammessi (validazione in < 24h)',
      eligibleItems: [
        'Giornalisti e redattori di carta stampata o testate digitali',
        'Corrispondenti internazionali che seguono Madrid per il pubblico italiano',
        'Team televisivi, audiovisivi, radio e podcast',
        'Fotoreporter indipendenti con portfolio verificabile',
        'Influencer e creator di viaggi, cultura e nightlife con community attiva',
      ],
      notEligibleTitle: 'Importante: Non per il pubblico generico',
      notEligibleDescription:
        'Questa credenziale è uno strumento strettamente professionale di stampa e comunicazione editoriale. Non include né gestisce:',
      notEligibleItems: [
        'Liste ospiti o ingressi personali in discoteca',
        'Biglietti gratuiti per il pubblico generico o accompagnatori',
        'Profili privati o account senza attività editoriale verificabile',
      ],
    },
    formSection: {
      eyebrow: 'RICHIESTA UFFICIALE · GRATUITA',
      title: 'Richiedi il tuo Pass Stampa Digitale',
      subtitle:
        'Inserisci i tuoi dati professionali. Il nostro team editoriale verificherà la tua testata o profilo e ti risponderà entro 24 ore.',
      notice: '100% GRATUITO · SOLO STAMPA, MEDIA E CREATOR VERIFICATI · VALIDAZIONE < 24H',
      fields: {
        nombreLabel: 'Nome e cognome *',
        nombrePlaceholder: 'Es. Marco Conti',
        emailLabel: 'Email professionale *',
        emailPlaceholder: 'redazione@tuatestata.it',
        medioLabel: 'Testata o Canale *',
        medioPlaceholder: 'Es. Magazine Viaggi / @tuoprofilo',
        tipoMedioLabel: 'Tipo di media o profilo *',
        tipoMedioPlaceholder: 'Seleziona una categoria',
        urlMedioLabel: 'URL della testata o profilo social *',
        urlMedioPlaceholder: 'https://instagram.com/tuoprofilo o https://tuatestata.it',
        urlMedioHelp: 'Obbligatorio per verificare la tua attività editoriale prima del rilascio del pass digitale.',
        paisLabel: 'Paese di residenza / pubblico *',
        paisPlaceholder: 'Seleziona il tuo Paese',
        telefonoLabel: 'Telefono / WhatsApp (opzionale)',
        telefonoPlaceholder: '+39 02 1234 5678',
        observacionesLabel: 'Focus editoriale / copertura prevista a Madrid (opzionale)',
        observacionesPlaceholder:
          'Raccontaci brevemente quali temi segui, le date previste del viaggio o il taglio del servizio.',
      },
      mediaTypes: [
        { value: 'Influencer / Creador de contenido', label: 'Influencer / Content Creator' },
        { value: 'Prensa Escrita / Digital', label: 'Stampa Scritta / Digitale' },
        { value: 'Televisión / Audiovisual', label: 'Televisione / Audiovisivo' },
        { value: 'Radio / Podcast', label: 'Radio / Podcast' },
        { value: 'Agencia de Noticias Internacional', label: 'Agenzia di Stampa Internazionale' },
        { value: 'Fotoperiodista Independiente', label: 'Fotoreporter Indipendente' },
      ],
      countries: ['Italia', 'Svizzera', 'San Marino', 'Altro'],
      submitLabel: 'Richiedi Pass Stampa Gratuito',
      submittingLabel: 'Invio in corso...',
      privacyNote:
        'Inviando questo modulo accetti che Noche Madrid Press esamini il tuo profilo professionale esclusivamente per la verifica dell’accredito.',
      validationRequiredError: 'Compila tutti i campi obbligatori contrassegnati con *.',
      validationUrlError:
        'Inserisci un URL valido che inizi con https:// o http:// (es. https://instagram.com/tuoprofilo).',
      genericError: 'Impossibile inviare la richiesta. Controlla i dati inseriti e riprova.',
      successTitle: 'Richiesta ricevuta con successo!',
      successMessage:
        'Abbiamo registrato la tua richiesta di Pass Stampa Digitale. Il nostro team verificherà la tua testata o profilo entro 24 ore.',
      successStepsTitle: 'Prossimi passi',
      successSteps: [
        'Revisione editoriale del link della tua testata o profilo social (< 24 ore lavorative).',
        'Invio via email della credenziale digitale con codice QR e opzione Apple / Google Wallet.',
        'Attivazione immediata dell’accesso a Press Kit, anteprime sotto embargo ed eventi a Madrid.',
      ],
      successResetLabel: 'Invia un’altra richiesta',
    },
  },

  fr: {
    locale: 'fr',
    htmlLang: 'fr',
    wireframeTitle: 'PASS PRESSE',
    meta: {
      title: 'Pass Presse Numérique Gratuit (France & Francophonie) | Noche Madrid Press',
      description:
        'Demandez votre Pass Presse Numérique officiel et gratuit de Noche Madrid Press. Réservé aux journalistes, correspondants et créateurs de contenu vérifiés en France, Belgique, Suisse, Canada et Luxembourg.',
    },
    hero: {
      eyebrow: 'NOCHE MADRID PRESS · PASS NUMÉRIQUE OFFICIEL',
      eyebrowCode: 'PASS NUMÉRIQUE / 001',
      statusLabel: 'SALLE DE PRESSE EN DIRECT',
      statusSubLabel: '100% GRATUIT · VALIDATION < 24H',
      title: 'Couvrez la nuit et la culture de Madrid avec ',
      titleHighlight: 'un accès officiel.',
      subtitle:
        'L’accréditation numérique gratuite pour les journalistes, correspondants et créateurs voyage, culture et divertissement. Dossiers officiels, exclusivités sous embargo et pass vérifiable sur votre mobile.',
      preQualification: '100% GRATUIT · PRESSE, MÉDIAS ET CRÉATEURS VÉRIFIÉS UNIQUEMENT · VALIDATION < 24H',
      ctaLabel: 'Demander le pass gratuit',
      secondaryCtaLabel: 'VOIR LES AVANTAGES',
      metadataStrip: ['100% GRATUIT', 'PRESSE & CRÉATEURS UNIQUEMENT', 'QR / WALLET', 'VALIDATION < 24H'],
      secondaryNote: 'Sans frais ni abonnement. Un média ou profil actif vérifiable est requis.',
      socialProof: 'Délivré par Noche Madrid, association de 96 entreprises de vie nocturne et de spectacles à Madrid.',
      midCtaLabel: 'Demander le pass gratuit',
    },
    passCard: {
      badge: 'OFFICIAL PRESS PASS · 2026/27',
      title: 'NOCHE MADRID PRESS',
      subtitle: 'DIGITAL ACCREDITATION',
      holderLabel: 'TITULAIRE',
      holderValue: 'PRESSE INTERNATIONALE',
      accessLabel: 'CATÉGORIE',
      accessValue: 'MEDIA & CREATOR',
      idLabel: 'ACCRÉDITATION',
      idValue: 'NMP-FR-2026',
      validLabel: 'VALIDITÉ',
      validValue: '2026 / 2027',
      verifiedTag: 'VERIFIED MEDIA & CREATOR',
      walletApple: 'Apple Wallet',
      walletGoogle: 'Google Wallet',
    },
    benefitsSection: {
      eyebrow: 'AVANTAGES',
      title: 'Tout ce qui est inclus avec votre Pass Presse Numérique.',
      subtitle:
        'Une seule accréditation gratuite pour travailler avec des sources officielles depuis la salle de presse de la vie nocturne et culturelle de Madrid.',
      items: [
        {
          number: '01',
          title: 'Dossiers de presse et ressources officielles',
          description:
            'Accès direct aux dossiers, photographies haute résolution, vidéos et supports presse de toutes les campagnes de Noche Madrid.',
        },
        {
          number: '02',
          title: 'Exclusivités, avant-premières et embargos',
          description:
            'Accès prioritaire aux informations sous embargo, aperçus éditoriaux et annonces majeures du secteur avant leur diffusion publique.',
        },
        {
          number: '03',
          title: 'Données et études du secteur',
          description:
            'Rapports exclusifs, enquêtes, tendances de consommation et chiffres officiels sur la nuit et le tourisme culturel à Madrid.',
        },
        {
          number: '04',
          title: 'Badge Numérique QR / Wallet',
          description:
            'Pass presse numérique vérifiable sur mobile (QR / Apple & Google Wallet) prêt pour une accréditation rapide sur place.',
        },
        {
          number: '05',
          title: 'Invitations aux événements et couvertures',
          description:
            'Invitations exclusives, lancements, conférences de presse et opportunités de reportage dans les lieux et festivals partenaires.',
        },
        {
          number: '06',
          title: 'Jury des Noche Madrid Awards',
          description:
            'Possibilité de participer au vote officiel des prix du secteur.',
        },
        {
          number: '07',
          title: 'B-Roll vertical (9:16) et photos éditoriales libres de droits',
          description:
            'Courts clips d’ambiance et de lieux prêts pour Reels, TikTok, Shorts ou TV, accompagnés de photos éditoriales haute résolution.',
        },
        {
          number: '08',
          title: 'Calendrier éditorial mensuel (Madrid Nightlife Press Calendar)',
          description:
            'Sélection mensuelle envoyée 15 jours à l’avance avec ouvertures, concerts, festivals et temps forts pour planifier vos sujets.',
        },
        {
          number: '09',
          title: 'Porte-parole experts à la demande',
          description:
            'Mise en relation rapide pour des interviews et déclarations officielles avec les référents du secteur nocturne et culturel madrilène.',
        },
        {
          number: '10',
          title: 'Mise en avant et lien dans notre section Couverture',
          description:
            'Relais éditorial et backlink sur nochemadridpress.com/cobertura vers les articles, reportages et vidéos des médias et créateurs accrédités.',
        },
      ],
    },
    qualificationSection: {
      eyebrow: 'CRITÈRES D’ADMISSION',
      title: 'À qui s’adresse cette accréditation ?',
      eligibleTitle: 'Profils éligibles (validation en < 24h)',
      eligibleItems: [
        'Journalistes et rédacteurs de presse écrite ou numérique',
        'Correspondants internationaux couvrant Madrid pour le public francophone',
        'Équipes télévision, audiovisuel, radio et podcast',
        'Photojournalistes indépendants avec portfolio vérifiable',
        'Influenceurs et créateurs voyage, culture et nightlife avec audience active',
      ],
      notEligibleTitle: 'Important : Non destiné au grand public',
      notEligibleDescription:
        'Cette accréditation est un outil strictement professionnel de presse et de communication éditoriale. Elle ne comprend ni ne traite :',
      notEligibleItems: [
        'Les listes d’invités ou entrées personnelles en club',
        'Les billets gratuits pour le grand public ou les accompagnants',
        'Les profils privés ou comptes sans activité éditoriale vérifiable',
      ],
    },
    formSection: {
      eyebrow: 'DEMANDE OFFICIELLE · GRATUITE',
      title: 'Demandez votre Pass Presse Numérique',
      subtitle:
        'Renseignez vos informations professionnelles. Notre rédaction vérifiera votre média ou profil et vous répondra sous 24 heures.',
      notice: '100% GRATUIT · PRESSE, MÉDIAS ET CRÉATEURS VÉRIFIÉS UNIQUEMENT · VALIDATION < 24H',
      fields: {
        nombreLabel: 'Nom et prénom *',
        nombrePlaceholder: 'Ex. Camille Laurent',
        emailLabel: 'Email professionnel *',
        emailPlaceholder: 'redaction@votremedia.fr',
        medioLabel: 'Média ou Chaîne *',
        medioPlaceholder: 'Ex. Magazine Voyage / @votrecompte',
        tipoMedioLabel: 'Type de média ou profil *',
        tipoMedioPlaceholder: 'Sélectionnez une catégorie',
        urlMedioLabel: 'URL du média ou profil social *',
        urlMedioPlaceholder: 'https://instagram.com/votrecompte ou https://votremedia.fr',
        urlMedioHelp: 'Obligatoire pour vérifier votre activité éditoriale avant l’émission du pass numérique.',
        paisLabel: 'Pays de résidence / audience *',
        paisPlaceholder: 'Sélectionnez votre pays',
        telefonoLabel: 'Téléphone / WhatsApp (optionnel)',
        telefonoPlaceholder: '+33 1 42 68 53 00',
        observacionesLabel: 'Angle éditorial / couverture prévue à Madrid (optionnel)',
        observacionesPlaceholder:
          'Indiquez brièvement vos thématiques, dates de séjour envisagées ou angle de reportage.',
      },
      mediaTypes: [
        { value: 'Influencer / Creador de contenido', label: 'Influenceur / Créateur de contenu' },
        { value: 'Prensa Escrita / Digital', label: 'Presse Écrite / Numérique' },
        { value: 'Televisión / Audiovisual', label: 'Télévision / Audiovisuel' },
        { value: 'Radio / Podcast', label: 'Radio / Podcast' },
        { value: 'Agencia de Noticias Internacional', label: 'Agence de Presse Internationale' },
        { value: 'Fotoperiodista Independiente', label: 'Photojournaliste Indépendant' },
      ],
      countries: ['France', 'Belgique', 'Suisse', 'Canada', 'Luxembourg', 'Autre'],
      submitLabel: 'Demander le Pass Presse Gratuit',
      submittingLabel: 'Envoi en cours...',
      privacyNote:
        'En envoyant ce formulaire, vous acceptez que Noche Madrid Press examine votre profil professionnel uniquement pour vérifier votre accréditation.',
      validationRequiredError: 'Veuillez remplir tous les champs obligatoires marqués d’un *.',
      validationUrlError:
        'Veuillez saisir une URL valide commençant par https:// ou http:// (ex. https://instagram.com/votrecompte).',
      genericError: 'Impossible d’envoyer votre demande. Vérifiez vos informations et réessayez.',
      successTitle: 'Demande reçue avec succès !',
      successMessage:
        'Votre demande de Pass Presse Numérique a bien été enregistrée. Notre équipe vérifiera votre média ou profil sous 24 heures.',
      successStepsTitle: 'Prochaines étapes',
      successSteps: [
        'Vérification éditoriale du lien de votre média ou profil social (< 24h ouvrées).',
        'Envoi par email de votre badge numérique avec QR code et option Apple / Google Wallet.',
        'Activation de l’accès aux Press Kits, exclusivités sous embargo et événements à Madrid.',
      ],
      successResetLabel: 'Envoyer une autre demande',
    },
  },

  de: {
    locale: 'de',
    htmlLang: 'de',
    wireframeTitle: 'PRESSEAUSWEIS',
    meta: {
      title: 'Kostenloser Digitaler Presseausweis (DACH) | Noche Madrid Press',
      description:
        'Beantragen Sie Ihren kostenlosen offiziellen Digitalen Presseausweis von Noche Madrid Press. Exklusiv für verifizierte Journalistinnen, Journalisten, Korrespondenten und Creator in Deutschland, Österreich und der Schweiz.',
    },
    hero: {
      eyebrow: 'NOCHE MADRID PRESS · OFFIZIELLER DIGITALER AUSWEIS',
      eyebrowCode: 'DIGITALER AUSWEIS / 001',
      statusLabel: 'LIVE-PRESSESTELLE',
      statusSubLabel: '100% KOSTENLOS · PRÜFUNG < 24H',
      title: 'Berichten Sie über Madrids Nachtleben und Kultur mit ',
      titleHighlight: 'offiziellem Zugang.',
      subtitle:
        'Der kostenlose digitale Presseausweis für Journalisten, Korrespondenten sowie Reise-, Kultur- und Entertainment-Creator im DACH-Raum. Offizielle Pressemappen, Sperrfrist-Meldungen und ein prüfbarer Pass für Ihr Smartphone.',
      preQualification: '100% KOSTENLOS · NUR PRESSE, MEDIEN & VERIFIZIERTE CREATOR · PRÜFUNG < 24H',
      ctaLabel: 'Kostenlosen Ausweis beantragen',
      secondaryCtaLabel: 'VORTEILE ANSEHEN',
      metadataStrip: ['100% KOSTENLOS', 'NUR PRESSE & CREATOR', 'QR / WALLET', 'PRÜFUNG < 24H'],
      secondaryNote: 'Keine Gebühren oder Abos. Erfordert ein aktives, verifizierbares Medium oder Profil.',
      socialProof: 'Ausgestellt von Noche Madrid, einem Verband von 96 Unternehmen aus Nachtleben und Veranstaltungen in Madrid.',
      midCtaLabel: 'Kostenlosen Ausweis beantragen',
    },
    passCard: {
      badge: 'OFFICIAL PRESS PASS · 2026/27',
      title: 'NOCHE MADRID PRESS',
      subtitle: 'DIGITAL ACCREDITATION',
      holderLabel: 'INHABER',
      holderValue: 'INTERNATIONALE PRESSE',
      accessLabel: 'KATEGORIE',
      accessValue: 'MEDIA & CREATOR',
      idLabel: 'AUSWEIS-NR.',
      idValue: 'NMP-DE-2026',
      validLabel: 'GÜLTIGKEIT',
      validValue: '2026 / 2027',
      verifiedTag: 'VERIFIED MEDIA & CREATOR',
      walletApple: 'Apple Wallet',
      walletGoogle: 'Google Wallet',
    },
    benefitsSection: {
      eyebrow: 'VORTEILE',
      title: 'Alles, was Ihr Digitaler Presseausweis enthält.',
      subtitle:
        'Eine einzige kostenlose Akkreditierung für verlässliche Informationen aus erster Hand direkt aus der offiziellen Pressestelle für Madrids Nachtleben und Kultur.',
      items: [
        {
          number: '01',
          title: 'Offizielle Pressemappen & Assets',
          description:
            'Direkter Zugang zu Dossiers, hochauflösendem Fotomaterial, Videos und Presseunterlagen aller Kampagnen von Noche Madrid.',
        },
        {
          number: '02',
          title: 'Exklusives, Vorabmeldungen & Sperrfristen',
          description:
            'Bevorzugter Zugang zu Meldungen unter Sperrfrist, redaktionellen Vorabinfos und zentralen Branchenankündigungen vor Veröffentlichung.',
        },
        {
          number: '03',
          title: 'Branchendaten & Studien',
          description:
            'Eigene Reports, Umfragen, Konsumtrends und offizielle Kennzahlen zu Nachtleben und Kulturtourismus in Madrid.',
        },
        {
          number: '04',
          title: 'Digitaler QR- / Wallet-Ausweis',
          description:
            'Prüfbarer mobiler Presseausweis (QR / Apple & Google Wallet) für eine schnelle Akkreditierung vor Ort.',
        },
        {
          number: '05',
          title: 'Einladungen zu Events & Presseterminen',
          description:
            'Exklusive Pressetermine, Launches, Pressekonferenzen und Berichterstattungsmöglichkeiten in Partner-Locations und auf Festivals.',
        },
        {
          number: '06',
          title: 'Jury der Noche Madrid Awards',
          description:
            'Möglichkeit zur Teilnahme an der offiziellen Abstimmung für die jährlichen Branchenpreise.',
        },
        {
          number: '07',
          title: 'Vertikales B-Roll (9:16) & rechtefreie Editorial-Fotos',
          description:
            'Kurze Atmosphären- und Location-Clips für Reels, TikTok, Shorts oder TV sowie hochauflösende redaktionelle Fotografie.',
        },
        {
          number: '08',
          title: 'Monatlicher Redaktionskalender (Madrid Nightlife Press Calendar)',
          description:
            'Monatliches Briefing 15 Tage im Voraus mit Neueröffnungen, Konzerten, Festivals und Highlights für Ihre Themen- und Reiseplanung.',
        },
        {
          number: '09',
          title: 'Fachexperten & Sprecher auf Anfrage',
          description:
            'Schnelle Vermittlung von Interviews und offiziellen Statements führender Stimmen der Madrider Nachtleben- und Kulturszene.',
        },
        {
          number: '10',
          title: 'Präsenz & Backlink in unserer Rubrik Berichterstattung',
          description:
            'Redaktionelle Vorstellung und Verlinkung auf nochemadridpress.com/cobertura für Beiträge, Artikel und Videos akkreditierter Medien und Creator.',
        },
      ],
    },
    qualificationSection: {
      eyebrow: 'ZULASSUNGSKRITERIEN',
      title: 'Für wen ist dieser Ausweis gedacht?',
      eligibleTitle: 'Berechtigte Profile (Prüfung in < 24h)',
      eligibleItems: [
        'Journalisten und Redakteure von Print- oder Digitalmedien',
        'Internationale Korrespondenten mit Berichterstattung über Madrid',
        'TV-, Video-, Radio- und Podcast-Redaktionen',
        'Freie Fotojournalisten mit verifizierbarem Portfolio',
        'Reise-, Kultur- und Nightlife-Influencer und Creator mit aktiver Reichweite',
      ],
      notEligibleTitle: 'Wichtig: Nicht für Privatpersonen',
      notEligibleDescription:
        'Dieser Ausweis ist ein rein professionelles Presse- und Redaktionsinstrument. Er umfasst und bearbeitet nicht:',
      notEligibleItems: [
        'Club-Gästelisten oder privaten Freizeit-Zutritt',
        'Freikarten für Privatpersonen oder Begleitpersonen',
        'Private Profile oder Konten ohne verifizierbare redaktionelle Aktivität',
      ],
    },
    formSection: {
      eyebrow: 'OFFIZIELLER ANTRAG · KOSTENLOS',
      title: 'Beantragen Sie Ihren Digitalen Presseausweis',
      subtitle:
        'Geben Sie Ihre beruflichen Daten an. Unsere Redaktion prüft Ihr Medium oder Profil und meldet sich innerhalb von 24 Stunden.',
      notice: '100% KOSTENLOS · NUR PRESSE, MEDIEN & VERIFIZIERTE CREATOR · PRÜFUNG < 24H',
      fields: {
        nombreLabel: 'Vor- und Nachname *',
        nombrePlaceholder: 'z. B. Lukas Weber',
        emailLabel: 'Berufliche E-Mail *',
        emailPlaceholder: 'redaktion@ihrmedium.de',
        medioLabel: 'Medium oder Kanal *',
        medioPlaceholder: 'z. B. Reisemagazin / @ihrprofil',
        tipoMedioLabel: 'Medien- oder Profiltyp *',
        tipoMedioPlaceholder: 'Kategorie auswählen',
        urlMedioLabel: 'URL des Mediums oder Social-Profils *',
        urlMedioPlaceholder: 'https://instagram.com/ihrprofil oder https://ihrmedium.de',
        urlMedioHelp: 'Erforderlich zur Prüfung Ihrer redaktionellen Aktivität vor Ausstellung des digitalen Ausweises.',
        paisLabel: 'Wohnsitzland / Zielmarkt *',
        paisPlaceholder: 'Land auswählen',
        telefonoLabel: 'Telefon / WhatsApp (optional)',
        telefonoPlaceholder: '+49 30 1234567',
        observacionesLabel: 'Redaktioneller Schwerpunkt / geplante Madrid-Berichterstattung (optional)',
        observacionesPlaceholder:
          'Beschreiben Sie kurz Ihre Themen, geplante Reisedaten oder den gewünschten Schwerpunkt.',
      },
      mediaTypes: [
        { value: 'Influencer / Creador de contenido', label: 'Influencer / Content Creator' },
        { value: 'Prensa Escrita / Digital', label: 'Print- / Digitalpresse' },
        { value: 'Televisión / Audiovisual', label: 'TV / Audiovisuell' },
        { value: 'Radio / Podcast', label: 'Radio / Podcast' },
        { value: 'Agencia de Noticias Internacional', label: 'Internationale Nachrichtenagentur' },
        { value: 'Fotoperiodista Independiente', label: 'Freier Fotojournalist' },
      ],
      countries: ['Deutschland', 'Österreich', 'Schweiz', 'Andere'],
      submitLabel: 'Kostenlosen Presseausweis beantragen',
      submittingLabel: 'Wird gesendet...',
      privacyNote:
        'Mit dem Absenden dieses Formulars stimmen Sie zu, dass Noche Madrid Press Ihr Berufsprofil ausschließlich zur Prüfung Ihrer Akkreditierung einsieht.',
      validationRequiredError: 'Bitte füllen Sie alle mit * gekennzeichneten Pflichtfelder aus.',
      validationUrlError:
        'Bitte geben Sie eine gültige URL ein, die mit https:// oder http:// beginnt (z. B. https://instagram.com/ihrprofil).',
      genericError: 'Der Antrag konnte nicht gesendet werden. Bitte prüfen Sie Ihre Angaben und versuchen Sie es erneut.',
      successTitle: 'Antrag erfolgreich eingegangen!',
      successMessage:
        'Wir haben Ihren Antrag auf einen Digitalen Presseausweis erhalten. Unsere Redaktion prüft Ihr Medium oder Profil innerhalb von 24 Stunden.',
      successStepsTitle: 'Nächste Schritte',
      successSteps: [
        'Redaktionelle Prüfung Ihres Medien- oder Social-Links (< 24 Stunden werktags).',
        'Versand Ihres digitalen Ausweises per E-Mail mit QR-Code sowie Apple- / Google-Wallet-Option.',
        'Freischaltung des Zugangs zu Pressemappen, Sperrfrist-Infos und Presseterminen in Madrid.',
      ],
      successResetLabel: 'Weiteren Antrag stellen',
    },
  },

  'pt-br': {
    locale: 'pt-br',
    htmlLang: 'pt',
    wireframeTitle: 'PASSE IMPRENSA',
    meta: {
      title: 'Passe de Imprensa Digital Gratuito (Brasil) | Noche Madrid Press',
      description:
        'Solicite seu Passe de Imprensa Digital oficial e gratuito da Noche Madrid Press. Exclusivo para jornalistas, correspondentes e criadores de conteúdo verificados do Brasil que cobrem a noite e a cultura de Madri.',
    },
    hero: {
      eyebrow: 'NOCHE MADRID PRESS · PASSE DIGITAL OFICIAL',
      eyebrowCode: 'PASSE DIGITAL / 001',
      statusLabel: 'SALA DE IMPRENSA AO VIVO',
      statusSubLabel: '100% GRATUITO · VALIDAÇÃO < 24H',
      title: 'Cubra a noite e a cultura de Madri com ',
      titleHighlight: 'acesso oficial.',
      subtitle:
        'A credencial digital gratuita para jornalistas, correspondentes e criadores de conteúdo de viagem, cultura e entretenimento. Material oficial, exclusivas sob embargo e passe verificável no seu celular.',
      preQualification: '100% GRATUITO · APENAS IMPRENSA, MÍDIA E CRIADORES VERIFICADOS · VALIDAÇÃO < 24H',
      ctaLabel: 'Solicitar passe gratuito',
      secondaryCtaLabel: 'VER BENEFÍCIOS',
      metadataStrip: ['100% GRATUITO', 'IMPRENSA & CRIADORES', 'QR / WALLET', 'VALIDAÇÃO < 24H'],
      secondaryNote: 'Sem custos nem assinaturas. Requer mídia ou perfil ativo verificável.',
      socialProof: 'Emitido pela Noche Madrid, associação de 96 empresas de vida noturna e espetáculos de Madri.',
      midCtaLabel: 'Solicitar passe gratuito',
    },
    passCard: {
      badge: 'OFFICIAL PRESS PASS · 2026/27',
      title: 'NOCHE MADRID PRESS',
      subtitle: 'DIGITAL ACCREDITATION',
      holderLabel: 'TITULAR',
      holderValue: 'IMPRENSA INTERNACIONAL',
      accessLabel: 'CATEGORIA',
      accessValue: 'MEDIA & CREATOR',
      idLabel: 'CREDENCIAL',
      idValue: 'NMP-BR-2026',
      validLabel: 'VALIDADE',
      validValue: '2026 / 2027',
      verifiedTag: 'VERIFIED MEDIA & CREATOR',
      walletApple: 'Apple Wallet',
      walletGoogle: 'Google Wallet',
    },
    benefitsSection: {
      eyebrow: 'BENEFÍCIOS',
      title: 'Tudo o que inclui o seu Passe de Imprensa Digital.',
      subtitle:
        'Uma única credencial gratuita para trabalhar com informações de primeira mão diretamente da sala de imprensa oficial da vida noturna e da cultura de Madri.',
      items: [
        {
          number: '01',
          title: 'Press Kits e material oficial',
          description:
            'Acesso direto a dossiês, fotografias em alta resolução, vídeos e recursos de imprensa de todas as campanhas da Noche Madrid.',
        },
        {
          number: '02',
          title: 'Exclusivas, furos e embargos',
          description:
            'Acesso prioritário a notícias sob embargo, prévias editoriais e anúncios-chave do setor antes da publicação geral.',
        },
        {
          number: '03',
          title: 'Dados e estudos do setor',
          description:
            'Relatórios próprios, pesquisas, tendências de consumo e números oficiais da vida noturna e do turismo cultural em Madri.',
        },
        {
          number: '04',
          title: 'Credencial Digital QR / Wallet',
          description:
            'Passe de imprensa digital verificável no celular (QR / Apple & Google Wallet) pronto para credenciamento ágil em eventos.',
        },
        {
          number: '05',
          title: 'Convites para coberturas e eventos',
          description:
            'Convocações exclusivas, lançamentos, coletivas de imprensa e oportunidades de cobertura em casas e festivais parceiros.',
        },
        {
          number: '06',
          title: 'Voto no Noche Madrid Awards',
          description:
            'Possibilidade de participar da votação oficial dos prêmios anuais do setor.',
        },
        {
          number: '07',
          title: 'Banco de B-Roll vertical (9:16) e foto editorial livre de direitos',
          description:
            'Clipes curtos de ambiente e casas de Madri prontos para Reels, TikTok, Shorts ou TV, além de fotografia editorial em alta resolução.',
        },
        {
          number: '08',
          title: 'Calendário editorial mensal (Madrid Nightlife Press Calendar)',
          description:
            'Resumo mensal enviado com 15 dias de antecedência com inaugurações, shows, festivais e destaques para planejar pautas e viagens.',
        },
        {
          number: '09',
          title: 'Acesso a porta-vozes especialistas sob demanda',
          description:
            'Agendamento ágil de entrevistas e declarações oficiais com porta-vozes e referências da noite e da cultura madrilenha para suas matérias.',
        },
        {
          number: '10',
          title: 'Destaque e backlink na nossa seção Cobertura',
          description:
            'Divulgação editorial e link em nochemadridpress.com/cobertura para reportagens, artigos e vídeos publicados por mídia e criadores credenciados.',
        },
      ],
    },
    qualificationSection: {
      eyebrow: 'CRITÉRIOS DE ADMISSÃO',
      title: 'Para quem é esta credencial?',
      eligibleTitle: 'Quem se qualifica (validação em < 24h)',
      eligibleItems: [
        'Jornalistas e redatores de imprensa impressa ou digital',
        'Correspondentes internacionais que cobrem Madri para o público brasileiro',
        'Equipes de TV, audiovisual, rádio e podcast',
        'Fotojornalistas independentes com portfólio verificável',
        'Influenciadores e criadores de conteúdo de viagem, cultura e nightlife com audiência ativa',
      ],
      notEligibleTitle: 'Importante: Não é para o público geral',
      notEligibleDescription:
        'Esta credencial é uma ferramenta estritamente profissional de imprensa e comunicação editorial. Não inclui nem tramita:',
      notEligibleItems: [
        'Listas VIP ou entradas pessoais em baladas e clubes',
        'Ingressos gratuitos para o público geral ou acompanhantes',
        'Perfis privados ou contas sem atividade editorial verificável',
      ],
    },
    formSection: {
      eyebrow: 'SOLICITAÇÃO OFICIAL · GRATUITA',
      title: 'Solicite seu Passe de Imprensa Digital',
      subtitle:
        'Preencha seus dados profissionais. Nossa equipe editorial verificará sua mídia ou perfil e responderá em menos de 24 horas.',
      notice: '100% GRATUITO · APENAS IMPRENSA, MÍDIA E CRIADORES VERIFICADOS · VALIDAÇÃO < 24H',
      fields: {
        nombreLabel: 'Nome completo *',
        nombrePlaceholder: 'Ex. Rafael Almeida',
        emailLabel: 'E-mail profissional *',
        emailPlaceholder: 'redacao@suamidia.com.br',
        medioLabel: 'Veículo de mídia ou Canal *',
        medioPlaceholder: 'Ex. Revista Viagem / @seuperfil',
        tipoMedioLabel: 'Tipo de mídia ou perfil *',
        tipoMedioPlaceholder: 'Selecione uma categoria',
        urlMedioLabel: 'URL do veículo ou perfil social *',
        urlMedioPlaceholder: 'https://instagram.com/seuperfil ou https://suamidia.com.br',
        urlMedioHelp: 'Obrigatório para validar sua atividade editorial antes da emissão do passe digital.',
        paisLabel: 'País de residência / audiência *',
        paisPlaceholder: 'Selecione seu país',
        telefonoLabel: 'Telefone / WhatsApp (opcional)',
        telefonoPlaceholder: '+55 11 91234-5678',
        observacionesLabel: 'Foco editorial / cobertura prevista em Madri (opcional)',
        observacionesPlaceholder:
          'Conte brevemente os temas que você cobre, datas estimadas da viagem ou ideia de pauta.',
      },
      mediaTypes: [
        { value: 'Influencer / Creador de contenido', label: 'Influencer / Criador de conteúdo' },
        { value: 'Prensa Escrita / Digital', label: 'Imprensa Escrita / Digital' },
        { value: 'Televisión / Audiovisual', label: 'Televisão / Audiovisual' },
        { value: 'Radio / Podcast', label: 'Rádio / Podcast' },
        { value: 'Agencia de Noticias Internacional', label: 'Agência de Notícias Internacional' },
        { value: 'Fotoperiodista Independiente', label: 'Fotojornalista Independente' },
      ],
      countries: ['Brasil', 'Portugal', 'Estados Unidos', 'Espanha', 'Outro'],
      submitLabel: 'Solicitar Passe de Imprensa Gratuito',
      submittingLabel: 'Enviando solicitação...',
      privacyNote:
        'Ao enviar este formulário, você concorda que a Noche Madrid Press analise seu perfil profissional exclusivamente para verificação do seu credenciamento.',
      validationRequiredError: 'Por favor, preencha todos os campos obrigatórios marcados com *.',
      validationUrlError:
        'Por favor, insira uma URL válida começando com https:// ou http:// (ex. https://instagram.com/seuperfil).',
      genericError: 'Não foi possível enviar a solicitação. Verifique seus dados e tente novamente.',
      successTitle: 'Solicitação recebida com sucesso!',
      successMessage:
        'Registramos sua solicitação de Passe de Imprensa Digital. Nossa equipe verificará sua mídia ou perfil em menos de 24 horas.',
      successStepsTitle: 'Próximos passos',
      successSteps: [
        'Revisão editorial do link da sua mídia ou perfil social (< 24h úteis).',
        'Envio por e-mail da sua credencial digital com código QR e opção para Apple / Google Wallet.',
        'Ativação do acesso a Press Kits, exclusivas sob embargo e coberturas em Madri.',
      ],
      successResetLabel: 'Enviar outra solicitação',
    },
  },

  'pt-pt': {
    locale: 'pt-pt',
    htmlLang: 'pt',
    wireframeTitle: 'PASSE IMPRENSA',
    meta: {
      title: 'Passe de Imprensa Digital Gratuito (Portugal) | Noche Madrid Press',
      description:
        'Solicite o seu Passe de Imprensa Digital oficial e gratuito da Noche Madrid Press. Exclusivo para jornalistas, órgãos de comunicação social e criadores de conteúdo verificados em Portugal que cobrem a noite e a cultura de Madrid.',
    },
    hero: {
      eyebrow: 'NOCHE MADRID PRESS · PASSE DIGITAL OFICIAL',
      eyebrowCode: 'PASSE DIGITAL / 001',
      statusLabel: 'SALA DE IMPRENSA EM DIRETO',
      statusSubLabel: '100% GRATUITO · VALIDAÇÃO < 24H',
      title: 'Cubra a noite e a cultura de Madrid com ',
      titleHighlight: 'acesso oficial.',
      subtitle:
        'A credencial digital gratuita para jornalistas, correspondentes e criadores de conteúdo de viagens, cultura e entretenimento. Dossiers de imprensa oficiais, exclusivos sob embargo e passe verificável no seu telemóvel.',
      preQualification: '100% GRATUITO · APENAS IMPRENSA, COMUNICAÇÃO SOCIAL E CRIADORES VERIFICADOS · VALIDAÇÃO < 24H',
      ctaLabel: 'Solicitar passe gratuito',
      secondaryCtaLabel: 'VER BENEFÍCIOS',
      metadataStrip: ['100% GRATUITO', 'IMPRENSA & CRIADORES', 'QR / WALLET', 'VALIDAÇÃO < 24H'],
      secondaryNote: 'Sem custos nem subscrições. Requer órgão de comunicação social ou perfil ativo verificável.',
      socialProof: 'Emitido pela Noche Madrid, associação de 96 empresas de noite e espetáculos de Madrid.',
      midCtaLabel: 'Solicitar passe gratuito',
    },
    passCard: {
      badge: 'OFFICIAL PRESS PASS · 2026/27',
      title: 'NOCHE MADRID PRESS',
      subtitle: 'DIGITAL ACCREDITATION',
      holderLabel: 'TITULAR',
      holderValue: 'IMPRENSA INTERNACIONAL',
      accessLabel: 'CATEGORIA',
      accessValue: 'MEDIA & CREATOR',
      idLabel: 'CREDENCIAL',
      idValue: 'NMP-PT-2026',
      validLabel: 'VALIDADE',
      validValue: '2026 / 2027',
      verifiedTag: 'VERIFIED MEDIA & CREATOR',
      walletApple: 'Apple Wallet',
      walletGoogle: 'Google Wallet',
    },
    benefitsSection: {
      eyebrow: 'BENEFÍCIOS',
      title: 'Tudo o que inclui o seu Passe de Imprensa Digital.',
      subtitle:
        'Uma única credencial gratuita para trabalhar com fontes e materiais oficiais a partir da sala de imprensa da vida noturna e da cultura de Madrid.',
      items: [
        {
          number: '01',
          title: 'Dossiers de imprensa e material oficial',
          description:
            'Acesso direto a dossiers de imprensa, fotografias em alta resolução, vídeos e recursos oficiais de todas as campanhas da Noche Madrid.',
        },
        {
          number: '02',
          title: 'Exclusivos, antevisões e embargos',
          description:
            'Acesso prioritário a notícias sob embargo, antecipações editoriais e anúncios-chave do setor antes da divulgação pública.',
        },
        {
          number: '03',
          title: 'Dados e estudos do setor',
          description:
            'Relatórios próprios, inquéritos, tendências de consumo e números oficiais da vida noturna e do turismo cultural em Madrid.',
        },
        {
          number: '04',
          title: 'Credencial Digital QR / Wallet',
          description:
            'Passe de imprensa digital verificável no telemóvel (QR / Apple & Google Wallet) pronto para acreditação rápida no local.',
        },
        {
          number: '05',
          title: 'Convites para coberturas e eventos',
          description:
            'Convocatórias exclusivas, apresentações, conferências de imprensa e oportunidades de cobertura em espaços e festivais associados.',
        },
        {
          number: '06',
          title: 'Votação nos Noche Madrid Awards',
          description:
            'Possibilidade de participar na votação oficial dos prémios anuais do setor.',
        },
        {
          number: '07',
          title: 'Banco de B-Roll vertical (9:16) e fotografia editorial livre de direitos',
          description:
            'Clips curtos de ambiente e espaços de Madrid prontos para Reels, TikTok, Shorts ou televisão, juntamente com fotografia editorial em alta resolução.',
        },
        {
          number: '08',
          title: 'Calendário editorial mensal (Madrid Nightlife Press Calendar)',
          description:
            'Resumo mensal enviado com 15 dias de antecedência com aberturas, concertos, festivais e destaques para planear reportagens e deslocações.',
        },
        {
          number: '09',
          title: 'Acesso a porta-vozes especialistas sob pedido',
          description:
            'Gestão célere de entrevistas e declarações oficiais com porta-vozes e referências do setor da noite e da cultura madrilena.',
        },
        {
          number: '10',
          title: 'Destaque e backlink na nossa secção Cobertura',
          description:
            'Divulgação editorial e link em nochemadridpress.com/cobertura para reportagens, artigos e vídeos publicados por órgãos de comunicação social e criadores acreditados.',
        },
      ],
    },
    qualificationSection: {
      eyebrow: 'CRITÉRIOS DE ADMISSÃO',
      title: 'A quem se destina esta credencial?',
      eligibleTitle: 'Perfis elegíveis (validação em < 24h)',
      eligibleItems: [
        'Jornalistas e redatores de imprensa escrita ou digital',
        'Correspondentes internacionais que cobrem Madrid para o público português',
        'Equipas de televisão, audiovisual, rádio e podcast',
        'Fotojornalistas independentes com portfólio verificável',
        'Influenciadores e criadores de conteúdo de viagens, cultura e nightlife com audiência ativa',
      ],
      notEligibleTitle: 'Importante: Não se destina ao público geral',
      notEligibleDescription:
        'Esta credencial é uma ferramenta estritamente profissional de imprensa e comunicação editorial. Não inclui nem trata:',
      notEligibleItems: [
        'Listas de convidados ou acessos pessoais a discotecas e clubes',
        'Bilhetes gratuitos para o público geral ou acompanhantes',
        'Perfis privados ou contas sem atividade editorial verificável',
      ],
    },
    formSection: {
      eyebrow: 'PEDIDO OFICIAL · GRATUITO',
      title: 'Solicite o seu Passe de Imprensa Digital',
      subtitle:
        'Preencha os seus dados profissionais. A nossa equipa editorial irá verificar o seu órgão de comunicação social ou perfil e responderá em menos de 24 horas.',
      notice: '100% GRATUITO · APENAS IMPRENSA, COMUNICAÇÃO SOCIAL E CRIADORES VERIFICADOS · VALIDAÇÃO < 24H',
      fields: {
        nombreLabel: 'Nome completo *',
        nombrePlaceholder: 'Ex. Tiago Ferreira',
        emailLabel: 'E-mail profissional *',
        emailPlaceholder: 'redacao@oseuorgao.pt',
        medioLabel: 'Órgão de comunicação social ou Canal *',
        medioPlaceholder: 'Ex. Revista Viagens / @oseuperfil',
        tipoMedioLabel: 'Tipo de órgão de comunicação ou perfil *',
        tipoMedioPlaceholder: 'Selecione uma categoria',
        urlMedioLabel: 'URL do órgão de comunicação ou perfil social *',
        urlMedioPlaceholder: 'https://instagram.com/oseuperfil ou https://oseuorgao.pt',
        urlMedioHelp: 'Obrigatório para validar a sua atividade editorial antes da emissão do passe digital.',
        paisLabel: 'País de residência / audiência *',
        paisPlaceholder: 'Selecione o seu país',
        telefonoLabel: 'Telefone / WhatsApp (opcional)',
        telefonoPlaceholder: '+351 21 123 4567',
        observacionesLabel: 'Ângulo editorial / cobertura prevista em Madrid (opcional)',
        observacionesPlaceholder:
          'Indique brevemente os temas que acompanha, datas previstas de viagem ou proposta de reportagem.',
      },
      mediaTypes: [
        { value: 'Influencer / Creador de contenido', label: 'Influencer / Criador de conteúdo' },
        { value: 'Prensa Escrita / Digital', label: 'Imprensa Escrita / Digital' },
        { value: 'Televisión / Audiovisual', label: 'Televisão / Audiovisual' },
        { value: 'Radio / Podcast', label: 'Rádio / Podcast' },
        { value: 'Agencia de Noticias Internacional', label: 'Agência de Notícias Internacional' },
        { value: 'Fotoperiodista Independiente', label: 'Fotojornalista Independente' },
      ],
      countries: ['Portugal', 'Brasil', 'Espanha', 'Reino Unido', 'França', 'Outro'],
      submitLabel: 'Solicitar Passe de Imprensa Gratuito',
      submittingLabel: 'A enviar pedido...',
      privacyNote:
        'Ao submeter este formulário, aceita que a Noche Madrid Press analise o seu perfil profissional exclusivamente para verificação da sua acreditação.',
      validationRequiredError: 'Por favor, preencha todos os campos obrigatórios assinalados com *.',
      validationUrlError:
        'Por favor, introduza um URL válido que comece por https:// ou http:// (ex. https://instagram.com/oseuperfil).',
      genericError: 'Não foi possível submeter o pedido. Verifique os seus dados e tente novamente.',
      successTitle: 'Pedido recebido com sucesso!',
      successMessage:
        'Registámos o seu pedido de Passe de Imprensa Digital. A nossa equipa irá verificar o seu órgão de comunicação social ou perfil em menos de 24 horas.',
      successStepsTitle: 'Próximos passos',
      successSteps: [
        'Revisão editorial da ligação do seu órgão de comunicação social ou perfil social (< 24h úteis).',
        'Envio por e-mail da sua credencial digital com código QR e opção para Apple / Google Wallet.',
        'Ativação do acesso a dossiers de imprensa, exclusivos sob embargo e coberturas em Madrid.',
      ],
      successResetLabel: 'Enviar outro pedido',
    },
  },
};
