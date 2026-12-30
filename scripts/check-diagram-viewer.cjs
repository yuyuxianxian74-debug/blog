// Requires Playwright, Chromium and a preview with the published Python notes.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:5224'

async function check(browser, width) {
  const mobile = width < 700
  const p = await browser.newPage({ viewport: {width,height:812}, isMobile:mobile, hasTouch:mobile })
  const errors = []
  const night = width === 375
  await p.clock.setFixedTime(new Date(night ? '2026-01-01T22:00:00+08:00' : '2026-01-01T12:00:00+08:00'))
  p.on('pageerror', e=>errors.push(e.message))
  p.setDefaultTimeout(10000)
  const shot = async name => {
    if (process.env.SHOT_DIR) await p.screenshot({path:process.env.SHOT_DIR+'/chart-'+width+'-'+name+'.png'})
  }
  const goto = route => p.goto(base+route)
  async function targets(selector) {
    const heights = await p.locator(selector).evaluateAll(els=>els.map(e=>e.getBoundingClientRect().height))
    assert.ok(heights.length && heights.every(h=>h>=44), selector+': '+heights)
  }
  await goto('/mailbox/technical-notes/python-01-data-and-operators#_08-逻辑运算符')
  await p.waitForFunction(()=>document.querySelectorAll('.diagram-scroll svg').length===15)
  assert.equal(await p.locator('html.dark').count(), night ? 1 : 0)
  assert.equal(await p.locator('.diary-mermaid.is-dark').count(), night ? 15 : 0)
  await p.waitForTimeout(350)
  if(mobile) await targets('.article-trail a,.adjacent-letters a,.expand-chart')
  const chart=p.locator('.diagram-scroll').first()
  await chart.evaluate(el=>{el.scrollIntoView({block:'center'});el.scrollLeft=50})
  // A tall diagram can leave the separate desktop button below the viewport.
  if (!mobile) await p.locator('.expand-chart').first().scrollIntoViewIfNeeded()
  const position=()=>chart.evaluate(el=>[document.querySelector('article').scrollTop,el.scrollLeft])
  const before=await position()
  const dialog=p.getByRole('dialog',{name:'图表查看器'})
  const button=name=>dialog.getByRole('button',{name,exact:true})
  const scale=async()=>parseInt(await button('恢复原始大小').innerText())
  if(mobile) await chart.tap()
  else await p.locator('.expand-chart').first().click()
  await dialog.waitFor()
  await p.waitForTimeout(220)
  const start=await scale()
  await shot('fit')
  await button('放大').click()
  assert.ok(await scale()>start)
  await button('适应屏幕').click()
  assert.equal(await scale(),start)
  const drawing=dialog.locator('.chart-drawing')
  const offset=()=>drawing.evaluate(e=>new DOMMatrix(getComputedStyle(e).transform).m41)
  if(mobile){
    const c=await p.context().newCDPSession(p)
    const send=(type,...xs)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:xs.map((x,id)=>({x,y:370,id}))})
    const x=width/2
    await send('touchStart',x-25,x+25)
    await send('touchMove',x-70,x+70)
    await send('touchMove',x-105,x+105)
    await send('touchEnd')
    await p.waitForTimeout(120)
    assert.ok(await scale()>start*2)
    const left=await offset()
    await send('touchStart',x)
    await send('touchMove',x-70)
    await send('touchEnd')
    assert.ok(Math.abs(await offset()-left)>20)
    await shot('zoom')
    await button('关闭图表').tap()
  }else{
    await p.keyboard.press('+')
    assert.ok(await scale()>start)
    await p.mouse.move(680,360)
    await p.mouse.wheel(0,-800)
    await p.waitForTimeout(250)
    const left=await offset()
    await p.mouse.down()
    await p.mouse.move(550,360,{steps:5})
    await p.mouse.up()
    assert.ok(Math.abs(await offset()-left)>20)
    await p.keyboard.press('Escape')
  }
  await dialog.waitFor({state:'hidden'})
  await p.waitForTimeout(250)
  console.log(width,start,before,await position())
  assert.deepEqual(await position(),before)
  assert.equal(await p.locator('.diagram-scroll svg').count(),15)
  if(mobile){
    for(const [path,selector] of [['/mailbox/technical-notes','.archive-return a'],['/mailbox','.desk-return'],['/projects/backend','.project-field-masthead a,.project-source'],['/projects/creative','.archive-empty a'],['/','.room-colophon a']]){
      await goto(path)
      await targets(selector)
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    }
  }
  assert.deepEqual(errors,[])
  await p.close()
}
async function run(){
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined})
  try { for(const width of [375,1366,320]) await check(browser,width) }
  finally {await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
