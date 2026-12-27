// Run with Playwright available: node scripts/check-home-title.cjs http://127.0.0.1:5217
const assert = require('node:assert/strict')
const { chromium } = require('playwright')

async function checkLines(page, touch) {
  const title = page.locator('#diary-title a')
  const finger = touch && await page.context().newCDPSession(page)
  const press = async el => {
    if (!touch) return el.hover()
    const { x, y, width, height } = await el.boundingBox()
    await finger.send('Input.dispatchTouchEvent', {
      type: 'touchStart', touchPoints: [{ x: x + width / 2, y: y + height / 2 }]
    })
  }
  const release = async () => {
    if (touch) await finger.send('Input.dispatchTouchEvent', { type:'touchCancel', touchPoints:[] })
  }
  for (const label of ['DIARY', 'PROJECTS']) {
    const button = page.getByRole('button', { name: label, exact: true })
    await press(button)
    await page.waitForFunction(el => {
      const line = getComputedStyle(el, '::after')
      return line.content !== 'none' && parseFloat(line.scale) >= .95
    }, await button.locator('span').elementHandle(), { timeout: 3000 })
    const edge = await button.locator('span').evaluate(el => {
      const style = getComputedStyle(el, '::after')
      return { tone: document.documentElement.dataset.heroTone, shadow: style.boxShadow }
    })
    assert.equal(edge.tone, touch ? 'light' : 'dark')
    assert.equal(edge.shadow.endsWith('0px 0px 0px 1px'), touch, edge.shadow)
    if (process.env.SHOT_DIR) await page.screenshot({
      path: process.env.SHOT_DIR + '/switch-' + (touch ? 'touch-' : 'hover-') + label + '.png'
    })
    await release()
    if (touch) await button.tap()
    else await button.click()
    await page.getByRole('link', { name: 'MY ' + label, exact: true }).waitFor()
    await press(title)
    await page.waitForTimeout(250)
    assert.equal(await title.evaluate(el => getComputedStyle(el, '::after').content), 'none')
    assert.equal(await title.evaluate(el => getComputedStyle(el).textDecorationLine), 'none')
    await release()
  }
}

async function check() {
  const url = process.argv[2]
  assert.ok(url, 'Pass the local blog preview URL')
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined })
  try {
    const desktop = await browser.newPage({ viewport: { width: 1366, height: 800 } })
    await desktop.addInitScript(() => sessionStorage.setItem('blog-room-appearance', 'dark'))
    await desktop.goto(url)
    await checkLines(desktop, false)
    await desktop.close()
    const page = await browser.newPage({ isMobile: true, hasTouch: true, viewport: { width: 320, height: 800 } })
    await page.addInitScript(() => sessionStorage.setItem('blog-room-appearance', 'light'))
    await page.goto(url)
    await checkLines(page, true)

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
          const last = lines.at(-1)
          const fontSize = parseFloat(getComputedStyle(label).fontSize)
          return {
            count: lines.length,
            size: fontSize,
            baseSize: parseFloat(getComputedStyle(link.parentElement).fontSize),
            fits: lines.every(r => r.left >= box.left - 1 && r.right <= box.right + 1),
            clear: last.bottom <= document.querySelector('.room-switch').getBoundingClientRect().top,
          }
        }, zoom)
        const context = JSON.stringify({ width, zoom, result })
        if (zoom <= 1.2) assert.equal(result.count, 1, context)
        if (zoom === 1 && width >= 360) assert.equal(result.size, result.baseSize, context)
        assert.ok(result.fits && result.clear, context)
      }
    }
    console.log('Home title passed at 10 widths and 3 text sizes')
  } finally {
    await browser.close()
  }
}

check().catch(error => { console.error(error); process.exitCode = 1 })
