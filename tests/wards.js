import assert from 'node:assert/strict'
import { fresh, saveKey } from '../src/game/game.js'
import { mkdir } from 'node:fs/promises'
import { playToWin } from './mgplay.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const browser = await webkit.launch()
const out = process.env.CAPTURE ? 'screenshots' : '.playtest'
await mkdir(out, { recursive: true })
try {
  const page = await browser.newPage({
    ...devices['iPhone 13'],
    viewport: { width: 393, height: 659 },
    deviceScaleFactor: 2,
  })
  page.setDefaultTimeout(45000)
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  const s = fresh()
  Object.assign(s, { track: 'main', gold: 90, tips: 15 })
  Object.assign(s.watch, { index: 8, decisions: [0], trust: 1 })
  await page.addInitScript(
    ([key, s]) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(s))
      const connect = AudioNode.prototype.connect
      AudioNode.prototype.connect = function (dest, ...rest) {
        if (dest === this.context.destination) {
          window.meter = this.context.createAnalyser()
          connect.call(this, window.meter)
        }
        return connect.call(this, dest, ...rest)
      }
    },
    [saveKey, s],
  )
  const tap = (sel) => page.tap(sel),
    act = (k) => tap('[data-act="' + k + '"]'),
    state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  const shot = async (n) => {
    await page.waitForTimeout(350)
    await page.screenshot({ path: out + '/ward-' + n + '.png', scale: 'css' })
  }
  const peak = () =>
    page.evaluate(() => {
      const data = new Float32Array(meter.fftSize)
      meter.getFloatTimeDomainData(data)
      return Math.max(...data.map(Math.abs))
    })
  await page.goto('http://127.0.0.1:' + server.address().port)
  await tap('#seasoned, body:not(:has(#seasoned)) #begin')
  await page.waitForTimeout(1200)
  console.log('Web Audio peak', await peak())
  assert.ok((await peak()) > 0.0001)
  await tap('[data-open="Settings"]:visible')
  await page.selectOption('#textSize', 'L')
  await page.selectOption('#motion', 'on')
  await page.fill('#volume', '0')
  await shot('settings')
  assert.ok((await peak()) < 0.0001)
  await page.fill('#volume', '55')
  await act('close')
  await tap(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
  await act('posts')
  await shot('relay')
  await act('charter 0')
  assert.equal((await state()).gold, 45)
  await tap(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
  await act('posts')
  await act('ride 0')
  await page.waitForSelector('#encounter')
  await shot('join')
  await tap('#encounter')
  // Round 13: the event is a short skill game; play it to a win.
  await act('mgStart')
  await page.waitForSelector('.mgCanvas')
  await shot('challenge')
  assert.equal(await playToWin(page, { phone: true }), 'won')
  await act('decide 1')
  await page.reload()
  await tap('#seasoned, body:not(:has(#seasoned)) #begin')
  const after = await state()
  assert.equal(after.helped, 1)
  assert.deepEqual(after.posts, [0])
  assert.equal(after.volume, 55)
  assert.equal(after.motion, 'on')
  assert.equal(after.size, 'L')
  assert.deepEqual(errors, [])
  console.log('Audio, volume, accessibility, express travel, street event and reload passed')
} finally {
  await browser.close()
  server.close()
}
