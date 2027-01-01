import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { allowed, eligible, sweep } from './dependabot-merge.mjs'

const name = 'fabus961/kern-website', dir = 'tools/', ci = 'verify.yml'
const repo = { full_name: name }
const ref = 'dependabot/npm_and_yarn/example-1.0.1'

function fixture() {
  const pr = {
    number: 1, state: 'open', changed_files: 1, mergeable_state: 'clean',
    user: { login: 'dependabot[bot]' },
    base: { repo, ref: 'main', sha: 'base' },
    head: { repo, ref, sha: 'head' },
  }
  const run = {
    event: 'pull_request', conclusion: 'success', head_repository: repo,
    head_branch: ref, head_sha: 'head', pull_requests: [structuredClone(pr)],
  }
  return { pr, run }
}

test('Merge only tested same-repository Dependabot revisions against the current base', () => {
  const { pr, run } = fixture()
  assert.ok(eligible(name, run, pr, 'base'))
  for (const other of [
    { draft: true }, { state: 'closed' }, { user: { login: 'human' } },
    { head: { ...pr.head, sha: 'changed' } },
    { head: { ...pr.head, repo: { full_name: 'fork/kern' } } },
    { base: { ...pr.base, ref: 'release' } },
  ]) assert.ok(!eligible(name, run, { ...pr, ...other }, 'base'))
  for (const other of [{ conclusion: 'failure' }, { event: 'push' }, { pull_requests: [] }])
    assert.ok(!eligible(name, { ...run, ...other }, pr, 'base'))
  assert.ok(!eligible(name, run, pr, 'new-base'))
  assert.ok(!eligible('unknown', run, pr, 'base'))
})

function pkg(id, version) {
  return {
    version,
    resolved: 'https://registry.npmjs.org/' + id + '/-/' + id.split('/').at(-1) + '-' + version + '.tgz',
    integrity: 'sha512-' + 'a'.repeat(86) + '==',
  }
}

function pair(version, child = '1.0.0') {
  const manifest = { dependencies: { example: version } }
  const packages = {
    '': structuredClone(manifest),
    'node_modules/example': pkg('example', version),
    'node_modules/@scope/sub': pkg('@scope/sub', child),
  }
  return [manifest, { lockfileVersion: 3, packages }]
}

test('Bound direct changes, keep the same package set and verify registry paths', () => {
  const [before, old] = pair('1.0.0')
  const check = (v, mutate = () => {}) => {
    const [after, next] = pair(v)
    mutate(after, next)
    return allowed(name, dir, before, after, old, next)
  }
  assert.ok(check('1.0.1'))
  assert.equal(check('1.1.0'), true)
  assert.ok(!allowed(name, 'other/', before, pair('1.0.1')[0], old, pair('1.0.1')[1]))
  for (const v of ['2.0.0', '1.0.1-beta.0', 'file:local', '1.0.0'])
    assert.ok(!check(v))
  for (const change of [
    p => (p.scripts = { test: 'unexpected' }),
    (_, l) => (l.packages.new = {}),
    (_, l) => (l.requires = false),
    (_, l) => (l.packages['node_modules/example'].resolved = 'https://example.org/'),
    (_, l) => (l.packages['node_modules/example'].resolved = pkg('other', '1.0.1').resolved),
    (_, l) => (l.packages['node_modules/example'].hasInstallScript = true),
    (_, l) => (l.packages['node_modules/example'].integrity = 'invalid'),
  ]) assert.ok(!check('1.0.2', change))
})

async function simulate(options = {}) {
  const { pr, run } = fixture()
  const lock = dir + 'package-lock.json', manifest = dir + 'package.json'
  const [before, old] = pair('1.0.0')
  const [after, next] = pair(options.direct ? '1.0.1' : '1.0.0', options.child || '1.0.1')
  const files = { [lock]: [old, next], [manifest]: [before, after] }
  let paths = options.direct ? [manifest, lock] : [lock]
  if (options.pip) {
    pr.head.ref = run.head_branch = 'dependabot/pip/tools/example-1.0.1'
    paths = ['tools/requirements.txt']
    files[paths[0]] = ['example==1.0.0', 'example==' + options.pip]
  }
  if (options.extra) paths.push('.github/workflows/extra.yml')
  pr.changed_files = paths.length
  const calls = []
  let runs = 0
  const request = async (path, body) => {
    if (path.startsWith('advisories?')) {
      const q = new URLSearchParams(path.split('?')[1])
      assert.equal(q.get('ecosystem'), options.pip ? 'pip' : 'npm')
      const target = q.get('affects')
      assert.ok(target.includes(options.pip ? 'example@' : '@scope/sub@'))
      if (options.outage) throw Error('unavailable')
      return (target.includes('@1.0.0') ? !options.noFix : options.unsafe) ? [{}] : []
    }
    const prefix = 'repos/' + name + '/'
    assert.ok(path.startsWith(prefix))
    const route = path.slice(prefix.length)
    if (route.startsWith('pulls?')) return [pr]
    if (route === 'pulls/1') return pr
    if (route === 'pulls/1/files') return paths.map(filename => ({ status: 'modified', filename }))
    if (route.startsWith('contents/')) {
      const [file, ref] = route.slice(9).split('?ref=')
      const data = files[file][ref === 'base' ? 0 : 1]
      const raw = typeof data === 'string' ? data : JSON.stringify(data)
      return { type: 'file', encoding: 'base64', content: Buffer.from(raw).toString('base64') }
    }
    if (route === 'actions/workflows/' + ci + '/runs?event=pull_request&head_sha=head&per_page=1') {
      if (++runs === 2 && options.failedRetry) run.conclusion = 'failure'
      return { workflow_runs: [run] }
    }
    if (route === 'commits/head') return {
      sha: 'head', author: pr.user, parents: [{ sha: options.oldParent ? 'old' : 'base' }],
      commit: { verification: { verified: !options.unsigned } },
    }
    if (route === 'git/ref/heads/main') return { object: { sha: options.stale ? 'other' : 'base' } }
    assert.equal(route, 'pulls/1/merge')
    calls.push(body)
    return { merged: true }
  }
  const event = options.hook ? { workflow_run: run } : {}
  const merged = await sweep(name, 'base', event, request)
  assert.deepEqual(calls, merged ? [{ sha: 'head', merge_method: 'squash' }] : [])
  return merged
}

test('Scheduled retry and CI hook merge only a verified repair or a bounded direct update', async () => {
  assert.ok(await simulate())
  assert.ok(await simulate({ hook: true }))
  assert.ok(await simulate({ direct: true, noFix: true }))
  for (const options of [
    { noFix: true }, { unsafe: true }, { direct: true, unsafe: true },
    { unsigned: true }, { oldParent: true }, { child: '2.0.0' }, { stale: true }, { failedRetry: true }, { extra: true },
  ]) assert.ok(!await simulate(options))
  await assert.rejects(simulate({ outage: true }), /unavailable/)
})

test('Only a confirmed single pip security patch is eligible', async () => {
  assert.ok(await simulate({ pip: '1.0.1' }))
  for (const pip of ['1.1.0', '1.0.1 --extra-index-url other', '1.0.1\nother==2.0.0'])
    assert.ok(!await simulate({ pip }))
  assert.ok(!await simulate({ pip: '1.0.1', noFix: true }))
})

test('Version checks respect the 24-hour minimum and the repair sweep runs twice daily including weekends', () => {
  const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
  const updates = read('dependabot.yml').split('- package-ecosystem: ').slice(1)
  assert.equal(updates.length, 3)
  for (const block of updates) assert.match(block, /interval: cron\s+cronjob: "17 5 \* \* \*"/)
  const workflow = read('workflows/dependencies.yml')
  assert.ok(workflow.includes("cron: '17 5,17 * * *'"))
  assert.ok(workflow.includes('npm audit --package-lock-only --include=dev --ignore-scripts'))
  assert.ok(workflow.includes('ref: ${{ github.sha }}'))
  assert.ok(!workflow.includes('pull_request_target'))
})
