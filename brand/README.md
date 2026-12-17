# Dakshakala brand assets

The source files for the Dakshakala Art Studio identity. Use these, not copies pulled from the live site.

## Files

| File | What it is | Use it for |
| --- | --- | --- |
| `dakshakala-logo-primary.svg` | Full logo: sunburst emblem, green "DAKSHAKALA" pill, "ART STUDIO" underneath. Square. | The default logo: site header and footer (copied to `public/logo.svg`), documents, print |
| `dakshakala-logo-primary.png` | The same, 2000 × 2000, transparent background | Where SVG isn't accepted: social profiles, email, slides |
| `dakshakala-logo-horizontal.svg` | Emblem on the left, "DAKSHA KALA / ART STUDIO" in a green frame on the right | Wide spaces on a light background: banners, letterheads, email headers |
| `dakshakala-emblem.svg` | The sunburst emblem alone, gold | Small sizes: browser tab icon (copied to `public/favicon.svg`), app icons, watermarks, avatars |
| `dakshakala-emblem.png` | The same, 1000 × 1000, transparent background | Where SVG isn't accepted |

All SVGs are 1500 × 1500 artboards. The PNGs are transparent.

## Colours

| Name | Hex | Used in |
| --- | --- | --- |
| Forest green | `#174f34` | The name pill, the horizontal logo's lettering and frame |
| Marigold gold | `#e4aa4c` | The sunburst emblem, "ART STUDIO" |
| White | `#ffffff` | Lettering on the green pill |

## Usage notes

- At small sizes (under about 64 px) use the emblem alone: the "DAKSHAKALA" lettering stops being readable.
- The horizontal logo's lettering is green on transparent, so it needs a light background. The primary logo works on light and dark backgrounds.
- Don't recolour, stretch or add effects to the logos.

## Where the site uses them

- `public/logo.svg`: the primary logo, shown by `src/components/Logo/Logo.tsx` in the header and footer
- `public/favicon.svg`, `public/favicon.ico`, `public/icon-192.png`, `public/apple-touch-icon.png`: the emblem, as browser and home-screen icons (the `.ico` and `.png` files are rendered from the emblem SVG; the Apple icon sits on a white tile because iOS fills transparency with black)
