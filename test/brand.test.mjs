import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { palette } from '../tools/identity.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const dir = 'dist/assets/brand/'
const bytes = (file) => readFileSync(join(root, file))
const read = (file) => bytes(file).toString('utf8')
const style = read('docs/brand/style.md')

test('Brandbook · alle Kapitel sind verlinkt, lokale Ziele und Downloads vorhanden', () => {
  const docs = readdirSync(join(root, 'docs/brand')).filter((name) => name.endsWith('.md'))
  const index = read('docs/brand/README.md')
  for (const name of docs) if (name !== 'README.md') assert.ok(index.includes('](' + name + ')'), name)
  for (const name of ['README.md', 'AGENTS.md', 'docs/README.md', ...docs.map((n) => 'docs/brand/' + n)]) {
    for (const [, target] of read(name).matchAll(/\]\(([^)]+)\)/g)) {
      const local = target.split('#')[0]
      if (!local || /^https?:/.test(local)) continue
      const path = resolve(root, dirname(name), local)
      assert.ok(path.startsWith(root) && existsSync(path), name + ' → ' + target)
    }
  }
  for (const file of ['dist/marke/index.html', 'dist/en/brand/index.html']) {
    const page = read(file)
    const links = [...page.matchAll(/kern-website\/blob\/main\/docs\/brand\/([a-z]+\.md)/g)]
    assert.ok(links.length >= 9)
    for (const [, name] of links) assert.ok(docs.includes(name), name)
    for (const banner of ['repository.jpg', 'ledger-repository.jpg']) {
      assert.ok(page.includes('src="/assets/brand/' + banner + '" width="1600" height="460"'))
      assert.ok(page.includes('href="/assets/brand/' + banner + '" download'))
      assert.ok(bytes(dir + banner).length > 10000)
    }
    assert.ok(page.includes('kern-brand-kit.zip') && page.includes('Kern-Brandbook.pdf'))
  }
})

test('Brandbook · CSS, Farbwerte, Text und Kopierfunktion verwenden dieselben Werte', () => {
  const data = JSON.parse(read(dir + 'tokens.json'))
  const css = read(dir + 'tokens.css')
  for (const [i, { name, hex }] of palette.entries()) {
    assert.equal(data.color[name.toLowerCase()], hex)
    assert.ok(css.includes('--kern-color-' + name.toLowerCase() + ': ' + hex + ';'))
    if (i >= 6) continue
    const rgb = hex
      .slice(1)
      .match(/../g)
      .map((v) => parseInt(v, 16))
      .join(', ')
    assert.ok(style.includes('| ' + name + ' | `' + hex + '` | ' + rgb + ' |'), name)
    for (const lang of ['marke', 'en/brand'])
      assert.ok(read('dist/' + lang + '/index.html').includes('data-color="' + hex + '"'))
  }
})
test('Brandbook · sRGB-Kontraste stimmen mit den dokumentierten Werten überein', () => {
  const luminance = (hex) => {
    const [r, g, b] = hex
      .slice(1)
      .match(/../g)
      .map((s) => parseInt(s, 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const css = read('dist/site.css').toUpperCase()
  const pairs = [
    ...read('docs/brand/accessibility.md').matchAll(/`(#[\dA-F]{6})` \| `(#[\dA-F]{6})` \| (\d+\.\d+) ∶ 1/g),
  ]
  assert.ok(pairs.length >= 15)
  for (const [, fg, bg, expected] of pairs) {
    assert.ok(css.includes(fg) && css.includes(bg), fg + ' / ' + bg)
    const [a, b] = [luminance(fg), luminance(bg)].sort((a, b) => a - b)
    assert.equal(((b + 0.05) / (a + 0.05)).toFixed(2), expected, fg + ' / ' + bg)
  }
})
test('Brandbook · skalierbare Schriftzüge, freigegebene Rastermaße und vollständige PDF', () => {
  for (const theme of ['dark', 'light', 'white', 'black']) {
    const svg = read(dir + 'kern-' + theme + '.svg')
    assert.match(svg, /viewBox="0 0 124 40"/)
    assert.doesNotMatch(svg, /<(?:text|image|script|foreignObject)\b/)
    assert.ok(svg.includes(read('src/wordmark-path.txt').trim()))
  }
  for (const [file, w, h] of [
    ['kern-dark', 1488, 480],
    ['kern-light', 1488, 480],
    ['kern-avatar', 1024, 1024],
  ]) {
    const png = bytes(dir + file + '.png')
    assert.equal(png.readUInt32BE(16), w)
    assert.equal(png.readUInt32BE(20), h)
  }
  const pdf = bytes(dir + 'Kern-Brandbook.pdf').toString('latin1')
  assert.ok(pdf.startsWith('%PDF-') && pdf.trimEnd().endsWith('%%EOF'))
  assert.equal((pdf.match(/\/Type\s*\/Page\b/g) || []).length, 8)
})

test('The two homepages, press material and README share the approved tagline', () => {
  for (const [prefix, tagline] of [['', 'Logik verfolgen. Änderungen testen.'], ['en/', 'Trace the logic. Test the change.']]) {
    const home = read('dist/' + prefix + 'index.html')
    const heading = home.match(/<h1>(.*?)<\/h1>/)[1].replace(/<[^>]+>/g, '').replace(/\s+/g,' ').trim()
    assert.equal(heading, tagline)
    assert.ok(read('dist/' + (prefix ? 'en/brand' : 'marke') + '/index.html').includes(tagline))
    assert.ok(read('docs/brand/voice.md').includes(tagline))
    if (prefix) assert.ok(read('README.md').includes(tagline))
  }
})
