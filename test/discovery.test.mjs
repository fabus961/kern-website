import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { checkMap, checkLedgerPage } from '../tools/check-live.mjs'
import { pages, origin, imprint, primary, mirror } from '../tools/metadata.mjs'
import { commit, version, ledgerCommit } from '../dist/kern/data.js'
import { test as check, run, patch } from '../dist/kern/kern.js'
const file = (path) =>
  new URL(
    '../dist' + (path === '/editor' ? '/editor.html' : path) + (path.endsWith('/') ? 'index.html' : ''),
    import.meta.url,
  )
const read = (path) => readFileSync(file(path), 'utf8')

test('Sitemap, crawler rules and project references agree with the site', () => {
  const map = read('/sitemap.xml')
  const paths = [...map.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
  assert.deepEqual(
    paths,
    pages.map((page) => origin + page.path),
  )
  assert.ok(!map.includes(imprint))
  assert.ok(read('/robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'))
  assert.ok(!read('/robots.txt').includes('Disallow: /'))
  assert.ok(read('/llms.txt').includes(commit))
  assert.ok(read('/llms.txt').includes(version))
  assert.ok(!read('/llms.txt').includes(imprint))
  assert.ok(readFileSync(file('/assets/share.jpg')).length > 1000)
})

test('Search Console · keep all nine URLs on the submitted host and require its editor route', () => {
  const xml = read('/sitemap.xml'), robots = read('/robots.txt')
  const other = origin === primary ? mirror : primary
  assert.equal(checkMap(origin, xml, robots).length, 11)
  assert.throws(() => checkMap(other, xml, robots))
  assert.throws(() => checkMap(origin, xml.replace(origin, other), robots))
  assert.throws(() => checkMap(origin, xml, robots.replace(origin, other)))
  assert.throws(() => checkMap(origin, xml.replace(/\/editor(\.html)?</, '/editor/<'), robots))
})

test('Both home pages and the model guide link to the same research, study plan and roles', () => {
  for (const path of ['/', '/en/', '/llms.txt']) {
    const source = read(path)
    for (const doc of [
      'decisions/research-review',
      'decisions/research-status',
      'decisions/research-plan',
      'decisions/needs',
      'decisions/rehearsals',
      'decisions/study-s2',
      'roles/README',
    ])
      assert.ok(source.includes('/blob/' + commit + '/docs/' + doc + '.md'), path + ' · ' + doc)
  }
})

for (const page of pages)
  test('Static metadata, language targets and links – ' + page.path, () => {
    const text = read(page.path)
    assert.ok(text.includes('<html lang="' + page.lang + '"'))
    assert.ok(text.includes('<title>' + page.title + '</title>'))
    assert.ok(text.includes('<link rel="canonical" href="' + origin + page.path + '">'))
    assert.match(text, /name="robots" content="index,follow/)
    assert.ok(text.includes('href="' + imprint + '"'))
    const json = JSON.parse(text.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])
    assert.ok(
      json['@graph'].some((item) => item.url === origin + page.path && item.description === page.description),
    )
    if (page.kind !== 'editor') {
      assert.equal((text.match(/<h1>/g) || []).length, 1)
      for (const other of pages.filter((p) => p.kind === page.kind))
        assert.ok(text.includes('hreflang="' + other.lang + '" href="' + origin + other.path + '"'))
      assert.ok(text.includes('hreflang="x-default"'))
    }
    for (const match of text
      .split('<body')[0]
      .concat(text.slice(text.indexOf('<body')).split('<script>')[0])
      .matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = new URL(match[1], origin + page.path)
      if (url.origin !== origin || url.href === imprint) continue
      assert.ok(existsSync(file(url.pathname)), match[1])
      if (url.hash) assert.ok(read(url.pathname).includes('id="' + url.hash.slice(1) + '"'), match[1])
    }
  })
test('The guide code, output, trace and rejected change are reproducible in both languages', () => {
  for (const path of ['/lernen/', '/en/learn/']) {
    const [p, result, changes] = [...read(path).matchAll(/<code class="language-json">([^<]+)<\/code>/g)].map(
      (m) => JSON.parse(m[1]),
    )
    const editor = JSON.parse(read('/editor').match(/^const data=(.+);$/m)[1])
    assert.deepEqual(editor.lessons.tutorial, { p, input: { sizeMB: 51 } })
    const language = path.startsWith('/en/') ? 'lang=en&amp;' : ''
    for (const suffix of ['', '&amp;patch=ge']) {
      assert.ok(read(path).includes('href="/editor.html?' + language + 'example=tutorial' + suffix + '"'))
    }
    assert.equal(check(p).passed, 4)
    assert.throws(() => patch(p, [{ ...changes[0], set: ['gt', '$sizeMB', 50.5] }]), { code: 'TEST', path: '/tests/1' })
    assert.deepEqual(run(p, { sizeMB: 51 }), result)
    assert.equal(run(p, { sizeMB: 50 }, { trace: true }).trace.length, 2)
    assert.throws(() => patch(p, changes), { code: 'TEST' })
  }
})
test('The notice is excluded from discovery and contains only the supplied address', () => {
  const page = existsSync(file('/impressum/'))
    ? read('/impressum/')
    : execFileSync(process.execPath, ['tools/build.mjs', '--sample-notice'], {
        encoding: 'utf8',
        cwd: new URL('../', import.meta.url),
      })
  assert.match(page, /<meta name="robots" content="noindex,follow">/)
  assert.match(page, /<address data-nosnippet>[^<]+(?:<br>[^<]+){3}<\/address>/)
  assert.doesNotMatch(page, /mailto:|tel:/)
})

test('Both local usage guides pin the editor and release notes to the bundled revision', () => {
  for (const path of ['/', '/en/']) {
    const html = read(path)
    assert.ok(html.includes(path === '/' ? 'href="/editor.html">Editor' : 'href="/editor.html?lang=en">Editor'))
    assert.ok(html.includes('/blob/' + commit + '/CHANGELOG.md" id="version">v' + version + '</a>'))
    assert.ok(html.includes('src="/app.js?rev=' + commit + '"'))
    assert.ok(!read('/app.js').includes("$('#version').textContent"))
    const faq = html.split('id="faq"')[1].split('</section>')[0]
    assert.ok(faq.includes('Kern ' + version))
    for (const page of ['CHANGELOG.md', 'docs/users/editor.md']) {
      assert.ok(faq.includes('/blob/' + commit + '/' + page + '"'))
    }
  }
})

test('The review exercise is available offline in both languages and excluded from indexing', () => {
  const page = read('/review.html')
  assert.equal(page, read('/kern/review.txt'))
  assert.match(page, /noindex,follow/)
  assert.match(page, /connect-src 'none'/)
  assert.doesNotMatch(page, /localStorage|fetch\(|sendBeacon|<script src/)
  assert.ok(!read('/sitemap.xml').includes('/review'))
  for (const [home, suffix] of [['/', ''], ['/en/', '?lang=en']]) {
    assert.ok(read(home).includes('href="/review.html' + suffix + '"'))
    assert.ok(read(home).includes('href="/kern/review.txt?rev=' + commit + '" download="Kern-Review.html"'))
  }
})

test('The live Ledger check rejects stale guides, missing actions and incomplete editors', () => {
  for (const route of ['/', '/en/']) {
    const html = read(route)
    checkLedgerPage(html)
    assert.throws(() => checkLedgerPage(html.replaceAll(commit, 'stale')), /Ledger/)
    assert.throws(() => checkLedgerPage(html.replaceAll(ledgerCommit, 'stale')), /Ledger/)
    assert.throws(() => checkLedgerPage(html.replace('id="ledger-editor"', '')), /Ledger/)
  }
  checkLedgerPage(read('/editor'), true)
  assert.throws(() => checkLedgerPage(read('/editor').replaceAll('ledgerRestore', ''), true), /Ledger/)
})
