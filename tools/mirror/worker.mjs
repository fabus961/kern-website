import { audience, digest, isSha, limit, repository, route, types, unpack } from './bundle.mjs'

const key = 'website/active-v1'
const ref = 'refs/heads/main'
const status = (code, data) => new Response(data ? JSON.stringify(data) : null, {
  status: code, headers: { 'cache-control': 'no-store', 'content-type': 'application/json' },
})

// The hosting entry point verifies signature, issuer, expiration and the per-body audience with jose.
export function authorized(claims) {
  return claims.repository === repository && claims.repository_id === '1518094481' &&
    claims.repository_owner_id === '9925882' && claims.ref === ref && claims.ref_type === 'branch' &&
    claims.workflow_ref === repository + '/.github/workflows/verify.yml@' + ref &&
    isSha(claims.sha) && claims.workflow_sha === claims.sha &&
    ['push', 'workflow_dispatch'].includes(claims.event_name) && claims.runner_environment === 'github-hosted'
}

async function publish(request, bucket, verify) {
  const hash = request.headers.get('x-kern-sha256')
  const jwt = request.headers.get('x-kern-identity')
  if (!jwt || jwt.length > 16384 || !hash || !/^[0-9a-f]{64}$/.test(hash)) return status(401)
  let claims
  try {
    claims = await verify(jwt, audience(hash))
  } catch {
    return status(401)
  }
  if (!authorized(claims)) return status(403)
  const size = Number(request.headers.get('content-length'))
  if (!Number.isSafeInteger(size) || size <= 0 || size > limit) return status(413)
  const bytes = new Uint8Array(await request.arrayBuffer())
  if (bytes.length !== size || await digest(bytes) !== hash) return status(400)
  let snapshot
  try { snapshot = unpack(bytes) } catch { return status(422) }
  const { commit, previous } = snapshot
  if (commit !== claims.sha) return status(403)
  // The signed body includes the previous ETag. Competing or replayed writes cannot replace a newer snapshot.
  const onlyIf = previous === 'bootstrap' ? new Headers({ 'if-none-match': '*' }) : { etagMatches: previous }
  const result = await bucket.put(key, bytes, { onlyIf, customMetadata: { commit, hash } })
  return result ? status(200, { commit, hash, revision: result.etag }) : status(409)
}

function serve(request, url, snapshot, pinned) {
  const path = url.pathname.slice(1)
  if (path.includes('//') || path.startsWith('/') || path.includes('%')) return status(404)
  const redirect = target => new Response(null, { status: 307, headers: { location: '/' + target + url.search } })
  if (path.endsWith('.html')) return redirect(path.replace(/(?:^|(?<=\/))index\.html$/, '').replace(/\.html$/, ''))
  if (path && !path.endsWith('/') && (path === 'impressum' || snapshot.assets.has(path + '/index.html'))) return redirect(path + '/')
  const file = !path || path.endsWith('/') ? path + 'index.html' : path.includes('.') ? path : path + '.html'
  const content = pinned.get(file) ?? snapshot.assets.get(file)
  if (!content) return status(404)
  const headers = {
    'content-type': types[file.split('.').at(-1)],
    'cache-control': 'public, max-age=0, must-revalidate',
    'x-content-type-options': 'nosniff',
    'x-kern-commit': snapshot.commit,
  }
  return new Response(request.method === 'HEAD' ? null : content, { headers })
}

export function createWorker(verify, bootstrap, pinned) {
  let cached
  async function current(bucket) {
    const prior = cached
    const object = await bucket.get(key, prior ? { onlyIf: { etagDoesNotMatch: prior.revision } } : {})
    if (!object) return bootstrap()
    if (!object.body && prior && object.etag === prior.revision) return prior
    const snapshot = unpack(new Uint8Array(await object.arrayBuffer()))
    if (snapshot.commit !== object.customMetadata.commit) throw Error('Metadata mismatch')
    cached = { ...snapshot, revision: object.etag, hash: object.customMetadata.hash }
    return cached
  }
  return {
    async fetch(request, env) {
      const url = new URL(request.url)
      const control = url.pathname === route
      try {
        if (control && request.method === 'POST') return await publish(request, env.BUCKET, verify)
        if (!['GET', 'HEAD'].includes(request.method)) return status(405)
        const snapshot = await current(env.BUCKET)
        if (control) {
          const { commit, revision, hash } = snapshot
          return status(200, request.method === 'HEAD' ? null : { commit, revision, hash })
        }
        return serve(request, url, snapshot, pinned)
      } catch {
        if (control) return status(503)
        return serve(request, url, cached || bootstrap(), pinned)
      }
    },
  }
}
