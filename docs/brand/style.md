[Brand Handbook](README.md)

# Styleguide for Color and Typography

[Copy Colors Interactively](https://kern-artificial.dev/marke/#palette) · [CSS Variables](../../dist/assets/brand/tokens.css) · [JSON Values](../../dist/assets/brand/tokens.json)

## Color Roles

The default view is dark. On light paper, the roles of background and text are reversed. Switching to Pine preserves the contrast of the symbol. All values are sRGB. Check for print materials with a color profile from the printer.

| Name | Hex | RGB | Usage | Website Variable |
| --- | --- | --- | --- | --- |
| Mint | `#86F5C5` | 134, 245, 197 | Focus, Symbol, Primary Action on Dark | `--mint` |
| Ink | `#060909` | 6, 9, 9 | Dark Background, Text on Light Surfaces | `--bg` |
| Chalk | `#F6FAF9` | 246, 250, 249 | Light Title, Light Layout Variant | `--ink` |
| Pine | `#0A674E` | 10, 103, 78 | Symbol and Accent on Chalk | `--pine` |
| Slate | `#A9B3B4` | 169, 179, 180 | Body Text and Explanations on Dark | `--muted` |
| Surface | `#0B0F10` | 11, 15, 16 | Elevated Control Surface on Ink | `--surface` |

**When Adopting into Another Project**, the exported variables use color names; the website uses partially functional names. The color Ink is exported as `--kern-color-ink`, while the website defines `--ink` as the light text color Chalk. Use the following pair as a starting point.

```css
@import url("./tokens.css");

.kern-sample {
  color: var(--kern-color-chalk);
  background: var(--kern-color-ink);
  padding: var(--kern-space-large);
  border-radius: var(--kern-radius-panel);
}
.kern-sample a {
  color: var(--kern-color-mint);
  text-decoration: underline;
}
```

Mint on Ink achieves 15.11 to 1. Pine on Chalk achieves 6.52 to 1. Avoid using Mint as text on Chalk. A warm tone stands next to an explicit message for errors. The [Contrast Table](accessibility.md) documents further pairs and their measurement method.

## Typography

| Use Case | Family and Weight | Reference Value on Desktop |
| --- | --- | --- |
| Logo in Navigation | Manrope 800 | 29 px, Letter Spacing −0.047 em |
| Homepage title | Manrope 700 | German up to 70 px, English up to 85 px, line height 1.09, letter spacing −0.055 em |
| Section Title | Manrope 700 | 38 to 57 px, Line Height 1.13 |
| Reading Paragraph | Manrope 500 | 18 px, Line Height 1.65 |
| Button | Manrope 700 | 16 px, Line Height 1.3 |
| Program Text | JetBrains Mono 400 | 14 px, Line Height 1.85 |
| Output Value | JetBrains Mono 500 | 15 px, Line Height 1.7 |

Use short titles that also work in the English version. For a technical expression like `["gt","$sizeMB",50]`, capitalization, quotation marks, and spaces must not alter the meaning of the original. Keep numbers and units in text on as few lines as possible.

The website provides [Manrope](../../dist/assets/fonts/manrope.woff2) and [JetBrains Mono](../../dist/assets/fonts/mono.woff2) as variable Latin web fonts locally. Bind them for a web project via `@font-face`. The token file alone does not load a font. Use Arial and a system monospace font as fallback on devices without matching fonts. Check for actual characters in other font systems. For logo output, the paths in the SVG file are mandatory.

## Spacing, Shape, and Motion

For new components, the scale starts at 4 px. Group related items with 8 or 16 px spacing. Separate independent blocks with 24 or 48 px. The homepage calculates large vertical spacing based on width. A button has a regular 10 px radius, while the large playground has 17 px. Keep code lines left-aligned and present output in direct spatial relation to input.

The glass surfaces of the homepage remain in place; only brightness changes in the center. A state change must remain recognizable in the still image. The setting for reduced motion disables the light animation. For new views, [Components and Breakpoints](interface.md) and the [Keyboard Test](accessibility.md) serve as a starting point.
