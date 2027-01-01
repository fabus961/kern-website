// A length-prefixed inventory followed by the exact static bytes, stored as one R2 object.
export const host = 'https://kern-graph.fabus961.chatgpt.site'
export const route = '/_kern/revision'
export const limit = 8 * 1024 * 1024
export const repository = 'fabus961/kern-website'
export const types = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8',
  txt: 'text/plain; charset=utf-8', md: 'text/markdown; charset=utf-8', xml: 'application/xml',
  json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', jpg: 'image/jpeg',
  png: 'image/png', woff2: 'font/woff2', pdf: 'application/pdf', zip: 'application/zip',
}

const utf8 = new TextDecoder('utf-8', { fatal: true })
export const isSha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value)
export const isRevision = value => value === 'bootstrap' || (typeof value === 'string' && /^[0-9a-f]{32}$/.test(value))
export const audience = hash => host + route + '/sha256/' + hash

function check(ok) {
  if (!ok) throw Error('Invalid mirror bundle')
}

export function pack(commit, previous, entries) {
  const files = entries.map(([path, bytes]) => [path, bytes.byteLength])
  const header = new TextEncoder().encode(JSON.stringify({ commit, previous, files }))
  const size = files.reduce((total, [, length]) => total + length, header.length + 4)
  check(size <= limit)
  const data = new Uint8Array(size)
  new DataView(data.buffer).setUint32(0, header.length)
  data.set(header, 4)
  let offset = header.length + 4
  for (const [, bytes] of entries) {
    data.set(bytes, offset)
    offset += bytes.length
  }
  unpack(data)
  return data
}

export function unpack(bytes) {
  check(bytes.byteLength <= limit && bytes.byteLength > 4)
  const length = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0)
  check(length <= 65536 && length + 4 < bytes.length)
  const { commit, previous, files } = JSON.parse(utf8.decode(bytes.subarray(4, length + 4)))
  check(isSha(commit) && isRevision(previous) && Array.isArray(files) && files.length <= 512)
  const assets = new Map()
  let offset = length + 4
  for (const [path, size] of files) {
    check(typeof path === 'string' && path.length <= 200 && !assets.has(path))
    check(/^(?:[\w-]+\/)*[\w-]+(?:\.[\w-]+)*\.[A-Za-z0-9]+$/.test(path))
    check(!/^(?:impressum|_kern|server)\b/i.test(path) && !/private|credentials|secrets?|tokens?\.(?!css|json)/i.test(path))
    check(Object.hasOwn(types, path.split('.').at(-1)))
    check(Number.isSafeInteger(size) && size > 0 && offset + size <= bytes.length)
    assets.set(path, bytes.subarray(offset, offset + size))
    offset += size
  }
  check(offset === bytes.length)
  for (const path of ['index.html', 'en/index.html', 'editor.html', 'kern/data.js', 'kern/editor.txt',
    'app.js', 'site.css', 'sitemap.xml', 'robots.txt', 'llms.txt']) check(assets.has(path))
  const text = path => utf8.decode(assets.get(path))
  const links = Array.from(text('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g), m => m[1])
  check(links.includes(host + '/') && links.includes(host + '/editor') && links.every(link => link.startsWith(host + '/')))
  check(text('robots.txt').includes('Sitemap: ' + host + '/sitemap.xml'))
  for (const path of ['', 'en/']) check(text(path + 'index.html').includes('rel="canonical" href="' + host + '/' + path + '"'))
  return { commit, previous, assets }
}

export async function digest(bytes) {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  return Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('')
}
