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

test('The public report distinguishes model tokens, simulated decisions and byte counts', () => {
  for (const path of ['forschung/', 'en/research/']) {
    const destination = path.startsWith('en/')
      ? 'https://research.kern-artificial.dev/en/'
      : 'https://research.kern-artificial.dev/'
    assert.ok(read(path + 'index.html').includes('href="' + destination + '"'))
    const report = read(path + 'index.html').split('id="results"')[1]
    for (const n of [409, 983, 870, 821, 64, 288, 58]) assert.ok(report.includes(String(n)))
    assert.match(report, /keine neuen Modellaufrufe|no new model calls/)
    assert.match(report, /Widerrufe möglich|withdrawal remained available/)
    assert.match(report, /decisions\/rehearsals\.md/)
    assert.match(report, /36 Monaten.*7,2 Monaten.*zwölf Monaten|36 months.*7\.2 months.*12-month limit/)
    assert.match(report, /fiktives Rechenbeispiel|hypothetical example/)
    assert.match(report, /50 von 100 Simulationen|50 of 100 simulations/)
    assert.match(report, /tatsächlich Tokens spart, bleibt offen|Actual token savings remain unknown/)
    assert.match(report, /#r-13--precision-simulation/)
    assert.match(report, /stoppte den veralteten Download|blocked the outdated download/)
    assert.match(report, /Erhebung ist geschlossen|Data collection is closed/)
    assert.doesNotMatch(report, /\/api\/research\//)
  }
})

test('Privacy pages give the same contact, controller and MySQL storage scope', () => {
  for (const path of ['forschung/datenschutz/', 'en/research/privacy/']) {
    const page = read(path + 'index.html')
      .split('id="exercise"')[1]
      .split('</main>')[0]
    assert.ok(page.includes('mailto:research@kern-artificial.dev'))
    assert.ok(page.includes('https://kern-graph.fabus961.chatgpt.site/impressum/'))
    assert.match(page, /MySQL/)
    assert.doesNotMatch(page, /PostgreSQL/)
  }
})
