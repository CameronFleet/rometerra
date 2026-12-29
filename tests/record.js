import { go } from './go.js'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createServer } from 'node:https'
import { once } from 'node:events'
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import { types } from '../files.js'
import { saveKey } from '../src/game/game.js'
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0'
const { webkit, devices } = await import('playwright')
const out = process.env.CAPTURE ? 'recordings' : '.playtest'
await mkdir('.playtest', { recursive: true })
await mkdir(out, { recursive: true })
const key = '.playtest/fixture.key',
  cert = '.playtest/fixture.crt'
execFileSync(
  'openssl',
  [
    'req',
    '-x509',
    '-nodes',
    '-newkey',
    'rsa:2048',
    '-keyout',
    key,
    '-out',
    cert,
    '-days',
    '1',
    '-subj',
    '/CN=localhost',
  ],
  { stdio: 'ignore' },
)
const server = createServer({ key: await readFile(key), cert: await readFile(cert) }, async (req, res) => {
  const url = new URL(req.url, 'https://localhost')
  const path = url.pathname === '/' ? '/index.html' : url.pathname
  try {
    const data = await readFile('dist' + path)
    res
      .writeHead(200, {
        'Content-Type': types[path.split('.').pop()] || 'text/plain',
        'X-Content-Type-Options': 'nosniff',
      })
      .end(data)
  } catch {
    res.writeHead(404).end()
  }
})
await rm(key)
await rm(cert)
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const origin = 'https://127.0.0.1:' + server.address().port
const browser = await webkit.launch()
const report = {}
try {
  for (const [model, width, height, id] of [
    ['iPhone 13', 390, 844, 'forum'],
    ['iPhone SE', 375, 667, 'subura'],
    ['iPhone 13', 390, 844, 'quay'],
    ['iPhone 13', 393, 659, 'imperial'],
  ]) {
    if (process.env.RUN && process.env.RUN !== id) continue
    const viewport = { width, height }
    const page = await browser.newPage({
      ...devices[model],
      viewport,
      deviceScaleFactor: 2,
      ignoreHTTPSErrors: true,
      recordVideo: { dir: '.playtest', size: viewport },
    })
    const video = page.video(),
      errors = []
    page.setDefaultTimeout(50000)
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    page.on('request', (r) => {
      if (!r.url().startsWith(origin + '/') || r.url().includes('node_modules')) errors.push(r.url())
    })
    // Count default-buffer WebGL draws. Keep the real game clock and RNG.
    await page.addInitScript(() => {
      window.framesMS = []
      window.pauses = []
      let last,
        offscreen = false
      const gl = WebGL2RenderingContext.prototype,
        clear = gl.clear,
        bind = gl.bindFramebuffer
      gl.bindFramebuffer = function (target, buffer) {
        if (target !== this.READ_FRAMEBUFFER) offscreen = !!buffer
        return bind.call(this, target, buffer)
      }
      gl.clear = function (mask) {
        if (!offscreen) {
          const now = performance.now(),
            active = document.querySelector('#veil')?.hidden
          if (active && last) {
            window.framesMS.push(now - last)
            if (now - last > 50)
              window.pauses.push([
                now - last,
                Math.round(now),
                document.body.className,
                document.querySelector('#chamber')?.textContent ||
                  document.querySelector('#district').textContent,
              ])
          }
          last = active ? now : null
        }
        return clear.call(this, mask)
      }
    })
    const wait = (ms) => page.waitForTimeout(ms)
    const tap = (selector) => page.locator(selector).first().tap()
    const act = (action) => tap('[data-act="' + action + '"]')
    const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
    const shot = async (name) =>
      page.screenshot({
        path: (process.env.CAPTURE ? 'screenshots' : out) + '/phone-' + name + '.png',
        scale: 'css',
      })
    const frames = []
    const collect = async () => {
      frames.push(...(await page.evaluate(() => framesMS.splice(0))))
      console.log('Long frames', await page.evaluate(() => pauses))
    }
    try {
      await page.goto(origin)
      await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
      await page.click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
      await page.click('[data-act="track watch"]')
      await page.waitForSelector('#labels button')
      assert.ok(await page.evaluate(() => isSecureContext))
      await wait(700)
      await page.evaluate(() => (framesMS.length = 0))
      if (id === 'imperial') {
        for (const id of ['colosseum', 'diocletian', 'caracalla']) {
          await tap('#expand')
          await tap('#mapHandle')
          await act('go ' + id)
          await page.waitForSelector('body:not(.moving) #radar')
          await wait(5700)
          await shot(id)
          for (let j = 0; j < 2; j++) {
            await page.mouse.move(346, 307)
            await page.mouse.down()
            await page.mouse.move(49, 307, { steps: 22 })
            await page.mouse.up()
          }
          await wait(800)
          await shot(id + '-return')
        }
        assert.equal((await state()).survey.length, 3)
      } else if (id === 'quay') {
        await tap('#expand')
        await tap('#mapHandle')
        await act('layer Rivals')
        await wait(350)
        await shot('rivals')
        await act('zone 0')
        await page.waitForSelector('body:not(.moving) #turf .mark.red')
        await wait(700)
        await shot('quay')
        const touch = async (cls) => {
          const r = await page
            .locator('#turf .' + cls + ':visible')
            .first()
            .boundingBox()
          assert.ok(r)
          await page.touchscreen.tap(Math.round(r.x + r.width / 2), Math.round(r.y + r.height - 14))
        }
        const head = await page.locator('#turf .mark.red').first().boundingBox()
        await page.mouse.move(head.x + 50, head.y + 36)
        await page.mouse.down()
        await wait(600)
        await page.mouse.up()
        await act('target 0')
        await page.waitForSelector('#turf em')
        await shot('brawl')
        await page.waitForSelector('#turf .purse')
        await wait(1150)
        await shot('loot')
        const prize = (await state()).kit.fallen[0].item
        assert.ok(prize)
        await collect()
        await page.reload()
        await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
        await page.waitForSelector('#turf .purse')
        await wait(500)
        await touch('purse')
        await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).kit.owned.length === 3, saveKey)
        await tap('nav [data-open=Inventory]')
        await wait(450)
        await shot('kit')
        await act('item ' + prize)
        await act('equip ' + prize)
        await page.reload()
        await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
        await page.waitForSelector('#labels button', { state: 'attached' })
        const s = await state()
        assert.ok(Object.values(s.kit).includes(prize))
        assert.ok(s.kit.fallen[0].rest && s.gold > 12)
      } else if (id === 'forum') {
        await go(page)
        await tap('#skipLine')
        await act('challenge')
        await wait(850)
        await shot('gangs')
        const head = await page.locator('.mark.red').boundingBox()
        await page.touchscreen.tap(Math.round(head.x + head.width / 2), Math.round(head.y + head.height + 52))
        await page.waitForSelector('#street em')
        await wait(180)
        await shot('hit')
        const before = await state()
        assert.ok(before.watch.board.turn > 0)
        await collect()
        await page.reload()
        await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
        await page.waitForSelector('.mark.red')
        assert.equal((await state()).xp.Brawling, before.xp.Brawling)
        await tap('.mark.red')
        await page.waitForSelector('.mark.red.fallen', { timeout: 60000 })
        await tap('.mark.blue')
        await page.waitForSelector('[data-act="settle 0"]', { timeout: 70000 })
        await act('settle 0')
        const s = await state()
        assert.equal(s.watch.index, 1)
        assert.equal(s.xp.Brawling, 26)
        await tap('#expand')
        await tap('#mapHandle')
        await act('layer Voices')
        await act('go praetor')
        await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).heard.length === 1, saveKey)
        await wait(650)
        await shot('praetor')
      } else {
        await tap('#expand')
        await tap('#mapHandle')
        await act('go baths')
        await page.waitForSelector('.inside:not(.moving) #chamber')
        await wait(900)
        await shot('apodyterium')
        for (let i = 1; i <= 4; i++) {
          await act('search')
          await tap('#skipLine')
          await page.waitForSelector('[data-act="trace ' + i + '"]')
          if (i === 4) {
            await page.keyboard.press('Escape')
            await wait(650)
            await shot('caldarium')
            await act('search')
            await tap('#skipLine')
          }
          await act('trace ' + i)
          if (i === 2) {
            await collect()
            await page.reload()
            await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
            await page.waitForSelector('#chamber')
            assert.equal((await state()).bath.step, 2)
          }
          await wait(550)
        }
        await act('leave')
        assert.equal((await state()).bag.tonic, 2)
        await tap('#expand')
        await tap('#mapHandle')
        await act('layer Voices')
        await wait(380)
        await shot('voices')
        await act('go vestal')
        await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).heard.length === 1, saveKey)
        await wait(750)
        await shot('vestal')
        await tap('#expand')
        await tap('#mapHandle')
        await act('go island')
        await page.waitForSelector('body:not(.moving) #radar')
      }
      assert.equal((await state()).heard.length, ['quay', 'imperial'].includes(id) ? 0 : 1)
      assert.deepEqual(errors, [])
      await collect()
      frames.sort((a, b) => a - b)
      const pct = (p) => frames[Math.floor(p * frames.length)]
      const ms = frames.reduce((t, x) => t + x, 0)
      report[id] = {
        width,
        height,
        intervals: frames.length,
        seconds: +(ms / 1000).toFixed(1),
        meanFPS: +((1000 * frames.length) / ms).toFixed(1),
        medianMS: pct(0.5),
        p95MS: pct(0.95),
        p99MS: pct(0.99),
        maxMS: frames.at(-1),
        over50MS: frames.filter((x) => x > 50).length,
      }
      console.log(model, report[id])
      assert.ok(frames.length > 120)
    } catch (err) {
      console.error(errors, await state())
      await page.screenshot({ path: '.playtest/record-fail.png', scale: 'css' })
      throw err
    } finally {
      await page.close()
      await video.saveAs(out + '/' + id + '.webm')
      await video.delete()
    }
  }
  if (process.env.RUN) {
    const prior = JSON.parse(await readFile(out + '/timing.json', 'utf8').catch(() => '{}'))
    for (const k of Object.keys(prior)) report[k] ??= prior[k]
  }
  await writeFile(out + '/timing.json', JSON.stringify(report, null, 2) + '\n')
} finally {
  await browser.close()
  server.close()
}
