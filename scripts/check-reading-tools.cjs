// Requires Playwright and a preview with published Python notes.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:5223'

async function check(browser, width) {
  const page = await browser.newPage({ viewport: {width, height:812}, isMobile:width<600, hasTouch:width<600 })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.setDefaultTimeout(8000)
  const button = name => page.getByRole('button',{name,exact:true})
  async function checkNoMenu() {
    assert.equal(await page.locator('.reading-menu, [aria-label="文章目录"]').count(), 0)
    assert.equal(await page.locator('.reading-actions button').count(), 1)
  }
  const shot = async name => {
    if (process.env.SHOT_DIR) await page.screenshot({path:process.env.SHOT_DIR + '/reading-' + width + '-' + name + '.png'})
  }
  await page.goto(base + '/mailbox/technical-notes/python-01-data-and-operators')
  await page.waitForFunction(() => document.querySelectorAll('.diagram-scroll svg').length === 15)
  const progress = async () => Number(await page.getByRole('progressbar').getAttribute('aria-valuenow'))
  assert.equal(await progress(),0)
  await checkNoMenu()
  assert.ok(!await button('返回顶部').isVisible())
  await shot('toolbar')
  await page.goto(base + '/mailbox/technical-notes/python-01-data-and-operators#_08-逻辑运算符')
  await page.waitForFunction(() => document.querySelectorAll('.diagram-scroll svg').length === 15)
  await button('返回顶部').waitFor()
  const offset = await page.evaluate(()=>document.getElementById(decodeURIComponent(location.hash.slice(1))).getBoundingClientRect().top-document.querySelector('article').getBoundingClientRect().top)
  console.log(width, offset, await progress())
  assert.ok(Math.abs(offset-20)<2 && await progress()>0 && await progress()<100)
  await shot('chapter')
  await checkNoMenu()
  const target = await button('返回顶部').boundingBox()
  assert.ok(target.width >= 44 && target.height >= 44)
  await page.locator('article').evaluate(el=>el.scrollTop=el.scrollHeight)
  await page.waitForTimeout(300)
  assert.equal(await progress(),100)
  await button('返回顶部').click()
  await page.waitForFunction(()=>document.querySelector('article').scrollTop===0)
  await page.waitForTimeout(150)
  assert.equal(await progress(),0)
  assert.equal(new URL(page.url()).hash,'')
  assert.ok(!await button('返回顶部').isVisible())
  await page.goto(base + '/mailbox/life-moments/12-3')
  await page.getByRole('progressbar').waitFor()
  await checkNoMenu()
  assert.deepEqual(errors,[])
  await page.close()
}
async function run(){
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined})
  try { for(const w of [375,1366,320]) await check(browser,w) }
  finally { await browser.close() }
}
run().catch(error=>{console.error(error);process.exitCode=1})
