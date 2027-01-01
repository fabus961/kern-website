# Kern website

- Write public GitHub documentation, changes, templates, release notes, generated manuals and downloads in English. Keep the user-facing website and editor in German and English. The tagline is **Trace the logic. Test the change.** Use **Logik verfolgen. Änderungen testen.** on the German site.
- Read the relevant [brand guide](docs/brand/README.md) chapters before editing. The [language repository](https://github.com/fabus961/kern) owns the runtime, AI guide, editor and examples.
- Edit the home page and mark in `src/home.html`. Edit subpages and metadata in `tools/`. The CSS and browser modules in `dist/` are source files. Generate HTML pages, SVG variants and tokens from the sources.
- [Kern Ledger](https://github.com/fabus961/kern-ledger) owns history, Vault and their manuals. Use the Ledger revision in the pinned Kern snapshot for links and calculator code.
- Check examples against the actual Kern VM. Update both languages together. Pin package links to verified releases with `npm run verify:npm`. See the [sync procedure](README.md) and [dependency policy](.github/DEPENDENCIES.md).
- Follow the [export guide](docs/brand/maintenance.md). Copy a changed banner to the matching Kern or Kern Ledger README. Inspect generated graphics, the PDF and the result on desktop and mobile.
- Run `npm run build`, `npm run verify` and `python3 tools/kit.py --check`. Review the generated diff. Test browser changes on both language routes. Check each published domain with its own build and sitemap.
- Keep `operator.private.json` and the generated imprint out of public Git history, archives and downloads. Never connect the static preview to participant data.

- Main pushes publish to the [Sites mirror](README.md#automatic-sites-mirror) after verification. Keep the primary build in Git. Do not copy the private hosting checkout, operator page or verification file to GitHub. Coordinate receiver changes with the private Worker deployment.
