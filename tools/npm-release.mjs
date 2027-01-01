import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const graph = 'kern-graph'
const ledger = 'kern-ledger'
function repository(name) {
  assert.ok(name === graph || name === ledger)
  return 'https://github.com/fabus961/' + (name === ledger ? ledger : 'kern')
}
export function npmRelease({ name, version, commit, integrity }, expected = graph) {
  assert.equal(name, expected)
  const repo = repository(name)
  assert.match(version, /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/)
  assert.match(commit, /^[a-f0-9]{40}$/)
  assert.match(integrity, /^sha512-[A-Za-z0-9+/]{86}==$/)
  return {
    version,
    url: 'https://www.npmjs.com/package/' + name + '/v/' + version,
    changes: repo + '/blob/' + commit + '/CHANGELOG.md',
    release: repo + '/releases/tag/v' + version,
  }
}

// Lessons can advance independently of the published CLI and library.
export function editorRevision(stable, changed, source) {
  npmRelease(stable)
  if (changed) return stable.commit
  const version = source.match(/^export const version="([^"]+)";$/m)?.[1]
  assert.equal(version, stable.version, 'Pinned editor and verified package versions disagree')
  const commit = source.match(/^export const commit="([a-f0-9]{40})";$/m)?.[1]
  assert.ok(commit, 'Invalid pinned editor revision')
  return commit
}

// CI shares the anonymous GitHub API quota with other runners. Restrict its
// job credential to the two exact release requests, never the npm archive.
export function releaseHeaders(url, token) {
  const releases = ['kern', 'kern-ledger'].map(
    repo => 'https://api.github.com/repos/fabus961/' + repo + '/releases/latest',
  )
  if (!token || !releases.includes(url)) return {}
  return { authorization: 'Bearer ' + token }
}
async function get(url) {
  const response = await fetch(url, {
    redirect: 'error',
    signal: AbortSignal.timeout(20000),
    headers: releaseHeaders(url, process.env.KERN_RELEASES_TOKEN),
  })
  assert.ok(response.ok, url + ' · HTTP ' + response.status)
  return response
}

export function candidate(pkg, release, commit, current, expected = graph) {
  const repo = repository(expected)
  const next = { name: pkg.name, version: pkg.version, commit, integrity: pkg.dist.integrity }
  const links = npmRelease(next, expected)
  assert.equal(pkg.repository.url, 'git+' + repo + '.git')
  assert.equal(release.html_url, links.release)
  assert.equal(release.tag_name, 'v' + pkg.version)
  assert.equal(release.draft, false)
  assert.equal(release.prerelease, false)
  if (!current) return next
  npmRelease(current, expected)
  const order = next.version.localeCompare(current.version, 'en', { numeric: true })
  assert.ok(order >= 0, 'Refusing to roll the public package back')
  if (!order) assert.deepEqual(next, current, 'Unexpected change to an existing release')
  return next
}

async function verify(name, update) {
  const repo = repository(name)
  const snapshot = new URL(
    name === graph ? '../src/npm.json' : '../src/npm-ledger.json',
    import.meta.url,
  )
  let current
  try {
    current = JSON.parse(readFileSync(snapshot, 'utf8'))
    npmRelease(current, name)
  } catch (error) {
    if (!update || error.code !== 'ENOENT') throw error
  }
  const pkg = await (await get('https://registry.npmjs.org/' + name + '/latest')).json()
  const release = await (
    await get(
      'https://api.github.com/repos/fabus961/' + (name === graph ? 'kern' : ledger) + '/releases/latest',
    )
  ).json()
  assert.match(release.tag_name, /^v\d+\.\d+\.\d+$/)
  const references = execFileSync(
    'git',
    ['ls-remote', '--tags', repo + '.git', 'refs/tags/' + release.tag_name + '^{}'],
    { encoding: 'utf8' },
  )
  const commit = references.split('\t')[0]
  const next = candidate(pkg, release, commit, current, name)
  const filename = name + '-' + pkg.version + '.tgz'
  assert.equal(pkg.dist.tarball, 'https://registry.npmjs.org/' + name + '/-/' + filename)
  assert.ok(release.assets.some((asset) => asset.name === filename))
  const bytes = Buffer.from(await (await get(pkg.dist.tarball)).arrayBuffer())
  assert.equal('sha512-' + createHash('sha512').update(bytes).digest('base64'), next.integrity)
  const sha = createHash('sha256').update(bytes).digest('hex')
  assert.equal(release.assets.find((asset) => asset.name === filename).digest, 'sha256:' + sha)
  if (!update) assert.deepEqual(next, current)
  console.log('Verified ' + name + '@' + next.version + ' · ' + commit)
  return { snapshot, next }
}
async function sync() {
  const update = process.argv.includes('--update')
  const results = await Promise.all([graph, ledger].map((name) => verify(name, update)))
  if (update)
    for (const { snapshot, next } of results)
      writeFileSync(snapshot, JSON.stringify(next, null, 2) + '\n')
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await sync()
