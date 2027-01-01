import { existsSync } from 'node:fs'
import { version } from '../dist/kern/data.js'

export const primary = 'https://kern-artificial.dev'
export const mirror = 'https://kern-graph.fabus961.chatgpt.site'
const sites = process.env.KERN_SITE_TARGET === 'sites' || existsSync(new URL('../.openai/hosting.json', import.meta.url))
export const origin = sites ? mirror : primary
export const editorPath = sites ? '/editor' : '/editor.html'
export const repo = 'https://github.com/fabus961/kern'
export const imprint = mirror + '/impressum/'
const image = origin + '/assets/share.jpg'

export const pages = [
  {
    path: '/',
    lang: 'de',
    kind: 'home',
    title: 'Kern Graph und Ledger – Regeln testen und Änderungen verfolgen',
    description:
      'Kern ist eine typisierte Datenflusssprache. Teste Regeln in Kern Graph und verfolge Änderungen mit Kern Ledger. Probiere beide im Browser aus.',
  },
  {
    path: '/en/',
    lang: 'en',
    kind: 'home',
    title: 'Kern Graph and Ledger – Test rules and trace changes',
    description:
      'Kern is a typed dataflow language. Test rules with Kern Graph and trace changes with Kern Ledger. Try both in your browser.',
  },
  {
    path: '/lernen/',
    lang: 'de',
    kind: 'guide',
    title: 'Kern lernen – Upload-Planer mit JSON-Graph und Tests',
    description:
      'Schreibe dein erstes Kern-Programm. Am Beispiel eines Upload-Planers lernst du Knoten, Trace und Tests für die Grenze zwischen 50 und 51 MB kennen.',
  },
  {
    path: '/en/learn/',
    lang: 'en',
    kind: 'guide',
    title: 'Learn Kern – Build and test a JSON upload planner',
    description:
      'Write your first Kern program. Follow a file upload decision from input to output and use a boundary test to catch a faulty patch at 50 MB.',
  },
  {
    path: '/operationen/',
    lang: 'de',
    kind: 'operations',
    title: 'Kern – Alle 30 Operationen mit ausführbaren Beispielen',
    description:
      'Suche eine Kern-Operation, ändere die Eingaben im Graphen und prüfe das Ergebnis. Kopiere das vollständige JSON-Programm mit seinen Testfällen.',
  },
  {
    path: '/en/operations/',
    lang: 'en',
    kind: 'operations',
    title: 'Kern – All 30 operations with runnable examples',
    description:
      'Find a Kern operation, change the inputs in the graph and check the result. Copy a complete JSON program with built-in tests for each operation.',
  },
  {
    path: '/marke/',
    lang: 'de',
    kind: 'brand',
    title: 'Kern Brandbook – Logo, Farben und Pressematerial',
    description:
      'Lade das Kern-Logo als SVG und PNG, Design-Tokens und Pressebilder herunter. Das Markenhandbuch zeigt Farben, Typografie, Bildsprache und Textbeispiele.',
  },
  {
    path: '/en/brand/',
    lang: 'en',
    kind: 'brand',
    title: 'Kern brand guidelines – Logos, colors and press kit',
    description:
      'Download the Kern logo in SVG and PNG, design tokens and media assets. Explore the visual identity, typefaces, press description and usage guidelines.',
  },
  {
    path: '/forschung/',
    lang: 'de',
    kind: 'research',
    title: 'Kern Forschung – Regeländerungen prüfen',
    description:
      'Erkunde die Prüfübung, den Gesprächsleitfaden und die bisherigen Befunde zu Kern. Die öffentliche Vorschau übermittelt keine Antworten.',
  },
  {
    path: '/en/research/',
    lang: 'en',
    kind: 'research',
    title: 'Kern research – Reviewing rule changes',
    description:
      'Explore the review exercise, interview questions and current findings about Kern. The public preview sends no answers.',
  },
  {
    path: editorPath,
    lang: 'de',
    kind: 'editor',
    title: 'Kern-Editor – JSON-Graphen ausführen und testen',
    description:
      'Öffne Kern-Programme, bearbeite Knoten und prüfe Tests, Trace und Bytecode. Der Editor arbeitet lokal im Browser und lässt sich offline nutzen.',
  },
]

export function metadata(page, revision = version, packages) {
  const { title, description, path, kind, lang } = page
  const url = origin + path
  const en = lang === 'en'
  const localized = pages.filter((item) => item.kind === kind)
  const alternates =
    localized.length > 1 ? [...localized, { lang: 'x-default', path: localized[0].path }] : []
  const main = { '@id': origin + '/#language' }
  const site = { '@id': origin + '/#site' }
  const graph = [
    { '@type': 'WebSite', ...site, name: 'Kern', url: origin + '/', inLanguage: ['de', 'en'] },
    {
      '@type': 'ComputerLanguage',
      ...main,
      name: 'Kern',
      url: origin + '/',
      sameAs: repo,
      description: en
        ? 'Kern is an open-source, typed dataflow language with a JSON graph syntax.'
        : 'Kern ist eine quelloffene, typisierte Datenflusssprache mit JSON-Graphen.',
    },
    ...(kind === 'home' ? [] : [
      {
        '@type': 'SoftwareSourceCode',
        '@id': origin + '/#source',
        name: 'Kern',
        codeRepository: repo,
        version: revision,
        license: repo + '/blob/main/LICENSE',
        programmingLanguage: 'JavaScript',
        about: main,
      },
    ]),
    {
      '@type': kind === 'guide' ? 'TechArticle' : 'WebPage',
      '@id': url + '#page',
      name: title,
      headline: title,
      url,
      inLanguage: lang,
      isPartOf: site,
      about: main,
      description,
      image,
    },
  ]
  if (kind === 'home') {
    for (const [name, pkg, repository] of [
      ['Graph', packages.graph, repo],
      ['Ledger', packages.ledger, repo + '-ledger'],
    ]) {
      graph.push({
        '@type': 'SoftwareSourceCode',
        '@id': origin + '/#kern-' + name.toLowerCase(),
        name: 'Kern ' + name,
        url: url + '#' + name.toLowerCase(),
        codeRepository: repository,
        sameAs: pkg.url,
        version: pkg.version,
        license: repository + '/blob/main/LICENSE',
        programmingLanguage: 'JavaScript',
        about: main,
      })
    }
  }
  if (kind === 'editor')
    graph.push({
      '@type': 'WebApplication',
      name: 'Kern-Editor',
      url,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Web',
      softwareVersion: revision,
      license: repo + '/blob/main/LICENSE',
      isAccessibleForFree: true,
      about: main,
    })
  const preview = en
    ? 'Kern – Trace the logic. Test the change.'
    : 'Kern – Logik verfolgen. Änderungen testen.'
  return [
    '<title>' + title + '</title>',
    '<meta name="description" content="' + description + '">',
    '<meta name="robots" content="index,follow,max-image-preview:large">',
    '<link rel="canonical" href="' + url + '">',
    ...alternates.map(
      (a) => '<link rel="alternate" hreflang="' + a.lang + '" href="' + origin + a.path + '">',
    ),
    ...Object.entries({
      'og:type': kind === 'guide' ? 'article' : 'website',
      'og:site_name': 'Kern',
      'og:locale': en ? 'en_US' : 'de_DE',
      'og:title': title,
      'og:description': description,
      'og:url': url,
      'og:image': image,
      'og:image:type': 'image/jpeg',
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': preview,
    }).map(([key, value]) => '<meta property="' + key + '" content="' + value + '">'),
    ...Object.entries({
      card: 'summary_large_image',
      title,
      description,
      image,
      'image:alt': preview,
    }).map(([key, value]) => '<meta name="twitter:' + key + '" content="' + value + '">'),
    '<script type="application/ld+json">' +
      JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c') +
      '</script>',
  ].join('\n  ')
}

// Add the site shell at build time. The editor keeps its original local-only runtime.
const editorSkin = `
@font-face{font-family:Manrope;src:url('/assets/fonts/manrope.woff2') format('woff2');font-weight:200 800;font-display:swap}
@font-face{font-family:JetBrains;src:url('/assets/fonts/mono.woff2') format('woff2');font-weight:100 800;font-display:swap}
:root{--mono:JetBrains,monospace}
body{font-family:Manrope,system-ui,sans-serif}
header{background:#060909}
header .brand{color:var(--ink);font-weight:800;text-decoration:none}
header .brand:hover,footer a:hover{color:var(--mint)}
header .brand:after{content:'/ Editor';font:500 13px var(--mono);letter-spacing:0;color:var(--sub)}
footer a{color:var(--sub);font:600 12px Manrope,system-ui;text-decoration:none;flex:none}
footer{min-height:36px}
footer a:focus-visible,header a:focus-visible{outline:2px solid var(--mint);outline-offset:3px}
#language{color:var(--mint);border:1px solid var(--line);margin-inline:5px}
@media(max-width:980px){header .brand:after{display:none}}
@media(max-width:720px){footer{flex-wrap:wrap;height:auto;padding-block:9px}#state{min-width:0}footer a{font-size:11px}}
`
const homeLink = '<a class="brand" href="/" data-de="/" data-en="/en/" aria-label="Kern">'
const editorLinks =
  '<i></i><a href="/lernen/" data-de="/lernen/" data-en="/en/learn/">Anleitung</a>' +
  '<a href="/operationen/" data-de="/operationen/" data-en="/en/operations/">Operationen</a>' +
  '<a href="' +
  imprint +
  '">Impressum</a>'
export function editorPage(source, revision) {
  const meta = metadata(
    pages.find((p) => p.kind === 'editor'),
    revision,
  )
  const html = source
    .replace(/<title>[^<]+<\/title>/, meta)
    .replace('img-src data:;', "img-src data:; font-src 'self';")
    .replace('<div class="brand">', homeLink)
    .replace('</svg>Kern</div>', '</svg>Kern</a>')
    .replace('</style>', editorSkin + '</style>')
    .replace('</footer>', editorLinks + '</footer>')
  if (!html.includes(imprint) || !html.includes(meta)) throw Error('Editor template changed')
  return html
}
