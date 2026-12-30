/**
 * Reescribe enlaces copiados del visor PDF del navegador
 * (`http://chrome-extension://<id>/https://origen/...pdf`) a la URL original.
 */
export function sanitizeCmsHtml(html: string | null | undefined): string {
  if (!html) return '';
  return html.replace(
    /(?:https?:\/\/)?chrome-extension:\/\/[a-z]+\/(https?:\/\/[^\s"'<>]+)/gi,
    '$1'
  );
}
