// Run from the trusted default branch only. Read PR files as JSON, never execute a PR checkout.
import assert from 'node:assert/strict'
import { isDeepStrictEqual as same } from 'node:util'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const policies = {
  'fabus961/kern': ['tools/browser/', 'tools/isolation/', 'tools/typecheck/'],
  'fabus961/kern-website': ['tools/'],
  'fabus961/kern-research': [''],
}
const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
function safeVersion(before, after, production) {
  if (!stable.test(before) || !stable.test(after)) return false
  const [major, minor, patch] = before.split('.').map(Number)
  const [next, release, fix] = after.split('.').map(Number)
  return major === next && (release === minor ? fix > patch : !production && major > 0 && release > minor)
}

export function eligible(repo, run, pr, base) {
  return Boolean(
    policies[repo] &&
    run.event === 'pull_request' &&
    run.conclusion === 'success' &&
    run.head_repository?.full_name === repo &&
    run.head_branch.startsWith('dependabot/npm_and_yarn/') &&
    pr.user.login === 'dependabot[bot]' &&
    pr.state === 'open' &&
    !pr.draft &&
    pr.base.repo.full_name === repo &&
    pr.base.ref === 'main' &&
    pr.base.sha === base &&
    pr.head.repo?.full_name === repo &&
    pr.head.ref === run.head_branch &&
    pr.head.sha === run.head_sha &&
    run.pull_requests.some(
      (p) => p.number === pr.number && p.base.sha === base && p.head.sha === pr.head.sha,
    ),
  )
}

export function allowed(repo, dir, before, after, oldLock, newLock) {
  if (!policies[repo]?.includes(dir) || oldLock.lockfileVersion !== 3 || newLock.lockfileVersion !== 3)
    return false
  const old = structuredClone(before)
  const root = structuredClone(oldLock.packages[''])
  let count = 0
  for (const section of ['dependencies', 'devDependencies']) {
    const production = repo.endsWith('kern-research') && section === 'dependencies'
    for (const [name, version] of Object.entries(old[section] || {})) {
      const proposed = after[section]?.[name]
      if (version === proposed) continue
      if (
        !safeVersion(version, proposed, production) ||
        newLock.packages['node_modules/' + name]?.version !== proposed
      )
        return false
      old[section][name] = root[section][name] = proposed
      count++
    }
  }
  if (!count || !same(old, after) || !same(root, newLock.packages[''])) return false
  if (!same(Object.keys(oldLock.packages).sort(), Object.keys(newLock.packages).sort())) return false
  for (const [name, pkg] of Object.entries(newLock.packages)) {
    const prior = oldLock.packages[name]
    if (!name || same(prior, pkg)) continue
    if (
      !safeVersion(prior.version, pkg.version, repo.endsWith('kern-research') && !pkg.dev) ||
      pkg.link ||
      (pkg.hasInstallScript && !prior.hasInstallScript) ||
      !/^sha512-[A-Za-z0-9+/]{86}==$/.test(pkg.integrity) ||
      !pkg.resolved?.startsWith('https://registry.npmjs.org/')
    )
      return false
  }
  return true
}

async function main() {
  const { GITHUB_REPOSITORY: repo, GITHUB_SHA: base, GITHUB_EVENT_PATH, GH_TOKEN } = process.env
  const { workflow_run: run } = JSON.parse(readFileSync(GITHUB_EVENT_PATH))
  assert.ok(policies[repo] && GH_TOKEN)
  const api = async (path, body) => {
    const response = await fetch('https://api.github.com/repos/' + repo + '/' + path, {
      method: body ? 'PUT' : 'GET',
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
      headers: { Authorization: 'Bearer ' + GH_TOKEN, Accept: 'application/vnd.github+json' },
      body: body && JSON.stringify(body),
    })
    assert.ok(response.ok, 'GitHub HTTP ' + response.status)
    return response.json()
  }
  const json = async (ref, path) => {
    const file = await api('contents/' + path + '?ref=' + ref)
    assert.equal(file.type, 'file')
    return JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'))
  }
  for (const { number } of run.pull_requests) {
    const url = 'pulls/' + number
    const pr = await api(url)
    if (!eligible(repo, run, pr, base) || pr.changed_files !== 2) continue
    const files = await api(url + '/files')
    const dir = policies[repo].find((d) =>
      ['package.json', 'package-lock.json'].every((name) =>
        files.some((file) => file.status === 'modified' && file.filename === d + name),
      ),
    )
    if (dir === undefined) continue
    const head = pr.head.sha
    const data = await Promise.all(
      ['package.json', 'package-lock.json'].flatMap((name) =>
        [base, head].map((ref) => json(ref, dir + name)),
      ),
    )
    if (!allowed(repo, dir, ...data)) continue
    const current = await api(url)
    if (!eligible(repo, run, current, base) || current.mergeable_state !== 'clean') continue
    const result = await api(url + '/merge', { sha: head, merge_method: 'squash' })
    assert.equal(result.merged, true)
    console.log('Merged verified Dependabot PR #' + number)
    return
  }
  console.log('No eligible update. Leave the PR for review.')
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await main()
