import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const { chromium, firefox } = createRequire(
  resolve(process.env.KERN_CORE || '../kern', 'tools/browser/package.json'),
)('playwright')
const url = process.argv[2] || 'http://127.0.0.1:8080'
for (const engine of [chromium, firefox]) {
  const browser = await engine.launch()
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    page.setDefaultTimeout(5000)
    const errors = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('request', (req) => {
      const target = new URL(req.url())
      const home = ['/', '/en/'].includes(new URL(page.url()).pathname)
      // The Sites mirror challenges the home page. Never exempt requests inside an exercise.
      const edge =
        home &&
        target.origin === 'https://kern-graph.fabus961.chatgpt.site' &&
        target.pathname.startsWith('/cdn-cgi/challenge-platform/')
      if (!edge && (req.method() !== 'GET' || target.pathname.includes('/api/research/')))
        errors.push(req.method() + ' ' + target.pathname.split('/').slice(0, 3).join('/'))
    })
    const open = async (path) => {
      const r = await page.goto(url + path)
      assert.ok([200, 304].includes(r.status()), path + ' ' + r.status())
      await page.evaluate(() => document.fonts.ready)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path)
    }
    for (const en of [false, true]) {
      const root = en ? '/en/research/' : '/forschung/'
      for (const width of [1440, 1221, 1061, 991, 926, 841, 375]) {
        await page.setViewportSize({ width, height: 800 })
        await open(en ? '/en/' : '/')
        const item = page.locator('#navigation a[href="' + root + '"]')
        if (width < 841) await page.locator('#toggle').click()
        assert.ok(await item.isVisible())
        if (width >= 841)
          assert.ok(
            await page.locator('header .bar').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
            String(width),
          )
      }
      await open(root)
      if (!en && process.env.CAPTURE && engine === chromium)
        await page.screenshot({ path: process.env.CAPTURE + '/research.png' })
      await page.setViewportSize({ width: 320, height: 800 })
      await open(root + (en ? 'needs' : 'bedarf') + '/')
      const select = (name, value) => page.locator('[name="' + name + '"]').selectOption(value)
      await select('tool', 'code')
      await page.locator('[name=changes]').fill('2')
      await select('problem', 'boundary')
      assert.ok(await page.locator('[name=occurrences]').isVisible())
      await select('problem', 'none')
      assert.ok(await page.locator('[name=occurrences]').isHidden())
      await page.locator('[name=reviewMinutes]').fill('4')
      await select('source', 'observed')
      await select('alternative', 'tests')
      await page.locator('form button').press('Enter')
      await page.locator('dl').waitFor()
      assert.equal(await page.locator('dl dd').count(), 6)
      await open(root + 'feedback/')
      await select('area', 'guide')
      await select('clarity', 'partial')
      await select('obstacle', 'tests')
      await page.locator('form button').click()
      await page.locator('dl').waitFor()
      await open(root + (en ? 'study' : 'studie') + '/')
      await select('choice', 'reject')
      await page.locator('form button').click()
      await page.locator('#exercise h2').waitFor()
      await open(root + (en ? 'privacy' : 'datenschutz') + '/')
      assert.equal(await page.locator('input').count(), 0)
      const withdrawal = 'https://research.kern-artificial.dev' + (en ? '/en/research/privacy/' : '/forschung/datenschutz/')
      assert.equal(await page.locator('#exercise a[href="' + withdrawal + '"]').count(), 1)
    }
    assert.deepEqual(errors, [])
    console.log(engine.name(), 'DE + EN · local previews OK')
  } finally {
    await browser.close()
  }
}
