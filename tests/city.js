import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fresh, saveKey } from '../src/game/game.js'
import { shops } from '../src/city/world.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const browser = await webkit.launch()
const out = process.env.CAPTURE ? 'screenshots' : '.playtest'
await mkdir(out, { recursive: true })
const origin = 'http://127.0.0.1:' + server.address().port
const errors = []
try {
  for (const id of ['forum', 'Subura', 'Temple', 'Tavern', 'Insula', 'Domus']) {
    const small = ['Subura', 'Insula'].includes(id)
    const page = await browser.newPage({
      ...devices[small ? 'iPhone SE' : 'iPhone 13'],
      deviceScaleFactor: 2,
      viewport: small ? { width: 375, height: 667 } : { width: 390, height: 844 },
    })
    page.setDefaultTimeout(10000)
    page.on('pageerror', (e) => errors.push(e.message))
    const shot = async (n) => {
      await page.waitForTimeout(550)
      await page.screenshot({ path: out + '/phone-' + n + '.png', scale: 'css' })
    }
    const get = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
    const q = shops.find((q) => q.name === id)
    const s = fresh()
    if (q) {
      s.x = q.x
      s.z = q.z
    }
    if (id === 'Subura') {
      s.x = 74
      s.z = -22
    }
    s.bag = { bread: 2, stew: 1, lamp: 1, vase: 1, band: 1 }
    s.kit.owned.push('indigo', 'hide')
    await page.addInitScript(
      ([k, s]) => {
        if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(s))
      },
      [saveKey, s],
    )
    await page.goto(origin)
    await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
    await page.waitForSelector('#info span')
    try {
      const sizes = await page.evaluate(() =>
        Array.from(document.querySelectorAll('nav button'), (b) => b.getBoundingClientRect().width),
      )
      assert.ok(sizes.length === 3 && Math.min(...sizes) >= 44)
      const mm = await page.locator('#radar').boundingBox()
      assert.ok(mm.width > 150 && mm.width > mm.height)
      if (q) {
        await shot(id.toLowerCase())
        await page.tap('#counter')
        const after = await get()
        if (id === 'Temple') assert.equal(after.laurel, 8)
        if (id === 'Insula') assert.equal(after.xp.Oratory, 12)
        if (id === 'Tavern') assert.equal(after.bag.stew, 2)
        if (id === 'Domus') assert.equal(after.gold, 64)
      } else {
        const act = (k) => page.tap('[data-act="' + k + '"]')
        await page.tap('nav [data-open=Inventory]')
        await act('snack')
        await page.tap('nav [data-open=Equipment]')
        await act('best')
        await act('close')
        await page.tap('[data-open="Settings"]:visible')
        await act('pace')
        await act('close')
        await page.tap('nav [data-open=Inventory]')
        await act('item stew')
        await act('pin stew')
        await shot('pin')
        await act('close')
        await page.reload()
        await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
        await page.waitForSelector('#info span')
        const saved = await get()
        assert.equal(saved.meal, 4)
        assert.equal(saved.kit.weapon, 'indigo')
        assert.equal(saved.kit.armour, 'hide')
        assert.equal(saved.running, false)
        assert.equal(saved.pin, 'stew')
        await page.tap('nav [data-open=Inventory]')
        await act('use')
        assert.equal((await get()).meal, 7)
        await page.tap('[data-open="Settings"]:visible')
        await act('pace')
        await act('close')
        // Pinch from the edges towards the centre using simultaneous touch pointers.
        await page.evaluate(() => {
          const el = document.querySelector('#world')
          el.setPointerCapture = () => {}
          const send = (type, id, x) =>
            el.dispatchEvent(
              new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: 355 }),
            )
          send('pointerdown', 1, 12)
          send('pointerdown', 2, 358)
          for (let i = 1; i <= 16; i++) {
            send('pointermove', 1, 12 + i * 10)
            send('pointermove', 2, 358 - i * 10)
          }
          send('pointerup', 1, 172)
          send('pointerup', 2, 198)
          delete el.setPointerCapture
        })
        await page.waitForTimeout(500)
        await shot('roofs-' + id.toLowerCase())
        assert.ok(await page.locator('#veil').isHidden())
        assert.equal((await get()).x, s.x)
        if (id === 'Subura') {
          // Guarantee damage on the first strike so this is a deterministic target check.
          await page.evaluate(() => {
            Math.random = () => 0.6
          })
          const stamps = page.locator('#turf .stamp:visible')
          assert.deepEqual(await stamps.allTextContents(), ['4', '5'])
          const hit = await stamps.last().boundingBox()
          assert.ok(hit.width >= 44 && hit.height >= 44)
          await page.touchscreen.tap(Math.round(hit.x + 22), Math.round(hit.y + hit.height - 12))
          await page.waitForSelector('#turf .self')
          await page.waitForFunction(
            () =>
              document.querySelectorAll('#turf .blue b')[1]?.style.width !== '100%' &&
              !!document.querySelectorAll('#turf .blue b')[1],
          )
          assert.equal(
            await page
              .locator('#turf .blue b')
              .first()
              .evaluate((el) => el.style.width),
            '100%',
          )
        }
      }
      console.log(id, 'passed')
    } catch (e) {
      await shot('city-failure')
      throw e
    } finally {
      await page.close()
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.close()
}
