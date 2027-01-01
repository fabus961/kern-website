import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { candidate, editorRevision, npmRelease, releaseHeaders, releaseLabel, securityRelease } from '../tools/npm-release.mjs'

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const current = JSON.parse(read('src/npm.json'))
const repo = 'https://github.com/fabus961/kern'
const sample = {
  name: 'kern-graph',
  version: '1.9.4',
  commit: 'a'.repeat(40),
  integrity: 'sha512-' + 'A'.repeat(86) + '==',
}
const pkg = {
  name: sample.name,
  version: sample.version,
  repository: { url: 'git+' + repo + '.git' },
  dist: { integrity: sample.integrity },
}
const release = {
  tag_name: 'v1.9.4',
  html_url: repo + '/releases/tag/v1.9.4',
  draft: false,
  prerelease: false,
}

test('npm · only a stable matching release can replace the snapshot', () => {
  assert.deepEqual(candidate(pkg, release, sample.commit, sample), sample)
  assert.deepEqual(candidate(pkg, release, sample.commit, { ...sample, version: '1.8.12' }), sample)
  for (const other of [
    { draft: true },
    { prerelease: true },
    { html_url: 'https://example.org/' },
    { tag_name: 'v1.9.5' },
  ])
    assert.throws(() => candidate(pkg, { ...release, ...other }, sample.commit, sample))
  for (const other of [
    { name: 'kern' },
    { version: '1.9.4-rc.2' },
    { repository: { url: 'https://example.org/' } },
  ])
    assert.throws(() => candidate({ ...pkg, ...other }, release, sample.commit, sample))
  assert.throws(() => candidate(pkg, release, sample.commit, { ...sample, version: '1.10.0' }))
  assert.throws(() => candidate(pkg, release, 'b'.repeat(40), sample))
  assert.throws(() =>
    candidate(pkg, release, sample.commit, { ...sample, integrity: 'sha512-' + 'B'.repeat(86) + '==' }),
  )
  for (const other of [{ version: '1.9.4#' }, { commit: 'HEAD' }, { integrity: 'placeholder' }])
    assert.throws(() => npmRelease({ ...sample, ...other }))
})

test('npm · static pages expose installation, test and versioned links in both languages', () => {
  const links = npmRelease(current)
  for (const file of ['dist/index.html', 'dist/en/index.html', 'dist/llms.txt']) {
    const page = read(file)
    for (const text of ['npm install kern-graph', links.url, links.release, links.changes])
      assert.ok(page.includes(text), file + ' · ' + text)
    if (!file.endsWith('.html')) continue
    assert.ok(page.includes('kern-graph@' + current.version))
    assert.ok(page.includes('id="install"'))
    assert.ok(page.includes('npx kern ops round | npx kern test -'))
    assert.ok(page.includes(file.includes('/en/') ? 'Copy test command' : 'Testbefehl kopieren'))
    assert.equal(page.match(/data-copy="install"/g)?.length, 2)
  }
})

test('npm · keep newer lessons for an unchanged release and advance both pins on an update', () => {
  const pin = 'b'.repeat(40)
  const source = 'export const version="' + sample.version + '";\nexport const commit="' + pin + '";'
  assert.equal(editorRevision(sample, false, source), pin)
  assert.equal(editorRevision(sample, true, source), sample.commit)
  assert.throws(() => editorRevision(sample, false, source.replace(pin, 'main')))
  assert.throws(() => editorRevision(sample, false, source.replace(sample.version, '1.8.0')))
  assert.throws(() => editorRevision({ ...sample, commit: 'main' }, true, source))
})

test('Ledger installs and updates independently without changing the bundled runtime', () => {
  const name = 'kern-ledger'
  const pin = JSON.parse(read('src/npm-ledger.json'))
  const links = npmRelease(pin, name)
  assert.throws(() => npmRelease(current, name))
  assert.throws(() => npmRelease(pin))
  const candidatePackage = { ...pkg, name, repository: { url: 'git+' + repo + '-ledger.git' } }
  const ledgerRelease = { ...release, html_url: repo + '-ledger/releases/tag/v' + sample.version }
  assert.deepEqual(
    candidate(candidatePackage, ledgerRelease, sample.commit, { ...sample, name }, name),
    { ...sample, name },
  )
  assert.throws(() => candidate(candidatePackage, release, sample.commit, { ...sample, name }, name))
  assert.throws(() => candidate(pkg, ledgerRelease, sample.commit, { ...sample, name }, name))
  for (const file of ['dist/index.html', 'dist/en/index.html', 'dist/llms.txt']) {
    const page = read(file)
    for (const value of [
      'npm install kern-ledger',
      'npx kern-ledger --help',
      links.url,
      links.changes,
      links.release,
    ])
      assert.ok(page.includes(value), file + ' · ' + value)
  }
})

test('The release credential stays on the two exact GitHub API requests', () => {
  const url = 'https://api.github.com/repos/fabus961/kern/releases/latest'
  for (const target of [url, url.replace('kern/', 'kern-ledger/')]) {
    assert.deepEqual(releaseHeaders(target, 'example'), { authorization: 'Bearer example' })
    assert.deepEqual(releaseHeaders(target), {})
  }
  for (const target of [
    'https://registry.npmjs.org/kern-ledger/latest',
    'https://registry.npmjs.org/kern-ledger/-/kern-ledger-1.5.0.tgz',
    url.replace('/kern/', '/other/'),
    url.replace('api.github.com', 'example.org'),
    url + '?query',
  ])
    assert.deepEqual(releaseHeaders(target, 'example'), {})
})

test('Each product keeps its own demo, command, repository and release metadata in both languages', () => {
  const ledger = JSON.parse(read('src/npm-ledger.json'))
  for (const file of ['dist/index.html', 'dist/en/index.html']) {
    const page = read(file)
    const metadata = JSON.parse(page.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])
    const sources = metadata['@graph'].filter((item) => item['@type'] === 'SoftwareSourceCode')
    assert.equal(sources.length, 2)
    for (const [title, pin, repository, demo] of [
      ['Graph', current, repo, '#playground'],
      ['Ledger', ledger, repo + '-ledger', '#ledger'],
    ]) {
      const slug = title.toLowerCase()
      const article = page.split('<article aria-labelledby="' + slug + '-title">')[1].split('</article>')[0]
      const entry = sources.find((item) => item.name === 'Kern ' + title)
      assert.equal(entry['@id'].split('#')[1], pin.name)
      assert.equal(entry.codeRepository, repository)
      assert.equal(entry.version, pin.version)
      assert.equal(entry.sameAs, npmRelease(pin, 'kern-' + slug).url)
      assert.ok(entry.url.endsWith('/#' + slug))
      assert.ok(page.includes('id="' + slug + '"'))
      for (const text of ['href="' + repository + '"', 'href="' + demo + '"', entry.sameAs, 'npm install ' + pin.name])
        assert.ok(article.includes(text), file + ' · ' + text)
      assert.equal(page.split('<code>npm install ' + pin.name + '</code>').length - 1, 2)
    }
  }
})

test('Security labels require matching notes and a shipped pin for the current package', () => {
  for (const name of ['kern-graph', 'kern-ledger']) {
    const target = repo + (name === 'kern-ledger' ? '-ledger' : '')
    const manifest = { name, version: '1.9.4', dependencies: { '@scope/runtime': '2.0.4' } }
    const advisory = 'GHSA-2345-6789-cfgh'
    const note = '## 1.9.4 · Security update\n\n- Updated the runtime dependency `@scope/runtime` from 2.0.3 to 2.0.4 to address [' +
      advisory + '](https://github.com/advisories/' + advisory + ') ([Dependabot #14](' + target + '/pull/14)).'
    const footer = '\n\n[Full changelog](' + target + '/blob/v1.9.4/CHANGELOG.md)\n'
    const remote = { ...release, html_url: target + '/releases/tag/v1.9.4', body: note + footer }
    const archive = '# Changelog\n\n' + note + '\n\n## 1.9.3 · Fix\n\n- Earlier\n'
    const security = securityRelease(manifest, archive, remote)
    assert.ok(security)
    assert.throws(() => securityRelease(manifest, archive, { ...remote, body: 'Different notes' }))
    assert.throws(() => securityRelease({ ...manifest, dependencies: {} }, archive, remote))
    for (const broken of [note.replace('/pull/14', '/pull/19'), note.replace(' ([Dependabot', ', [bad](https://example.org) ([Dependabot'), note.replace('github.com/advisories', 'example.org'), '## 1.9.4 · Security update\n\n- No evidence']) {
      assert.throws(() => securityRelease(manifest, broken, { ...remote, body: broken + footer }))
    }
    const info = { ...pkg, name, repository: { url: 'git+' + target + '.git' } }
    const pin = candidate(info, remote, sample.commit, undefined, name, security)
    const links = npmRelease(pin, name)
    assert.equal(releaseLabel(links, false), 'Sicherheitsupdate')
    assert.equal(releaseLabel(links, true), 'Security update')
    assert.throws(() => candidate(info, remote, sample.commit, pin, name, false))
    assert.throws(() => npmRelease({ ...pin, security: 'html' }, name))
    const ordinary = '## 1.9.4 · Fix\n\n- Correct an example.'
    assert.equal(securityRelease(manifest, ordinary + '\n\n' + note.replace('1.9.4', '1.9.3'),
      { ...remote, body: ordinary + footer }), false)
    assert.equal(releaseLabel(npmRelease({ ...sample, name }, name), true), 'Release notes')
  }
})
