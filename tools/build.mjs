import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, dirname } from 'node:path'
import { version, commit, ledgerCommit } from '../dist/kern/data.js'
import { origin, pages, metadata, imprint, repo, editorPage, editorPath } from './metadata.mjs'
import { operations } from './operations.mjs'
import { guide } from './guide.mjs'
import { brand } from './brand.mjs'
import { generateIdentity } from './identity.mjs'
import { research, trials } from './research.mjs'
import { npmRelease, releaseLabel } from './npm-release.mjs'
import { faq } from './faq.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
// Keep the Graph diff and Ledger history on the same three comparisons.
const comparisons = `<div class="patch-actions" role="group" aria-label="Vergleich wählen" data-label="Choose a comparison">
          <button class="btn small" data-patch="ge" aria-pressed="true" data-en="50 MB or more">Ab 50 MB</button>
          <button class="btn small" data-patch="shift" aria-pressed="false" data-en="Over 50.5 MB">Über 50,5 MB</button>
          <button class="btn small" data-patch="lt" aria-pressed="false" data-en="Over 50 MB">Über 50 MB</button>
        </div>`
const template = readFileSync(join(root, 'src/home.html'), 'utf8').replaceAll('{{comparisons}}', comparisons)
const npm = npmRelease(JSON.parse(readFileSync(join(root, 'src/npm.json'), 'utf8')))
const ledgerNpm = npmRelease(JSON.parse(readFileSync(join(root, 'src/npm-ledger.json'), 'utf8')), 'kern-ledger')
const check = process.argv.includes('--check')
function output(path, body) {
  const file = join(root, 'dist', path)
  if (check) {
    if (!existsSync(file) || readFileSync(file, 'utf8').replaceAll('\r\n', '\n') !== body)
      throw Error('Stale ' + path + ' – npm run build')
  } else {
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, body)
  }
}
function localize(source, en) {
  return source
    .replace(
      / data-en="([^"]*)"([^>]*)>([^<]*)</g,
      (_, english, rest, german) => rest + '>' + (en ? english : german) + '<',
    )
    .replace(
      /aria-label="([^"]+)" data-label="([^"]+)"/g,
      (_, german, english) => 'aria-label="' + (en ? english : german) + '"',
    )
    .replaceAll('{{imprint}}', imprint)
    .replaceAll('{{review}}', en ? '/review.html?lang=en' : '/review.html')
    .replaceAll('{{editor}}', en ? '/editor.html?lang=en' : '/editor.html')
    .replaceAll('{{operations}}', en ? '/en/operations/' : '/operationen/')
    .replaceAll('{{research}}', en ? '/en/research/' : '/forschung/')
    .replaceAll('{{brand}}', en ? '/en/brand/' : '/marke/')
}
function language(page) {
  const next = [...pages, ...trials].find(
    (candidate) => candidate.kind === page.kind && candidate.lang !== page.lang,
  )
  const title = page.lang === 'de' ? 'Switch to English' : 'Auf Deutsch umschalten'
  return (
    '<a id="language" href="' +
    next.path +
    '" hreflang="' +
    next.lang +
    '" aria-label="' +
    title +
    '" title="' +
    title +
    '"><svg><use href="#globe"/></svg><span>' +
    page.lang.toUpperCase() +
    '</span></a>'
  )
}
function subpage(page, heading, content) {
  const en = page.lang === 'en'
  const lab = page.trial || page.kind === 'research'
  const legal = page.kind === 'imprint'
  const reference = page.kind === 'operations'
  const book = page.kind === 'brand'
  const home = en ? '/en/' : '/'
  const head = page.trial
    ? `<title>${page.title}</title><meta name="robots" content="noindex,follow"><meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'">
<script src="/research.js" type="module"></script>`
    : legal
      ? '<title>Impressum – Kern</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="' +
        imprint +
        '">'
      : metadata(page)
  const symbols = template.slice(
    template.indexOf('<svg class="symbols"'),
    template.indexOf('  <a class="skip"'),
  )
  const footer = localize(template.match(/<footer>[\s\S]*?<\/footer>/)[0], en).replace(
    'href="#overview"',
    'href="' + home + '"',
  )
  return `<!doctype html>
<html lang="${page.lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${head}
<link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="/site.css">${lab ? '\n<link rel="stylesheet" href="/research.css">' : ''}
${book ? '<link rel="stylesheet" href="/brand.css"><script type="module" src="/brand.js"></script>' : ''}
${page.kind === 'guide' ? '<script type="module" src="/guide.js"></script>' : ''}
${reference ? '<link rel="stylesheet" href="/operations.css"><script type="module" src="/operations.js"></script>' : ''}</head><body class="subpage${book ? ' brandbook' : reference ? ' reference' : ''}">
${symbols}
<a class="skip" href="#main">${en ? 'Skip to content' : 'Zum Inhalt'}</a>
<header><div class="wrap bar">
<a class="brand" href="${home}"><svg><use href="#mark"/></svg>Kern</a>
<div class="tools">${legal ? '' : language(page)}
<a class="btn small" href="${home}#playground"><svg><use href="#play"/></svg>Playground</a></div>
</div></header>
<main id="main">
${
  lab || book || reference
    ? ''
    : `<div class="eyebrow">${legal ? 'Kern' : en ? 'Tutorial' : 'Anleitung'}</div>
<h1>${heading}</h1>`
}
${content}
<a class="btn" href="${home}">${en ? 'Back to Kern' : 'Zurück zu Kern'}</a>
</main>
${footer}</body></html>
`
}

if (process.argv.includes('--sample-notice')) {
  process.stdout.write(
    notice({ name: 'Test Person', street: 'Example 1', city: '00000 Test', country: 'Example' }),
  )
  process.exit(0)
}

generateIdentity(output)
for (const page of [...pages, ...trials]) {
  const en = page.lang === 'en'
  if (page.kind === 'editor') {
    const offline = readFileSync(join(root, 'dist/kern/editor.txt'), 'utf8').replaceAll('\r\n', '\n')
    output('editor.html', editorPage(offline, version))
    continue
  }
  const body =
    page.kind === 'home'
      ? localize(template, en)
          .replace('<html lang="de">', '<html lang="' + page.lang + '">')
          .replace('{{metadata}}', metadata(page, version, { graph: npm, ledger: ledgerNpm }))
          .replace('{{switch}}', language(page))
          .replace('{{version}}', version)
          .replaceAll('{{ledgerNpmVersion}}', ledgerNpm.version)
          .replaceAll('{{ledgerNpmUrl}}', ledgerNpm.url)
          .replaceAll('{{ledgerReleaseUrl}}', ledgerNpm.release)
          .replaceAll('{{ledgerChangesUrl}}', ledgerNpm.changes)
          .replaceAll('{{npmVersion}}', npm.version)
          .replaceAll('{{npmUrl}}', npm.url)
          .replace('{{releaseLabel}}', releaseLabel(npm, en))
          .replace('{{ledgerReleaseLabel}}', releaseLabel(ledgerNpm, en))
          .replaceAll('{{releaseUrl}}', npm.release)
          .replaceAll('{{changesUrl}}', npm.changes)
          .replaceAll('{{commit}}', commit)
          .replaceAll('{{ledgerCommit}}', ledgerCommit)
          .replace('{{faq}}', faq(en))
          .replaceAll('{{learn}}', en ? '/en/learn/' : '/lernen/')
      : page.trial || page.kind === 'research'
        ? subpage(page, null, research(page).replace(/^ +$/gm, ''))
        : page.kind === 'brand' || page.kind === 'operations'
          ? subpage(page, null, page.kind === 'brand' ? brand(en) : operations(en))
          : subpage(
              page,
              en
                ? 'Learn Kern by building an upload planner'
                : 'Kern lernen am Beispiel eines Upload-Planers',
              guide(en).replaceAll('<pre>', '<pre tabindex="0">'),
            )
  if (/\{\{\w+\}\}|data-en=|data-label=/.test(body)) throw Error('Incomplete page ' + page.path)
  output(page.path + 'index.html', body)
}
output(
  'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages.map((p) => '  <url><loc>' + origin + p.path + '</loc></url>').join('\n') +
    '\n</urlset>\n',
)
output('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n')
output(
  'llms.txt',
  `# Kern

> Kern ${version} is an MIT-licensed, typed dataflow language. Programs are JSON graphs. It supports targeted changes by node ID, built-in tests and execution as bytecode. Running programs does not require an AI model.

- [Kern Graph](${origin}/en/#graph) checks types, runs programs and tests changes.
- [Kern Ledger](${origin}/en/#ledger) keeps an opt-in encrypted history of proposals, tests and revisions. The public example stores nothing.

## Start here

- [npm · kern-graph ${npm.version}](${npm.url}) · Node.js 20+ · \`npm install kern-graph\` · \`npx kern --version\`
- [${releaseLabel(npm, true)} and packaged downloads](${npm.release}) · [Changelog](${npm.changes})
- [npm · kern-ledger ${ledgerNpm.version}](${ledgerNpm.url}) · \`npm install kern-ledger\` · \`npx kern-ledger --help\`
- [${ledgerNpm.security ? 'Ledger security update' : 'Ledger release'}](${ledgerNpm.release}) · [Ledger changelog](${ledgerNpm.changes})

- [English overview and browser playground](${origin}/en/)
- [Deutsch und interaktiver Playground](${origin}/)
- [English editor](${origin}${editorPath}?lang=en)
- [Deutschsprachiger Editor](${origin}${editorPath})
- [Restock a shop in full cartons](${origin}/en/?example=stock#playground)
- [Route a support incident](${origin}/en/?example=support#playground)
- [Build an upload planner](${origin}/en/learn/)
- [Anleitung auf Deutsch](${origin}/lernen/)
- [Operation reference with runnable examples](${origin}/en/operations/)
- [Alle Operationen mit Beispielen](${origin}/operationen/)

- [Pilot findings and synthetic review checks](${origin}/en/research/#results)
- [Research and local previews](${origin}/en/research/)
- [Forschung und lokale Vorschauen](${origin}/forschung/)

## Brand and media

- [Logo files, press description and visual guidelines](${origin}/en/brand/)
- [Markenhandbuch und Vorlagen](${origin}/marke/)

## Reference for the version running here

- [Repository at the exact revision](${repo}/tree/${commit})
- [Program generation rules](${origin}/kern/AI.md)
- [JSON schema](${repo}/blob/${commit}/kern.schema.json)
- [Technical reference](${repo}/blob/${commit}/docs/ai/reference.md)
- [Machine-readable model context](${repo}/blob/${commit}/docs/ai/context.json)
- [Release notes](${repo}/blob/${commit}/CHANGELOG.md)
- [Kern Ledger source and tests](https://github.com/fabus961/kern-ledger/tree/${ledgerCommit})
- [Ledger Vault, costs and pinned recovery](https://github.com/fabus961/kern-ledger/blob/${ledgerCommit}/docs/users/vault.md)
- [Kern Ledger and signed backups](https://github.com/fabus961/kern-ledger/blob/${ledgerCommit}/docs/users/ledger.md)
- [Offline editor guide](${repo}/blob/${commit}/docs/users/editor.md)
- [Bytecode specification](${repo}/blob/${commit}/BYTECODE.md)
- [Interim evidence and open decisions, no new model or participant results](${repo}/blob/${commit}/docs/decisions/research-status.md)
- [Pilot results, counterexample and assessment of practical use](${repo}/blob/${commit}/docs/decisions/research-review.md)
- [Interview guide and synthetic controls, no interview results](${repo}/blob/${commit}/docs/decisions/needs.md)
- [S2 scoring, isolated mock reads and complete attempt checks on synthetic cases](${repo}/blob/${commit}/docs/decisions/study-s2.md)
- [Synthetic exercises with JavaScript, settings and Kern](${repo}/blob/${commit}/docs/decisions/rehearsals.md)
- [Local review exercise, simulated assignments and scoring without participants](${repo}/blob/${commit}/docs/decisions/rehearsals.md#r-08--simulate-review-sessions)
- [Six comparison arms, input bytes and fixed responses without model calls](${repo}/blob/${commit}/docs/decisions/rehearsals.md#r-09--rehearse-six-variants)
- [Restart and interruption checks with synthetic attempts](${repo}/blob/${commit}/docs/decisions/rehearsals.md#resume-after-process-termination)
- [Capacity and payback scenarios based on assumptions](${repo}/blob/${commit}/docs/decisions/rehearsals.md#r-10-and-r-11--capacity-and-operating-cost)
- [Proposed evaluation and decision criteria](${repo}/blob/${commit}/docs/decisions/research-plan.md)
- [Research tasks for each project role](${repo}/blob/${commit}/docs/roles/README.md)
- [Limitations and research questions](${repo}/blob/main/ROADMAP.md)
`,
)

// Public forks link to the operator's notice by URL. Only the hosting checkout renders personal data.
function notice(operator) {
  const address = ['name', 'street', 'city', 'country'].map((key) => {
    const line = operator[key]
    if (typeof line !== 'string' || !line.trim()) throw Error('Missing operator field ' + key)
    return line.trim().replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  })
  return subpage(
    { kind: 'imprint', lang: 'de' },
    'Impressum',
    '<h2>Anbieter gemäß § 18 Abs. 1 MStV</h2><address data-nosnippet>' +
      address.join('<br>') +
      '</address>',
  )
}
if (process.argv.includes('--operator')) {
  output(
    'impressum/index.html',
    notice(JSON.parse(readFileSync(join(root, 'operator.private.json'), 'utf8'))),
  )
}
console.log(
  (check ? 'Checked' : 'Built') + ' Kern ' + version + ' · ' + pages.length + ' indexable pages',
)
