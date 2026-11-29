# Unnmegh illustrations

Original artwork drawn for Unnmegh (November 2026) — not taken from any website,
stock library or image generator. Flat, warm and rounded, in the app's palette.

| File | Used for |
| --- | --- |
| `girl-journal.svg` | Desktop home hero (holding her cycle journal) |
| `girl-tea.svg` | "Welcome back" section (a calm cup of tea) |
| `girl-phone.svg` | "Personalise Unnmegh" section (her cycle on her phone) |
| `girl-stretch.svg` | Explore card — Move |
| `girl-meditate.svg` | Explore card — Mind |
| `girl-study.svg` | Explore card — Study |
| `girl-shield.svg` | Privacy (holding a shield with a heart-shaped lock) |
| `botanical.svg`, `sparkles.svg`, `tape.svg` | Decorations around the arch frames |

The same women appear on every page: in the website's page headers and, on phones,
in the illustrated banner under each page title (`src/components/art/PageArt.tsx`).

The SVGs are the editable sources. The web build uses the WebP renders in
`assets/images/web/` (960 × 1280, about 25 KB each). Re-export at 1.6× after
editing an SVG.
