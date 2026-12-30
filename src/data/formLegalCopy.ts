import type { LegalLocale } from '@/lib/legal';
import { LEGAL_PATHS } from '@/lib/legal';

export interface FormLegalCopy {
  privacyLinkLabel: string;
  checkboxLabel: string;
  checkboxError: string;
  privacyHref: string;
}

const LABELS: Record<LegalLocale, Omit<FormLegalCopy, 'privacyHref'>> = {
  es: {
    privacyLinkLabel: 'Política de privacidad',
    checkboxLabel:
      'He leído y acepto la política de privacidad. Autorizo el tratamiento de mis datos para verificar y gestionar la solicitud de acreditación o pase de prensa.',
    checkboxError: 'Debes aceptar la política de privacidad para enviar la solicitud.',
  },
  en: {
    privacyLinkLabel: 'Privacy policy',
    checkboxLabel:
      'I have read and accept the privacy policy. I authorise the processing of my data to verify and manage this accreditation or press pass request.',
    checkboxError: 'You must accept the privacy policy to submit the request.',
  },
  it: {
    privacyLinkLabel: 'Informativa privacy',
    checkboxLabel:
      'Ho letto e accetto l’informativa privacy. Autorizzo il trattamento dei miei dati per verificare e gestire la richiesta di accredito o pass stampa.',
    checkboxError: 'Devi accettare l’informativa privacy per inviare la richiesta.',
  },
  fr: {
    privacyLinkLabel: 'Politique de confidentialité',
    checkboxLabel:
      'J’ai lu et j’accepte la politique de confidentialité. J’autorise le traitement de mes données pour vérifier et gérer cette demande d’accréditation ou de pass presse.',
    checkboxError: 'Vous devez accepter la politique de confidentialité pour envoyer la demande.',
  },
  de: {
    privacyLinkLabel: 'Datenschutzerklärung',
    checkboxLabel:
      'Ich habe die Datenschutzerklärung gelesen und akzeptiere sie. Ich willige in die Verarbeitung meiner Daten zur Prüfung und Bearbeitung dieses Akkreditierungs- oder Presseausweisantrags ein.',
    checkboxError: 'Sie müssen die Datenschutzerklärung akzeptieren, um den Antrag zu senden.',
  },
  'pt-br': {
    privacyLinkLabel: 'Política de privacidade',
    checkboxLabel:
      'Li e aceito a política de privacidade. Autorizo o tratamento dos meus dados para verificar e gerenciar o pedido de credenciamento ou passe de imprensa.',
    checkboxError: 'Você deve aceitar a política de privacidade para enviar o pedido.',
  },
  'pt-pt': {
    privacyLinkLabel: 'Política de privacidade',
    checkboxLabel:
      'Li e aceito a política de privacidade. Autorizo o tratamento dos meus dados para verificar e gerir o pedido de acreditação ou passe de imprensa.',
    checkboxError: 'Tem de aceitar a política de privacidade para enviar o pedido.',
  },
};

export function formLegalCopy(locale: LegalLocale): FormLegalCopy {
  return {
    ...LABELS[locale],
    privacyHref: LEGAL_PATHS[locale].privacy,
  };
}

export function pressPassLocaleToLegal(locale: string): LegalLocale {
  if (locale === 'en' || locale === 'it' || locale === 'fr' || locale === 'de') return locale;
  if (locale === 'pt-br') return 'pt-br';
  if (locale === 'pt-pt' || locale === 'pt') return 'pt-pt';
  return 'es';
}
