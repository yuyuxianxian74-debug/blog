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
  const menu = button('文章目录')
  const dialog = page.getByRole('dialog')
  const shot = async name => {
    if (process.env.SHOT_DIR) await page.screenshot({path:process.env.SHOT_DIR + '/reading-' + width + '-' + name + '.png'})
  }
  await page.goto(base + '/mailbox/technical-notes/python-01-data-and-operators')
  await page.waitForFunction(() => document.querySelectorAll('.diagram-scroll svg').length === 15)
  const progress = async () => Number(await page.getByRole('progressbar').getAttribute('aria-valuenow'))
  assert.equal(await progress(),0)
  await menu.click()
  const links = dialog.locator('nav a')
  const count = await links.count()
  assert.equal(count,await page.locator('.letter-body :is(h1,h2,h3)[id]').count() - 1)
  assert.ok(count > 10)
  const chapter = links.filter({hasText:'08. 逻辑运算符'})
  await chapter.click()
  await dialog.waitFor({state:'hidden'})
  await page.waitForTimeout(400)
  const offset = await page.evaluate(()=>document.getElementById(decodeURIComponent(location.hash.slice(1))).getBoundingClientRect().top-document.querySelector('article').getBoundingClientRect().top)
  console.log(width, count, offset, await progress())
  assert.ok(Math.abs(offset-20)<2 && await progress()>0)
  await shot('chapter')
  await menu.click()
  assert.equal(await chapter.getAttribute('aria-current'),'location')
  await shot('menu')
  await page.keyboard.press('Escape')
  await dialog.waitFor({state:'hidden'})
  await page.locator('article').evaluate(el=>el.scrollTop=150)
  await menu.click()
  await chapter.click()
  await page.waitForTimeout(250)
  assert.ok(await page.locator('article').evaluate(el=>el.scrollTop>1000))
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
  assert.equal(await menu.count(),0)
  assert.deepEqual(errors,[])
  await page.close()
}
async function run(){
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined})
  try { for(const w of [375,1366,320]) await check(browser,w) }
  finally { await browser.close() }
}
run().catch(error=>{console.error(error);process.exitCode=1})
