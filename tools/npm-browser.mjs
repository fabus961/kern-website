import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { npmRelease } from './npm-release.mjs'

const { chromium, firefox } = createRequire(
  resolve(process.env.KERN_CORE || '../kern', 'tools/browser/package.json'),
)('playwright')
const origin = new URL(process.argv[2] || 'http://127.0.0.1:8080').origin
const links = npmRelease(JSON.parse(readFileSync(new URL('../src/npm.json', import.meta.url))))
const ledger = npmRelease(
  JSON.parse(readFileSync(new URL('../src/npm-ledger.json', import.meta.url))),
  'kern-ledger',
)
const commands = [
  ['.install-copy[data-copy="install"]', 'npm install kern-graph'],
  ['#ledger-install [data-copy="ledger"]', 'npm install kern-ledger'],
  ['#install [data-copy="install"]', 'npm install kern-graph'],
  ['#install [data-copy="example"]', 'npx kern ops round | npx kern test -'],
]
for (const engine of [chromium, firefox]) {
  const browser = await engine.launch()
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    page.setDefaultTimeout(10000)
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          async writeText(text) {
            if (window.blocked) throw new Error('Permission denied')
            window.copied = text
          },
        },
      })
    })
    for (const en of [false, true]) {
      const response = await page.goto(origin + (en ? '/en/' : '/'))
      assert.ok(response.ok())
      await page.evaluate(() => document.fonts.ready)
      for (const width of [320, 375, 840, 841, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 800 })
        const lines = await page
          .locator('.intro h1')
          .evaluate((heading) =>
            Math.round(heading.offsetHeight / parseFloat(getComputedStyle(heading).lineHeight)),
          )
        assert.equal(lines, 2, 'Tagline at ' + width + 'px in ' + (en ? 'English' : 'German'))
      }
      await page.setViewportSize({ width: 1280, height: 800 })
      await page.waitForFunction(
        () => typeof document.querySelector('.install-copy')?.onclick === 'function',
      )
      await page.evaluate(() => document.fonts.ready)
      assert.equal(await page.locator('.npm-link').first().getAttribute('href'), links.url)
      assert.equal(await page.locator('#ledger-install .npm-link').getAttribute('href'), ledger.url)
      assert.equal(
        await page.locator('#ledger-install .ledger-links a').first().getAttribute('href'),
        ledger.release,
      )
      assert.equal(
        await page.locator('.terminal-heading a').textContent(),
        'kern-graph@' + links.version + ' ↗',
      )
      assert.equal(await page.locator('.package-links a').first().getAttribute('href'), links.release)
      assert.equal(await page.locator('.package-links a').nth(1).getAttribute('href'), links.changes)
      assert.equal(
        await page.locator('.package-links a').nth(2).getAttribute('href'),
        'https://github.com/fabus961/kern/tree/v' + links.version + '#javascript-api',
      )
      for (const width of [1440, 980, 840, 768, 416, 375, 320]) {
        await page.setViewportSize({ width, height: 800 })
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          'Overflow at ' + width,
        )
        for (const [selector] of commands) {
          const button = page.locator(selector)
          assert.ok(await button.isVisible())
          assert.ok(
            await button.evaluate((el) => el.clientWidth + 1 >= el.scrollWidth && el.offsetHeight >= 44),
            selector + ' at ' + width,
          )
        }
      }
      for (const [selector, command] of commands) {
        const button = page.locator(selector)
        await page.evaluate(() => {
          window.copied = null
          window.blocked = false
        })
        await button.press('Enter')
        await page.waitForFunction((value) => window.copied === value, command)
        assert.equal(await page.locator('#toast').textContent(), en ? 'Copied' : 'Kopiert')
        await page.evaluate(() => {
          getSelection().removeAllRanges()
          window.blocked = true
        })
        await button.click()
        await page.waitForFunction((value) => getSelection().toString() === value, command)
        assert.match(await page.locator('#toast').textContent(), en ? /Selected/ : /Markiert/)
      }
    }
    console.log(
      engine.name() +
        ' · ' +
        origin +
        ' · kern-graph@' +
        links.version +
        ' · kern-ledger@' +
        ledger.version +
        ' · DE/EN · 320–1920 px · tagline, links, copy + fallback',
    )
  } finally {
    await browser.close()
  }
}
