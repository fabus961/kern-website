import { test } from 'node:test'
import assert from 'node:assert/strict'
import { host, audience, digest, pack, route, unpack, repository } from '../tools/mirror/bundle.mjs'
import { createWorker, authorized } from '../tools/mirror/worker.mjs'
import { deliver } from '../tools/mirror/publish.mjs'

const sha = 'a'.repeat(40)
const old = 'b'.repeat(40)
const rev = 'c'.repeat(32)
const encode = text => new TextEncoder().encode(text)
const files = [
  ['index.html', '<link rel="canonical" href="' + host + '/">'],
  ['en/index.html', '<link rel="canonical" href="' + host + '/en/">'],
  ['robots.txt', 'Sitemap: ' + host + '/sitemap.xml'],
  ['sitemap.xml', '<loc>' + host + '/</loc><loc>' + host + '/editor</loc>'],
  ...['editor.html', 'kern/data.js', 'kern/editor.txt', 'llms.txt', 'app.js', 'site.css'].map(p => [p, p]),
].map(([p, s]) => [p, encode(s)])
const claims = {
  ref: 'refs/heads/main', event_name: 'push', ref_type: 'branch', repository, repository_id: '1518094481',
  repository_owner_id: '9925882', workflow_sha: sha, sha, runner_environment: 'github-hosted',
  workflow_ref: repository + '/.github/workflows/verify.yml@refs/heads/main',
}

test('Mirror · require the GitHub-hosted website workflow and main revision even with a valid signature', () => {
  assert.ok(authorized(claims))
  assert.ok(authorized({ ...claims, event_name: 'workflow_dispatch' }))
  for (const field of Object.keys(claims)) assert.ok(!authorized({ ...claims, [field]: 'other' }), field)
  assert.ok(!authorized({ ...claims, event_name: 'pull_request' }))
})

test('Mirror · inventory rejects a mixed host, private material, duplicates and partial data', () => {
  const valid = pack(sha, rev, files)
  assert.equal(unpack(valid).assets.size, files.length)
  assert.throws(() => unpack(valid.subarray(0, -1)))
  for (const path of ['../key.txt', '.openai/hosting.json', 'operator.private.json', 'impressum/index.html',
    '_kern/revision.html', 'server/index.js', 'index.html', 'unsafe.exe']) {
    assert.throws(() => pack(sha, rev, [...files, [path, encode('test')]]), path)
  }
  assert.throws(() => pack(sha, rev, files.slice(1)))
  assert.throws(() => pack(sha, rev, files.map(([p, v]) => [p, p === 'robots.txt' ? encode('Sitemap: https://kern-artificial.dev/sitemap.xml') : v])))
})

function fixture() {
  let active
  const bucket = {
    get(k, opts) {
      if (!active) return null
      if (opts.onlyIf?.etagDoesNotMatch === active.etag) return { etag: active.etag }
      return active
    },
    put(k, body, { onlyIf, customMetadata }) {
      if (onlyIf instanceof Headers) {
        assert.equal(onlyIf.get('if-none-match'), '*')
        if (active) return null
      } else if (active?.etag !== onlyIf.etagMatches) return null
      active = { body, arrayBuffer: () => body.buffer, customMetadata, etag: rev }
      return active
    },
  }
  const verify = async (token, aud) => {
    assert.equal(token, aud)
    return claims
  }
  const bootstrap = () => ({ ...unpack(pack(old, 'bootstrap', files)), revision: 'bootstrap' })
  const worker = createWorker(verify, bootstrap, new Map([['impressum/index.html', encode('operator')]]))
  const get = (path, opts) => worker.fetch(new Request(host + path, opts), { BUCKET: bucket })
  return {
    get, bucket,
    read: async () => (await get(route)).json(),
    sign: audience,
    latest: () => sha,
    send: async (body, hash, jwt) => (await get(route, { method: 'POST', body,
      headers: { 'x-kern-identity': jwt, 'x-kern-sha256': hash, 'content-length': String(body.length) } })).status,
  }
}

test('Mirror · one conditional publish, exact bytes, query-preserving redirects and separate imprint', async () => {
  const client = fixture()
  assert.equal((await client.read()).commit, old)
  assert.equal(await deliver(sha, files, client), 'published')
  assert.equal((await client.read()).commit, sha)
  assert.equal(await deliver(sha, files, client), 'current')
  const bytes = pack(sha, 'bootstrap', files)
  const hash = await digest(bytes)
  assert.equal(await client.send(bytes, hash, audience(hash)), 409)
  assert.equal(await (await client.get('/impressum/')).text(), 'operator')
  assert.equal(await (await client.get('/kern/editor.txt?rev=x')).text(), 'kern/editor.txt')
  assert.equal((await client.get('/editor.html?lang=en')).headers.get('location'), '/editor?lang=en')
  assert.equal((await client.get('/editor')).headers.get('x-kern-commit'), sha)
  assert.equal((await client.get('/operator.private.json')).status, 404)
  assert.equal((await client.get('/app.js', { method: 'POST' })).status, 405)
  client.bucket.get = () => { throw Error('unavailable') }
  assert.equal((await client.get(route)).status, 503)
  assert.equal((await client.get('/')).headers.get('x-kern-commit'), sha)
})

test('Mirror · bad identity, changed bytes, wrong revision and superseded builds cannot publish', async () => {
  const client = fixture()
  const bytes = pack(old, 'bootstrap', files)
  const hash = await digest(bytes)
  assert.equal(await client.send(bytes, hash, 'invalid'), 401)
  assert.equal(await client.send(bytes.slice(0, -1), hash, audience(hash)), 400)
  assert.equal(await client.send(bytes, hash, audience(hash)), 403)
  assert.equal((await client.get(route, { method: 'POST' })).status, 401)
  assert.equal(await deliver(sha, files, { ...client, latest: () => old, sign: assert.fail }), 'superseded')
  assert.equal((await client.read()).revision, 'bootstrap')
})

test('Mirror · only verified main pushes and dispatches request the publication identity', async () => {
  const { readFileSync } = await import('node:fs')
  const workflow = readFileSync(new URL('../.github/workflows/verify.yml', import.meta.url), 'utf8')
  assert.equal(workflow.match(/id-token: write/g).length, 1)
  const mirror = workflow.split('  mirror:\n')[1]
  assert.ok(mirror.includes("github.ref == 'refs/heads/main'"))
  assert.ok(mirror.includes('needs: [verify, editor, exports]'))
  assert.ok(mirror.includes('KERN_SITE_TARGET: sites'))
  assert.ok(mirror.includes('id-token: write') && !mirror.includes('contents: write'))
  assert.ok(mirror.includes('node tools/mirror/publish.mjs'))
})

test('Mirror · bot merges and npm commits dispatch the same protected workflow', async () => {
  const { readFileSync } = await import('node:fs')
  const read = name => readFileSync(new URL('../.github/workflows/' + name + '.yml', import.meta.url), 'utf8')
  for (const [workflow, flag] of [['dependencies', 'needs.merge.outputs.merged'], ['npm', 'needs.update.outputs.pushed']]) {
    const source = read(workflow)
    assert.ok(source.includes(flag + " == 'true'"))
    assert.ok(source.includes('gh workflow run verify.yml --ref main'))
    assert.ok(!source.includes('id-token: write'))
  }
  assert.ok(read('npm').includes('node tools/mirror/publish.mjs --pending'))
})
