import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { npmRelease } from './npm-release.mjs'
import { pathToFileURL } from 'node:url'
import { primary, mirror, pages } from './metadata.mjs'
import { commit } from '../dist/kern/data.js'

// Only read the two configured hosts. Never follow a URL obtained from a remote sitemap.
export function checkMap(host, xml, robots) {
  const links = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
  const editor = host === primary ? '/editor.html' : '/editor'
  assert.deepEqual(links, pages.map((p) => host + (p.kind === 'editor' ? editor : p.path)))
  assert.deepEqual(robots.split(/\r?\n/).filter((line) => /^sitemap:/i.test(line)), ['Sitemap: ' + host + '/sitemap.xml'])
  return links
}

async function get(url) {
  const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) })
  assert.equal(response.status, 200, url + ' · HTTP ' + response.status)
  return response.text()
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const target = process.argv[2] ?? 'primary'
  assert.ok(['primary', 'sites'].includes(target), 'Use primary or sites')
  const host = target === 'sites' ? mirror : primary
  const npm = npmRelease(JSON.parse(readFileSync(new URL('../src/npm.json', import.meta.url))))
  const links = checkMap(host, await get(host + '/sitemap.xml'), await get(host + '/robots.txt'))
  for (const url of links) {
    const html = await get(url)
    assert.deepEqual([...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m => m[1]), [url])
    assert.ok(html.includes('name="robots" content="index,follow'), url)
    for (const [, alternate] of html.matchAll(/hreflang="[^"]+" href="([^"]+)"/g))
      assert.ok(links.includes(alternate), alternate)
    if (url === host + '/' || url === host + '/en/') {
      assert.ok(html.includes('/blob/' + commit + '/'), url)
      for (const href of [npm.url, npm.release, npm.changes]) assert.ok(html.includes('href="' + href + '"'), url + ' · ' + href)
    }
    console.log('200', url)
  }
  assert.ok((await get(host + '/kern/data.js')).includes('export const commit="' + commit + '"'))
  console.log(links.length + ' canonical pages · ' + commit)
}
