import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fresh, saveKey } from '../src/game/game.js'
import { shops } from '../src/city/world.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const browser = await webkit.launch()
const out = process.env.CAPTURE ? 'screenshots' : '.playtest'
await mkdir(out, { recursive: true })
const page = await browser.newPage({
  ...devices['iPhone 13'],
  deviceScaleFactor: 2,
  viewport: { width: 390, height: 844 },
})
page.setDefaultTimeout(10000)
const wait = (ms) => page.waitForTimeout(ms)
const shot = async (name) => {
  await wait(420)
  await page.screenshot({ path: out + '/phone-' + name + '.png', scale: 'css' })
}
const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
try {
  const q = shops
    .filter((q) => q.item && q.z < 0 && q.x < 0)
    .sort((a, b) => Math.hypot(a.x + 52, a.z + 57) - Math.hypot(b.x + 52, b.z + 57))[0]
  const origin = 'http://127.0.0.1:' + server.address().port
  await page.addInitScript(
    ([k, v]) => {
      if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(v))
    },
    [saveKey, { ...fresh(), x: q.x, z: q.z + 14 }],
  )
  await page.goto(origin)
  await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
  await page.waitForSelector('#info span')
  await shot('shop')
  await page.touchscreen.tap(229, 351)
  await page.waitForSelector('body:not(.moving) #counter')
  await shot('merchant')
  await page.tap('#counter')
  const s = await state()
  assert.ok(s.bag[q.item] === 1 && s.gold === 11 && s.asses > 0)
  await page.tap('#expand')
  await page.tap('#mapHandle')
  await page.tap('[data-act="go baths"]')
  await page.waitForSelector('.inside:not(.moving) #chamber')
  await page.tap('[data-act=leave]')
  await page.waitForSelector('body:not(.moving) #radar')
  await shot('door')
  await page.touchscreen.tap(216, 368)
  await page.waitForSelector('.inside:not(.moving) #chamber')
  assert.equal(await page.locator('#veil').isVisible(), false)
  const next = await browser.newPage({
    ...devices['iPhone 13'],
    deviceScaleFactor: 2,
    viewport: { width: 390, height: 844 },
  })
  next.on('pageerror', (e) => errors.push(e.message))
  await next.goto(origin)
  await next.click('#seasoned, body:not(:has(#seasoned)) #begin')
  const marker = next.locator('#labels button')
  await marker.waitFor()
  const before = await marker.boundingBox()
  // Playwright's touchscreen only taps. Send overlapping touch pointers to
  // the canvas, bypassing capture for synthetic pointers with no native ID.
  await next.evaluate(() => {
    const el = document.querySelector('#world')
    el.setPointerCapture = () => {}
    function send(type, id, x) {
      el.dispatchEvent(
        new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: 486 }),
      )
    }
    send('pointerdown', 1, 147)
    send('pointerdown', 2, 235)
    send('pointermove', 1, 128)
    send('pointermove', 2, 370)
    send('pointerup', 1, 128)
    send('pointerup', 2, 370)
    delete el.setPointerCapture
  })
  await next.waitForTimeout(600)
  const after = await marker.boundingBox()
  assert.ok(after.x > before.x + 20)
  assert.ok(await next.locator('#veil').isHidden())
  assert.equal(await next.evaluate(() => document.body.classList.contains('moving')), false)
  await next.tap('[data-open=Settings]')
  await next.tap('[data-act=reset]')
  await next.waitForTimeout(500)
  assert.ok(Math.abs((await marker.boundingBox()).x - before.x) < 3)
  await next.mouse.move(180, 555)
  await next.mouse.down()
  await next.mouse.move(288, 607, { steps: 6 })
  await next.mouse.up()
  await next.waitForTimeout(550)
  assert.ok(Math.abs((await marker.boundingBox()).x - before.x) > 10)
  await page.tap('[data-act=leave]')
  await page.waitForSelector('body:not(.moving) #radar')
  for (const [index, title] of [
    [1, 'Milo’s collector'],
    [2, 'Clodian veteran'],
  ]) {
    await page.tap('#expand')
    await page.tap('#mapHandle')
    await page.tap('[data-act="layer Rivals"]')
    await page.tap('[data-act="zone ' + index + '"]')
    const heads = page.locator('body:not(.moving) #turf .mark:visible')
    await heads.first().waitFor()
    await wait(600)
    assert.equal(await heads.count(), 2)
    assert.ok((await heads.first().innerText()).includes(title))
    await shot(index === 1 ? 'subura' : 'north')
    const r = await heads.first().boundingBox()
    await page.touchscreen.tap(Math.round(r.x + r.width / 2), Math.round(r.y + r.height - 10))
    await page.waitForSelector('#turf .self')
    await page.touchscreen.tap(196, 573)
    await page.waitForSelector('#turf .self', { state: 'hidden' })
    await page.waitForSelector('body:not(.moving) #radar')
  }
  assert.deepEqual(errors, [])
  console.log('Walk-in trade, bath doorway, pinch, reset and orbit passed')
} catch (e) {
  console.error(errors, await state())
  await shot('walk-failure')
  throw e
} finally {
  await browser.close()
  server.close()
}
