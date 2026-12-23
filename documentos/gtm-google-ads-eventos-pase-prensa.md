# Guía de Etiquetado GTM y Google Ads — Pase de Prensa Digital

Contenedor de Google Tag Manager activo en producción: **`GTM-KGBNSFKJ`**  
Landing principal actual: **`/latam/pase-prensa`** (`idioma`: `es-latam`)  
Componente responsable de los eventos: [`PressPassLanding.astro`](file:///Users/dailmarin/Developer/madridlivepress/src/components/press-pass/PressPassLanding.astro)

---

## 1. Eventos enviados al `dataLayer`

Todos los eventos se envían **en español**, tanto a `window.dataLayer` como mediante `window.gtag('event', ...)`.

| Evento (`event`) | Tipo | Cuándo se dispara | Parámetros en `dataLayer` |
| --- | --- | --- | --- |
| **`solicitud_pase_prensa`** | **Conversión principal** | Respuesta exitosa (`res.ok`) de `POST /api/acreditacion` | `categoria_evento`, `accion_evento`, `etiqueta_evento`, `idioma`, `tipo_medio`, `pais`, `fuente_campana`, `medio_campana`, `nombre_campana` |
| `clic_cta_pase_prensa` | Micro-conversión | Clic en el botón CTA del hero (`#solicitar-pase`) | `categoria_evento`, `accion_evento`, `etiqueta_evento` (`hero_cta_<idioma>`), `idioma` |
| `inicio_formulario_pase_prensa` | Micro-conversión | Primer `focusin` o `input` en cualquier campo del formulario (una sola vez por carga de página) | `categoria_evento`, `accion_evento`, `etiqueta_evento`, `idioma` |
| `error_formulario_pase_prensa` | Diagnóstico de embudo | Error de validación en cliente o error de API/red al enviar el formulario | `categoria_evento`, `accion_evento`, `etiqueta_evento`, `idioma`, `motivo_error` |

### Estructura exacta del evento de conversión principal (`solicitud_pase_prensa`)

```js
window.dataLayer.push({
  event: 'solicitud_pase_prensa',
  categoria_evento: 'pase_prensa_digital',
  accion_evento: 'solicitud_enviada',
  etiqueta_evento: 'es-latam',
  idioma: 'es-latam',
  tipo_medio: 'Influencer / Creador de contenido',
  pais: 'México',
  fuente_campana: 'google',     // o 'directo' si no hay utm_source
  medio_campana: 'cpc',         // o 'ninguno' si no hay utm_medium
  nombre_campana: 'latam_2026', // o 'ninguna' si no hay utm_campaign
});
```

---

## 2. Variables de Capa de Datos (Data Layer Variables) en GTM

En **`GTM-KGBNSFKJ` → Variables → Variables definidas por el usuario → Nueva → Variable de capa de datos (Versión 2)**, crear las siguientes variables:

| Nombre en GTM | Nombre de variable de capa de datos |
| --- | --- |
| `DLV - categoria_evento` | `categoria_evento` |
| `DLV - accion_evento` | `accion_evento` |
| `DLV - etiqueta_evento` | `etiqueta_evento` |
| `DLV - idioma` | `idioma` |
| `DLV - tipo_medio` | `tipo_medio` |
| `DLV - pais` | `pais` |
| `DLV - fuente_campana` | `fuente_campana` |
| `DLV - medio_campana` | `medio_campana` |
| `DLV - nombre_campana` | `nombre_campana` |

---

## 3. Activadores (*Triggers*) en GTM

En **`GTM-KGBNSFKJ` → Activadores → Nuevo → Evento personalizado**:

| Nombre del activador | Nombre del evento | Cuándo se activa |
| --- | --- | --- |
| `EV - solicitud_pase_prensa` | `solicitud_pase_prensa` | Todos los eventos personalizados |
| `EV - clic_cta_pase_prensa` | `clic_cta_pase_prensa` | Todos los eventos personalizados |
| `EV - inicio_formulario_pase_prensa` | `inicio_formulario_pase_prensa` | Todos los eventos personalizados |
| `EV - error_formulario_pase_prensa` | `error_formulario_pase_prensa` | Todos los eventos personalizados |

---

## 4. Etiquetas de GA4 en GTM

Crear una etiqueta de tipo **Google Analytics: Evento de GA4** para cada evento (o una sola por cada paso del embudo), usando el ID de medición de GA4 del proyecto:

1. **Conversión principal — `GA4 - solicitud_pase_prensa`**
   - **Nombre del evento**: `solicitud_pase_prensa`
   - **Activador**: `EV - solicitud_pase_prensa`
   - **Parámetros del evento**:
     - `categoria_evento`: `{{DLV - categoria_evento}}`
     - `accion_evento`: `{{DLV - accion_evento}}`
     - `etiqueta_evento`: `{{DLV - etiqueta_evento}}`
     - `idioma`: `{{DLV - idioma}}`
     - `tipo_medio`: `{{DLV - tipo_medio}}`
     - `pais`: `{{DLV - pais}}`
     - `fuente_campana`: `{{DLV - fuente_campana}}`
     - `medio_campana`: `{{DLV - medio_campana}}`
     - `nombre_campana`: `{{DLV - nombre_campana}}`
   - En **GA4 → Administrar → Eventos**, marcar **`solicitud_pase_prensa`** como **Evento clave (Key Event)**.

2. **Micro-conversiones opcionales (recomendadas para diagnóstico de embudo)**:
   - `GA4 - clic_cta_pase_prensa` → Activador: `EV - clic_cta_pase_prensa`
   - `GA4 - inicio_formulario_pase_prensa` → Activador: `EV - inicio_formulario_pase_prensa`
   - `GA4 - error_formulario_pase_prensa` → Activador: `EV - error_formulario_pase_prensa`

*(Recuerda registrar `idioma`, `tipo_medio`, `pais` y `nombre_campana` como Dimensiones personalizadas con ámbito de evento en GA4 para poder desglosar informes por país y tipo de medio).*

---

## 5. Etiqueta de Conversión de Google Ads en GTM

1. **En Google Ads**:
   - Ir a **Objetivos → Conversiones → Nueva acción de conversión → Sitio web**.
   - Crear una conversión manual llamada **`Solicitud Pase de Prensa Digital`** (categoría: *Enviar formulario de cliente potencial*).
   - Seleccionar **"Usar Google Tag Manager"** y copiar:
     - **ID de conversión** (`AW-XXXXXXXXX`)
     - **Etiqueta de conversión** (`XXXXXXXXXXXXXXXXXXX`)

2. **En GTM (`GTM-KGBNSFKJ`)**:
   - **Etiqueta 1 — Vinculación de conversiones (*Conversion Linker*)**:
     - Tipo: **Vinculación de conversiones**.
     - Activador: **Initialization - All Pages** (o **All Pages**).
   - **Etiqueta 2 — Conversión de Google Ads**:
     - Tipo: **Seguimiento de conversiones de Google Ads**.
     - **ID de conversión**: el valor numérico sin `AW-` (`XXXXXXXXX`).
     - **Etiqueta de conversión**: la etiqueta copiada de Google Ads.
     - **Activador**: `EV - solicitud_pase_prensa`.

> [!NOTE]
> Solo el evento `solicitud_pase_prensa` debe usarse como conversión **principal** en Google Ads para optimizar pujas (evita optimizar con `clic_cta_pase_prensa` o `inicio_formulario_pase_prensa`, que sirven únicamente para medir el embudo).

---

## 6. Verificación con GTM Preview (Tag Assistant)

1. En GTM (`GTM-KGBNSFKJ`), pulsar **Vista previa** e introducir:
   `https://nochemadridpress.com/latam/pase-prensa?utm_source=google&utm_medium=cpc&utm_campaign=latam_test`
2. Comprobar el disparo en orden:
   - Clic en **Solicitar Pase Digital** → aparece `clic_cta_pase_prensa`.
   - Clic/escritura en cualquier campo del formulario → aparece `inicio_formulario_pase_prensa` (una sola vez).
   - Envío con URL inválida → aparece `error_formulario_pase_prensa` con `motivo_error: "url_invalida"`.
   - Envío válido completo → aparece **`solicitud_pase_prensa`** con `fuente_campana: "google"`, `medio_campana: "cpc"` y `nombre_campana: "latam_test"`, y se disparan las etiquetas `GA4 - solicitud_pase_prensa` y Google Ads.
3. Pulsar **Enviar / Publicar** en GTM cuando la verificación sea correcta.
