import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

const { chromium, firefox } = createRequire(
  resolve(process.env.KERN_CORE || '../kern', 'tools/browser/package.json'),
)('playwright')
const origin = new URL(process.argv[2] || 'http://127.0.0.1:8080').origin
for (const engine of [chromium, firefox]) {
  const browser = await engine.launch()
  try {
    for (const [path, width] of [
      ['/', 1340],
      ['/en/', 375],
    ]) {
      const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width, height: 840 } })
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.setDefaultTimeout(10000)
      const frame = page.frameLocator('iframe[data-kern-editor]')
      const flow = () => page.locator('#flow strong').allTextContents()
      async function openEditor(name, input) {
        await page.locator('#continue').press('Enter')
        await frame.locator('.doc.active .docName', { hasText: name }).waitFor()
        await frame.locator('#sources [data-key=input]').click()
        assert.deepEqual(JSON.parse(await frame.locator('#codeText').inputValue()), input)
        await page.locator('.editor-dialog button').first().click()
        await page.locator('#continue:focus').waitFor()
      }
      await page.goto(origin + path + '#vault')
      const german = path === '/'
      await page.locator('#vault-standard strong:not(:empty)').waitFor()
      assert.equal(await page.textContent('#vault-standard strong'), german ? '0,062 USD' : '0.062 USD')
      await page.fill('#vault-days', '30')
      assert.match(await page.textContent('#vault-instant small'), /125 MiB × 90 (days|Tage)/)
      assert.equal(await page.textContent('#vault-instant strong'), german ? '0,157 USD' : '0.157 USD')
      await page.fill('#vault-size', '0')
      assert.ok(await page.isVisible('#vault-error'))
      assert.ok(await page.isHidden('#vault-standard'))
      await page.fill('#vault-size', '128')
      await page.locator('#vault summary').press('Enter')
      const storage = page.locator('#vault [data-rate=gibMonth]').first()
      await storage.fill('invalid')
      assert.ok(await page.isVisible('#vault-error'))
      await storage.fill('0,05')
      assert.ok(await page.isHidden('#vault-error'))
      assert.match(await page.textContent('#vault-standard small'), /125 MiB/)
      assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
      await page.goto(origin + path + '#playground')
      await page.locator('#inputs [name=onHand]').waitFor()
      assert.deepEqual(await flow(), ['37', '23', '2'])
      await page.fill('[name=onHand]', '57')
      assert.deepEqual(await flow(), ['60', '0', '0'])
      await page.fill('[name=onHand]', '-2')
      assert.deepEqual(await flow(), ['—', '—', '—'])
      await page.locator('#continue').press('Enter')
      assert.equal(await page.locator('.editor-dialog').count(), 0)
      assert.equal(await page.locator('[name=onHand]:focus').count(), 1)
      await page.locator('#presets button').last().click()
      assert.deepEqual(await flow(), ['59', '1', '1'])
      await openEditor('stock', { onHand: 56, reserved: 9, incoming: 12, target: 60 })
      // Simulate moving on immediately after closing, before the queued close event.
      await page.locator('#continue').press('Enter')
      await page.locator('.editor-dialog[open]').waitFor()
      const focused = await page.evaluate(async () => {
        const dialog = document.querySelector('.editor-dialog')
        const closed = new Promise((resolve) => dialog.addEventListener('close', resolve, { once: true }))
        dialog.querySelector('button').click()
        const restored = document.activeElement === document.querySelector('#continue')
        const next = document.querySelector('[data-example=support]')
        next.focus()
        await closed
        return { restored, retained: document.activeElement === next }
      })
      assert.deepEqual(focused, { restored: true, retained: true })
      await page.keyboard.press('Enter')
      await page.locator('[data-example=support][aria-pressed=true]').waitFor()
      assert.equal(await page.evaluate(() => location.href), origin + path + '?example=support#playground')
      assert.ok((await page.getAttribute('#language', 'href')).endsWith('?example=support#playground'))
      assert.deepEqual(await flow(), ['12', 'true', '"onCall"'])
      assert.deepEqual(await page.locator('#flow span').allTextContents(), ['num', 'bool', 'str'])
      await page.click('[data-view=trace]')
      assert.doesNotMatch(await page.textContent('#source'), /normalRoute/)
      await page.locator('[name=workaround]').press('Space')
      assert.match(await page.textContent('#source'), /normalRoute/)
      assert.deepEqual(await flow(), ['12', 'false', '"teamLead"'])
      await page.fill('[name=minutes]', '29')
      assert.deepEqual(await flow(), ['12', 'false', '"support"'])
      await openEditor('support', { affected: 12, minutes: 29, workaround: true })
      await page.reload()
      await page.locator('#inputs [name=workaround]').waitFor()
      assert.deepEqual(await flow(), ['12', 'true', '"onCall"'])
      for (const example of ['stock', 'support', 'upload', 'monitor', 'batch']) {
        await page.click('[data-example=' + example + ']')
        for (const w of [320, 375, 640, 840, 841, 1024, 1440]) {
          await page.setViewportSize({ width: w, height: 850 })
          assert.ok(
            await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
            example + ' ' + w,
          )
        }
        assert.equal((await flow()).length, 3)
      }
      for (const [op, rule] of [['ge', 'sizeMB > 50'], ['shift', 'sizeMB > 50'], ['lt', '50 < sizeMB']]) {
        const panel = op === 'shift' ? '#ledger' : '#patch'
        await page.locator(panel + ' [data-patch=' + op + ']').press('Enter')
        assert.equal(await page.locator('[data-patch=' + op + '][aria-pressed=true]').count(), 2)
        assert.equal(await page.locator('[data-patch][aria-pressed=true]').count(), 2)
        assert.equal(await page.textContent('#ledger-current'), rule)
        assert.match(await page.textContent('#ledger-status'), op === 'lt' ? /6\/6/ : /5\/6/)
        assert.ok((await page.getAttribute('#ledger-editor', 'href')).includes('patch=' + op))
      }
      await page.click('#ledger-editor')
      await frame.locator('#ledger').click()
      await frame.locator('#ledgerStart').waitFor()
      assert.equal(await frame.locator('#ledgerFeed').count(), 0)
      assert.deepEqual(errors, [])
      await page.close()
      console.log(
        engine.name(),
        path,
        '· named values, types, inputs, routing, editor and deep links OK',
      )
    }
  } finally {
    await browser.close()
  }
}
