// Only load this policy from trusted main. Read candidate files as data, never execute a PR.
import assert from 'node:assert/strict'
import { isDeepStrictEqual as same } from 'node:util'
import { appendFileSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const policies = { 'fabus961/kern-website': ['tools/'] }
const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
function safeVersion(before, after, production) {
  if (![before, after].every(v => typeof v === 'string' && stable.test(v))) return false
  const [major, minor, patch] = before.split('.').map(Number)
  const [next, release, fix] = after.split('.').map(Number)
  return major === next && (release === minor ? fix > patch : !production && major > 0 && release > minor)
}

function candidate(repo, pr, base) {
  return Boolean(
    Object.hasOwn(policies, repo) &&
    pr.user.login === 'dependabot[bot]' && pr.state === 'open' && !pr.draft &&
    pr.base.repo.full_name === repo && pr.base.ref === 'main' && pr.base.sha === base &&
    pr.head.repo?.full_name === repo &&
    (pr.head.ref.startsWith('dependabot/npm_and_yarn/') || pr.head.ref.startsWith('dependabot/pip/')),
  )
}

export function eligible(repo, run, pr, base) {
  return Boolean(
    candidate(repo, pr, base) &&
    run?.event === 'pull_request' && run.conclusion === 'success' &&
    run.head_repository?.full_name === repo && run.head_branch === pr.head.ref &&
    run.head_sha === pr.head.sha &&
    run.pull_requests?.some(
      p => p.number === pr.number && p.base.sha === base && p.head.sha === pr.head.sha,
    ),
  )
}

// Only exact registry artifacts under existing package paths are eligible.
function delta(repo, dir, before, after, oldLock, newLock) {
  if (!policies[repo]?.includes(dir) || oldLock.lockfileVersion !== 3 ||
      !same({ ...oldLock, packages: null }, { ...newLock, packages: null }) ||
      !same(Object.keys(oldLock.packages).sort(), Object.keys(newLock.packages).sort())) return
  const old = structuredClone(before)
  const root = structuredClone(oldLock.packages[''])
  const direct = new Set()
  for (const section of ['dependencies', 'devDependencies']) {
    for (const [name, version] of Object.entries(old[section] || {})) {
      const proposed = after[section]?.[name]
      if (version === proposed) continue
      if (!safeVersion(version, proposed, false) ||
          root[section]?.[name] !== version ||
          oldLock.packages['node_modules/' + name]?.version !== version ||
          newLock.packages['node_modules/' + name]?.version !== proposed) return
      old[section][name] = root[section][name] = proposed
      direct.add(name)
    }
  }
  if (!same(old, after) || !same(root, newLock.packages[''])) return
  const changes = []
  for (const [path, pkg] of Object.entries(newLock.packages)) {
    const prior = oldLock.packages[path]
    if (!path || same(prior, pkg)) continue
    const name = path.split('node_modules/').at(-1)
    if (!/^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]+$/i.test(name) ||
        !safeVersion(prior.version, pkg.version, false) ||
        pkg.link || pkg.dev !== prior.dev || pkg.name !== prior.name ||
        (pkg.hasInstallScript && !prior.hasInstallScript) ||
        !/^sha512-[A-Za-z0-9+/]{86}==$/.test(pkg.integrity) ||
        pkg.resolved !== 'https://registry.npmjs.org/' + name + '/-/' +
          name.split('/').at(-1) + '-' + pkg.version + '.tgz') return
    if (path === 'node_modules/' + name && (before.dependencies?.[name] || before.devDependencies?.[name]) &&
        !direct.has(name)) return
    changes.push({ name, before: prior.version, after: pkg.version })
  }
  if (changes.length) return { direct: direct.size > 0, changes }
}

export function allowed(...args) {
  return delta(...args)?.direct === true
}

// Lock-only updates require evidence of a fix. No changed version may have a reviewed advisory.
export async function safeChange(change, ecosystem, request) {
  if (!change) return false
  const { direct, changes } = change
  const affected = async side => {
    for (let i = 0; i < changes.length; i += 20) {
      const affects = changes.slice(i, i + 20).map(p => p.name + '@' + p[side]).join(',')
      const query = new URLSearchParams({ ecosystem, affects, type: 'reviewed', per_page: '1' })
      const items = await request('advisories?' + query)
      assert.ok(Array.isArray(items))
      if (items.length) return true
    }
    return false
  }
  return (direct || await affected('before')) && !await affected('after')
}

// Accept a single security patch to an existing exact pin. No options, extra lines or version ranges.
function pythonPatch(before, after) {
  const lines = before.split('\n'), next = after.split('\n')
  if (lines.length !== next.length) return
  const changes = []
  for (const [i, line] of lines.entries()) {
    if (line === next[i]) continue
    const match = /^([a-z0-9._-]+)==(.+)$/i.exec(line)
    if (!match || !next[i].startsWith(match[1] + '==')) return
    const version = next[i].slice(match[1].length + 2)
    if (!safeVersion(match[2], version, true)) return
    changes.push({ name: match[1], before: match[2], after: version })
  }
  if (changes.length === 1) return { direct: false, changes }
}

async function inspect(repo, base, pr, api, request) {
  if (![1, 2].includes(pr.changed_files)) return false
  const files = await api('pulls/' + pr.number + '/files')
  if (files.length !== pr.changed_files || files.some(f => f.status !== 'modified')) return false
  const read = async (path, ref) => {
    const file = await api('contents/' + path + '?ref=' + ref)
    assert.equal(file.type, 'file')
    assert.equal(file.encoding, 'base64')
    return Buffer.from(file.content, 'base64').toString('utf8')
  }
  const names = files.map(f => f.filename).sort()
  const head = pr.head.sha
  if (pr.head.ref.startsWith('dependabot/pip/')) {
    if (!same(names, ['tools/requirements.txt'])) return false
    const change = pythonPatch(await read(names[0], base), await read(names[0], head))
    return safeChange(change, 'pip', request)
  }
  const dir = policies[repo].find(d => names[0] === d + 'package-lock.json' &&
    (names.length === 1 || names[1] === d + 'package.json'))
  if (dir === undefined) return false
  const json = async (name, ref) => JSON.parse(await read(dir + name, ref))
  const before = await json('package.json', base)
  const after = names.length === 1 ? before : await json('package.json', head)
  const oldLock = await json('package-lock.json', base)
  const newLock = await json('package-lock.json', head)
  const change = delta(repo, dir, before, after, oldLock, newLock)
  if (!change || change.direct !== (names.length === 2)) return false
  return safeChange(change, 'npm', request)
}

// Both the CI completion hook and the twice-daily catch-up use the latest run for this exact head.
export async function sweep(repo, base, event, request) {
  assert.ok(Object.hasOwn(policies, repo))
  const api = (path, body) => request('repos/' + repo + '/' + path, body)
  const workflow = 'verify.yml'
  const hook = event.workflow_run
  const prs = hook?.pull_requests?.length
    ? hook.pull_requests
    : (await api('pulls?state=open&base=main&per_page=100')).filter(pr =>
        candidate(repo, pr, base) && (!hook || hook.head_sha === pr.head.sha))
  for (const { number } of prs) {
    const url = 'pulls/' + number
    const pr = await api(url)
    if (!candidate(repo, pr, base) || (hook && hook.head_sha !== pr.head.sha)) continue
    const latest = async () => {
      const result = await api('actions/workflows/' + workflow +
        '/runs?event=pull_request&head_sha=' + pr.head.sha + '&per_page=1')
      return result.workflow_runs[0]
    }
    const run = await latest()
    if (!eligible(repo, run, pr, base)) continue
    const commit = await api('commits/' + pr.head.sha)
    if (commit.sha !== pr.head.sha || commit.author?.login !== 'dependabot[bot]' ||
        commit.commit?.verification?.verified !== true || commit.parents?.length !== 1 ||
        commit.parents[0].sha !== base) continue
    if (!await inspect(repo, base, pr, api, request)) continue
    const current = await api(url)
    if (!eligible(repo, run, current, base) || current.mergeable_state !== 'clean' ||
        !eligible(repo, await latest(), current, base)) continue
    if ((await api('git/ref/heads/main')).object.sha !== base) break
    const result = await api(url + '/merge', { sha: pr.head.sha, merge_method: 'squash' })
    assert.equal(result.merged, true)
    console.log('Merged verified Dependabot PR #' + number)
    return true // A new main requires fresh checks for the next PR.
  }
  console.log('No eligible update against this main commit.')
  return false
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { GITHUB_REPOSITORY, GITHUB_SHA, GITHUB_EVENT_PATH, GITHUB_REF, GH_TOKEN } = process.env
  assert.ok(GH_TOKEN && GITHUB_REF === 'refs/heads/main')
  const merged = await sweep(GITHUB_REPOSITORY, GITHUB_SHA, JSON.parse(readFileSync(GITHUB_EVENT_PATH)), async (path, body) => {
    const response = await fetch('https://api.github.com/' + path, {
      method: body ? 'PUT' : 'GET',
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
      headers: { Authorization: 'Bearer ' + GH_TOKEN, Accept: 'application/vnd.github+json' },
      body: body && JSON.stringify(body),
    })
    assert.ok(response.ok, 'GitHub HTTP ' + response.status)
    return response.json()
  })
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'merged=' + merged + '\n')
}
