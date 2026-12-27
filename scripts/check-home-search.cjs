const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:5226'

async function check(browser, width) {
  const mobile = width < 600
  const page = await browser.newPage({
    viewport: { width, height: 812 }, isMobile: mobile, hasTouch: mobile
  })
  page.setDefaultTimeout(20000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(() => {
    window.draws = 0
    const gl = WebGL2RenderingContext.prototype
    const draw = gl.drawElements
    gl.drawElements = function (...args) {
      window.draws++
      return draw.apply(this, args)
    }
  })
  await page.goto(base)
  await page.locator('.is-model-ready').waitFor()
  const draws = () => page.evaluate(() => window.draws)
  const resumed = async () => page.waitForFunction(n => window.draws > n, await draws())
  const paused = async () => {
    await page.waitForTimeout(250)
    const n = await draws()
    await page.waitForTimeout(600)
    assert.equal(await draws(), n)
  }
  await resumed()
  const shot = async name => {
    if (process.env.SHOT_DIR) await page.screenshot({ path: process.env.SHOT_DIR + '/' + name + width + '.png' })
  }
  const trigger = await page.locator('.room-search button').boundingBox()
  const clock = await page.locator('.room-clock').boundingBox()
  assert.ok(trigger.x + trigger.width + 8 <= clock.x)
  await shot('home')
  if (mobile) await page.locator('.DocSearch-Button').first().tap()
  else await page.keyboard.press('/')
  const input = page.locator('#localsearch-input')
  await input.fill('xyzzy987654321')
  await page.locator('.no-results').waitFor()
  await paused()
  if (mobile) {
    const boxes = await page.locator('.search-actions button:visible').evaluateAll(
      buttons => buttons.map(b => [b.offsetWidth,b.offsetHeight]))
    assert.ok(boxes.length >= 2 && boxes.every(([w,h]) => w >= 44 && h >= 44))
  }
  await page.locator('.clear-button').click()
  assert.equal(await input.inputValue(), '')
  await input.fill('逻辑运算符')
  await page.locator('.results a[href*="python-01"]').first().waitFor()
  await shot('search')
  if (mobile) await page.locator('.back-button').tap()
  else await page.keyboard.press('Escape')
  await input.waitFor({state:'hidden'})
  await resumed()
  await page.emulateMedia({reducedMotion:'reduce'})
  await paused()
  await page.locator('.room-switch button').last().click()
  assert.equal(await page.locator('#diary-title a').getAttribute('href'), '/projects/')
  assert.deepEqual(errors, [])
  console.log(width, 'pause, resume, search, reduced motion and switch OK')
  await page.close()
}

async function run() {
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL, args:['--enable-unsafe-swiftshader']})
  try { for (const width of [320,1366]) await check(browser,width) }
  finally { await browser.close() }
}
run().catch(e => {console.error(e); process.exitCode = 1})
