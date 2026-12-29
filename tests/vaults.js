import { fresh, saveKey } from '../src/game/game.js'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'

process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const browser = await webkit.launch()
const out = process.env.CAPTURE ? 'screenshots' : '.playtest'
await mkdir(out, { recursive: true })
const names = ['Apodyterium', 'Frigidarium', 'Tepidarium', 'Caldarium']
try {
  for (const [model, width, height] of [
    ['iPhone SE', 375, 667],
    ['iPhone 13', 390, 844],
  ]) {
    const page = await browser.newPage({
      ...devices[model],
      viewport: { width, height },
      deviceScaleFactor: 2,
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    const s = { ...fresh(), motion: 'on', tips: 15 }
    const act = (key) => page.tap('[data-act="' + key + '"]')
    await page.addInitScript(([key, s]) => localStorage.setItem(key, JSON.stringify(s)), [saveKey, s])
    await page.goto('http://127.0.0.1:' + server.address().port)
    await page.tap('#seasoned, body:not(:has(#seasoned)) #begin')
    await page.tap('#expand')
    await page.tap('#mapHandle')
    await act('go baths')
    await page.waitForSelector('#chamber')
    for (const [i, name] of names.entries()) {
      if (i) {
        await act('search')
        await act('close')
      }
      await page.waitForTimeout(400)
      assert.equal(await page.locator('#chamber').textContent(), name)
      const shot = await page.screenshot({
        path: out + '/vault-' + width + '-' + name + '.png',
        scale: 'css',
      })
      // Inspect the rendered viewport between the room name and controls.
      // An intervening slab or hillside can fill it even when the controls still work.
      const measures = await page.evaluate(async (png) => {
        const img = new Image()
        img.src = 'data:image/png;base64,' + png
        await img.decode()
        const c = document.createElement('canvas')
        c.width = 120
        c.height = 200
        const ctx = c.getContext('2d')
        ctx.drawImage(img, 0, 0, 120, 200)
        const { data } = ctx.getImageData(10, 24, 100, 140)
        let bright = 0,
          dark = 0,
          robe = 0
        for (let j = 0; j < data.length; j += 4) {
          const r = data[j],
            g = data[j + 1],
            b = data[j + 2]
          if (r > 225 && g > 185 && b > 100) bright++
          if (r < 130 && g < 90 && b < 90) dark++
          const x = (j / 4) % 100,
            y = Math.floor(j / 400)
          if (x > 37 && x < 63 && y > 78 && y < 113 && r < 155 && g > r + 15 && b > r + 8) robe++
        }
        return { bright, dark, robe }
      }, shot.toString('base64'))
      console.log(model, name, measures)
      assert.ok(
        measures.bright > 300 && measures.dark > 45 && measures.robe > 4,
        'Check room lighting and courier visibility in ' + name,
      )
      await act('search')
      await page.tap('#skipLine')
      await act('trace ' + (i + 1))
    }
    assert.deepEqual(errors, [])
    await page.close()
  }
} finally {
  await browser.close()
  server.close()
}
