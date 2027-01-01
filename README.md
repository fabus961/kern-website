[![Kern — Trace the logic. Test the change.](dist/assets/brand/repository.jpg)](https://kern-artificial.dev/en/)

# Kern website

[English](https://kern-artificial.dev/en/) · [Deutsch](https://kern-artificial.dev/) · [Learn Kern](https://kern-artificial.dev/en/learn/) · [Editor](https://kern-artificial.dev/editor.html?lang=en) · [Brand and press](https://kern-artificial.dev/en/brand/)

[![Verify website](https://github.com/fabus961/kern-website/actions/workflows/verify.yml/badge.svg)](https://github.com/fabus961/kern-website/actions/workflows/verify.yml)

[Kern](https://github.com/fabus961/kern) is a typed dataflow language. The homepage pairs [Kern Graph](https://kern-artificial.dev/en/#graph) with [Kern Ledger](https://kern-artificial.dev/en/#ledger). Each has its own npm release, install command, demo and repository. On this bilingual site the playground executes five programs in the browser. The three highlighted values come from the inputs and the VM trace. Their types come from the checked program.

- [Restocking](https://kern-artificial.dev/en/?example=stock#playground) · Change the stock on hand from 57 to 56. Falling one unit short triggers a full carton of twelve.
- [IT support](https://kern-artificial.dev/en/?example=support#playground) · Toggle the workaround. See how a count (`num`) affects a decision (`bool`) and a queue name (`str`). The trace shows which branches ran.
- [Upload](https://kern-artificial.dev/en/?example=upload#playground) · Change the file size from 50 to 50.25 MB. The trace shows why the planner now produces six chunks. Propose a threshold of 50.5 MB. Test four of six prevents the patch from being applied.
- [File batch](https://kern-artificial.dev/en/?example=batch#playground) and [API monitor](https://kern-artificial.dev/en/?example=monitor#playground) · Try an empty list or a latency threshold equal to the sample mean.

Choose an upload comparison in [Graph](https://kern-artificial.dev/en/#patch) or [Ledger](https://kern-artificial.dev/en/#ledger). Both views use the same six tests. Ledger shows which rule remains active. The public example stores no events. For a real local history open the editor, choose **Ledger**, save the generated key separately, then review and apply the patch. Export before closing. The [manual](https://github.com/fabus961/kern-ledger/blob/main/docs/users/ledger.md) explains the CLI, signatures, retention and trust boundary. Never commit an archive or a key to this repository.

The two practical lessons come from `web/lessons.json` in the pinned Kern revision. The other three programs come from `examples/`. The editor receives the selected example and current typed inputs locally. Only the example name goes into the page URL.

Explore [all 30 operations](https://kern-artificial.dev/en/operations/). Compare `gt` with `ge` at exactly 50. Copy a program with its tests or open it in the editor. The tutorial opens with four tests. Use the language switch to try both versions.

[User manual](https://github.com/fabus961/kern/blob/main/docs/users/README.md) · [AI documentation](https://github.com/fabus961/kern/blob/main/docs/ai/README.md) · [Roadmap](https://github.com/fabus961/kern/blob/main/ROADMAP.md) · [Project roles](https://github.com/fabus961/kern/blob/main/docs/roles/README.md)

## Serve the site

Run from the root of this repository, then visit [localhost](http://127.0.0.1:8080/en/). The checked-in files under `dist/` are ready to serve. Browser modules need HTTP.

```sh
python3 -m http.server 8080 --directory dist
```

The homepage download saves a self-contained `Kern.html` with runtime, tests, examples and both languages. The [download source](dist/kern/editor.txt) uses a text extension to keep host-injected scripts out of the offline file. The [online editor](dist/editor.html) has its own metadata. Compare the download with `cmp Kern.html ../kern/Kern.html`.

## Choose a package

Use [Graph](https://www.npmjs.com/package/kern-graph) for the runtime, tests and bundled `kern ledger` command. For the dedicated CLI, [install Ledger](https://kern-artificial.dev/en/#ledger-install) with `npm install kern-ledger` and run `npx kern-ledger --help`. It includes a compatible Graph runtime. [Ledger release metadata](src/npm-ledger.json) updates independently. A Ledger-only release keeps the embedded editor and its manuals pinned.

## Install Kern from npm

Use Node.js 20 or later. Run in an empty project. The rounding example should pass three tests.

```sh
npm install kern-graph
npx kern --version
npx kern ops round | npx kern test -
```

The [installation section](https://kern-artificial.dev/en/#install) links to [npm](https://www.npmjs.com/package/kern-graph), the release, changelog and JavaScript API. The package version comes from a [verified snapshot](src/npm.json) with name, version, commit and integrity. The editor revision is shown separately. The build works offline.

[Graph](https://github.com/fabus961/kern/blob/main/docs/maintainers/README.md) and [Ledger](https://github.com/fabus961/kern-ledger/blob/main/RELEASING.md) each release one feature at a time. One English `feat:` commit on main triggers a minor release, `fix:` and `perf:` a patch. For breaking changes include `!` and the migration footer. Documentation and tooling alone do not trigger publication.

The [website workflow](.github/workflows/npm.yml) checks twice an hour and on manual dispatch. The [verifier](tools/npm-release.mjs) compares the public npm archive and integrity with the stable GitHub release, annotated tag and checksums. A new verified Graph version updates both languages, guides, playground, examples and editor. Each home page advertises the two releases separately in HTML and structured data. The workflow tests the pages and browser behavior, rechecks the public package before pushing and checks the primary deployment. When the package is unchanged, a manual or workflow check rebuilds from the editor revision in `dist/kern/data.js` and verifies that the generated files stay identical. This preserves example and documentation updates made after the last package release. A new Graph version selects the verified release commit for both the editor and Graph. No change means no commit. After a main push, the [Sites mirror](#automatic-sites-mirror) receives a separate domain-specific build.

If versions or checksums disagree, keep the last verified snapshot. Check the [release workflow](https://github.com/fabus961/kern/actions/workflows/verify.yml). After a concurrent push, synchronize from the latest website commit. After a successful push, compare the deployed commit with main.

## Sync and test

Use a clean checkout of the matching Kern revision in `../kern` or pass a path to `npm run sync:kern -- /path/to/kern`. Use `sync:npm` to advance the snapshot after publication. For a development preview, leave the stable package snapshot unchanged.

```sh
npm run sync:npm
npm run sync:kern
npm run build
npm run verify
npm run verify:npm
python3 tools/kit.py --check
```

The [sync script](tools/sync-kern.mjs) copies the runtime, examples, AI guide, license, offline editor and review exercise from the specified commit. Inspect [data.js](dist/kern/data.js) for the version and revision. [Operations](tools/operations.mjs) use runtime signatures and [tested examples](src/operations.json) copied from `examples/operations.json` when present. [Tests](test/site.test.mjs) exercise source and bytecode, local links, resources and editor integrity. See the [dependency policy](.github/DEPENDENCIES.md) for automatic updates and review requirements.

With the [browser tools](https://github.com/fabus961/kern/blob/main/docs/users/editor.md#accessibility-testing) installed in the neighboring repository and the server running, repeat the [CI checks](.github/workflows/verify.yml) in Chromium and Firefox.

```sh
node ../kern/tools/browser/site.mjs http://127.0.0.1:8080
node ../kern/tools/browser/review.mjs http://127.0.0.1:8080
node tools/npm-browser.mjs http://127.0.0.1:8080
node tools/playground-browser.mjs http://127.0.0.1:8080
node tools/research-browser.mjs http://127.0.0.1:8080
```

Check the copy buttons with clipboard access allowed and blocked. From the matching Kern checkout run `npm run verify:site -- https://kern-artificial.dev` after deployment. It checks revision, runtime, codec and AI guide, then compares the downloaded editor byte for byte and tests offline behavior including incomplete drafts.

## Hosting and discovery

Edit [the homepage](src/home.html), [tutorial](tools/guide.mjs), [FAQ](tools/faq.mjs) and [metadata](tools/metadata.mjs). Build both languages together. Verify the generated HTML, canonical and language links, sitemap, robots.txt and llms.txt. Publish only `dist/` at the domain root.

| Deployment | Editor | Sitemap | Check |
| --- | --- | --- | --- |
| [Primary](https://kern-artificial.dev/) | `/editor.html` | [Primary sitemap](https://kern-artificial.dev/sitemap.xml) | `node tools/check-live.mjs` |
| [Sites mirror](https://kern-graph.fabus961.chatgpt.site/) | `/editor` | [Mirror sitemap](https://kern-graph.fabus961.chatgpt.site/sitemap.xml) | `node tools/check-live.mjs sites` |

On a push to main, the [website workflow](.github/workflows/verify.yml) waits for the browser checks, then tests the primary deployment. It verifies both Ledger entry points, the pinned manual, editor controls, sitemap and the actual offline download against the checkout. It retries twice at 30-second intervals and yields to a newer main revision. A failing check does not change the deployment. Compare the public revision with the expected commit before retrying.

The mirror build uses `KERN_SITE_TARGET=sites`. The ordinary build targets the primary domain. Each sitemap must use its own host. Check status codes and direct responses before submitting the root sitemap. Compare the submitted address and last read date in Search Console with the [sitemap rules](https://support.google.com/webmasters/answer/7451001?hl=en).

The public site links to the project's central imprint. For another operator, adapt the origin and use a private `operator.private.json` outside the web root with string fields `name`, `street`, `city` (postal code and city) and `country`. In the private checkout run `node tools/build.mjs --operator`, repeat with `--operator --check` and run `npm run verify`. The rendered imprint is public and marked noindex. Exclude both the source data and generated imprint from public Git history.

## Research and evidence

[Research overview](https://kern-artificial.dev/en/research/) · [Study plan](https://github.com/fabus961/kern/blob/main/docs/decisions/research-plan.md) · [Collection plan](https://github.com/fabus961/kern/blob/main/docs/decisions/research-service.md)

Keep the FAQ, roadmap excerpt, [results](https://kern-artificial.dev/en/research/#results) and llms.txt consistent with the embedded commit. The report is maintained manually. The two overview pages are indexed. The eight practice and information pages are excluded from the sitemap. Edit [page content](tools/research.mjs) and [local choices](dist/research.js) together. The static preview blocks form submission and connections. Hosting infrastructure may make requests of its own.

- R-04 links to the [interview guide](https://github.com/fabus961/kern/blob/main/docs/decisions/needs.md). The preview collects no answers. Distinguish the 24 pilot model runs from synthetic S2 checks of response order and state.
- R-07 checks twelve cases per version. Report technical load time separately from team setup effort.
- R-08 tests assignment and timing on simulated decisions. The [review exercise](https://kern-artificial.dev/review.html?lang=en) has its own offline copy in `dist/kern/review.txt`. A missing explanation incurs the full time limit. Simulated times cannot establish a benefit.
- R-09 compares variants including F and B. Verify bytes with `node tools/study/arms.mjs report` in Kern. Keep pilot tokens separate. Restart checks used public tasks.
- R-12 records [findings and limitations](https://github.com/fabus961/kern/blob/main/docs/decisions/research-status.md). Keep assumptions, measurements and missing observations distinct.
- R-23 requires separate approval before collection. The [Node.js and MySQL service](https://research.kern-artificial.dev/en/) remains closed for real participation. Check [service status](https://research.kern-artificial.dev/healthz). Enter withdrawal codes only on that subdomain. Privacy contact is `research@kern-artificial.dev`.

## Brand and licensing

[Documentation](docs/README.md) · [Brand guide](docs/brand/README.md) · [Brand book](https://kern-artificial.dev/assets/brand/Kern-Brandbook.pdf) · [Brand kit](https://kern-artificial.dev/assets/brand/kern-brand-kit.zip) · [Export instructions](docs/brand/maintenance.md)

[![Kern on dark and light backgrounds](dist/assets/brand/lockups.svg)](https://kern-artificial.dev/en/brand/#logos)

The [website](LICENSE) and [embedded runtime](dist/kern/LICENSE.txt) use the MIT license. Both Latin variable fonts are served locally under SIL OFL 1.1.

| Typeface | Source | License |
| --- | --- | --- |
| Manrope | [Manrope 6.0.0](https://www.npmjs.com/package/@fontsource-variable/manrope/v/6.0.0) | [OFL](dist/assets/fonts/manrope-OFL.txt) |
| JetBrains Mono | [JetBrains Mono 6.0.1](https://www.npmjs.com/package/@fontsource-variable/jetbrains-mono/v/6.0.1) | [OFL](dist/assets/fonts/mono-OFL.txt) |

## Automatic Sites mirror

Every push to `main` starts the [website workflow](.github/workflows/verify.yml). After the Node, browser and export checks, a dedicated job builds both languages for the [existing mirror](https://kern-graph.fabus961.chatgpt.site/). The [public revision](https://kern-graph.fabus961.chatgpt.site/_kern/revision) identifies the website commit. It differs from the Graph editor pin and either npm release. Preview branches and pull requests cannot deploy. Rebuild locally in a disposable checkout with `KERN_SITE_TARGET=sites npm run build` and `KERN_SITE_TARGET=sites npm run verify`. Keep the primary build in Git.

[Workflow tokens suppress ordinary push events](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow). The [npm workflow](.github/workflows/npm.yml) and [dependency workflow](.github/workflows/dependencies.yml) each dispatch verification explicitly after a successful bot push or merge. A separate job has only Actions write permission. When the scheduled npm check has no new release, it also compares the live mirror revision with main and retries missed deployments through the same checks.

The [publisher](tools/mirror/publish.mjs) reads only tracked files under `dist/`. The digest of the complete [bundle](tools/mirror/bundle.mjs) and its previous revision is bound to a short-lived [GitHub OIDC identity](https://docs.github.com/en/actions/reference/security/oidc). The existing Sites project runs a [Worker](tools/mirror/worker.mjs) with an R2 binding. Its private entry point verifies the GitHub signature, issuer, expiration and audience with jose. It checks the repository and owner IDs, main branch, exact workflow revision and hosted runner before accepting a write. No permanent Sites key lives in GitHub. The operator page and domain verification file remain separate in the private hosting project.

One conditional object replacement activates all files together. No per-push archive history accumulates in R2. The previous snapshot remains active after a rejected write. A newer main revision takes precedence. The same content can be republished by reverting the relevant commit on main. To retry, dispatch the website workflow on main. Compare the public revision with GitHub and run `node tools/check-live.mjs sites`. Check the editor download and both language routes. The host retains its bootstrap copy for storage outages. Routine content changes do not create new Sites project versions. Worker code, authentication, host-only files and binding changes require a separate native Sites deployment from the private hosting checkout.

## Runtime security updates

The [Graph](https://github.com/fabus961/kern/blob/main/.github/DEPENDENCIES.md) and [Ledger](https://github.com/fabus961/kern-ledger/blob/main/.github/DEPENDENCIES.md) workflows can publish verified Dependabot runtime patches. The site checks the changelog inside the authenticated npm archive against the GitHub release notes. The dependency version in a security entry must match the shipped manifest. Advisory and PR links have fixed origins. Only the current section can set the optional `security: true` flag. The installation area then labels that package’s release link “Security update” or “Sicherheitsupdate”. The next ordinary release restores the usual label. No remote Markdown is rendered.

Run `npm run verify:npm` before advancing a snapshot. A mismatch keeps both previous pins. After synchronization check both languages, the changelog links and `llms.txt`. A standalone Ledger fix leaves the editor pinned to Graph.

## Standalone npm package

The [Ledger section](https://kern-artificial.dev/en/#ledger) has a copyable `npm install kern-ledger` command. `src/npm-ledger.json` tracks the standalone release. The editor embeds the Ledger revision from Kern's lockfile and can advance independently. `npm run sync:npm` checks both packages against their own repository, annotated tag, changelog link, published tarball, npm integrity and GitHub asset digest. Only write snapshots after both checks pass. The workflow sends its job credential only to the two GitHub release API URLs. The npm registry and tarball requests remain anonymous. The scheduled job preserves the editor revision for a Ledger-only release. Run `npm run verify:npm` and `node tools/npm-browser.mjs` with the local site running to confirm both languages and both copy buttons.

## Ledger source and Vault

The [Ledger project](https://github.com/fabus961/kern-ledger) owns Ledger and Vault. Kern includes a verified snapshot so the editor, CLI and public npm package remain compatible. The website imports `ledgerCommit` from the pinned Kern revision's `tools/ledger.lock.json`. The source link opens the repository and manual links use that exact Ledger revision. Keep both language routes, the live check and `llms.txt` in sync. The cost module must match the pinned digest.

The [homepage](https://kern-artificial.dev/en/#vault) compares two storage classes locally. Enter the number of equal-sized archives, size per archive in KiB and duration in days. Replace the illustrative prices with your own rates. Use the actual signed range in the CLI for an exact byte count. The comparison never takes a file, endpoint or credentials. `npm run sync:kern` copies the same arithmetic from the pinned core into `dist/kern/vault-cost.js`. Run the playground browser check in both languages after a change. Keep the example rates clearly labelled and use the minimums of the selected storage classes.
