// Run with Playwright available: node scripts/check-home-title.cjs http://127.0.0.1:5217
const assert = require('node:assert/strict')
const { chromium } = require('playwright')

async function check() {
  const url = process.argv[2]
  assert.ok(url, 'Pass the local blog preview URL')
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined })
  try {
    const page = await browser.newPage({ isMobile: true, hasTouch: true, viewport: { width: 320, height: 800 } })
    await page.goto(url)
    await page.locator('.room-switch button:last-child').tap()
    await page.getByRole('link', { name: 'MY PROJECTS', exact: true }).waitFor()

    for (const width of [320, 322, 323, 360, 375, 390, 414, 430, 640, 1366]) {
      await page.setViewportSize({ width, height: 800 })
      for (const zoom of [1, 1.2, 2]) {
        const result = await page.locator('#diary-title a').evaluate((link, zoom) => {
          link.style.fontSize = zoom === 1 ? '' : zoom + 'em'
          const label = link.querySelector('span')
          const range = document.createRange()
          range.selectNodeContents(label)
          const lines = Array.from(range.getClientRects())
          const box = link.getBoundingClientRect()
          const rule = getComputedStyle(link, '::after')
          const last = lines.at(-1)
          const lineY = box.bottom - parseFloat(rule.bottom) - parseFloat(rule.height)
          const fontSize = parseFloat(getComputedStyle(label).fontSize)
          return {
            count: lines.length,
            size: fontSize,
            baseSize: parseFloat(getComputedStyle(link.parentElement).fontSize),
            fits: lines.every(r => r.left >= box.left - 1 && r.right <= box.right + 1),
            below: lineY > (last.top + last.bottom) / 2 + fontSize * .28,
            clear: lineY < document.querySelector('.room-switch').getBoundingClientRect().top,
          }
        }, zoom)
        const context = JSON.stringify({ width, zoom, result })
        if (zoom <= 1.2) assert.equal(result.count, 1, context)
        if (zoom === 1 && width >= 360) assert.equal(result.size, result.baseSize, context)
        assert.ok(result.fits && result.below && result.clear, context)
      }
    }
    console.log('Home title passed at 10 widths and 3 text sizes')
  } finally {
    await browser.close()
  }
}

check().catch(error => { console.error(error); process.exitCode = 1 })
