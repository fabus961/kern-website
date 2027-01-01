[Brand guidelines](README.md)

# Maintenance and release

## Sources and owners

Maintain the brand in this repository. Submit source and generated output together. Design and Documentation review changes to the mark, positioning or tagline. One contributor can perform both roles.

| Change | Edit | Check |
| --- | --- | --- |
| Logo | [Mark](../../src/home.html), [wordmark outlines](../../src/wordmark-path.txt), [SVG generator](../../tools/identity.mjs) | Compare both backgrounds, favicon and avatar. Refresh raster images, preview, banner, book and archive. |
| Palette | [CSS](../../dist/site.css) and [token names](../../tools/identity.mjs) | Verify contrast, tokens, artwork, wordmark, guide and PDF. |
| Type | [Fonts](../../dist/assets/fonts/), site CSS and [brand CSS](../../dist/brand.css) | Test both languages and include the OFL notices. |
| Positioning or copy | [Strategy](strategy.md), [voice](voice.md), [brand pages](../../tools/brand.mjs) | Reproduce the claim with a current Kern program and compare both languages. |
| Templates | [Share image](../../tools/share.cjs), [banner](../../tools/repository.cjs), [PDF](../../tools/brandbook.py) | Check full size and thumbnails. Add any new files explicitly to the [archive list](../../tools/kit.py). |

The wordmark outlines use Manrope 800 with 2,000 units per em and tracking reduced by 94 units per gap. The generator places the mark to the left. Review the lettering again after any typeface change.

## HTML, vectors and tokens

From the repository root run `npm run build` and `npm run verify` with Node.js 20 or later. These generate and check both brand pages, SVG logos, favicon and tokens. Released binaries are checked in. After a domain change, update PDF links and check [both sitemaps](../../README.md#hosting-and-discovery). For a new editor, follow [the sync procedure](../../README.md#sync-and-test). Check both CI runs for the same Kern commit. Confirm that the tutorial passes four tests and the proposed 50 MB boundary change fails in preview.

## Image, PDF and archive exports

Install the optional tools separately. They do not ship to browsers. Use a Node version supported by the locked graphics packages and the same Python environment throughout the export.

```sh
npm ci --prefix tools --ignore-scripts
python3 -m venv .venv
.venv/bin/python -m pip install -r tools/requirements.txt
npm run build
node tools/raster.cjs
node tools/repository.cjs
node tools/share.cjs
.venv/bin/python tools/brandbook.py
python3 tools/kit.py
python3 tools/kit.py --check
npm run verify
```

On Windows the interpreter is `.venv/Scripts/python.exe`. The ZIP tool uses the Python standard library. It checks every name and byte against the approved sources. The PDF is a separate download. Inspect all eight pages, special characters, links and image crops.

## Publication checklist

- Check the logo on Ink and Chalk and the avatar in a circle. Verify the gap between the mark and the dot at small sizes.
- Use the keyboard and pointer to try navigation, color controls and downloads at narrow and wide widths. Compare terminology with the [voice guide](voice.md).
- Inspect the ZIP and PDF. Exclude private operator records, contact details and local configuration.
- Copy a changed `dist/assets/brand/repository.jpg` unchanged to `docs/assets/kern-banner.jpg` in Kern. Check the wordmark in the data flow diagram. Run `npm run docs:sync` and `npm run verify` there.
- Copy a changed `dist/assets/brand/ledger-repository.jpg` unchanged to `docs/assets/kern-ledger-banner.jpg` in [Kern Ledger](https://github.com/fabus961/kern-ledger). Run its documentation checks and verify that the banner uses a relative URL for the npm builder.
- After deployment, open the [German](https://kern-artificial.dev/marke/) and [English](https://kern-artificial.dev/en/brand/) pages without signing in. Compare the downloaded PDF and ZIP with the approved files.

## Editions

**1.1 · 31 December 2026.** The new tagline describes tracing and testing. Replace the former banner, social preview, PDF, kit and press copy. The logo and colors are unchanged. GitHub documentation and downloads use English. The site remains bilingual.

**1.0 · 30 December 2026.** First shared edition for both repositories. It covers the logo family, print and screen variants, color, type, examples, press templates, PDF and brand kit. Record changed usage, affected files and replacement advice for future editions.
