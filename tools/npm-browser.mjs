import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { npmRelease, releaseLabel } from './npm-release.mjs'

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
  ['.products [data-copy="ledger"]', 'npm install kern-ledger'],
  ['#ledger-install [data-copy="ledger"]', 'npm install kern-ledger'],
  ['#ledger-install [data-copy="ledger-help"]', 'npx kern-ledger --help'],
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
      for (const [title, repo, release] of [
        ['graph', 'kern', links],
        ['ledger', 'kern-ledger', ledger],
      ]) {
        const product = page.locator('article[aria-labelledby="' + title + '-title"]')
        assert.equal(await product.locator('.repo').getAttribute('href'), 'https://github.com/fabus961/' + repo)
        assert.equal(await product.locator('.npm-link').getAttribute('href'), release.url)
        assert.equal(await product.locator('.npm-link').textContent(), 'npm v' + release.version)
        const id = title === 'graph' ? '#install' : '#ledger-install'
        const npm = page.locator(id + ' .terminal-heading a')
        assert.equal(await npm.getAttribute('href'), release.url)
        assert.equal(await npm.textContent(), 'kern-' + title + '@' + release.version)
        const details = page.locator(id + ' + .package-links a')
        assert.equal(await details.nth(0).getAttribute('href'), release.release)
        assert.equal(await details.nth(0).textContent(), releaseLabel(release, en))
        assert.equal(await details.nth(1).getAttribute('href'), release.changes)
        assert.equal(
          await details.nth(2).getAttribute('href'),
          'https://github.com/fabus961/' + repo + '/tree/v' + release.version +
            (title === 'graph' ? '#javascript-api' : '#javascript'),
        )
        assert.ok(await product.locator('img').evaluate((img) => img.complete && img.naturalWidth > 0))
      }
      for (const width of [1440, 1100, 991, 980, 926, 841, 840, 768, 741, 740, 416, 375, 320]) {
        await page.setViewportSize({ width, height: 800 })
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          'Overflow at ' + width,
        )
        assert.ok(await page.evaluate(() => {
          const box = (selector) => document.querySelector(selector).getBoundingClientRect()
          const items = ['.bar .brand', '#navigation', '#language', '.editor-link', '#toggle']
            .map(box).filter((rect) => rect.width)
          return items.every((rect, i) => !i || rect.left >= items[i-1].right + 5)
        }), 'Header spacing at ' + width)
        for (const [selector] of commands) {
          const button = page.locator(selector)
          assert.ok(await button.isVisible())
          assert.ok(
            await button.evaluate((el) => el.clientWidth + 1 >= el.scrollWidth && el.offsetHeight >= 44),
            selector + ' at ' + width,
          )
        }
      }
      for (const width of [375, 1280]) {
        await page.setViewportSize({ width, height: 800 })
        for (const id of ['graph', 'ledger']) {
          if (width === 375) await page.locator('#toggle').press('Enter')
          const link = page.locator('#navigation a[href="#' + id + '"]')
          await link.press('Enter')
          await page.waitForFunction((id) => location.hash === '#' + id &&
            document.getElementById(id).getBoundingClientRect().top >= document.querySelector('header').offsetHeight - 1 &&
            document.getElementById(id).getBoundingClientRect().top < 100, id)
          assert.equal(await page.locator('#toggle').getAttribute('aria-expanded'), 'false')
          await page.locator('#language[href$="#' + id + '"]').waitFor()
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
