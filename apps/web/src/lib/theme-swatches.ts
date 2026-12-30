/**
 * Authentic OKLCH 4-swatch palettes for all 35 trungtien-org themes.
 * Order: [canvas, surface, ink, signature-accent]
 * Used purely as specimen dots on /themes so visitors feel each world's visual identity.
 */
export const THEME_SWATCHES: Record<string, readonly [string, string, string, string]> = {
  // nibble-ui (5 pixel eras)
  "nibble-ui/8bit": [
    "oklch(0.96 0.015 95)",
    "oklch(0.24 0.03 265)",
    "oklch(0.56 0.21 28)",
    "oklch(0.56 0.17 252)",
  ],
  "nibble-ui/gameboy": [
    "oklch(0.76 0.095 112)",
    "oklch(0.65 0.095 115)",
    "oklch(0.39 0.075 125)",
    "oklch(0.22 0.045 130)",
  ],
  "nibble-ui/rpg": [
    "oklch(0.93 0.035 82)",
    "oklch(0.27 0.065 258)",
    "oklch(0.72 0.14 78)",
    "oklch(0.53 0.18 22)",
  ],
  "nibble-ui/win98": [
    "oklch(0.79 0.005 260)",
    "oklch(0.53 0.095 198)",
    "oklch(0.29 0.13 262)",
    "oklch(0.98 0 0)",
  ],
  "nibble-ui/neo": [
    "oklch(0.97 0.006 250)",
    "oklch(0.18 0.018 265)",
    "oklch(0.67 0.19 158)",
    "oklch(0.64 0.19 295)",
  ],

  // dial-ui (5 industrial hardware eras)
  "dial-ui/rams": [
    "oklch(0.95 0.01 88)",
    "oklch(0.89 0.012 85)",
    "oklch(0.22 0.008 260)",
    "oklch(0.60 0.21 34)",
  ],
  "dial-ui/field": [
    "oklch(0.88 0.008 250)",
    "oklch(0.21 0.01 255)",
    "oklch(0.68 0.19 46)",
    "oklch(0.73 0.15 215)",
  ],
  "dial-ui/eurorack": [
    "oklch(0.82 0.006 260)",
    "oklch(0.24 0.008 260)",
    "oklch(0.74 0.16 82)",
    "oklch(0.58 0.19 26)",
  ],
  "dial-ui/avionics": [
    "oklch(0.16 0.01 255)",
    "oklch(0.24 0.012 255)",
    "oklch(0.79 0.17 152)",
    "oklch(0.77 0.16 74)",
  ],
  "dial-ui/oscilloscope": [
    "oklch(0.15 0.018 165)",
    "oklch(0.22 0.024 165)",
    "oklch(0.82 0.21 150)",
    "oklch(0.76 0.14 195)",
  ],

  // folio-ui (5 paper & print worlds)
  "folio-ui/risograph": [
    "oklch(0.96 0.018 88)",
    "oklch(0.63 0.21 18)",
    "oklch(0.54 0.14 218)",
    "oklch(0.82 0.15 92)",
  ],
  "folio-ui/broadsheet": [
    "oklch(0.94 0.016 86)",
    "oklch(0.88 0.018 84)",
    "oklch(0.20 0.01 65)",
    "oklch(0.45 0.14 26)",
  ],
  "folio-ui/notebook": [
    "oklch(0.97 0.015 92)",
    "oklch(0.91 0.022 88)",
    "oklch(0.34 0.06 245)",
    "oklch(0.56 0.14 48)",
  ],
  "folio-ui/blueprint": [
    "oklch(0.31 0.115 252)",
    "oklch(0.24 0.095 254)",
    "oklch(0.95 0.015 235)",
    "oklch(0.78 0.12 220)",
  ],
  "folio-ui/zine": [
    "oklch(0.96 0.014 95)",
    "oklch(0.18 0.01 260)",
    "oklch(0.62 0.23 352)",
    "oklch(0.87 0.18 102)",
  ],

  // inkwell-ui (5 hand-drawn & heritage worlds)
  "inkwell-ui/ink": [
    "oklch(0.97 0.012 86)",
    "oklch(0.91 0.016 84)",
    "oklch(0.19 0.008 260)",
    "oklch(0.51 0.19 26)",
  ],
  "inkwell-ui/draft": [
    "oklch(0.97 0.008 245)",
    "oklch(0.92 0.014 245)",
    "oklch(0.35 0.08 250)",
    "oklch(0.58 0.15 44)",
  ],
  "inkwell-ui/watercolor": [
    "oklch(0.97 0.015 76)",
    "oklch(0.82 0.08 228)",
    "oklch(0.74 0.11 18)",
    "oklch(0.74 0.10 142)",
  ],
  "inkwell-ui/woodblock": [
    "oklch(0.93 0.036 86)",
    "oklch(0.52 0.18 28)",
    "oklch(0.36 0.095 245)",
    "oklch(0.73 0.14 82)",
  ],
  "inkwell-ui/chalk": [
    "oklch(0.24 0.025 162)",
    "oklch(0.30 0.025 162)",
    "oklch(0.94 0.01 90)",
    "oklch(0.83 0.12 88)",
  ],

  // prism-ui (5 optical materials)
  "prism-ui/liquid-glass": [
    "oklch(0.95 0.018 232)",
    "oklch(0.86 0.055 224)",
    "oklch(0.58 0.15 244)",
    "oklch(0.72 0.12 200)",
  ],
  "prism-ui/acrylic": [
    "oklch(0.96 0.008 260)",
    "oklch(0.90 0.014 255)",
    "oklch(0.48 0.09 258)",
    "oklch(0.74 0.08 292)",
  ],
  "prism-ui/ceramic": [
    "oklch(0.97 0.012 78)",
    "oklch(0.91 0.016 74)",
    "oklch(0.42 0.04 58)",
    "oklch(0.62 0.09 195)",
  ],
  "prism-ui/anodized": [
    "oklch(0.83 0.008 255)",
    "oklch(0.42 0.012 255)",
    "oklch(0.20 0.01 255)",
    "oklch(0.65 0.14 235)",
  ],
  "prism-ui/obsidian": [
    "oklch(0.14 0.008 265)",
    "oklch(0.21 0.012 265)",
    "oklch(0.86 0.012 260)",
    "oklch(0.72 0.11 285)",
  ],

  // forma-ui (5 modernist & kinetic systems)
  "forma-ui/swiss": [
    "oklch(0.98 0.002 260)",
    "oklch(0.93 0.003 260)",
    "oklch(0.16 0.005 260)",
    "oklch(0.56 0.22 27)",
  ],
  "forma-ui/bauhaus": [
    "oklch(0.96 0.012 88)",
    "oklch(0.55 0.21 28)",
    "oklch(0.46 0.17 256)",
    "oklch(0.82 0.17 88)",
  ],
  "forma-ui/brutal": [
    "oklch(0.97 0.01 92)",
    "oklch(0.16 0.005 260)",
    "oklch(0.86 0.19 102)",
    "oklch(0.60 0.22 22)",
  ],
  "forma-ui/tui": [
    "oklch(0.15 0.008 255)",
    "oklch(0.22 0.01 255)",
    "oklch(0.78 0.16 155)",
    "oklch(0.78 0.15 78)",
  ],
  "forma-ui/poster": [
    "oklch(0.95 0.016 84)",
    "oklch(0.20 0.01 260)",
    "oklch(0.60 0.22 36)",
    "oklch(0.48 0.16 264)",
  ],

  // gov-ui (5 civic & academic standards)
  "gov-ui/gov-portal": [
    "oklch(0.98 0.004 250)",
    "oklch(0.32 0.10 256)",
    "oklch(0.52 0.20 26)",
    "oklch(0.82 0.16 88)",
  ],
  "gov-ui/university": [
    "oklch(0.98 0.006 85)",
    "oklch(0.31 0.085 258)",
    "oklch(0.46 0.12 24)",
    "oklch(0.70 0.12 82)",
  ],
  "gov-ui/admin-ops": [
    "oklch(0.97 0.004 255)",
    "oklch(0.91 0.008 255)",
    "oklch(0.25 0.02 255)",
    "oklch(0.48 0.12 250)",
  ],
  "gov-ui/civic-aaa": [
    "oklch(0.99 0 0)",
    "oklch(0.15 0.005 260)",
    "oklch(0.89 0.18 96)",
    "oklch(0.42 0.13 252)",
  ],
  "gov-ui/decree-doc": [
    "oklch(0.99 0.006 88)",
    "oklch(0.93 0.012 85)",
    "oklch(0.20 0.005 260)",
    "oklch(0.47 0.17 24)",
  ],
};

export function getThemeSwatches(themeId: string): readonly [string, string, string, string] {
  return (
    THEME_SWATCHES[themeId] ?? [
      "oklch(0.96 0.004 260)",
      "oklch(0.86 0.006 260)",
      "oklch(0.32 0.01 260)",
      "oklch(0.55 0.08 258)",
    ]
  );
}

/**
 * Calibrated primary action accent for themes whose 4th swatch is a light highlight/yellow
 * (avoiding muddy olive darkening when used as a button fill).
 */
const PRIMARY_ACTION_OVERRIDES: Record<string, string> = {
  "folio-ui/risograph": "oklch(0.56 0.21 16)",
  "folio-ui/zine": "oklch(0.56 0.22 352)",
  "gov-ui/gov-portal": "oklch(0.47 0.19 25)",
  "gov-ui/university": "oklch(0.38 0.11 258)",
  "gov-ui/civic-aaa": "oklch(0.36 0.13 254)",
  "forma-ui/bauhaus": "oklch(0.52 0.21 28)",
  "inkwell-ui/woodblock": "oklch(0.49 0.18 27)",
  "nibble-ui/win98": "oklch(0.35 0.13 262)",
};

export function getThemeActionAccent(themeId: string): string {
  return PRIMARY_ACTION_OVERRIDES[themeId] ?? getThemeSwatches(themeId)[3];
}
