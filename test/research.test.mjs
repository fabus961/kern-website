import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { trials } from '../tools/research.mjs'
const read = (path) => readFileSync('dist/' + path, 'utf8')
test('Both research previews are offline, unindexed and independent from the study API', () => {
  assert.equal(trials.length, 8)
  for (const trial of trials) {
    const body = read(trial.path + 'index.html')
    const alternate = trials.find((x) => x.kind === trial.kind && x.lang !== trial.lang)
    assert.ok(body.includes('href="' + alternate.path + '"'))
    assert.match(body, /noindex,follow/)
    assert.match(body, /connect-src 'none'; form-action 'none'/)
    assert.match(body, /data-mode="preview"/)
    assert.ok(!read('sitemap.xml').includes(trial.path))
  }
  assert.doesNotMatch(
    read('research.js'),
    /fetch\(|sendBeacon|XMLHttpRequest|localStorage|sessionStorage|document\.cookie|innerHTML|\/api\//,
  )
})
