import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../dist/site.css', import.meta.url), 'utf8')
const home = readFileSync(new URL('../src/home.html', import.meta.url), 'utf8')
const glyphs = readFileSync(new URL('../src/wordmark-path.txt', import.meta.url), 'utf8').trim()
const symbol = home.match(/<symbol id="mark" viewBox="0 0 40 40">(.+?)<\/symbol>/)[1]
const names = {
  mint: 'Mint',
  bg: 'Ink',
  ink: 'Chalk',
  pine: 'Pine',
  muted: 'Slate',
  surface: 'Surface',
  control: 'Control',
  line: 'Line',
  dim: 'Dim',
  rim: 'Rim',
}
export const palette = Object.entries(names).map(([id, name]) => {
  const hex = css.match(new RegExp('--' + id + ':\\s*(#[0-9a-f]{6});', 'i'))[1].toUpperCase()
  return { name, id, hex }
})

export const color = Object.fromEntries(palette.map(({ name, hex }) => [name, hex]))
const mark = (fill) =>
  '<g fill="none" stroke="' +
  fill +
  '" stroke-linejoin="round">' +
  symbol.replaceAll('currentColor', fill) +
  '</g>'
const wrap = (w, h, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>\n`
const lockup = (accent, ink) =>
  mark(accent) +
  '<path transform="translate(45 32.9) scale(.01833 -.01833)" fill="' +
  ink +
  '" d="' +
  glyphs +
  '"/>'
const tokens = {
  color: Object.fromEntries(palette.map(({ name, hex }) => [name.toLowerCase(), hex])),
  font: { sans: 'Manrope', mono: 'JetBrains Mono' },
  weight: { body: 500, heading: 700, wordmark: 800 },
  radius: { button: '10px', panel: '17px' },
  space: { unit: '4px', small: '8px', regular: '16px', large: '24px', section: '48px' },
  logo: { clearSpaceRatio: 0.25, minMark: '20px', minLockup: '96px' },
}
function asCss() {
  const fields = Object.entries(tokens).flatMap(([group, values]) =>
    Object.entries(values).map(([key, v]) => {
      const id = key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())
      return '  --kern-' + group + '-' + id + ': ' + (group === 'font' ? JSON.stringify(v) : v) + ';'
    }),
  )
  return ':root {\n' + fields.join('\n') + '\n}\n'
}
export function generateIdentity(output) {
  const asset = (name, text) => output('assets/brand/' + name, text)
  asset('tokens.json', JSON.stringify(tokens, null, 2) + '\n')
  asset('tokens.css', asCss())
  const { Mint, Ink, Chalk, Pine } = color
  for (const [variant, accent, ink] of [
    ['dark', Mint, Chalk],
    ['light', Pine, Ink],
    ['white', '#FFFFFF', '#FFFFFF'],
    ['black', '#000000', '#000000'],
  ]) {
    asset('kern-' + variant + '.svg', wrap(124, 40, 'Kern', lockup(accent, ink)))
  }
  for (const [variant, fill] of [
    ['mint', Mint],
    ['black', '#000000'],
    ['white', '#FFFFFF'],
  ]) {
    asset('kern-mark-' + variant + '.svg', wrap(40, 40, 'Kern', mark(fill)))
  }
  asset(
    'kern-avatar.svg',
    wrap(
      64,
      64,
      'Kern',
      '<rect width="64" height="64" fill="' +
        Ink +
        '"/><g transform="translate(12 12)">' +
        mark(Mint) +
        '</g>',
    ),
  )
  output(
    'assets/mark.svg',
    wrap(
      48,
      48,
      'Kern',
      '<rect width="48" height="48" rx="11" fill="' +
        Ink +
        '"/><g transform="translate(4 4)">' +
        mark(Mint) +
        '</g>',
    ),
  )
  asset(
    'lockups.svg',
    wrap(
      960,
      300,
      'Kern · dark / light',
      `
 <rect width="480" height="300" fill="${Ink}"/><rect x="480" width="480" height="300" fill="${Chalk}"/>
 <g transform="translate(85 100) scale(2.5)">${lockup(Mint, Chalk)}</g>
 <g transform="translate(565 100) scale(2.5)">${lockup(Pine, Ink)}</g>`,
    ),
  )
  // The mark spans four grid units. One further unit on each side stays empty.
  asset(
    'construction.svg',
    wrap(
      540,
      370,
      'Kern · 40 + 2 × 10',
      `
 <defs><pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#719a8a" stroke-width=".6" opacity=".24"/></pattern>
 <radialGradient id="light"><stop stop-color="#113429"/><stop offset="1" stop-color="${Ink}"/></radialGradient></defs>
 <rect width="540" height="370" fill="url(#light)"/><rect width="540" height="370" fill="url(#grid)"/>
 <g stroke="#679586" fill="none" stroke-width=".9">
 <rect x="120" y="35" width="300" height="300" stroke-dasharray="4 5"/>
 <path d="M170 8V358M370 8V358M70 85H470M70 285H470M28 185H512M270 25V345" opacity=".65"/>
 <circle cx="270" cy="185" r="100" opacity=".55"/>
 <path d="M112 35h16M120 27v16M412 35h16M420 27v16M112 335h16M120 327v16M412 335h16M420 327v16" stroke="${Mint}" stroke-width="1.6"/>
 <path d="M120 61h50m-50 -4v8m50 -8v8M440 85v200m-5 0h10m-10 -200h10" stroke="${Mint}"/></g>
 <g font-family="monospace" font-size="16" fill="${Mint}"><text x="140" y="54">x</text><text x="451" y="191">4x</text></g>
 <g transform="translate(170 85) scale(5)">${mark(Mint)}</g>`,
    ),
  )
}
