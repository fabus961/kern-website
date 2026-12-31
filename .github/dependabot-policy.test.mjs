import { test } from 'node:test'
import assert from 'node:assert/strict'
import { allowed, eligible } from './dependabot-merge.mjs'

test('Merge only tested same-repository Dependabot revisions against the current base', () => {
  const name = 'fabus961/kern',
    repo = { full_name: name }
  const ref = 'dependabot/npm_and_yarn/tools/browser/example-1.0.1'
  const pr = {
    number: 1,
    state: 'open',
    user: { login: 'dependabot[bot]' },
    base: { repo, ref: 'main', sha: 'base' },
    head: { repo, ref, sha: 'head' },
  }
  const run = {
    event: 'pull_request',
    conclusion: 'success',
    head_repository: repo,
    head_branch: ref,
    head_sha: 'head',
    pull_requests: [pr],
  }
  assert.ok(eligible(name, run, pr, 'base'))
  for (const other of [
    { draft: true },
    { user: { login: 'human' } },
    { head: { ...pr.head, sha: 'changed' } },
    { head: { ...pr.head, repo: { full_name: 'fork/kern' } } },
  ])
    assert.ok(!eligible(name, run, { ...pr, ...other }, 'base'))
  for (const other of [{ conclusion: 'failure' }, { event: 'push' }, { pull_requests: [] }])
    assert.ok(!eligible(name, { ...run, ...other }, pr, 'base'))
  assert.ok(!eligible(name, run, pr, 'new-base'))
})

test('Permit bounded tool upgrades and production patches, block scripts, new packages and other files', () => {
  function pair(version) {
    const manifest = { dependencies: { example: version } }
    const item = {
      version,
      resolved: 'https://registry.npmjs.org/example/-/example.tgz',
      integrity: 'sha512-' + 'a'.repeat(86) + '==',
    }
    const lock = { lockfileVersion: 3, packages: { '': manifest, 'node_modules/example': item } }
    return [manifest, lock]
  }
  const check = (repo, dir, version, mutate = () => {}) => {
    const [before, old] = pair('1.0.0'),
      [after, next] = pair(version)
    mutate(after, next)
    return allowed('fabus961/' + repo, dir, before, after, old, next)
  }
  assert.ok(check('kern', 'tools/browser/', '1.1.0'))
  assert.ok(check('kern-website', 'tools/', '1.0.2'))
  assert.ok(check('kern-research', '', '1.0.1'))
  assert.ok(!check('kern-research', '', '1.1.0'))
  assert.ok(!check('kern', '', '1.0.1'))
  for (const v of ['2.0.0', '1.0.1-beta.0', 'file:local', '1.0.0'])
    assert.ok(!check('kern', 'tools/browser/', v))
  for (const change of [
    (p) => (p.scripts = { test: 'unexpected' }),
    (_, l) => (l.packages.new = {}),
    (_, l) => (l.packages['node_modules/example'].resolved = 'https://example.org/'),
    (_, l) => (l.packages['node_modules/example'].hasInstallScript = true),
  ])
    assert.ok(!check('kern', 'tools/browser/', '1.0.2', change))
})
