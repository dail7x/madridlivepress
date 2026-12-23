#!/usr/bin/env python3
"""Generate Swiss-architectural Google Ads Display banners for Noche Madrid Press.

Authentic editorial campaign matching nochemadridpress.com:
  - Pure flat paper (#FFFFFF) & ink (#09090b) surfaces — zero gradients, zero glow
  - Sharp 0px rectangular corners — zero rounded pills
  - Signature Geist Black architectural wireframe stroke typography
  - Geist Mono metadata & crisp CTA blocks

Themes generated:
  - white (Paper): es-latam, en, it, fr, de (35 banners)
  - dark (Ink): es-latam, en (14 banners)
Sizes generated per theme & locale:
  1200x628, 1200x1200, 300x250, 336x280, 728x90, 300x600, 320x50
RDA Logos generated (both White & Dark):
  - public/ads/google-display/logos/nmp-logo-white-1200x1200.png
  - public/ads/google-display/logos/nmp-logo-white-1200x300.png
  - public/ads/google-display/logos/nmp-logo-dark-1200x1200.png
  - public/ads/google-display/logos/nmp-logo-dark-1200x300.png
Gallery generated:
  - public/ads/google-display/preview.html (100% self-contained base64 data URIs)
"""

from __future__ import annotations

import base64
import html
import subprocess
import tempfile
from pathlib import Path
from typing import Dict, List, Tuple

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
LOGO_SRC = ROOT / "documentos" / "logo-noche-madrid-press.jpeg"
LOGO_LIGHT_OUT = ROOT / "public" / "images" / "nmp-logo-light.png"
LOGO_DARK_OUT = ROOT / "public" / "images" / "nmp-logo-dark.png"
ADS_DIR = ROOT / "public" / "ads" / "google-display"
LOGOS_DIR = ADS_DIR / "logos"
PREVIEW_OUT = ADS_DIR / "preview.html"
CHROME_BIN = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

MAX_BYTES = 150 * 1024  # 150 KB Google Ads Display limit
VERMILION_RGB = (225, 29, 72)  # #E11D48
INK_RGB = (9, 9, 11)  # #09090b

THEMES: Dict[str, Dict[str, str]] = {
    "white": {
        "label": "Versión Blanca (Paper — Identidad Web)",
        "bg": "#FFFFFF",
        "bg_rgb": "255,255,255",
        "card_bg": "#FAFAFA",
        "ink": "#09090b",
        "ink_soft": "#27272a",
        "muted": "#52525b",
        "subtle": "#71717a",
        "border": "#e4e4e7",
        "border_strong": "#09090b",
        "wire": "#09090b",
        "cta_bg": "#09090b",
        "cta_fg": "#FFFFFF",
        "accent": "#E11D48",
        "qr_fg": "#09090b",
        "qr_border": "#e4e4e7",
    },
    "dark": {
        "label": "Versión Oscura (Ink — Editorial Nocturno)",
        "bg": "#09090b",
        "bg_rgb": "9,9,11",
        "card_bg": "#111113",
        "ink": "#FFFFFF",
        "ink_soft": "#e4e4e7",
        "muted": "#a1a1aa",
        "subtle": "#71717a",
        "border": "#27272a",
        "border_strong": "#52525b",
        "wire": "#FFFFFF",
        "cta_bg": "#FFFFFF",
        "cta_fg": "#09090b",
        "accent": "#E11D48",
        "qr_fg": "#09090b",
        "qr_border": "#27272a",
    },
}

LOCALES: Dict[str, Dict[str, str]] = {
    "es-latam": {
        "lang_label": "ES-LATAM",
        "eyebrow": "PASE DE PRENSA / 001",
        "eyebrow_short": "PRENSA VERIFICADA / 001",
        "eyebrow_micro": "PRENSA VERIFICADA",
        "badge": "GRATIS · PRENSA Y CREADORES VERIFICADOS",
        "wire_line": "PASE DE PRENSA",
        "wire_short": "PASE PRENSA",
        "solid_line": "DIGITAL MADRID",
        "solid_short": "MADRID 2026",
        "sub": "Press kits, exclusivas, estudios del sector y credencial QR / Wallet.",
        "sub_short": "Press kits, exclusivas y credencial QR.",
        "cta": "SOLICITAR PASE ↗",
        "cta_short": "SOLICITAR ↗",
        "pass_kicker": "CREDENCIAL DE PRENSA",
        "pass_status": "ACTIVO · 2026",
        "pass_id_label": "ID / REGISTRO",
        "pass_role": "MEDIO / CREADOR ACREDITADO",
        "pass_city": "MADRID · ES",
        "pass_wallet": "APPLE / GOOGLE WALLET",
        "features": "PRESS KITS · EXCLUSIVAS · ESTUDIOS · COBERTURA",
        "footer_meta": "NOCHEMADRIDPRESS.COM",
        "tagline": "ACREDITACIÓN EDITORIAL & SALA DE PRENSA",
    },
    "en": {
        "lang_label": "EN",
        "eyebrow": "PRESS PASS / 001",
        "eyebrow_short": "VERIFIED PRESS / 001",
        "eyebrow_micro": "VERIFIED PRESS",
        "badge": "FREE · VERIFIED PRESS & CREATORS",
        "wire_line": "PRESS PASS",
        "wire_short": "PRESS PASS",
        "solid_line": "DIGITAL MADRID",
        "solid_short": "MADRID 2026",
        "sub": "Press kits, exclusives, industry data & QR / Wallet credential.",
        "sub_short": "Press kits, exclusives & QR pass.",
        "cta": "REQUEST PASS ↗",
        "cta_short": "REQUEST ↗",
        "pass_kicker": "PRESS CREDENTIAL",
        "pass_status": "ACTIVE · 2026",
        "pass_id_label": "ID / RECORD",
        "pass_role": "ACCREDITED MEDIA / CREATOR",
        "pass_city": "MADRID · ES",
        "pass_wallet": "APPLE / GOOGLE WALLET",
        "features": "PRESS KITS · EXCLUSIVES · DATA · COVERAGE",
        "footer_meta": "NOCHEMADRIDPRESS.COM",
        "tagline": "EDITORIAL ACCREDITATION & PRESSROOM",
    },
    "it": {
        "lang_label": "IT",
        "eyebrow": "PASS STAMPA / 001",
        "eyebrow_short": "GRATIS · STAMPA VERIFICATA",
        "eyebrow_micro": "STAMPA VERIFICATA",
        "badge": "GRATIS · SOLO STAMPA E CREATOR VERIFICATI",
        "wire_line": "PASS STAMPA",
        "wire_short": "PASS STAMPA",
        "solid_line": "DIGITALE MADRID",
        "solid_short": "MADRID 2026",
        "sub": "Press kit, esclusive, studi di settore e credenziale QR / Wallet.",
        "sub_short": "Press kit, esclusive e pass QR.",
        "cta": "RICHIEDI PASS ↗",
        "cta_short": "RICHIEDI ↗",
        "pass_kicker": "CREDENZIALE STAMPA",
        "pass_status": "ATTIVO · 2026",
        "pass_id_label": "ID / REGISTRO",
        "pass_role": "MEDIA / CREATOR ACCREDITATO",
        "pass_city": "MADRID · ES",
        "pass_wallet": "APPLE / GOOGLE WALLET",
        "features": "PRESS KIT · ESCLUSIVE · STUDI · EVENTI",
        "footer_meta": "NOCHEMADRIDPRESS.COM",
        "tagline": "ACCREDITAMENTO EDITORIALE & SALA STAMPA",
    },
    "fr": {
        "lang_label": "FR",
        "eyebrow": "PASS PRESSE / 001",
        "eyebrow_short": "GRATUIT · PRESSE VÉRIFIÉE",
        "eyebrow_micro": "PRESSE VÉRIFIÉE",
        "badge": "GRATUIT · PRESSE ET CRÉATEURS VÉRIFIÉS",
        "wire_line": "PASS PRESSE",
        "wire_short": "PASS PRESSE",
        "solid_line": "DIGITAL MADRID",
        "solid_short": "MADRID 2026",
        "sub": "Dossiers presse, exclusivités, études et badge QR / Wallet.",
        "sub_short": "Dossiers presse, exclus et badge QR.",
        "cta": "DEMANDER PASS ↗",
        "cta_short": "DEMANDER ↗",
        "pass_kicker": "BADGE DE PRESSE",
        "pass_status": "ACTIF · 2026",
        "pass_id_label": "ID / DOSSIER",
        "pass_role": "MÉDIA / CRÉATEUR ACCRÉDITÉ",
        "pass_city": "MADRID · ES",
        "pass_wallet": "APPLE / GOOGLE WALLET",
        "features": "PRESS KITS · EXCLUSIVITÉS · ÉTUDES · COUVERTURE",
        "footer_meta": "NOCHEMADRIDPRESS.COM",
        "tagline": "ACCRÉDITATION ÉDITORIALE & SALLE DE PRESSE",
    },
    "de": {
        "lang_label": "DE",
        "eyebrow": "PRESSEAUSWEIS / 001",
        "eyebrow_short": "KOSTENLOS · PRESSE",
        "eyebrow_micro": "VERIFIZIERTE PRESSE",
        "badge": "KOSTENLOS · VERIFIZIERTE PRESSE & CREATOR",
        "wire_line": "PRESSEAUSWEIS",
        "wire_short": "PRESSEAUSWEIS",
        "solid_line": "DIGITAL MADRID",
        "solid_short": "MADRID 2026",
        "sub": "Pressemappen, Exklusives, Studien & QR / Wallet-Ausweis.",
        "sub_short": "Pressemappen, Exklusives & QR-Pass.",
        "cta": "PASS ANFORDERN ↗",
        "cta_short": "ANFORDERN ↗",
        "pass_kicker": "PRESSEAUSWEIS",
        "pass_status": "AKTIV · 2026",
        "pass_id_label": "ID / REGISTRIERUNG",
        "pass_role": "AKKREDITIERTE MEDIEN / CREATOR",
        "pass_city": "MADRID · ES",
        "pass_wallet": "APPLE / GOOGLE WALLET",
        "features": "PRESS KITS · EXKLUSIVES · STUDIEN · EVENTS",
        "footer_meta": "NOCHEMADRIDPRESS.COM",
        "tagline": "REDAKTIONELLE AKKREDITIERUNG & PRESSEBEREICH",
    },
}

THEME_LOCALES: Dict[str, Tuple[str, ...]] = {
    "white": ("es-latam", "en", "it", "fr", "de"),
    "dark": ("es-latam", "en"),
}

SIZES: List[Tuple[int, int, str]] = [
    (1200, 628, "RDA Landscape"),
    (1200, 1200, "RDA Square"),
    (300, 250, "Medium Rectangle"),
    (336, 280, "Large Rectangle"),
    (728, 90, "Leaderboard"),
    (300, 600, "Half Page"),
    (320, 50, "Mobile Leaderboard"),
]


def _extract_transparent_logo(mode: str, full_out: Path, mark_out: Path) -> Tuple[Path, Path]:
    """Convert official white-bg NMP JPEG into crisp transparent PNG.

    mode == 'light': black ink strokes (#09090b) + vermilion dot (#E11D48)
    mode == 'dark' : white ink strokes (#FFFFFF) + vermilion dot (#E11D48)
    """
    full_out.parent.mkdir(parents=True, exist_ok=True)
    mark_out.parent.mkdir(parents=True, exist_ok=True)

    stroke_rgb = INK_RGB if mode == "light" else (255, 255, 255)

    img = Image.open(LOGO_SRC).convert("RGB")
    w, h = img.size
    pixels = img.load()

    rgba = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out_px = rgba.load()

    for y in range(h):
        for x in range(w):
            r, g, b = pixels[x, y]
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            redness = r - max(g, b)

            # Transparent white paper background
            if lum > 246 and redness < 18:
                out_px[x, y] = (0, 0, 0, 0)
                continue

            # Signature vermilion dot
            if redness > 32:
                alpha = int(min(255, max(0, (redness - 20) * 2.25)))
                if alpha > 0:
                    out_px[x, y] = (*VERMILION_RGB, alpha)
                continue

            # Neutral dark strokes / wireframe letters / wordmark
            alpha = int(min(255, max(0, (242 - lum) * 1.5)))
            if alpha > 8:
                if alpha > 185:
                    alpha = 255
                out_px[x, y] = (*stroke_rgb, alpha)

    bbox = rgba.getbbox()
    if bbox:
        pad = int(min(w, h) * 0.02)
        crop_box = (
            max(0, bbox[0] - pad),
            max(0, bbox[1] - pad),
            min(w, bbox[2] + pad),
            min(h, bbox[3] + pad),
        )
        full_logo = rgba.crop(crop_box)
    else:
        full_logo = rgba

    full_logo.thumbnail((1000, 1000), Image.Resampling.LANCZOS)
    full_logo.save(full_out, format="PNG", optimize=True)

    # Extract square mark only (exclude bottom "NOCHE MADRID PRESS" wordmark)
    fw, fh = full_logo.size
    alpha_band = full_logo.split()[3]
    row_has_ink = []
    for y in range(fh):
        row = alpha_band.crop((0, y, fw, y + 1)).getdata()
        row_has_ink.append(any(a > 10 for a in row))

    y = fh - 1
    while y > 0 and not row_has_ink[y]:
        y -= 1
    while y > 0 and row_has_ink[y]:
        y -= 1
    split_y = y + 1
    mark_candidate = full_logo.crop((0, 0, fw, split_y))
    mb = mark_candidate.getbbox()
    if mb:
        pad = 2
        mark_logo = mark_candidate.crop((
            max(0, mb[0] - pad),
            max(0, mb[1] - pad),
            min(fw, mb[2] + pad),
            min(split_y, mb[3] + pad),
        ))
    else:
        mark_logo = mark_candidate
    mark_logo.save(mark_out, format="PNG", optimize=True)
    return full_out, mark_out


def build_logos() -> Dict[str, Tuple[Path, Path]]:
    """Build transparent light and dark logo + square mark pairs."""
    light_pair = _extract_transparent_logo("light", LOGO_LIGHT_OUT, LOGOS_DIR / "nmp-mark-light.png")
    dark_pair = _extract_transparent_logo("dark", LOGO_DARK_OUT, LOGOS_DIR / "nmp-mark-dark.png")
    return {"white": light_pair, "dark": dark_pair}


def file_to_data_uri(path: Path) -> str:
    ext = path.suffix.lower()
    mime = "image/jpeg" if ext in (".jpg", ".jpeg") else "image/png"
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{data}"


def qr_svg(size: int = 84, dark: str = "#09090b") -> str:
    """Deterministic sharp square inline SVG QR matrix (zero rounded corners)."""
    grid = [
        "111111101011001111111",
        "100000100100101000001",
        "101110101110101011101",
        "101110100011001011101",
        "101110101010101011101",
        "100000100110001000001",
        "111111101010101111111",
        "000000001101000000000",
        "101101110010110110101",
        "010010001101001001010",
        "111011101011101100111",
        "001100010100110110001",
        "101011101110101011101",
        "000000001001011000100",
        "111111101101101011011",
        "100000100110001010100",
        "101110101011101111101",
        "101110100100100010110",
        "101110101110101101001",
        "100000100011001010110",
        "111111101010101110101",
    ]
    n = len(grid)
    rects = []
    for r, row in enumerate(grid):
        for c, ch in enumerate(row):
            if ch == "1":
                rects.append(f'<rect x="{c}" y="{r}" width="1" height="1" fill="{dark}"/>')
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" '
        f'width="{size}" height="{size}" shape-rendering="crispEdges">'
        f'<rect width="{n}" height="{n}" fill="#ffffff"/>'
        f'{"".join(rects)}</svg>'
    )


GOOGLE_FONTS_LINK = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link href="https://fonts.googleapis.com/css2?'
    'family=Geist+Mono:wght@400;500;600;700&'
    'family=Geist:wght@400;500;600;700;800;900&'
    'family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">'
)


def base_css(w: int, h: int, t: Dict[str, str]) -> str:
    return f"""
* {{ box-sizing: border-box; margin: 0; padding: 0; border-radius: 0px !important; box-shadow: none !important; }}
html, body {{
  width: {w}px;
  height: {h}px;
  overflow: hidden;
  background: {t['bg']};
  color: {t['ink']};
  font-family: 'Inter', 'Geist', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}}
.canvas {{
  position: relative;
  width: {w}px;
  height: {h}px;
  overflow: hidden;
  background: {t['bg']};
  border: 1px solid {t['border']};
}}
.display {{
  font-family: 'Geist', 'Inter', sans-serif;
}}
.mono {{
  font-family: 'Geist Mono', ui-monospace, 'SF Mono', Menlo, Monaco, monospace;
}}
.wire {{
  font-family: 'Geist', 'Inter', sans-serif;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: -0.025em;
  line-height: 0.94;
  color: transparent;
  -webkit-text-stroke: 1.5px {t['wire']};
}}
.wire-sm {{
  font-family: 'Geist', 'Inter', sans-serif;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: -0.025em;
  line-height: 0.95;
  color: transparent;
  -webkit-text-stroke: 1.2px {t['wire']};
}}
.wire-xs {{
  font-family: 'Geist', 'Inter', sans-serif;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  line-height: 0.95;
  color: transparent;
  -webkit-text-stroke: 1px {t['wire']};
}}
.solid-title {{
  font-family: 'Geist', 'Inter', sans-serif;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: -0.03em;
  line-height: 0.95;
  color: {t['ink']};
}}
.vdot {{
  color: {t['accent']};
}}
.eyebrow {{
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: 'Geist Mono', monospace;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: {t['ink']};
  border-bottom: 2px solid {t['accent']};
  padding-bottom: 4px;
  white-space: nowrap;
}}
.sq-dot {{
  display: inline-block;
  background: {t['accent']};
  flex-shrink: 0;
}}
.hair-tag {{
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid {t['border_strong']};
  background: {t['bg']};
  color: {t['ink']};
  font-family: 'Geist Mono', monospace;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  white-space: nowrap;
}}
.cta {{
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: {t['cta_bg']};
  color: {t['cta_fg']};
  font-family: 'Geist Mono', monospace;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  border: 1px solid {t['cta_bg']};
}}
.pass-card {{
  background: {t['card_bg']};
  border: 1px solid {t['border_strong']};
  overflow: hidden;
}}
.qr-frame {{
  background: #FFFFFF;
  border: 1px solid {t['qr_border']};
  display: inline-flex;
  align-items: center;
  justify-content: center;
}}
.hair-rule {{
  background: {t['border']};
}}
"""


def wrap_html(w: int, h: int, theme: Dict[str, str], body: str, extra_css: str = "") -> str:
    return f"""<!doctype html>
<html>
<head>
<meta charset="utf-8">
{GOOGLE_FONTS_LINK}
<style>
{base_css(w, h, theme)}
{extra_css}
</style>
</head>
<body>
<div class="canvas">
  {body}
</div>
</body>
</html>"""


def render_banner_html(
    size: Tuple[int, int],
    theme_name: str,
    copy: Dict[str, str],
    logo_full_uri: str,
    logo_mark_uri: str,
) -> str:
    w, h = size
    t = THEMES[theme_name]
    eyebrow = html.escape(copy["eyebrow"])
    eyebrow_short = html.escape(copy["eyebrow_short"])
    eyebrow_micro = html.escape(copy["eyebrow_micro"])
    badge = html.escape(copy["badge"])
    wire_line = html.escape(copy["wire_line"])
    wire_short = html.escape(copy["wire_short"])
    solid_line = html.escape(copy["solid_line"])
    solid_short = html.escape(copy["solid_short"])
    sub = html.escape(copy["sub"])
    sub_short = html.escape(copy["sub_short"])
    cta = html.escape(copy["cta"])
    cta_short = html.escape(copy["cta_short"])
    pk = html.escape(copy["pass_kicker"])
    ps = html.escape(copy["pass_status"])
    pid_lbl = html.escape(copy["pass_id_label"])
    pr = html.escape(copy["pass_role"])
    pc = html.escape(copy["pass_city"])
    pw = html.escape(copy["pass_wallet"])
    ft = html.escape(copy["footer_meta"])
    feats = html.escape(copy["features"])

    if (w, h) == (1200, 628):
        if len(copy["wire_line"]) >= 13 and " " not in copy["wire_line"]:
            wire_px = "58px"
        elif len(copy["wire_line"]) > 11:
            wire_px = "62px"
        else:
            wire_px = "74px"
        solid_px = "50px" if len(copy["solid_line"]) > 14 else "52px"
        body = f"""
        <div class="top-strip mono">
          <div class="top-brand">
            <img src="{logo_mark_uri}" style="width:28px;height:28px;display:block;" alt="NMP"/>
            <span>NOCHE MADRID PRESS</span>
          </div>
          <div class="top-mid">{eyebrow}</div>
          <div class="top-right"><span class="sq-dot" style="width:6px;height:6px;"></span> {badge}</div>
        </div>

        <div class="main-grid">
          <div class="left-col">
            <div class="eyebrow" style="font-size:11px;margin-bottom:24px;">
              <span class="sq-dot" style="width:6px;height:6px;"></span>{eyebrow}
            </div>
            <div class="wire" style="font-size:{wire_px};margin-bottom:6px;white-space:nowrap;">{wire_line}</div>
            <div class="solid-title" style="font-size:{solid_px};margin-bottom:22px;white-space:nowrap;">{solid_line}<span class="vdot">.</span></div>
            <p class="sub">{sub}</p>
            <div class="cta-row">
              <div class="cta" style="font-size:14px;padding:15px 30px;">{cta}</div>
              <div class="mono" style="font-size:10.5px;letter-spacing:0.12em;color:{t['muted']};">{pw}</div>
            </div>
          </div>

          <div class="right-col">
            <div class="pass-card card-lg">
              <div class="card-bar mono">
                <span style="display:inline-flex;align-items:center;gap:8px;font-weight:700;color:{t['ink']};">
                  <span class="sq-dot" style="width:6px;height:6px;"></span>{pk}
                </span>
                <span style="color:{t['accent']};font-weight:700;">{ps}</span>
              </div>
              <div class="card-body">
                <div class="qr-frame" style="padding:8px;">{qr_svg(122, t['qr_fg'])}</div>
                <div class="card-meta">
                  <img src="{logo_mark_uri}" style="width:38px;height:38px;display:block;margin-bottom:14px;" alt="NMP"/>
                  <div class="mono" style="font-size:9.5px;color:{t['subtle']};letter-spacing:0.14em;">{pid_lbl}</div>
                  <div class="mono" style="font-size:17px;color:{t['ink']};font-weight:700;letter-spacing:0.06em;margin-top:3px;">NMP-2026-MAD</div>
                  <div class="hair-rule" style="height:1px;margin:12px 0;"></div>
                  <div class="mono" style="font-size:9.5px;color:{t['ink_soft']};letter-spacing:0.08em;line-height:1.45;">{pr}</div>
                  <div class="mono" style="font-size:9.5px;color:{t['subtle']};letter-spacing:0.12em;margin-top:5px;">{pc}</div>
                </div>
              </div>
              <div class="card-foot mono">
                <span>DIGITAL WALLET</span>
                <span>{ft}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="bottom-strip mono">
          <span>{ft} · {pc}</span>
          <span>{feats}</span>
        </div>
        """
        extra = f"""
        .top-strip {{
          height: 52px; padding: 0 56px;
          border-bottom: 1px solid {t['border']};
          display: flex; align-items: center; justify-content: space-between;
          font-size: 10.5px; letter-spacing: 0.14em; color: {t['muted']};
        }}
        .top-brand {{
          display: flex; align-items: center; gap: 12px;
          font-family: 'Geist', sans-serif; font-weight: 800; font-size: 12px;
          letter-spacing: 0.16em; color: {t['ink']};
        }}
        .top-mid {{ color: {t['subtle']}; font-size: 10px; }}
        .top-right {{ display: flex; align-items: center; gap: 8px; color: {t['ink']}; font-weight: 600; font-size: 10px; }}
        .main-grid {{
          height: 530px; display: flex; align-items: stretch;
        }}
        .left-col {{
          flex: 1.24; padding: 52px 48px 44px 56px;
          display: flex; flex-direction: column; justify-content: center; align-items: flex-start;
          border-right: 1px solid {t['border']};
        }}
        .right-col {{
          flex: 0.92; padding: 36px 56px 36px 48px;
          display: flex; align-items: center; justify-content: center;
        }}
        .sub {{
          font-size: 19px; line-height: 1.44; color: {t['muted']};
          max-width: 520px; margin-bottom: 34px; font-weight: 400;
        }}
        .cta-row {{ display: flex; align-items: center; gap: 22px; }}
        .card-lg {{ width: 100%; }}
        .card-bar {{
          padding: 13px 20px; border-bottom: 1px solid {t['border_strong']};
          display: flex; justify-content: space-between; align-items: center;
          font-size: 10px; letter-spacing: 0.12em; background: {t['bg']};
        }}
        .card-body {{
          padding: 26px 22px; display: flex; align-items: center; gap: 22px;
        }}
        .card-meta {{ flex: 1; min-width: 0; }}
        .card-foot {{
          padding: 11px 20px; border-top: 1px solid {t['border']};
          display: flex; justify-content: space-between;
          font-size: 9.5px; letter-spacing: 0.12em; color: {t['subtle']};
          background: {t['bg']};
        }}
        .bottom-strip {{
          height: 44px; padding: 0 56px;
          border-top: 1px solid {t['border']};
          display: flex; align-items: center; justify-content: space-between;
          font-size: 10px; letter-spacing: 0.14em; color: {t['subtle']};
        }}
        """
        return wrap_html(w, h, t, body, extra)

    if (w, h) == (1200, 1200):
        if len(copy["wire_line"]) >= 13 and " " not in copy["wire_line"]:
            wire_px = "92px"
        elif len(copy["wire_line"]) > 11:
            wire_px = "98px"
        else:
            wire_px = "118px"
        body = f"""
        <div class="sq-top mono">
          <div style="display:flex;align-items:center;gap:14px;">
            <span class="sq-dot" style="width:8px;height:8px;"></span>
            <span style="color:{t['ink']};font-weight:700;">{eyebrow}</span>
          </div>
          <span style="color:{t['subtle']};">{badge}</span>
        </div>

        <div class="sq-body">
          <img src="{logo_full_uri}" class="sq-logo" alt="Noche Madrid Press"/>

          <div class="sq-titles">
            <div class="wire" style="font-size:{wire_px};margin-bottom:10px;white-space:nowrap;">{wire_line}</div>
            <div class="solid-title" style="font-size:74px;margin-bottom:22px;white-space:nowrap;">{solid_line}<span class="vdot">.</span></div>
            <p class="sq-sub">{sub}</p>
          </div>

          <div class="pass-card sq-card">
            <div class="sq-card-bar mono">
              <span style="display:inline-flex;align-items:center;gap:10px;font-weight:700;color:{t['ink']};">
                <span class="sq-dot" style="width:8px;height:8px;"></span>{pk}
              </span>
              <span style="color:{t['accent']};font-weight:700;">{ps}</span>
            </div>
            <div class="sq-card-mid">
              <div class="qr-frame" style="padding:12px;">{qr_svg(166, t['qr_fg'])}</div>
              <div style="flex:1;text-align:left;">
                <img src="{logo_mark_uri}" style="width:52px;height:52px;display:block;margin-bottom:16px;" alt="NMP"/>
                <div class="mono" style="font-size:12px;color:{t['subtle']};letter-spacing:0.14em;">{pid_lbl}</div>
                <div class="mono" style="font-size:30px;color:{t['ink']};font-weight:700;letter-spacing:0.06em;margin-top:4px;">NMP-2026-MAD</div>
                <div class="hair-rule" style="height:1px;margin:18px 0;"></div>
                <div class="mono" style="font-size:12.5px;color:{t['ink_soft']};letter-spacing:0.09em;">{pr}</div>
                <div class="mono" style="font-size:12px;color:{t['subtle']};letter-spacing:0.12em;margin-top:8px;">{pw} · {pc}</div>
              </div>
            </div>
          </div>

          <div class="sq-cta-wrap">
            <div class="cta" style="font-size:20px;padding:22px 54px;">{cta}</div>
          </div>
        </div>

        <div class="sq-foot mono">
          <span>{ft}</span>
          <span>{feats}</span>
        </div>
        """
        extra = f"""
        .sq-top {{
          height: 64px; padding: 0 64px;
          border-bottom: 1px solid {t['border']};
          display: flex; align-items: center; justify-content: space-between;
          font-size: 13px; letter-spacing: 0.14em;
        }}
        .sq-body {{
          height: 1072px; padding: 56px 72px 48px;
          display: flex; flex-direction: column; justify-content: space-between; align-items: center;
          text-align: center;
        }}
        .sq-logo {{ width: 150px; height: auto; display: block; }}
        .sq-titles {{ width: 100%; }}
        .sq-sub {{ font-size: 25px; line-height: 1.4; color: {t['muted']}; max-width: 820px; margin: 0 auto; }}
        .sq-card {{ width: 820px; }}
        .sq-card-bar {{
          padding: 16px 28px; border-bottom: 1px solid {t['border_strong']};
          display: flex; justify-content: space-between; align-items: center;
          font-size: 13px; letter-spacing: 0.14em; background: {t['bg']};
        }}
        .sq-card-mid {{
          padding: 34px 36px; display: flex; align-items: center; gap: 38px;
        }}
        .sq-cta-wrap {{ display: flex; justify-content: center; }}
        .sq-foot {{
          height: 62px; padding: 0 64px;
          border-top: 1px solid {t['border']};
          display: flex; align-items: center; justify-content: space-between;
          font-size: 12px; letter-spacing: 0.14em; color: {t['subtle']};
        }}
        """
        return wrap_html(w, h, t, body, extra)

    if (w, h) in ((300, 250), (336, 280)):
        is_lg = w == 336
        pad = "14px 16px" if is_lg else "12px 14px"
        logo_sz = 26 if is_lg else 22
        wire_sz = "22px" if is_lg else "19px"
        if len(copy["wire_short"]) >= 12:
            wire_sz = "17px" if is_lg else "15px"
        elif len(copy["wire_short"]) > 11:
            wire_sz = "20px" if is_lg else "17px"
        solid_sz = "17px" if is_lg else "15px"
        sub_sz = "11px" if is_lg else "10px"
        qr_sz = 54 if is_lg else 46
        body = f"""
        <div class="mr-top mono">
          <div style="display:flex;align-items:center;gap:7px;">
            <img src="{logo_mark_uri}" style="width:{logo_sz}px;height:{logo_sz}px;display:block;" alt="NMP"/>
            <span style="font-size:{'8px' if is_lg else '7px'};font-weight:700;letter-spacing:0.1em;color:{t['ink']};">{eyebrow_short}</span>
          </div>
          <span class="sq-dot" style="width:5px;height:5px;"></span>
        </div>

        <div class="mr-mid">
          <div class="mr-copy">
            <div class="wire-sm" style="font-size:{wire_sz};margin-bottom:3px;white-space:nowrap;">{wire_short}</div>
            <div class="solid-title" style="font-size:{solid_sz};margin-bottom:7px;white-space:nowrap;">{solid_short}<span class="vdot">.</span></div>
            <p class="mr-sub">{sub_short}</p>
          </div>
          <div class="pass-card mr-card">
            <div class="qr-frame" style="padding:3px;border-color:{t['border']};">{qr_svg(qr_sz, t['qr_fg'])}</div>
            <div class="mono" style="font-size:6px;letter-spacing:0.08em;color:{t['muted']};margin-top:4px;font-weight:700;">NMP-2026</div>
          </div>
        </div>

        <div class="mr-foot">
          <div class="cta" style="font-size:{'10.5px' if is_lg else '9.5px'};padding:{'9px 14px' if is_lg else '8px 12px'};width:100%;">{cta}</div>
        </div>
        """
        extra = f"""
        .mr-top {{
          padding: {'11px 16px' if is_lg else '9px 14px'};
          border-bottom: 1px solid {t['border']};
          display: flex; align-items: center; justify-content: space-between;
        }}
        .mr-mid {{
          flex: 1; padding: {pad};
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
        }}
        .canvas {{ display: flex; flex-direction: column; }}
        .mr-copy {{ flex: 1; min-width: 0; }}
        .mr-sub {{ font-size: {sub_sz}; line-height: 1.32; color: {t['muted']}; }}
        .mr-card {{ padding: 6px 6px 5px; text-align: center; flex-shrink: 0; }}
        .mr-foot {{
          padding: {'0 16px 14px' if is_lg else '0 14px 12px'};
        }}
        """
        return wrap_html(w, h, t, body, extra)

    if (w, h) == (300, 600):
        if len(copy["wire_line"]) >= 13 and " " not in copy["wire_line"]:
            wire_px = "27px"
        elif len(copy["wire_line"]) > 11:
            wire_px = "30px"
        else:
            wire_px = "36px"
        body = f"""
        <div class="hp-top mono">
          <span style="display:inline-flex;align-items:center;gap:6px;color:{t['ink']};font-weight:700;">
            <span class="sq-dot" style="width:5px;height:5px;"></span>{eyebrow_short}
          </span>
          <span style="color:{t['subtle']};">2026</span>
        </div>

        <div class="hp-body">
          <img src="{logo_full_uri}" class="hp-logo" alt="Noche Madrid Press"/>

          <div class="hp-titles">
            <div class="wire-sm" style="font-size:{wire_px};margin-bottom:5px;white-space:nowrap;">{wire_line}</div>
            <div class="solid-title" style="font-size:24px;margin-bottom:12px;white-space:nowrap;">{solid_line}<span class="vdot">.</span></div>
            <p class="hp-sub">{sub}</p>
          </div>

          <div class="pass-card hp-card">
            <div class="hp-card-bar mono">
              <span style="font-weight:700;color:{t['ink']};">PASS</span>
              <span style="color:{t['accent']};font-weight:700;">{ps}</span>
            </div>
            <div style="display:flex;justify-content:center;padding:16px 0 12px;">
              <div class="qr-frame" style="padding:6px;">{qr_svg(108, t['qr_fg'])}</div>
            </div>
            <div class="mono" style="font-size:11.5px;font-weight:700;color:{t['ink']};letter-spacing:0.08em;text-align:center;">NMP-2026-MAD</div>
            <div class="mono" style="font-size:7.5px;color:{t['subtle']};letter-spacing:0.1em;text-align:center;margin:4px 0 12px;">{pw}</div>
          </div>

          <div class="cta" style="font-size:11.5px;padding:13px 16px;width:100%;">{cta}</div>
        </div>

        <div class="hp-foot mono">
          <span>{ft}</span>
          <span>{pc}</span>
        </div>
        """
        extra = f"""
        .canvas {{ display: flex; flex-direction: column; }}
        .hp-top {{
          height: 36px; padding: 0 18px;
          border-bottom: 1px solid {t['border']};
          display: flex; align-items: center; justify-content: space-between;
          font-size: 8px; letter-spacing: 0.11em;
        }}
        .hp-body {{
          flex: 1; padding: 26px 20px 22px;
          display: flex; flex-direction: column; justify-content: space-between; align-items: center;
          text-align: center;
        }}
        .hp-logo {{ width: 76px; height: auto; display: block; }}
        .hp-titles {{ width: 100%; }}
        .hp-sub {{ font-size: 12.5px; line-height: 1.4; color: {t['muted']}; padding: 0 2px; }}
        .hp-card {{ width: 100%; }}
        .hp-card-bar {{
          padding: 8px 12px; border-bottom: 1px solid {t['border_strong']};
          display: flex; justify-content: space-between;
          font-size: 7.5px; letter-spacing: 0.12em; background: {t['bg']};
        }}
        .hp-foot {{
          height: 34px; padding: 0 18px;
          border-top: 1px solid {t['border']};
          display: flex; align-items: center; justify-content: space-between;
          font-size: 7.5px; letter-spacing: 0.1em; color: {t['subtle']};
        }}
        """
        return wrap_html(w, h, t, body, extra)

    if (w, h) == (728, 90):
        title_total = len(copy["wire_line"]) + len(copy["solid_line"])
        if title_total >= 27:
            lb_wire_px, lb_solid_px = "16.5px", "15px"
        elif title_total >= 25:
            lb_wire_px, lb_solid_px = "19px", "17px"
        else:
            lb_wire_px, lb_solid_px = "21px", "19px"
        body = f"""
        <div class="lb-wrap">
          <div class="lb-left">
            <img src="{logo_mark_uri}" class="lb-logo" alt="NMP"/>
            <div class="lb-vdiv"></div>
            <div class="lb-copy">
              <div class="lb-eyebrow mono">
                <span class="sq-dot" style="width:4px;height:4px;"></span>{eyebrow}
              </div>
              <div class="lb-title-row">
                <span class="wire-sm" style="font-size:{lb_wire_px};">{wire_line}</span>
                <span class="solid-title" style="font-size:{lb_solid_px};">{solid_line}<span class="vdot">.</span></span>
              </div>
              <div class="lb-sub">{sub_short}</div>
            </div>
          </div>
          <div class="lb-right">
            <div class="pass-card lb-card">
              <div class="qr-frame" style="padding:2px;border-color:{t['border']};">{qr_svg(44, t['qr_fg'])}</div>
              <div class="mono" style="line-height:1.25;">
                <div style="font-size:7.5px;font-weight:700;color:{t['ink']};letter-spacing:0.08em;">QR / WALLET</div>
                <div style="font-size:6.5px;color:{t['subtle']};letter-spacing:0.06em;margin-top:2px;">NMP-2026</div>
                <div style="font-size:6.5px;color:{t['accent']};font-weight:700;letter-spacing:0.06em;margin-top:2px;">{ps}</div>
              </div>
            </div>
            <div class="cta" style="font-size:10px;padding:12px 16px;">{cta_short}</div>
          </div>
        </div>
        """
        extra = f"""
        .lb-wrap {{
          height: 100%; padding: 0 16px;
          display: flex; align-items: center; justify-content: space-between; gap: 14px;
        }}
        .lb-left {{ display: flex; align-items: center; gap: 12px; min-width: 0; flex: 1; }}
        .lb-logo {{ width: 44px; height: 44px; flex-shrink: 0; display: block; }}
        .lb-vdiv {{ width: 1px; height: 48px; background: {t['border']}; flex-shrink: 0; }}
        .lb-copy {{ min-width: 0; }}
        .lb-eyebrow {{
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 7.5px; font-weight: 700; letter-spacing: 0.12em; color: {t['muted']};
          margin-bottom: 4px; white-space: nowrap;
        }}
        .lb-title-row {{ display: flex; align-items: baseline; gap: 8px; white-space: nowrap; line-height: 1; }}
        .lb-sub {{ font-size: 10.5px; color: {t['muted']}; margin-top: 5px; white-space: nowrap; }}
        .lb-right {{ display: flex; align-items: center; gap: 12px; flex-shrink: 0; }}
        .lb-card {{ display: flex; align-items: center; gap: 8px; padding: 5px 8px; }}
        """
        return wrap_html(w, h, t, body, extra)

    if (w, h) == (320, 50):
        mb_title_px = "9px" if len(copy["wire_short"]) >= 12 else "11px"
        body = f"""
        <div class="mb-wrap">
          <div class="mb-left">
            <img src="{logo_mark_uri}" class="mb-logo" alt="NMP"/>
            <div class="mb-vdiv"></div>
            <div class="mb-copy">
              <div class="mb-eyebrow mono"><span class="sq-dot" style="width:3.5px;height:3.5px;"></span>{eyebrow_micro}</div>
              <div class="mb-title">
                <span class="solid-title" style="font-size:{mb_title_px};letter-spacing:-0.015em;">{wire_short}</span>
                <span class="solid-title" style="font-size:{mb_title_px};color:{t['muted']};">· MAD<span class="vdot">.</span></span>
              </div>
            </div>
          </div>
          <div class="mb-right">
            <div class="qr-frame" style="padding:2px;border-color:{t['border']};">{qr_svg(24, t['qr_fg'])}</div>
            <div class="cta" style="font-size:7.5px;padding:7px 8px;">{cta_short}</div>
          </div>
        </div>
        """
        extra = f"""
        .mb-wrap {{
          height: 100%; padding: 0 7px;
          display: flex; align-items: center; justify-content: space-between; gap: 5px;
        }}
        .mb-left {{ display: flex; align-items: center; gap: 6px; min-width: 0; flex: 1; }}
        .mb-logo {{ width: 26px; height: 26px; flex-shrink: 0; display: block; }}
        .mb-vdiv {{ width: 1px; height: 28px; background: {t['border']}; flex-shrink: 0; }}
        .mb-copy {{ min-width: 0; }}
        .mb-eyebrow {{
          display: flex; align-items: center; gap: 3px;
          font-size: 6px; font-weight: 700; letter-spacing: 0.1em; color: {t['muted']};
          line-height: 1; margin-bottom: 3px; white-space: nowrap;
        }}
        .mb-title {{ display: flex; align-items: baseline; gap: 3px; white-space: nowrap; line-height: 1; }}
        .mb-right {{ display: flex; align-items: center; gap: 5px; flex-shrink: 0; }}
        """
        return wrap_html(w, h, t, body, extra)

    raise ValueError(f"Unsupported size: {size}")


def render_chrome_screenshot(html_content: str, width: int, height: int, raw_png: Path) -> None:
    """Render HTML string at exact WxH via headless Chrome, waiting for Google Fonts."""
    with tempfile.NamedTemporaryFile(mode="w", suffix=".html", delete=False, encoding="utf-8") as tmp:
        tmp.write(html_content)
        tmp_path = Path(tmp.name)
    try:
        cmd = [
            CHROME_BIN,
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            "--disable-dev-shm-usage",
            "--hide-scrollbars",
            "--force-device-scale-factor=1",
            "--virtual-time-budget=4500",
            "--run-all-compositor-stages-before-draw",
            f"--window-size={width},{height}",
            f"--screenshot={raw_png}",
            f"file://{tmp_path}",
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    finally:
        tmp_path.unlink(missing_ok=True)


def finalize_image(
    raw_png: Path, target_w: int, target_h: int, out_stem: Path, bg_rgb: Tuple[int, int, int]
) -> Tuple[Path, int]:
    """Guarantee exact WxH pixels and <= 150 KB file size."""
    img = Image.open(raw_png).convert("RGB")
    if img.size != (target_w, target_h):
        canvas = Image.new("RGB", (target_w, target_h), bg_rgb)
        crop = img.crop((0, 0, min(img.width, target_w), min(img.height, target_h)))
        canvas.paste(crop, (0, 0))
        img = canvas

    png_path = out_stem.with_suffix(".png")
    img.save(png_path, format="PNG", optimize=True)
    size_bytes = png_path.stat().st_size
    if size_bytes <= MAX_BYTES:
        out_stem.with_suffix(".jpg").unlink(missing_ok=True)
        return png_path, size_bytes

    jpg_path = out_stem.with_suffix(".jpg")
    for q in (92, 90, 88, 85, 80, 75, 70):
        img.save(jpg_path, format="JPEG", quality=q, optimize=True, progressive=True)
        size_bytes = jpg_path.stat().st_size
        if size_bytes <= MAX_BYTES:
            png_path.unlink(missing_ok=True)
            return jpg_path, size_bytes
    png_path.unlink(missing_ok=True)
    return jpg_path, jpg_path.stat().st_size


def generate_rda_logos(logo_uris: Dict[str, Tuple[str, str]]) -> List[Dict]:
    """Generate White and Dark Google Ads RDA logos (1200x1200 and 1200x300)."""
    LOGOS_DIR.mkdir(parents=True, exist_ok=True)
    results = []

    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        for theme_name in ("white", "dark"):
            t = THEMES[theme_name]
            bg_rgb = tuple(int(v) for v in t["bg_rgb"].split(","))
            full_uri, mark_uri = logo_uris[theme_name]

            # Square 1200x1200
            sq_html = wrap_html(
                1200,
                1200,
                t,
                f"""
                <div style="height:100%;display:flex;align-items:center;justify-content:center;">
                  <img src="{full_uri}" style="width:760px;height:auto;display:block;" alt="Noche Madrid Press"/>
                </div>
                """,
            )
            raw_sq = tmp / f"{theme_name}_sq.png"
            render_chrome_screenshot(sq_html, 1200, 1200, raw_sq)
            out_sq = LOGOS_DIR / f"nmp-logo-{theme_name}-1200x1200.png"
            img = Image.open(raw_sq).convert("RGB")
            if img.size != (1200, 1200):
                canvas = Image.new("RGB", (1200, 1200), bg_rgb)
                canvas.paste(img.crop((0, 0, min(img.width, 1200), min(img.height, 1200))), (0, 0))
                img = canvas
            img.save(out_sq, format="PNG", optimize=True)
            results.append({
                "name": out_sq.name,
                "rel": f"./logos/{out_sq.name}",
                "theme": theme_name,
                "w": 1200,
                "h": 1200,
                "bytes": out_sq.stat().st_size,
                "label": f"RDA Square (1:1) · {theme_name.upper()}",
            })

            # Landscape 1200x300 (4:1)
            hz_html = wrap_html(
                1200,
                300,
                t,
                f"""
                <div style="height:100%;padding:0 88px;display:flex;align-items:center;justify-content:center;gap:46px;">
                  <img src="{mark_uri}" style="width:168px;height:168px;display:block;flex-shrink:0;" alt="NMP"/>
                  <div style="display:flex;flex-direction:column;justify-content:center;">
                    <div class="wire" style="font-size:58px;line-height:0.98;white-space:nowrap;">NOCHE MADRID</div>
                    <div style="display:flex;align-items:baseline;gap:14px;margin-top:8px;">
                      <span class="solid-title" style="font-size:38px;letter-spacing:0.06em;">PRESS<span class="vdot">.</span></span>
                      <span class="mono" style="font-size:13px;letter-spacing:0.18em;color:{t['muted']};">ACCREDITED MEDIA HUB</span>
                    </div>
                  </div>
                </div>
                """,
            )
            raw_hz = tmp / f"{theme_name}_hz.png"
            render_chrome_screenshot(hz_html, 1200, 300, raw_hz)
            out_hz = LOGOS_DIR / f"nmp-logo-{theme_name}-1200x300.png"
            img = Image.open(raw_hz).convert("RGB")
            if img.size != (1200, 300):
                canvas = Image.new("RGB", (1200, 300), bg_rgb)
                canvas.paste(img.crop((0, 0, min(img.width, 1200), min(img.height, 300))), (0, 0))
                img = canvas
            img.save(out_hz, format="PNG", optimize=True)
            results.append({
                "name": out_hz.name,
                "rel": f"./logos/{out_hz.name}",
                "theme": theme_name,
                "w": 1200,
                "h": 300,
                "bytes": out_hz.stat().st_size,
                "label": f"RDA Landscape (4:1) · {theme_name.upper()}",
            })

    return results


def fmt_kb(n: int) -> str:
    return f"{n / 1024:.1f} KB"


def write_preview_html(
    logos: List[Dict],
    banners: Dict[str, Dict[str, List[Dict]]],
) -> None:
    sections = []
    total_banners = 0

    for theme_name in ("white", "dark"):
        theme_label = THEMES[theme_name]["label"]
        stage_bg = "#f4f4f5" if theme_name == "white" else "#111113"
        locs = THEME_LOCALES[theme_name]
        locale_blocks = []
        theme_count = 0
        for loc in locs:
            cards = []
            for b in banners[theme_name][loc]:
                theme_count += 1
                total_banners += 1
                ok_cls = "ok" if b["bytes"] <= MAX_BYTES else "warn"
                img_src = file_to_data_uri(ADS_DIR / b["rel"])
                cards.append(f"""
                <div class="card">
                  <div class="meta">
                    <strong>{b['label']}</strong>
                    <span class="mono {ok_cls}">{b['w']}×{b['h']} · {fmt_kb(b['bytes'])} · {b['ext'].upper()}</span>
                  </div>
                  <div class="stage" style="background:{stage_bg};">
                    <img src="{img_src}" alt="{theme_name} {loc} {b['w']}x{b['h']}" style="max-width:100%;height:auto;"/>
                  </div>
                </div>""")
            locale_blocks.append(f"""
            <div class="locale-block">
              <h3><span class="sq-dot"></span>{LOCALES[loc]['lang_label']} <span class="mono tag">{theme_name}/{loc}</span></h3>
              <div class="grid-banners">{''.join(cards)}</div>
            </div>""")

        sections.append(f"""
        <section>
          <div class="sec-head">
            <h2>{theme_label}</h2>
            <span class="mono tag">7 tamaños × {len(locs)} idiomas = {theme_count} banners</span>
          </div>
          {''.join(locale_blocks)}
        </section>""")

    logo_cards = []
    for l in logos:
        img_src = file_to_data_uri(ADS_DIR / l["rel"])
        bg = "#f4f4f5" if l["theme"] == "white" else "#111113"
        logo_cards.append(f"""
        <div class="card">
          <div class="meta">
            <strong>{l['label']}</strong>
            <span class="mono">{l['w']}×{l['h']} · {fmt_kb(l['bytes'])}</span>
          </div>
          <div class="stage" style="background:{bg};">
            <img src="{img_src}" alt="{l['label']}" style="max-width:100%;max-height:240px;"/>
          </div>
        </div>""")
    sections.append(f"""
    <section>
      <div class="sec-head">
        <h2>Logos RDA</h2>
        <span class="mono tag">White &amp; Dark · 1:1 y 4:1</span>
      </div>
      <div class="grid-logos">{''.join(logo_cards)}</div>
    </section>""")

    page = f"""<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8"/>
<title>Noche Madrid Press — Google Ads Display (Swiss Editorial)</title>
<style>
  * {{ box-sizing: border-box; border-radius: 0 !important; box-shadow: none !important; }}
  body {{
    margin: 0; padding: 36px 40px 80px;
    background: #FFFFFF; color: #09090b;
    font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Helvetica Neue', sans-serif;
  }}
  header {{
    max-width: 1360px; margin: 0 auto 40px;
    padding-bottom: 22px; border-bottom: 2px solid #09090b;
    display: flex; justify-content: space-between; align-items: flex-end; gap: 24px;
  }}
  h1 {{ margin: 0 0 8px; font-size: 28px; font-weight: 900; letter-spacing: -0.025em; text-transform: uppercase; }}
  h1 span {{ color: #E11D48; }}
  .subtitle {{ margin: 0; color: #52525b; font-size: 13px; }}
  section {{ max-width: 1360px; margin: 0 auto 56px; }}
  .sec-head {{
    display: flex; justify-content: space-between; align-items: baseline; gap: 16px;
    border-bottom: 1px solid #09090b; padding-bottom: 10px; margin-bottom: 24px;
  }}
  h2 {{ margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.015em; text-transform: uppercase; }}
  h3 {{
    margin: 28px 0 14px; font-size: 14px; font-weight: 700; letter-spacing: 0.08em;
    text-transform: uppercase; display: flex; align-items: center; gap: 10px;
  }}
  .sq-dot {{ display: inline-block; width: 7px; height: 7px; background: #E11D48; }}
  .mono {{ font-family: ui-monospace, 'SF Mono', Menlo, monospace; }}
  .tag {{
    font-size: 11px; color: #09090b; background: #FFFFFF;
    border: 1px solid #09090b; padding: 3px 9px;
    text-transform: uppercase; letter-spacing: 0.08em; font-weight: 600;
  }}
  .grid-logos {{
    display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 18px;
  }}
  .grid-banners {{
    display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 18px;
  }}
  .card {{
    background: #FFFFFF; border: 1px solid #e4e4e7;
    padding: 14px; display: flex; flex-direction: column; gap: 10px;
  }}
  .meta {{
    display: flex; justify-content: space-between; align-items: baseline; gap: 12px;
    font-size: 12.5px;
  }}
  .meta span {{ font-size: 11px; color: #52525b; }}
  .ok {{ color: #15803d !important; font-weight: 600; }}
  .warn {{ color: #be123c !important; font-weight: 700; }}
  .stage {{
    border: 1px solid #e4e4e7;
    padding: 16px; display: flex; align-items: center; justify-content: center;
    min-height: 110px; overflow: hidden;
  }}
  .stage img {{ display: block; }}
</style>
</head>
<body>
  <header>
    <div>
      <h1>Noche Madrid Press <span>·</span> Google Ads Display</h1>
      <p class="subtitle">Campaña editorial arquitectónica (Swiss Grid) · White (Paper: ES/EN/IT/FR/DE) &amp; Dark (Ink: ES/EN) · {total_banners} banners ≤ 150 KB · Inline base64 (offline)</p>
    </div>
    <div class="mono tag">{total_banners} Banners + {len(logos)} Logos RDA</div>
  </header>
  {''.join(sections)}
</body>
</html>
"""
    PREVIEW_OUT.write_text(page, encoding="utf-8")


def main() -> None:
    import sys

    if not LOGO_SRC.exists():
        raise FileNotFoundError(f"Missing official logo: {LOGO_SRC}")
    if not Path(CHROME_BIN).exists():
        raise FileNotFoundError(f"Missing Chrome binary: {CHROME_BIN}")

    # Optionally pass --locales it,fr,de to only re-render those locales (preserving existing assets)
    only_locales = None
    for arg in sys.argv[1:]:
        if arg.startswith("--locales="):
            only_locales = {x.strip() for x in arg.split("=", 1)[1].split(",") if x.strip()}

    print("1/4 Loading/building transparent logo & mark assets (light + dark)...")
    if only_locales and LOGO_LIGHT_OUT.exists() and LOGO_DARK_OUT.exists() and (LOGOS_DIR / "nmp-mark-light.png").exists() and (LOGOS_DIR / "nmp-mark-dark.png").exists():
        logo_paths = {
            "white": (LOGO_LIGHT_OUT, LOGOS_DIR / "nmp-mark-light.png"),
            "dark": (LOGO_DARK_OUT, LOGOS_DIR / "nmp-mark-dark.png"),
        }
        print("    Reusing existing transparent logo & mark assets.")
    else:
        logo_paths = build_logos()
    logo_uris: Dict[str, Tuple[str, str]] = {}
    for theme_name, (full_p, mark_p) in logo_paths.items():
        logo_uris[theme_name] = (file_to_data_uri(full_p), file_to_data_uri(mark_p))
        print(f"    [{theme_name}] {full_p.relative_to(ROOT)} ({fmt_kb(full_p.stat().st_size)})")
        print(f"    [{theme_name}] {mark_p.relative_to(ROOT)} ({fmt_kb(mark_p.stat().st_size)})")

    print("2/4 Loading/rendering Google Ads RDA logos (white + dark)...")
    expected_logos = [
        ("white", 1200, 1200, "RDA Square (1:1) · WHITE", "nmp-logo-white-1200x1200.png"),
        ("white", 1200, 300, "RDA Landscape (4:1) · WHITE", "nmp-logo-white-1200x300.png"),
        ("dark", 1200, 1200, "RDA Square (1:1) · DARK", "nmp-logo-dark-1200x1200.png"),
        ("dark", 1200, 300, "RDA Landscape (4:1) · DARK", "nmp-logo-dark-1200x300.png"),
    ]
    if only_locales and all((LOGOS_DIR / name).exists() for _, _, _, _, name in expected_logos):
        logos = [
            {
                "name": name,
                "rel": f"./logos/{name}",
                "theme": theme_name,
                "w": lw,
                "h": lh,
                "bytes": (LOGOS_DIR / name).stat().st_size,
                "label": lbl,
            }
            for theme_name, lw, lh, lbl, name in expected_logos
        ]
        print("    Reusing existing RDA logos.")
    else:
        logos = generate_rda_logos(logo_uris)
    for l in logos:
        print(f"    {l['rel']}  {l['w']}x{l['h']}  {fmt_kb(l['bytes'])}")

    print("3/4 Rendering White (ES/EN/IT/FR/DE) & Dark (ES/EN) banners via headless Chrome...")
    banners: Dict[str, Dict[str, List[Dict]]] = {}
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        for theme_name in ("white", "dark"):
            t = THEMES[theme_name]
            bg_rgb = tuple(int(v) for v in t["bg_rgb"].split(","))
            full_uri, mark_uri = logo_uris[theme_name]
            banners[theme_name] = {}
            for loc in THEME_LOCALES[theme_name]:
                copy = LOCALES[loc]
                loc_dir = ADS_DIR / theme_name / loc
                loc_dir.mkdir(parents=True, exist_ok=True)
                banners[theme_name][loc] = []
                for w, h, label in SIZES:
                    stem = loc_dir / f"nmp-press-pass-{w}x{h}"
                    existing = None
                    if only_locales and loc not in only_locales:
                        for ext in (".png", ".jpg"):
                            cand = stem.with_suffix(ext)
                            if cand.exists():
                                existing = cand
                                break
                    if existing is not None:
                        final_path = existing
                        nbytes = existing.stat().st_size
                        tag = "KEPT"
                    else:
                        banner_html = render_banner_html((w, h), theme_name, copy, full_uri, mark_uri)
                        raw_png = tmp / f"{theme_name}_{loc}_{w}x{h}.png"
                        render_chrome_screenshot(banner_html, w, h, raw_png)
                        final_path, nbytes = finalize_image(raw_png, w, h, stem, bg_rgb)
                        tag = "OK" if nbytes <= MAX_BYTES else "OVER"
                    banners[theme_name][loc].append({
                        "rel": f"./{theme_name}/{loc}/{final_path.name}",
                        "name": final_path.name,
                        "ext": final_path.suffix.lstrip("."),
                        "w": w,
                        "h": h,
                        "bytes": nbytes,
                        "label": label,
                    })
                    print(f"    [{tag}] {theme_name}/{loc}/{final_path.name:28s} {w}x{h}  {fmt_kb(nbytes)}")

    print("4/4 Writing self-contained base64 preview gallery...")
    write_preview_html(logos, banners)
    print(f"    Saved {PREVIEW_OUT.relative_to(ROOT)} ({fmt_kb(PREVIEW_OUT.stat().st_size)})")
    print("Done.")


if __name__ == "__main__":
    main()
