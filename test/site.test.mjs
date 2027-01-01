import { createHash } from 'node:crypto'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { samples, version, commit, ledgerCommit } from '../dist/kern/data.js'
import * as Kern from '../dist/kern/kern.js'

const root = fileURLToPath(new URL('../dist/', import.meta.url))
const read = (file) => readFileSync(resolve(root, file), 'utf8').replaceAll('\r\n', '\n')

test('Kern · pinned version and expected outputs for the five playground programs', () => {
  assert.match(version, /^\d+\.\d+\.\d+/)
  assert.match(commit, /^[0-9a-f]{40}$/)
  const expected = {
    stock: { netStock: 37, shortfall: 23, cartons: 2, orderUnits: 24 },
    support: { pageOnCall: true, queue: 'onCall' },
    upload: { mode: 'chunked', partCount: 13 },
    batch: { parts: [2, 3, 11], total: 16 },
    monitor: { sampleCount: 3, averageMs: 240, alert: true },
  }
  for (const [name, out] of Object.entries(expected)) {
    const { p, input, mock } = samples[name]
    assert.deepEqual(Kern.run(p, input, { mock }).out, out, name)
  }
})

for (const [name, { p, input, mock }] of Object.entries(samples)) {
  test('Kern · ' + name + ' als JSON und Bytecode, einschließlich aller eingebetteten Fälle', () => {
    assert.equal(Kern.check(p).valid, true)
    const report = Kern.test(p)
    assert.ok(report.passed > 0)
    assert.equal(report.failed, 0, JSON.stringify(report.results))
    assert.equal(report.passed, p.tests.length)

    const bytes = Kern.compile(p)
    const vm = Kern.load(bytes)
    assert.deepEqual(Kern.compile(Kern.decompile(bytes)), bytes)
    const options = { mock, trace: true }
    assert.deepEqual(vm.run(input, options), Kern.run(p, input, options))
    for (const example of p.tests) {
      const opts = { state: example.state, mock: example.mock }
      const result = vm.run(example.in, opts)
      assert.deepEqual(result, Kern.run(p, example.in, opts))
      assert.deepEqual(result.out, example.out)
      if (example.next) assert.deepEqual(result.state, example.next)
    }
  })
}

test('Kern · Upload-Schwelle und eine Regression bei genau 50 MB', () => {
  const { p } = samples.upload
  const vm = Kern.load(Kern.compile(p))
  for (const [sizeMB, mode, partCount] of [
    [0, 'reject', 0],
    [50, 'direct', 1],
    [50.25, 'chunked', 6],
    [51, 'chunked', 6],
    [60, 'chunked', 6],
    [61, 'chunked', 7],
  ]) {
    assert.deepEqual(vm.run({ sizeMB }).out, { mode, partCount })
  }
  const regression = structuredClone(p)
  regression.let.chunked = ['ge', '$sizeMB', 50]
  assert.ok(Kern.test(regression).failed > 0)
})

test('Kern · Leerstapel, Rundung und Typgrenzen', () => {
  const { p } = samples.batch
  const vm = Kern.load(Kern.compile(p))
  assert.deepEqual(vm.run({ sizes: [] }).out, { parts: [], total: 0 })
  assert.deepEqual(vm.run({ sizes: [-10, 0, 0.1, 10, 10.1] }).out, { parts: [0, 0, 1, 1, 2], total: 4 })
  for (const sizes of [['10'], Array(Kern.catalog().limits.list + 1).fill(1)]) {
    assert.throws(() => vm.run({ sizes }), { code: 'TYPE' })
  }
})

test('Kern · Monitor mit Gleichstand, leeren Daten und Folgezustand', () => {
  const { p, mock } = samples.monitor
  const vm = Kern.load(Kern.compile(p))
  const first = vm.run({ thresholdMs: 200 }, { mock })
  assert.deepEqual(first.state, { runs: 1, alerts: 1 })
  const second = vm.run({ thresholdMs: 240 }, { mock, state: first.state })
  assert.deepEqual(second.out, { sampleCount: 3, averageMs: 240, alert: false })
  assert.deepEqual(second.state, { runs: 2, alerts: 1 })
  const response = (values) => ({ samples: { data: { values } } })
  const empty = vm.run({ thresholdMs: 0 }, { mock: response([]), state: second.state })
  assert.deepEqual(empty.out, { sampleCount: 0, averageMs: 0, alert: false })
  assert.deepEqual(empty.state, { runs: 3, alerts: 1 })
  assert.throws(() => vm.run({ thresholdMs: 0 }, { mock: response(['12']) }), { code: 'TYPE' })
})

test('Paket · Offline-Editor enthält Runtime, KI-Anleitung und MIT-Lizenz', () => {
  const html = read('editor.html')
  const license = read('kern/LICENSE.txt').trim()
  const prompt = read('kern/AI.md').trimEnd()
  assert.match(license, /MIT License/)
  assert.match(license, /Permission is hereby granted/)
  assert.ok(html.includes(license))
  assert.ok(
    prompt.length > 0 && html.includes(JSON.stringify(prompt).slice(1, -1).replaceAll('<', '\\u003c')),
  )
  assert.match(html, /connect-src 'none'/)
  assert.doesNotMatch(html, /<script\b[^>]*\ssrc\s*=/i)
  for (const module of ['codec', 'kern']) {
    const source = read('kern/' + module + '.js')
      .replace(/^import .* from '\.\/codec\.js';$/gm, '')
      .replace(/^export /gm, '')
    assert.ok(
      html.includes(source),
      'Offline-Editor und Website verwenden verschiedene Module: ' + module,
    )
  }
  for (const font of ['manrope', 'mono']) {
    assert.match(read('assets/fonts/' + font + '-OFL.txt'), /SIL Open Font License/i)
    assert.ok(statSync(resolve(root, 'assets/fonts/' + font + '.woff2')).size > 0)
  }
})

// Inspect static attributes only. Ignore markup-like strings inside scripts and comments.
function markup(html) {
  const ids = new Set(),
    urls = []
  const text = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(<(script|style)\b[^>]*>)[\s\S]*?<\/\2\s*>/gi, '$1')
  for (const tag of text.matchAll(/<[a-z][\w:-]*\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)) {
    for (const attr of tag[1].matchAll(/\s(id|href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
      const value = (attr[2] ?? attr[3] ?? attr[4]).replaceAll('&amp;', '&')
      if (attr[1].toLowerCase() === 'id') ids.add(value)
      else urls.push(value)
    }
  }
  return { ids, urls }
}

function checkLinks(index) {
  const page = markup(index)
  assert.ok(page.urls.length, 'Keine Verweise in index.html gefunden')
  const seen = new Set()
  function verify(raw, parent) {
    const ref = raw.trim()
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(ref)) return
    const url = new URL(ref, parent)
    const name = decodeURIComponent(url.pathname.slice(1)).replace(/(^|\/)$/, '$1index.html')
    const file = resolve(root, name)
    assert.ok(file.startsWith(root), 'Pfad außerhalb von dist: ' + name)
    if (name !== 'index.html') {
      const info = statSync(file, { throwIfNoEntry: false })
      assert.ok(info?.isFile() && info.size > 0, 'Fehlende oder leere Datei: ' + name)
    }
    if (url.hash && /\.(?:html?|svg)$/i.test(name)) {
      const target = name === 'index.html' ? page : markup(read(name))
      const id = decodeURIComponent(url.hash.slice(1))
      assert.ok(target.ids.has(id), 'Fehlende ID: ' + name + '#' + id)
    }
    if (!/\.css$/i.test(name) || seen.has(file)) return
    seen.add(file)
    const css = read(file).replace(/\/\*[\s\S]*?\*\//g, '')
    for (const match of css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^()]*?))\s*\)/gi))
      verify(match[1] ?? match[2] ?? match[3], url)
  }
  for (const ref of page.urls) verify(ref, 'https://local.invalid/index.html')
}

test('Linkprüfung · erkennt fehlende Ziele und überspringt externe Adressen', () => {
  checkLinks(
    '<a href="#ziel"></a><p id="ziel"></p><a href="/editor.html?q=1"></a>' +
      '<a href="https://example.invalid/#extern"></a><img src="//example.invalid/asset">' +
      '<!-- <img src="absent.png"> --><script>const text = \'<a href="#kein-ziel">\'</script>',
  )
  assert.throws(() => checkLinks('<a href="#absent"></a>'), /Fehlende ID/)
  assert.throws(() => checkLinks('<img src="assets/absent.png">'), /Fehlende oder leere Datei/)
})

test('Website · lokale href, src, Sprungziele und CSS-Ressourcen sind vorhanden', () => {
  checkLinks(read('index.html'))
})

import { editorPage } from '../tools/metadata.mjs'

test('Download · beide Sprachen bieten das eigenständige Original ohne Hosting-Metadaten an', () => {
  const offline = read('kern/editor.txt')
  assert.ok(offline.startsWith('<!doctype html>'))
  assert.ok(offline.includes('Kern ' + version))
  assert.doesNotMatch(offline, /<script\b[^>]*\ssrc\s*=/i)
  assert.ok(editorPage(offline, version) === read('editor.html'))
  for (const home of ['index.html', 'en/index.html']) {
    assert.ok(read(home).includes('href="/kern/editor.txt?rev=' + commit + '" download="Kern.html"'))
  }
})

test('Both home pages define typed dataflow and both editors carry the same runnable lessons', () => {
  for (const file of ['index.html', 'en/index.html']) {
    const home = read(file)
    assert.match(
      home,
      /Kern ist eine typisierte Datenflusssprache\.|Kern is a typed dataflow language\./,
    )
    assert.doesNotMatch(home, /Programmiersprache für KI-Agenten|programming language for AI agents/i)
    assert.deepEqual(
      [...home.matchAll(/data-example="(\w+)"/g)].map((m) => m[1]).sort(),
      Object.keys(samples).sort(),
    )
  }
  for (const file of ['editor.html', 'kern/editor.txt']) {
    const data = JSON.parse(read(file).match(/^const data=(.+);$/m)[1])
    for (const id of ['stock', 'support']) assert.deepEqual(data.lessons[id], samples[id])
  }
})

test('Ledger connects the patch demo to the pinned manual and opt-in editor',()=>{
  for (const [file,title] of [['index.html','Ausgangsregel'],['en/index.html','Original rule']]) {
    const html=read(file)
    assert.ok(html.includes('id="ledger"'))
    assert.ok(html.includes(title))
    assert.match(ledgerCommit, /^[0-9a-f]{40}$/)
    assert.ok(html.includes('href="https://github.com/fabus961/kern-ledger"'))
    for (const doc of ['users/ledger', 'users/vault', 'decisions/ledger-assurance', 'decisions/ADR-008-ledger'])
      assert.ok(html.includes('/kern-ledger/blob/' + ledgerCommit + '/docs/' + doc + '.md'))
    assert.ok(read('llms.txt').includes('/kern-ledger/tree/' + ledgerCommit))
    assert.ok(html.includes('id="ledger-editor"'))
  }
  assert.ok(read('editor.html').includes('ledgerStart'))
  assert.ok(read('llms.txt').includes('docs/users/ledger.md'))
})

test('The hosted editor preserves the script pinned by the offline content security policy', () => {
  for (const file of ['editor.html', 'kern/editor.txt']) {
    const html = read(file)
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    assert.equal(scripts.length, 1)
    const digest = createHash('sha256').update(scripts[0][1]).digest('base64')
    assert.ok(html.includes("script-src 'sha256-" + digest + "';"))
    assert.ok(html.includes("script-src-attr 'none'"))
    assert.ok(html.includes("connect-src 'none'"))
  }
})
