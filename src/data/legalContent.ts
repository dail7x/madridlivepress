import { controller, type LegalDocId, type LegalLocale } from '@/lib/legal';

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  table?: { headers: string[]; rows: string[][] };
}

export interface LegalDocument {
  title: string;
  description: string;
  updatedLabel: string;
  sections: LegalSection[];
}

const COOKIE_ROWS_ES: string[][] = [
  ['cc_cookie', 'nochemadridpress.com', 'Guarda la elección de cookies.', '6 meses', 'Técnica'],
  ['nmp_consent', 'nochemadridpress.com', 'Recuerda si aceptaste analítica y publicidad, para aplicar Consent Mode antes de cargar etiquetas.', '6 meses', 'Técnica'],
  ['mlp_press_session', 'nochemadridpress.com', 'Mantiene la sesión de un periodista ya acreditado.', '90 días', 'Técnica'],
  ['mlp_preview', 'nochemadridpress.com', 'Permite la vista previa editorial desde el gestor de contenidos.', '1 hora', 'Técnica'],
  ['sessionStorage nmp_click_ids', 'nochemadridpress.com', 'Conserva gclid, gbraid y wbraid de la URL durante la sesión para adjuntarlos a la solicitud del pase.', 'Sesión', 'Técnica'],
  ['_ga', 'nochemadridpress.com', 'Distingue visitantes en Google Analytics 4.', '2 años', 'Analítica'],
  ['_ga_V7VSQ450VX', 'nochemadridpress.com', 'Mantiene el estado de sesión de Google Analytics 4 (G-V7VSQ450VX).', '2 años', 'Analítica'],
  ['_clck', 'nochemadridpress.com', 'Identificador de Microsoft Clarity.', '1 año', 'Analítica'],
  ['_clsk', 'nochemadridpress.com', 'Agrupa páginas vistas de una misma visita en Microsoft Clarity.', '1 día', 'Analítica'],
  ['CLID', 'www.clarity.ms', 'Identifica la primera visita a Clarity.', '1 año', 'Analítica'],
  ['ANONCHK', 'c.clarity.ms', 'Indica si el identificador MUID se comparte con Clarity.', '10 minutos', 'Analítica'],
  ['MR', 'c.clarity.ms / c.bing.com', 'Cookie de Microsoft usada por Clarity.', '7 días', 'Analítica'],
  ['SM', 'c.clarity.ms', 'Sincroniza el identificador MUID entre dominios de Microsoft.', 'Sesión', 'Analítica'],
  ['MUID', 'clarity.ms / bing.com', 'Identificador de navegador de Microsoft.', '1 año', 'Analítica'],
  ['SRM_B', 'c.bing.com', 'Cookie de Microsoft asociada a Clarity/Bing.', '1 año', 'Analítica'],
  ['_gcl_au', 'nochemadridpress.com', 'Conversion Linker de Google Ads (AW-18646968626) para atribución de campañas.', '90 días', 'Publicitaria'],
  ['IDE', 'doubleclick.net', 'Publicidad y medición de Google Ads / DoubleClick.', '13 meses', 'Publicitaria'],
];

function cookieTable(headers: string[]): LegalSection['table'] {
  return { headers, rows: COOKIE_ROWS_ES };
}

const SOURCE_NOTE_ES = `Razón social, CIF, domicilio y correos tomados de ${controller.sources.legal}, ${controller.sources.contact} y ${controller.sources.home}. El domicilio de contacto publicado en la página de contacto es ${controller.addressContact}.`;

export const LEGAL_DOCUMENTS: Record<LegalLocale, Record<LegalDocId, LegalDocument>> = {
  es: {
    notice: {
      title: 'Aviso legal',
      description: 'Datos identificativos del titular de Noche Madrid Press, sala de prensa digital de la asociación Noche Madrid.',
      updatedLabel: 'Última actualización: 30 de diciembre de 2026',
      sections: [
        {
          heading: '1. Titular del sitio',
          paragraphs: [
            `Este sitio web, ${controller.pressSite}, es la sala de prensa digital de ${controller.shortName}, ${controller.legalName}. Noche Madrid es una asociación; no es una federación.`,
            `Titular: ${controller.legalName} (${controller.shortName}).`,
            `CIF: ${controller.cif}.`,
            `Domicilio: ${controller.addressLegal}.`,
            `Correo: ${controller.email}. Correo de protección de datos publicado por la asociación: ${controller.privacyEmail}.`,
            `Teléfono: ${controller.phone}.`,
            `Inscripción registral: ${controller.pending.registry}.`,
            SOURCE_NOTE_ES,
          ],
        },
        {
          heading: '2. Objeto',
          paragraphs: [
            'Noche Madrid Press publica notas de prensa, recursos para medios y el procedimiento de solicitud del pase de prensa o acreditación profesional. El acceso a la información pública no exige registro. La solicitud de acreditación sí exige facilitar datos profesionales.',
          ],
        },
        {
          heading: '3. Condiciones de uso',
          paragraphs: [
            'El uso de este sitio atribuye la condición de usuario e implica la lectura de este aviso, de la política de privacidad y de la política de cookies. El usuario se compromete a hacer un uso lícito de los contenidos y a no emplearlos para actividades ilícitas o lesivas de derechos de terceros.',
          ],
        },
        {
          heading: '4. Propiedad intelectual',
          paragraphs: [
            'Los textos, marcas, logotipos y demás contenidos de Noche Madrid Press pertenecen a la asociación o a sus licenciantes. Queda prohibida su reproducción, distribución o transformación sin autorización, salvo el uso periodístico habitual de las notas y materiales de prensa facilitados para cobertura informativa.',
          ],
        },
        {
          heading: '5. Responsabilidad',
          paragraphs: [
            'La asociación procura que la información publicada sea veraz y esté actualizada. No se responsabiliza de interrupciones técnicas ajenas ni de los contenidos de sitios de terceros enlazados.',
            `Alojamiento: ${controller.pending.hosting}.`,
          ],
        },
        {
          heading: '6. Legislación',
          paragraphs: [
            'Este aviso se rige por la legislación española. Para cualquier controversia serán competentes los juzgados y tribunales del domicilio del titular, sin perjuicio de los derechos que asistan a consumidores y usuarios cuando resulten aplicables.',
          ],
        },
      ],
    },
    privacy: {
      title: 'Política de privacidad',
      description: 'Información sobre el tratamiento de datos personales en Noche Madrid Press, incluido el formulario de solicitud del pase de prensa y acreditación.',
      updatedLabel: 'Última actualización: 30 de diciembre de 2026',
      sections: [
        {
          heading: '1. Responsable del tratamiento',
          paragraphs: [
            `Responsable: ${controller.legalName} (${controller.shortName}), asociación de empresarios del ocio nocturno de la Comunidad de Madrid.`,
            `CIF: ${controller.cif}. Domicilio: ${controller.addressLegal}.`,
            `Correo general: ${controller.email}. Correo para ejercer derechos: ${controller.privacyEmail}. Teléfono: ${controller.phone}.`,
            `Delegado de Protección de Datos: ${controller.pending.dpo}.`,
            SOURCE_NOTE_ES,
          ],
        },
        {
          heading: '2. Datos que tratamos',
          paragraphs: [
            'En la solicitud del pase de prensa o acreditación podemos tratar: nombre, correo electrónico, teléfono, medio o cabecera, URL del medio o perfil, cargo, país, tipo de medio, evento o cobertura prevista, observaciones, idioma del formulario y parámetros de campaña (utm_source, utm_medium, utm_campaign, utm_content, utm_term).',
            'Si llegas desde un anuncio, también podemos recibir el identificador del clic (gclid, gbraid o wbraid) para saber qué campaña originó la solicitud.',
            'Si aceptas cookies analíticas o publicitarias, Google y Microsoft pueden tratar datos de navegación, identificadores en línea y datos técnicos del dispositivo, según se detalla en la política de cookies.',
          ],
        },
        {
          heading: '3. Finalidades y bases jurídicas',
          list: [
            'Gestionar y verificar la solicitud de pase de prensa o acreditación: ejecución de medidas precontractuales a petición del interesado y, cuando marcas la casilla, tu consentimiento.',
            'Contactar contigo sobre el estado de la acreditación: la misma base que la solicitud.',
            'Medir campañas y el uso de la web con cookies analíticas o publicitarias: consentimiento, que puedes retirar en cualquier momento.',
            'Conservar el identificador del clic y los UTM junto a la solicitud para atribuir el origen de la campaña: interés legítimo en medir la eficacia de la comunicación de la asociación, limitado a esa finalidad.',
            'Cumplir obligaciones legales aplicables a la asociación.',
          ],
        },
        {
          heading: '4. Destinatarios',
          paragraphs: [
            'Los datos de la solicitud se almacenan en el gestor de contenidos Directus utilizado por Noche Madrid Press y pueden ser consultados por el personal autorizado de la asociación y de su gabinete de comunicación.',
            'Si aceptas las cookies correspondientes, Google (Analytics, Tag Manager y Ads) y Microsoft (Clarity) actúan como destinatarios o encargados según sus propias condiciones.',
            `Transferencias internacionales: ${controller.pending.transfer}. Google y Microsoft pueden tratar datos fuera del Espacio Económico Europeo.`,
            'No vendemos datos personales.',
          ],
        },
        {
          heading: '5. Conservación',
          paragraphs: [
            `Las solicitudes de acreditación se conservan ${controller.pending.retention}.`,
            'La elección de cookies se conserva hasta 6 meses o hasta que la cambies. Los identificadores de clic se conservan en el almacenamiento de sesión del navegador durante la visita.',
          ],
        },
        {
          heading: '6. Derechos',
          paragraphs: [
            `Puedes ejercer los derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a ${controller.privacyEmail} o por correo postal a ${controller.addressLegal}, acreditando tu identidad.`,
            'También puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).',
            'Si el tratamiento se basa en el consentimiento, puedes retirarlo sin afectar a la licitud del tratamiento previo.',
          ],
        },
        {
          heading: '7. Formulario del pase de prensa',
          paragraphs: [
            'El envío del formulario exige aceptar esta política. Los datos se usan exclusivamente para verificar el perfil profesional y gestionar la acreditación, salvo que hayas consentido otros tratamientos mediante cookies.',
            `Contacto de acreditaciones de la sala de prensa: ${controller.pressEmail}.`,
          ],
        },
      ],
    },
    cookies: {
      title: 'Política de cookies',
      description: 'Cookies y tecnologías similares utilizadas en Noche Madrid Press, con categorías, plazos y forma de retirar el consentimiento.',
      updatedLabel: 'Última actualización: 30 de diciembre de 2026',
      sections: [
        {
          heading: '1. Responsable',
          paragraphs: [
            `${controller.legalName} (${controller.shortName}), CIF ${controller.cif}, ${controller.addressLegal}. ${SOURCE_NOTE_ES}`,
          ],
        },
        {
          heading: '2. Qué son las cookies',
          paragraphs: [
            'Las cookies son pequeños archivos que el sitio o un tercero guarda en tu navegador. También usamos almacenamiento de sesión para el identificador del clic publicitario. Las cookies técnicas se usan porque son necesarias. Las analíticas y publicitarias solo se usan si las aceptas en el aviso de cookies.',
          ],
        },
        {
          heading: '3. Cómo pedimos el consentimiento',
          paragraphs: [
            'Al entrar verás un aviso con Aceptar, Rechazar y Configurar, con el mismo peso visual. Hasta que elijas, Google Consent Mode permanece en denegado y Microsoft Clarity no se carga. Puedes reabrir la configuración desde el enlace «Configurar cookies» del pie de página.',
          ],
        },
        {
          heading: '4. Cookies utilizadas',
          paragraphs: [
            'La tabla recoge las cookies observadas en nochemadridpress.com el 30 de diciembre de 2026 al cargar la página del pase de prensa, junto con las cookies técnicas propias de este sitio. Google Tag Manager (GTM-KGBNSFKJ) carga la etiqueta de Google Ads AW-18646968626. Google Analytics 4 usa el identificador G-V7VSQ450VX.',
          ],
          table: cookieTable(['Cookie', 'Dominio', 'Finalidad', 'Duración', 'Categoría']),
        },
        {
          heading: '5. Cómo retirar el consentimiento',
          paragraphs: [
            'Usa «Configurar cookies» en el pie, o borra las cookies desde tu navegador. Si rechazas o retiras la analítica o la publicidad, actualizamos Consent Mode a denegado y dejamos de cargar Clarity.',
          ],
        },
      ],
    },
  },
  en: {
    notice: {
      title: 'Legal notice',
      description: 'Identifying details of the owner of Noche Madrid Press, the digital press room of the Noche Madrid association.',
      updatedLabel: 'Last updated: 30 December 2026',
      sections: [
        {
          heading: '1. Site owner',
          paragraphs: [
            `This website, ${controller.pressSite}, is the digital press room of ${controller.shortName}, ${controller.legalName}. Noche Madrid is an association; it is not a federation.`,
            `Owner: ${controller.legalName} (${controller.shortName}).`,
            `Tax ID (CIF): ${controller.cif}.`,
            `Registered address: ${controller.addressLegal}.`,
            `Email: ${controller.email}. Data-protection email published by the association: ${controller.privacyEmail}.`,
            `Phone: ${controller.phone}.`,
            `Registry number: ${controller.pending.registry}.`,
            `Legal name, tax ID, address and emails are taken from ${controller.sources.legal}, ${controller.sources.contact} and ${controller.sources.home}.`,
          ],
        },
        {
          heading: '2. Purpose',
          paragraphs: [
            'Noche Madrid Press publishes press releases, media resources and the professional press-pass / accreditation request process. Public information can be read without registering. An accreditation request requires professional details.',
          ],
        },
        {
          heading: '3. Terms of use',
          paragraphs: [
            'Use of this site implies that you have read this notice, the privacy policy and the cookie policy. You agree to use the content lawfully.',
          ],
        },
        {
          heading: '4. Intellectual property',
          paragraphs: [
            'Texts, trademarks, logos and other content belong to the association or its licensors. Reproduction without authorisation is prohibited, except for ordinary journalistic use of press materials supplied for coverage.',
          ],
        },
        {
          heading: '5. Liability',
          paragraphs: [
            'The association aims to keep published information accurate. It is not liable for third-party outages or third-party sites.',
            `Hosting provider: ${controller.pending.hosting}.`,
          ],
        },
        {
          heading: '6. Governing law',
          paragraphs: [
            'This notice is governed by Spanish law. Courts of the owner’s domicile have jurisdiction, without prejudice to any mandatory consumer rights.',
          ],
        },
      ],
    },
    privacy: {
      title: 'Privacy policy',
      description: 'How Noche Madrid Press processes personal data, including the press-pass and accreditation request form.',
      updatedLabel: 'Last updated: 30 December 2026',
      sections: [
        {
          heading: '1. Controller',
          paragraphs: [
            `Controller: ${controller.legalName} (${controller.shortName}), the association of nightlife business owners in the Community of Madrid.`,
            `Tax ID (CIF): ${controller.cif}. Address: ${controller.addressLegal}.`,
            `General email: ${controller.email}. Email for data-subject rights: ${controller.privacyEmail}. Phone: ${controller.phone}.`,
            `Data Protection Officer: ${controller.pending.dpo}.`,
            `Source: ${controller.sources.legal}.`,
          ],
        },
        {
          heading: '2. Data we process',
          paragraphs: [
            'A press-pass or accreditation request may include: name, email, phone, outlet, outlet or profile URL, role, country, media type, event or planned coverage, notes, form language and campaign parameters (utm_source, utm_medium, utm_campaign, utm_content, utm_term).',
            'If you arrive from an ad, we may also receive the click identifier (gclid, gbraid or wbraid) so we can see which campaign produced the request.',
            'If you accept analytics or advertising cookies, Google and Microsoft may process browsing data, online identifiers and device data, as described in the cookie policy.',
          ],
        },
        {
          heading: '3. Purposes and legal bases',
          list: [
            'Managing and verifying the press-pass or accreditation request: steps prior to a possible collaboration at your request and, when you tick the box, your consent.',
            'Contacting you about the accreditation: the same basis as the request.',
            'Measuring campaigns and site use with analytics or advertising cookies: consent, which you may withdraw at any time.',
            'Keeping the click identifier and UTM values with the request to attribute campaign origin: legitimate interest in measuring the association’s communications, limited to that purpose.',
            'Complying with legal obligations applicable to the association.',
          ],
        },
        {
          heading: '4. Recipients',
          paragraphs: [
            'Request data are stored in the Directus content manager used by Noche Madrid Press and may be accessed by authorised staff of the association and its communications office.',
            'If you accept the relevant cookies, Google (Analytics, Tag Manager and Ads) and Microsoft (Clarity) receive data under their own terms.',
            `International transfers: ${controller.pending.transfer}. Google and Microsoft may process data outside the European Economic Area.`,
            'We do not sell personal data.',
          ],
        },
        {
          heading: '5. Retention',
          paragraphs: [
            `Accreditation requests are kept for ${controller.pending.retention}.`,
            'Your cookie choice is kept for up to 6 months or until you change it. Click identifiers stay in the browser session storage for the visit.',
          ],
        },
        {
          heading: '6. Rights',
          paragraphs: [
            `You may exercise access, rectification, erasure, objection, restriction and portability by writing to ${controller.privacyEmail} or by post to ${controller.addressLegal}, with proof of identity.`,
            'You may also lodge a complaint with the Spanish Data Protection Agency (www.aepd.es).',
            'Where processing is based on consent, you may withdraw it without affecting prior lawful processing.',
          ],
        },
        {
          heading: '7. Press-pass form',
          paragraphs: [
            'Submitting the form requires accepting this policy. Data are used to verify the professional profile and manage accreditation, unless you have consented to other processing through cookies.',
            `Press-room accreditation contact: ${controller.pressEmail}.`,
          ],
        },
      ],
    },
    cookies: {
      title: 'Cookie policy',
      description: 'Cookies and similar technologies used on Noche Madrid Press, including categories, retention and how to withdraw consent.',
      updatedLabel: 'Last updated: 30 December 2026',
      sections: [
        {
          heading: '1. Controller',
          paragraphs: [
            `${controller.legalName} (${controller.shortName}), CIF ${controller.cif}, ${controller.addressLegal}. Source: ${controller.sources.legal}.`,
          ],
        },
        {
          heading: '2. What cookies are',
          paragraphs: [
            'Cookies are small files stored by the site or a third party in your browser. We also use session storage for the advertising click identifier. Technical cookies are used because they are necessary. Analytics and advertising cookies are used only if you accept them.',
          ],
        },
        {
          heading: '3. How we ask for consent',
          paragraphs: [
            'On arrival you will see a notice with Accept, Reject and Configure, with equal visual weight. Until you choose, Google Consent Mode stays denied and Microsoft Clarity does not load. You can reopen the settings from “Configure cookies” in the footer.',
          ],
        },
        {
          heading: '4. Cookies used',
          paragraphs: [
            'The table lists cookies observed on nochemadridpress.com on 30 December 2026 when loading the press-pass page, plus this site’s own technical cookies. Google Tag Manager (GTM-KGBNSFKJ) loads the Google Ads tag AW-18646968626. Google Analytics 4 uses G-V7VSQ450VX.',
          ],
          table: cookieTable(['Cookie', 'Domain', 'Purpose', 'Duration', 'Category']),
        },
        {
          heading: '5. Withdrawing consent',
          paragraphs: [
            'Use “Configure cookies” in the footer, or delete cookies in your browser. If you reject or withdraw analytics or advertising, we update Consent Mode to denied and stop loading Clarity.',
          ],
        },
      ],
    },
  },
  it: {
    notice: {
      title: 'Note legali',
      description: 'Dati identificativi del titolare di Noche Madrid Press, sala stampa digitale dell’associazione Noche Madrid.',
      updatedLabel: 'Ultimo aggiornamento: 30 dicembre 2026',
      sections: [
        {
          heading: '1. Titolare del sito',
          paragraphs: [
            `Questo sito, ${controller.pressSite}, è la sala stampa digitale di ${controller.shortName}, ${controller.legalName}. Noche Madrid è un’associazione; non è una federazione.`,
            `Titolare: ${controller.legalName} (${controller.shortName}).`,
            `CIF: ${controller.cif}.`,
            `Sede: ${controller.addressLegal}.`,
            `Email: ${controller.email}. Email per la protezione dei dati pubblicata dall’associazione: ${controller.privacyEmail}.`,
            `Telefono: ${controller.phone}.`,
            `Numero di iscrizione al registro: ${controller.pending.registry}.`,
            `Ragione sociale, CIF, sede ed email tratti da ${controller.sources.legal}, ${controller.sources.contact} e ${controller.sources.home}.`,
          ],
        },
        {
          heading: '2. Oggetto',
          paragraphs: [
            'Noche Madrid Press pubblica comunicati, risorse per i media e la procedura di richiesta del pass stampa o accredito professionale.',
          ],
        },
        {
          heading: '3. Condizioni d’uso',
          paragraphs: [
            'L’uso del sito implica la lettura di queste note, dell’informativa privacy e dell’informativa cookie.',
          ],
        },
        {
          heading: '4. Proprietà intellettuale',
          paragraphs: [
            'Testi, marchi e loghi appartengono all’associazione o ai suoi licenzianti. È vietata la riproduzione non autorizzata, salvo l’uso giornalistico ordinario dei materiali stampa.',
          ],
        },
        {
          heading: '5. Responsabilità',
          paragraphs: [
            'L’associazione cura l’accuratezza delle informazioni pubblicate e non risponde di disservizi di terzi.',
            `Hosting: ${controller.pending.hosting}.`,
          ],
        },
        {
          heading: '6. Legge applicabile',
          paragraphs: ['Si applica la legge spagnola. Sono competenti i tribunali del domicilio del titolare, fatti salvi i diritti inderogabili dei consumatori.'],
        },
      ],
    },
    privacy: {
      title: 'Informativa privacy',
      description: 'Trattamento dei dati personali su Noche Madrid Press, compreso il modulo di richiesta del pass stampa e dell’accredito.',
      updatedLabel: 'Ultimo aggiornamento: 30 dicembre 2026',
      sections: [
        {
          heading: '1. Titolare del trattamento',
          paragraphs: [
            `Titolare: ${controller.legalName} (${controller.shortName}). CIF: ${controller.cif}. Sede: ${controller.addressLegal}.`,
            `Email: ${controller.email}. Email per i diritti: ${controller.privacyEmail}. Telefono: ${controller.phone}.`,
            `Responsabile della protezione dei dati: ${controller.pending.dpo}.`,
            `Fonte: ${controller.sources.legal}.`,
          ],
        },
        {
          heading: '2. Dati trattati',
          paragraphs: [
            'La richiesta di pass stampa o accredito può includere nome, email, telefono, testata, URL, ruolo, paese, tipo di media, evento, note, lingua del modulo e parametri di campagna.',
            'Se arrivi da un annuncio, possiamo ricevere l’identificativo del clic (gclid, gbraid o wbraid).',
            'Se accetti i cookie analitici o pubblicitari, Google e Microsoft possono trattare dati di navigazione come indicato nell’informativa cookie.',
          ],
        },
        {
          heading: '3. Finalità e basi giuridiche',
          list: [
            'Gestire e verificare la richiesta di accredito: misure precontrattuali e, con la casella, il consenso.',
            'Misurare campagne e uso del sito con cookie: consenso revocabile.',
            'Conservare gclid/gbraid/wbraid e gli UTM con la richiesta: interesse legittimo a misurare l’origine della campagna.',
            'Adempiere obblighi di legge.',
          ],
        },
        {
          heading: '4. Destinatari',
          paragraphs: [
            'I dati sono conservati in Directus e possono essere consultati dal personale autorizzato dell’associazione.',
            'Se accetti i cookie, Google e Microsoft ricevono dati secondo le proprie condizioni.',
            `Trasferimenti extra SEE: ${controller.pending.transfer}.`,
          ],
        },
        {
          heading: '5. Conservazione',
          paragraphs: [`Le richieste di accredito sono conservate per ${controller.pending.retention}.`],
        },
        {
          heading: '6. Diritti',
          paragraphs: [
            `Puoi esercitare accesso, rettifica, cancellazione, opposizione, limitazione e portabilità scrivendo a ${controller.privacyEmail} o a ${controller.addressLegal}.`,
            'Puoi reclamare all’Agenzia spagnola per la protezione dei dati (www.aepd.es).',
          ],
        },
        {
          heading: '7. Modulo del pass stampa',
          paragraphs: [
            'L’invio richiede l’accettazione di questa informativa. I dati servono a verificare il profilo professionale e gestire l’accredito.',
            `Contatto accrediti: ${controller.pressEmail}.`,
          ],
        },
      ],
    },
    cookies: {
      title: 'Informativa cookie',
      description: 'Cookie e tecnologie simili usati su Noche Madrid Press.',
      updatedLabel: 'Ultimo aggiornamento: 30 dicembre 2026',
      sections: [
        {
          heading: '1. Titolare',
          paragraphs: [`${controller.legalName} (${controller.shortName}), CIF ${controller.cif}, ${controller.addressLegal}.`],
        },
        {
          heading: '2. Cosa sono i cookie',
          paragraphs: [
            'I cookie tecnici sono necessari. Quelli analitici e pubblicitari si usano solo con il consenso. Usiamo anche la session storage per l’identificativo del clic.',
          ],
        },
        {
          heading: '3. Consenso',
          paragraphs: [
            'Il banner offre Accetta, Rifiuta e Configura con lo stesso peso visivo. Fino alla scelta, Consent Mode resta negato e Clarity non si carica.',
          ],
        },
        {
          heading: '4. Cookie utilizzati',
          paragraphs: [
            'La tabella elenca i cookie osservati il 30 dicembre 2026 sulla pagina del pass stampa e i cookie tecnici propri. GTM-KGBNSFKJ carica Google Ads AW-18646968626. GA4 usa G-V7VSQ450VX.',
          ],
          table: cookieTable(['Cookie', 'Dominio', 'Finalità', 'Durata', 'Categoria']),
        },
        {
          heading: '5. Revoca',
          paragraphs: ['Usa «Configura cookie» nel piè di pagina o cancella i cookie dal browser.'],
        },
      ],
    },
  },
  fr: {
    notice: {
      title: 'Mentions légales',
      description: 'Identité du titulaire de Noche Madrid Press, salle de presse numérique de l’association Noche Madrid.',
      updatedLabel: 'Dernière mise à jour : 30 décembre 2026',
      sections: [
        {
          heading: '1. Titulaire du site',
          paragraphs: [
            `Ce site, ${controller.pressSite}, est la salle de presse numérique de ${controller.shortName}, ${controller.legalName}. Noche Madrid est une association ; ce n’est pas une fédération.`,
            `Titulaire : ${controller.legalName} (${controller.shortName}).`,
            `CIF : ${controller.cif}.`,
            `Siège : ${controller.addressLegal}.`,
            `E-mail : ${controller.email}. E-mail protection des données publié par l’association : ${controller.privacyEmail}.`,
            `Téléphone : ${controller.phone}.`,
            `Numéro d’inscription au registre : ${controller.pending.registry}.`,
            `Raison sociale, CIF, siège et e-mails issus de ${controller.sources.legal}, ${controller.sources.contact} et ${controller.sources.home}.`,
          ],
        },
        {
          heading: '2. Objet',
          paragraphs: [
            'Noche Madrid Press publie des communiqués, des ressources médias et la procédure de demande de pass presse ou d’accréditation professionnelle.',
          ],
        },
        {
          heading: '3. Conditions d’utilisation',
          paragraphs: ['L’utilisation du site implique la lecture de ces mentions, de la politique de confidentialité et de la politique de cookies.'],
        },
        {
          heading: '4. Propriété intellectuelle',
          paragraphs: [
            'Les textes, marques et logos appartiennent à l’association ou à ses concédants. Toute reproduction non autorisée est interdite, hors usage journalistique habituel des dossiers de presse.',
          ],
        },
        {
          heading: '5. Responsabilité',
          paragraphs: [
            'L’association veille à l’exactitude des informations publiées et n’est pas responsable des sites tiers.',
            `Hébergement : ${controller.pending.hosting}.`,
          ],
        },
        {
          heading: '6. Droit applicable',
          paragraphs: ['Le droit espagnol s’applique. Les tribunaux du domicile du titulaire sont compétents, sans préjudice des droits impératifs des consommateurs.'],
        },
      ],
    },
    privacy: {
      title: 'Politique de confidentialité',
      description: 'Traitement des données personnelles sur Noche Madrid Press, y compris le formulaire de demande de pass presse et d’accréditation.',
      updatedLabel: 'Dernière mise à jour : 30 décembre 2026',
      sections: [
        {
          heading: '1. Responsable du traitement',
          paragraphs: [
            `Responsable : ${controller.legalName} (${controller.shortName}). CIF : ${controller.cif}. Siège : ${controller.addressLegal}.`,
            `E-mail : ${controller.email}. E-mail pour exercer vos droits : ${controller.privacyEmail}. Téléphone : ${controller.phone}.`,
            `Délégué à la protection des données : ${controller.pending.dpo}.`,
            `Source : ${controller.sources.legal}.`,
          ],
        },
        {
          heading: '2. Données traitées',
          paragraphs: [
            'La demande de pass presse ou d’accréditation peut inclure nom, e-mail, téléphone, média, URL, fonction, pays, type de média, événement, observations, langue du formulaire et paramètres de campagne.',
            'Si vous arrivez depuis une annonce, nous pouvons recevoir l’identifiant du clic (gclid, gbraid ou wbraid).',
            'Si vous acceptez les cookies analytiques ou publicitaires, Google et Microsoft peuvent traiter des données de navigation, comme indiqué dans la politique de cookies.',
          ],
        },
        {
          heading: '3. Finalités et bases juridiques',
          list: [
            'Gérer et vérifier la demande d’accréditation : mesures précontractuelles et, via la case, votre consentement.',
            'Mesurer les campagnes et l’usage du site par cookies : consentement révocable.',
            'Conserver gclid/gbraid/wbraid et les UTM avec la demande : intérêt légitime à mesurer l’origine de la campagne.',
            'Respecter les obligations légales.',
          ],
        },
        {
          heading: '4. Destinataires',
          paragraphs: [
            'Les données sont stockées dans Directus et accessibles au personnel autorisé de l’association.',
            'Si vous acceptez les cookies, Google et Microsoft reçoivent des données selon leurs conditions.',
            `Transferts hors EEE : ${controller.pending.transfer}.`,
          ],
        },
        {
          heading: '5. Conservation',
          paragraphs: [`Les demandes d’accréditation sont conservées ${controller.pending.retention}.`],
        },
        {
          heading: '6. Droits',
          paragraphs: [
            `Vous pouvez exercer l’accès, la rectification, l’effacement, l’opposition, la limitation et la portabilité en écrivant à ${controller.privacyEmail} ou à ${controller.addressLegal}.`,
            'Vous pouvez saisir l’Agence espagnole de protection des données (www.aepd.es).',
          ],
        },
        {
          heading: '7. Formulaire du pass presse',
          paragraphs: [
            'L’envoi exige d’accepter cette politique. Les données servent à vérifier le profil professionnel et à gérer l’accréditation.',
            `Contact accréditations : ${controller.pressEmail}.`,
          ],
        },
      ],
    },
    cookies: {
      title: 'Politique de cookies',
      description: 'Cookies et technologies similaires utilisés sur Noche Madrid Press.',
      updatedLabel: 'Dernière mise à jour : 30 décembre 2026',
      sections: [
        {
          heading: '1. Responsable',
          paragraphs: [`${controller.legalName} (${controller.shortName}), CIF ${controller.cif}, ${controller.addressLegal}.`],
        },
        {
          heading: '2. Définition',
          paragraphs: [
            'Les cookies techniques sont nécessaires. Les cookies analytiques et publicitaires ne sont utilisés qu’avec votre consentement. Le stockage de session conserve l’identifiant du clic publicitaire.',
          ],
        },
        {
          heading: '3. Consentement',
          paragraphs: [
            'Le bandeau propose Accepter, Refuser et Configurer avec le même poids visuel. Tant que vous n’avez pas choisi, le Consent Mode reste refusé et Clarity ne se charge pas.',
          ],
        },
        {
          heading: '4. Cookies utilisés',
          paragraphs: [
            'Le tableau reprend les cookies observés le 30 décembre 2026 sur la page du pass presse et les cookies techniques propres. GTM-KGBNSFKJ charge Google Ads AW-18646968626. GA4 utilise G-V7VSQ450VX.',
          ],
          table: cookieTable(['Cookie', 'Domaine', 'Finalité', 'Durée', 'Catégorie']),
        },
        {
          heading: '5. Retrait',
          paragraphs: ['Utilisez « Configurer les cookies » en pied de page ou supprimez les cookies dans votre navigateur.'],
        },
      ],
    },
  },
  de: {
    notice: {
      title: 'Impressum',
      description: 'Angaben zum Anbieter von Noche Madrid Press, der digitalen Pressestelle des Vereins Noche Madrid.',
      updatedLabel: 'Zuletzt aktualisiert: 30. Dezember 2026',
      sections: [
        {
          heading: '1. Anbieter',
          paragraphs: [
            `Diese Website, ${controller.pressSite}, ist die digitale Pressestelle von ${controller.shortName}, ${controller.legalName}. Noche Madrid ist ein Verein; sie ist keine Föderation.`,
            `Anbieter: ${controller.legalName} (${controller.shortName}).`,
            `CIF: ${controller.cif}.`,
            `Anschrift: ${controller.addressLegal}.`,
            `E-Mail: ${controller.email}. Vom Verein veröffentlichte Datenschutz-E-Mail: ${controller.privacyEmail}.`,
            `Telefon: ${controller.phone}.`,
            `Registernummer: ${controller.pending.registry}.`,
            `Name, CIF, Anschrift und E-Mails stammen von ${controller.sources.legal}, ${controller.sources.contact} und ${controller.sources.home}.`,
          ],
        },
        {
          heading: '2. Zweck',
          paragraphs: [
            'Noche Madrid Press veröffentlicht Pressemitteilungen, Medienmaterial und das Verfahren zur Beantragung des Presseausweises bzw. der Akkreditierung.',
          ],
        },
        {
          heading: '3. Nutzungsbedingungen',
          paragraphs: ['Die Nutzung der Website setzt die Kenntnis dieses Impressums, der Datenschutzerklärung und der Cookie-Richtlinie voraus.'],
        },
        {
          heading: '4. Urheberrecht',
          paragraphs: [
            'Texte, Marken und Logos gehören dem Verein oder seinen Lizenzgebern. Unerlaubte Vervielfältigung ist untersagt, außer der üblichen journalistischen Nutzung bereitgestellter Pressematerialien.',
          ],
        },
        {
          heading: '5. Haftung',
          paragraphs: [
            'Der Verein bemüht sich um zutreffende Informationen und haftet nicht für Websites Dritter.',
            `Hosting: ${controller.pending.hosting}.`,
          ],
        },
        {
          heading: '6. Anwendbares Recht',
          paragraphs: ['Es gilt spanisches Recht. Zuständig sind die Gerichte am Sitz des Anbieters, unbeschadet zwingender Verbraucherrechte.'],
        },
      ],
    },
    privacy: {
      title: 'Datenschutzerklärung',
      description: 'Verarbeitung personenbezogener Daten auf Noche Madrid Press, einschließlich des Formulars für Presseausweis und Akkreditierung.',
      updatedLabel: 'Zuletzt aktualisiert: 30. Dezember 2026',
      sections: [
        {
          heading: '1. Verantwortlicher',
          paragraphs: [
            `Verantwortlicher: ${controller.legalName} (${controller.shortName}). CIF: ${controller.cif}. Anschrift: ${controller.addressLegal}.`,
            `E-Mail: ${controller.email}. E-Mail für Betroffenenrechte: ${controller.privacyEmail}. Telefon: ${controller.phone}.`,
            `Datenschutzbeauftragter: ${controller.pending.dpo}.`,
            `Quelle: ${controller.sources.legal}.`,
          ],
        },
        {
          heading: '2. Verarbeitete Daten',
          paragraphs: [
            'Ein Antrag auf Presseausweis oder Akkreditierung kann Name, E-Mail, Telefon, Medium, URL, Funktion, Land, Medientyp, Veranstaltung, Hinweise, Formularsprache und Kampagnenparameter enthalten.',
            'Wenn Sie über eine Anzeige kommen, können wir die Klickkennung (gclid, gbraid oder wbraid) erhalten.',
            'Wenn Sie Analyse- oder Werbe-Cookies akzeptieren, können Google und Microsoft Nutzungsdaten gemäß der Cookie-Richtlinie verarbeiten.',
          ],
        },
        {
          heading: '3. Zwecke und Rechtsgrundlagen',
          list: [
            'Bearbeitung und Prüfung des Akkreditierungsantrags: vorvertragliche Maßnahmen und, über das Kontrollkästchen, Ihre Einwilligung.',
            'Messung von Kampagnen und Website-Nutzung per Cookie: widerrufliche Einwilligung.',
            'Speicherung von gclid/gbraid/wbraid und UTM mit dem Antrag: berechtigtes Interesse an der Kampagnenzuordnung.',
            'Erfüllung gesetzlicher Pflichten.',
          ],
        },
        {
          heading: '4. Empfänger',
          paragraphs: [
            'Die Daten werden in Directus gespeichert und können von befugtem Personal des Vereins eingesehen werden.',
            'Wenn Sie Cookies akzeptieren, erhalten Google und Microsoft Daten nach ihren eigenen Bedingungen.',
            `Übermittlungen außerhalb des EWR: ${controller.pending.transfer}.`,
          ],
        },
        {
          heading: '5. Speicherdauer',
          paragraphs: [`Akkreditierungsanträge werden ${controller.pending.retention} gespeichert.`],
        },
        {
          heading: '6. Rechte',
          paragraphs: [
            `Sie können Auskunft, Berichtigung, Löschung, Widerspruch, Einschränkung und Datenübertragbarkeit verlangen, per E-Mail an ${controller.privacyEmail} oder postalisch an ${controller.addressLegal}.`,
            'Sie können sich bei der spanischen Datenschutzbehörde beschweren (www.aepd.es).',
          ],
        },
        {
          heading: '7. Formular für den Presseausweis',
          paragraphs: [
            'Das Absenden setzt die Annahme dieser Erklärung voraus. Die Daten dienen der Prüfung des beruflichen Profils und der Akkreditierung.',
            `Kontakt Akkreditierung: ${controller.pressEmail}.`,
          ],
        },
      ],
    },
    cookies: {
      title: 'Cookie-Richtlinie',
      description: 'Cookies und ähnliche Technologien auf Noche Madrid Press.',
      updatedLabel: 'Zuletzt aktualisiert: 30. Dezember 2026',
      sections: [
        {
          heading: '1. Verantwortlicher',
          paragraphs: [`${controller.legalName} (${controller.shortName}), CIF ${controller.cif}, ${controller.addressLegal}.`],
        },
        {
          heading: '2. Was Cookies sind',
          paragraphs: [
            'Technische Cookies sind erforderlich. Analyse- und Werbe-Cookies werden nur mit Einwilligung gesetzt. Die Session Storage speichert die Klickkennung der Anzeige.',
          ],
        },
        {
          heading: '3. Einwilligung',
          paragraphs: [
            'Der Hinweis bietet Akzeptieren, Ablehnen und Konfigurieren mit gleichem visuellem Gewicht. Bis zur Wahl bleibt der Consent Mode auf abgelehnt und Clarity wird nicht geladen.',
          ],
        },
        {
          heading: '4. Verwendete Cookies',
          paragraphs: [
            'Die Tabelle listet Cookies, die am 30. Dezember 2026 auf der Presseausweis-Seite beobachtet wurden, sowie eigene technische Cookies. GTM-KGBNSFKJ lädt Google Ads AW-18646968626. GA4 verwendet G-V7VSQ450VX.',
          ],
          table: cookieTable(['Cookie', 'Domain', 'Zweck', 'Dauer', 'Kategorie']),
        },
        {
          heading: '5. Widerruf',
          paragraphs: ['Nutzen Sie „Cookies konfigurieren“ in der Fußzeile oder löschen Sie Cookies im Browser.'],
        },
      ],
    },
  },
  'pt-br': {
    notice: {
      title: 'Aviso legal',
      description: 'Dados identificativos do titular da Noche Madrid Press, sala de imprensa digital da associação Noche Madrid.',
      updatedLabel: 'Última atualização: 30 de dezembro de 2026',
      sections: [
        {
          heading: '1. Titular do site',
          paragraphs: [
            `Este site, ${controller.pressSite}, é a sala de imprensa digital de ${controller.shortName}, ${controller.legalName}. A Noche Madrid é uma associação; não é uma federação.`,
            `Titular: ${controller.legalName} (${controller.shortName}).`,
            `CIF: ${controller.cif}.`,
            `Endereço: ${controller.addressLegal}.`,
            `E-mail: ${controller.email}. E-mail de proteção de dados publicado pela associação: ${controller.privacyEmail}.`,
            `Telefone: ${controller.phone}.`,
            `Número de registro: ${controller.pending.registry}.`,
            `Razão social, CIF, endereço e e-mails obtidos de ${controller.sources.legal}, ${controller.sources.contact} e ${controller.sources.home}.`,
          ],
        },
        {
          heading: '2. Objeto',
          paragraphs: [
            'A Noche Madrid Press publica notas de imprensa, recursos para a mídia e o procedimento de solicitação do passe de imprensa ou credenciamento profissional.',
          ],
        },
        {
          heading: '3. Condições de uso',
          paragraphs: ['O uso deste site implica a leitura deste aviso, da política de privacidade e da política de cookies.'],
        },
        {
          heading: '4. Propriedade intelectual',
          paragraphs: [
            'Textos, marcas e logotipos pertencem à associação ou aos seus licenciadores. É proibida a reprodução não autorizada, salvo o uso jornalístico habitual dos materiais de imprensa.',
          ],
        },
        {
          heading: '5. Responsabilidade',
          paragraphs: [
            'A associação procura manter a informação publicada correta e não se responsabiliza por sites de terceiros.',
            `Hospedagem: ${controller.pending.hosting}.`,
          ],
        },
        {
          heading: '6. Legislação',
          paragraphs: ['Aplica-se a legislação espanhola. São competentes os tribunais do domicílio do titular, sem prejuízo de direitos imperativos do consumidor.'],
        },
      ],
    },
    privacy: {
      title: 'Política de privacidade',
      description: 'Tratamento de dados pessoais na Noche Madrid Press, incluindo o formulário de solicitação do passe de imprensa e credenciamento.',
      updatedLabel: 'Última atualização: 30 de dezembro de 2026',
      sections: [
        {
          heading: '1. Controlador',
          paragraphs: [
            `Controlador: ${controller.legalName} (${controller.shortName}). CIF: ${controller.cif}. Endereço: ${controller.addressLegal}.`,
            `E-mail: ${controller.email}. E-mail para exercer direitos: ${controller.privacyEmail}. Telefone: ${controller.phone}.`,
            `Encarregado de proteção de dados: ${controller.pending.dpo}.`,
            `Fonte: ${controller.sources.legal}.`,
          ],
        },
        {
          heading: '2. Dados tratados',
          paragraphs: [
            'O pedido de passe de imprensa ou credenciamento pode incluir nome, e-mail, telefone, veículo, URL, cargo, país, tipo de mídia, evento, observações, idioma do formulário e parâmetros de campanha.',
            'Se você chegar por um anúncio, também podemos receber o identificador do clique (gclid, gbraid ou wbraid).',
            'Se você aceitar cookies analíticos ou publicitários, Google e Microsoft podem tratar dados de navegação, conforme a política de cookies.',
          ],
        },
        {
          heading: '3. Finalidades e bases legais',
          list: [
            'Gerenciar e verificar o pedido de credenciamento: medidas pré-contratuais e, com a caixa, o seu consentimento.',
            'Medir campanhas e o uso do site com cookies: consentimento revogável.',
            'Conservar gclid/gbraid/wbraid e os UTM junto ao pedido: interesse legítimo em medir a origem da campanha.',
            'Cumprir obrigações legais.',
          ],
        },
        {
          heading: '4. Destinatários',
          paragraphs: [
            'Os dados ficam armazenados no Directus e podem ser consultados pela equipe autorizada da associação.',
            'Se você aceitar os cookies, Google e Microsoft recebem dados segundo suas próprias condições.',
            `Transferências internacionais: ${controller.pending.transfer}.`,
          ],
        },
        {
          heading: '5. Conservação',
          paragraphs: [`Os pedidos de credenciamento são conservados ${controller.pending.retention}.`],
        },
        {
          heading: '6. Direitos',
          paragraphs: [
            `Você pode exercer acesso, retificação, exclusão, oposição, limitação e portabilidade escrevendo para ${controller.privacyEmail} ou para ${controller.addressLegal}.`,
            'Também pode reclamar à Agência Espanhola de Proteção de Dados (www.aepd.es).',
          ],
        },
        {
          heading: '7. Formulário do passe de imprensa',
          paragraphs: [
            'O envio exige aceitar esta política. Os dados servem para verificar o perfil profissional e gerenciar o credenciamento.',
            `Contato de credenciamento: ${controller.pressEmail}.`,
          ],
        },
      ],
    },
    cookies: {
      title: 'Política de cookies',
      description: 'Cookies e tecnologias semelhantes usadas na Noche Madrid Press.',
      updatedLabel: 'Última atualização: 30 de dezembro de 2026',
      sections: [
        {
          heading: '1. Controlador',
          paragraphs: [`${controller.legalName} (${controller.shortName}), CIF ${controller.cif}, ${controller.addressLegal}.`],
        },
        {
          heading: '2. O que são cookies',
          paragraphs: [
            'Cookies técnicos são necessários. Cookies analíticos e publicitários só são usados com consentimento. O armazenamento de sessão conserva o identificador do clique do anúncio.',
          ],
        },
        {
          heading: '3. Consentimento',
          paragraphs: [
            'O aviso oferece Aceitar, Recusar e Configurar com o mesmo peso visual. Até você escolher, o Consent Mode permanece negado e o Clarity não é carregado.',
          ],
        },
        {
          heading: '4. Cookies utilizados',
          paragraphs: [
            'A tabela reúne os cookies observados em 30 de dezembro de 2026 na página do passe de imprensa e os cookies técnicos próprios. O GTM-KGBNSFKJ carrega o Google Ads AW-18646968626. O GA4 usa G-V7VSQ450VX.',
          ],
          table: cookieTable(['Cookie', 'Domínio', 'Finalidade', 'Duração', 'Categoria']),
        },
        {
          heading: '5. Revogação',
          paragraphs: ['Use “Configurar cookies” no rodapé ou apague os cookies no navegador.'],
        },
      ],
    },
  },
  'pt-pt': {
    notice: {
      title: 'Aviso legal',
      description: 'Dados identificativos do titular da Noche Madrid Press, sala de imprensa digital da associação Noche Madrid.',
      updatedLabel: 'Última atualização: 30 de dezembro de 2026',
      sections: [
        {
          heading: '1. Titular do sítio',
          paragraphs: [
            `Este sítio, ${controller.pressSite}, é a sala de imprensa digital de ${controller.shortName}, ${controller.legalName}. A Noche Madrid é uma associação; não é uma federação.`,
            `Titular: ${controller.legalName} (${controller.shortName}).`,
            `CIF: ${controller.cif}.`,
            `Morada: ${controller.addressLegal}.`,
            `E-mail: ${controller.email}. E-mail de proteção de dados publicado pela associação: ${controller.privacyEmail}.`,
            `Telefone: ${controller.phone}.`,
            `Número de registo: ${controller.pending.registry}.`,
            `Denominação, CIF, morada e e-mails obtidos de ${controller.sources.legal}, ${controller.sources.contact} e ${controller.sources.home}.`,
          ],
        },
        {
          heading: '2. Objeto',
          paragraphs: [
            'A Noche Madrid Press publica notas de imprensa, recursos para os média e o procedimento de pedido do passe de imprensa ou acreditação profissional.',
          ],
        },
        {
          heading: '3. Condições de utilização',
          paragraphs: ['A utilização deste sítio implica a leitura deste aviso, da política de privacidade e da política de cookies.'],
        },
        {
          heading: '4. Propriedade intelectual',
          paragraphs: [
            'Textos, marcas e logótipos pertencem à associação ou aos seus licenciantes. É proibida a reprodução não autorizada, salvo o uso jornalístico habitual dos materiais de imprensa.',
          ],
        },
        {
          heading: '5. Responsabilidade',
          paragraphs: [
            'A associação procura manter a informação publicada correta e não se responsabiliza por sítios de terceiros.',
            `Alojamento: ${controller.pending.hosting}.`,
          ],
        },
        {
          heading: '6. Legislação',
          paragraphs: ['Aplica-se a legislação espanhola. São competentes os tribunais do domicílio do titular, sem prejuízo de direitos imperativos do consumidor.'],
        },
      ],
    },
    privacy: {
      title: 'Política de privacidade',
      description: 'Tratamento de dados pessoais na Noche Madrid Press, incluindo o formulário de pedido do passe de imprensa e acreditação.',
      updatedLabel: 'Última atualização: 30 de dezembro de 2026',
      sections: [
        {
          heading: '1. Responsável pelo tratamento',
          paragraphs: [
            `Responsável: ${controller.legalName} (${controller.shortName}). CIF: ${controller.cif}. Morada: ${controller.addressLegal}.`,
            `E-mail: ${controller.email}. E-mail para exercer direitos: ${controller.privacyEmail}. Telefone: ${controller.phone}.`,
            `Encarregado da proteção de dados: ${controller.pending.dpo}.`,
            `Fonte: ${controller.sources.legal}.`,
          ],
        },
        {
          heading: '2. Dados tratados',
          paragraphs: [
            'O pedido de passe de imprensa ou acreditação pode incluir nome, e-mail, telefone, órgão de comunicação social, URL, cargo, país, tipo de meio, evento, observações, idioma do formulário e parâmetros de campanha.',
            'Se chegar através de um anúncio, também podemos receber o identificador do clique (gclid, gbraid ou wbraid).',
            'Se aceitar cookies analíticos ou publicitários, a Google e a Microsoft podem tratar dados de navegação, nos termos da política de cookies.',
          ],
        },
        {
          heading: '3. Finalidades e fundamentos',
          list: [
            'Gerir e verificar o pedido de acreditação: diligências pré-contratuais e, com a caixa, o seu consentimento.',
            'Medir campanhas e a utilização do sítio com cookies: consentimento revogável.',
            'Conservar gclid/gbraid/wbraid e os UTM junto do pedido: interesse legítimo em medir a origem da campanha.',
            'Cumprir obrigações legais.',
          ],
        },
        {
          heading: '4. Destinatários',
          paragraphs: [
            'Os dados ficam armazenados no Directus e podem ser consultados pela equipa autorizada da associação.',
            'Se aceitar os cookies, a Google e a Microsoft recebem dados segundo as respetivas condições.',
            `Transferências internacionais: ${controller.pending.transfer}.`,
          ],
        },
        {
          heading: '5. Conservação',
          paragraphs: [`Os pedidos de acreditação são conservados ${controller.pending.retention}.`],
        },
        {
          heading: '6. Direitos',
          paragraphs: [
            `Pode exercer o acesso, a retificação, o apagamento, a oposição, a limitação e a portabilidade escrevendo para ${controller.privacyEmail} ou para ${controller.addressLegal}.`,
            'Pode ainda apresentar reclamação à Agência Espanhola de Proteção de Dados (www.aepd.es).',
          ],
        },
        {
          heading: '7. Formulário do passe de imprensa',
          paragraphs: [
            'O envio exige a aceitação desta política. Os dados servem para verificar o perfil profissional e gerir a acreditação.',
            `Contacto de acreditação: ${controller.pressEmail}.`,
          ],
        },
      ],
    },
    cookies: {
      title: 'Política de cookies',
      description: 'Cookies e tecnologias semelhantes utilizadas na Noche Madrid Press.',
      updatedLabel: 'Última atualização: 30 de dezembro de 2026',
      sections: [
        {
          heading: '1. Responsável',
          paragraphs: [`${controller.legalName} (${controller.shortName}), CIF ${controller.cif}, ${controller.addressLegal}.`],
        },
        {
          heading: '2. O que são cookies',
          paragraphs: [
            'Os cookies técnicos são necessários. Os cookies analíticos e publicitários só são utilizados com consentimento. O armazenamento de sessão conserva o identificador do clique do anúncio.',
          ],
        },
        {
          heading: '3. Consentimento',
          paragraphs: [
            'O aviso oferece Aceitar, Recusar e Configurar com o mesmo peso visual. Até escolher, o Consent Mode permanece recusado e o Clarity não é carregado.',
          ],
        },
        {
          heading: '4. Cookies utilizados',
          paragraphs: [
            'A tabela reúne os cookies observados a 30 de dezembro de 2026 na página do passe de imprensa e os cookies técnicos próprios. O GTM-KGBNSFKJ carrega o Google Ads AW-18646968626. O GA4 utiliza G-V7VSQ450VX.',
          ],
          table: cookieTable(['Cookie', 'Domínio', 'Finalidade', 'Duração', 'Categoria']),
        },
        {
          heading: '5. Revogação',
          paragraphs: ['Utilize “Configurar cookies” no rodapé ou apague os cookies no navegador.'],
        },
      ],
    },
  },
};

export function getLegalDocument(locale: LegalLocale, doc: LegalDocId): LegalDocument {
  return LEGAL_DOCUMENTS[locale][doc];
}
