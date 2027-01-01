import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { lstatSync, readFileSync, realpathSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { audience, digest, host, isRevision, isSha, pack, repository, route } from './bundle.mjs'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const target = host + route
const request = (url, opts = {}) => fetch(url, { redirect: 'error', signal: AbortSignal.timeout(45000), ...opts })

export function files() {
  const paths = git('ls-files', '-z', '--', 'dist/').split('\0').filter(Boolean)
  return paths.map(path => {
    assert.ok(path.startsWith('dist/') && lstatSync(path).isFile() && realpathSync(path) === resolve(path), path)
    return [path.slice(5), readFileSync(path)]
  })
}

async function identity(hash) {
  const url = new URL(process.env.ACTIONS_ID_TOKEN_REQUEST_URL)
  assert.equal(url.protocol, 'https:')
  assert.ok(url.hostname.endsWith('.actions.githubusercontent.com'))
  url.searchParams.set('audience', audience(hash))
  const response = await request(url, { headers: { authorization: 'Bearer ' + process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN } })
  assert.ok(response.ok, 'GitHub identity request failed: ' + response.status)
  const { value } = await response.json()
  assert.ok(typeof value === 'string' && value.length > 100)
  return value
}

async function readStatus() {
  const response = await request(target)
  assert.equal(response.status, 200, 'Mirror status HTTP ' + response.status)
  const state = await response.json()
  assert.ok(isSha(state.commit) && isRevision(state.revision))
  return state
}

export async function deliver(commit, entries, { read, latest, sign, send }) {
  const state = await read()
  if (state.commit === commit && state.revision !== 'bootstrap') return 'current'
  const bytes = pack(commit, state.revision, entries)
  const hash = await digest(bytes)
  if (await latest() !== commit) return 'superseded'
  const jwt = await sign(hash)
  const result = await send(bytes, hash, jwt)
  const live = await read()
  if (result === 409 && live.commit !== commit && await latest() !== commit) return 'superseded'
  assert.ok(result === 200 || result === 409, 'Mirror upload HTTP ' + result)
  assert.equal(live.commit, commit)
  assert.equal(live.hash, hash)
  return 'published'
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const commit = process.env.GITHUB_SHA
  assert.ok(process.env.GITHUB_REPOSITORY === repository && process.env.GITHUB_REF === 'refs/heads/main')
  assert.equal(git('rev-parse', 'HEAD'), commit)
  if (process.argv[2] === '--pending') {
    const live = await readStatus()
    console.log('pending=' + (live.commit !== commit || live.revision === 'bootstrap'))
    process.exit(0)
  }
  const outcome = await deliver(commit, files(), {
    read: readStatus,
    latest: () => git('ls-remote', 'https://github.com/' + repository + '.git', 'refs/heads/main').split('\t')[0],
    sign: identity,
    send: async (body, hash, jwt) => (await request(target, { method: 'POST', body,
      headers: { 'content-type': 'application/octet-stream', 'x-kern-identity': jwt, 'x-kern-sha256': hash },
    })).status,
  })
  console.log('Mirror ' + outcome + ' · ' + commit)
  if (outcome !== 'superseded') execFileSync(process.execPath, ['tools/check-live.mjs', 'sites'], { stdio: 'inherit' })
}
