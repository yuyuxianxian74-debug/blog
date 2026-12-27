// Requires Playwright. Run against a preview with the published Python notes.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:5222'
const article = '/mailbox/technical-notes/python-01-data-and-operators'
const hash = '#_08-逻辑运算符'

async function check(browser, width) {
  const page = await browser.newPage({
    viewport: { width, height: 812 }, isMobile: width < 600, hasTouch: width < 600
  })
  page.setDefaultTimeout(12000)
  const ready = async () => {
    await page.waitForFunction(() => document.querySelectorAll('.diagram-scroll svg').length === 15)
    await page.waitForTimeout(350)
  }
  const scroll = () => page.locator('article').evaluate(el => el.scrollTop)
  const verify = async () => {
    await ready()
    const offset = await page.evaluate(() =>
      document.getElementById(decodeURIComponent(location.hash.slice(1))).getBoundingClientRect().top -
      document.querySelector('article').getBoundingClientRect().top)
    console.log(width, 'anchor offset', offset)
    assert.ok(Math.abs(offset - 20) < 2)
  }
  await page.goto(base + '/mailbox')
  await page.locator('.DocSearch-Button').first().click()
  await page.locator('.VPLocalSearchBox input:visible').first().fill('逻辑运算符')
  await page.locator('.VPLocalSearchBox a[href*="python-01-data-and-operators#_08-"]').first().click()
  await page.waitForURL(base + article + encodeURI(hash))
  await verify()
  await page.reload()
  await verify()
  if (process.env.SHOT_DIR) await page.screenshot({ path: process.env.SHOT_DIR + '/anchor-' + width + '.png' })
  for (const anchored of [true, false]) {
    if (!anchored) {
      await page.goto(base + '/mailbox')
      await page.goto(base + article)
      await ready()
    }
    const next = page.locator('.adjacent-letters a').last()
    await next.scrollIntoViewIfNeeded()
    const previous = await scroll()
    assert.ok(previous > 1000)
    const destination = await next.getAttribute('href')
    await next.click()
    await page.waitForURL(base + destination)
    await page.locator('article').waitFor()
    await page.goBack()
    await ready()
    const restored = await scroll()
    console.log(width, 'back', anchored, previous, restored)
    assert.ok(Math.abs(previous - restored) < 3)
  }
  await page.goto(base + article + encodeURI(hash))
  await verify()
  await page.close()
}

async function run() {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined })
  try {
    for (const width of [375, 1366]) await check(browser, width)
  } finally { await browser.close() }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
