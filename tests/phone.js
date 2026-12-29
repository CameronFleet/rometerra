import { go } from './go.js'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
import { move, spot } from './pilot.js'
import { won } from '../src/city/streets.js'
import { saveKey } from '../src/game/game.js'
import { newJourney } from '../src/game/tutorial.js'
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0'
process.env.PORT = '0'
const { webkit, chromium, devices } = await import('playwright')
const { default: server } = await import('../server.js')
// M1: a new game now opens with the First Day (grain story gated); this pre-M1 test plays the old
// opening, so it starts an old-style journey with the tutorial skipped, as tests/opening.js does.
const legacy = { ...newJourney({ legacy: true }) }
delete legacy.intro
if (!server.listening) await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port
await mkdir('.playtest', { recursive: true })
const full = !!process.env.FULL
const out = process.env.CAPTURE ? 'screenshots' : '.playtest'
const engines = full ? ['webkit'] : ['webkit', 'chromium']
try {
  for (const engine of engines) {
    const b =
      engine === 'webkit'
        ? await webkit.launch()
        : await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
    try {
      for (const model of full ? ['iPhone 13'] : ['iPhone 13', 'iPhone SE']) {
        const page = await b.newPage({
          ...devices[model],
          deviceScaleFactor: 2,
          viewport: model === 'iPhone SE' ? { width: 375, height: 667 } : { width: 390, height: 844 },
        })
        page.setDefaultTimeout(16000)
        const errors = []
        page.on('pageerror', (e) => {
          console.log(e.message)
          errors.push(e.message)
        })
        const tap = async (sel) => page.locator(sel).first().tap()
        const act = async (cmd) => tap('[data-act="' + cmd + '"]')
        const get = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
        const shot = async (n) => {
          if (engine !== 'webkit' || model !== 'iPhone 13' || (full && n !== 'choice')) return
          await page.waitForTimeout(450)
          await page.screenshot({ path: out + '/phone-' + n + '.png', scale: 'css' })
        }
        if (full) {
          // Exercise normal DOM actions and rules. Only fast-forward travel/work frames.
          await page.route('**/main.js', async (route) => {
            const r = await route.fetch()
            const js = (await r.text()).replace(
              'if (!page) {\n    let remaining',
              'for (let skip=0; !page && skip<600; skip++) {\n    const dt=0.15; let remaining',
            )
            assert.ok(js.includes('skip<600'))
            await route.fulfill({ response: r, body: js })
          })
        }
        try {
          await page.addInitScript(([k, v]) => localStorage.getItem(k) || localStorage.setItem(k, v), [saveKey, JSON.stringify(legacy)])
          await page.goto(url)
          await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
          await page.click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
          await page.click('[data-act="track watch"]')
          await page.waitForSelector('#labels button')
          console.log(engine, model, await page.evaluate(() => [innerWidth, innerHeight]))
          await shot('forum')
          if (!full) {
            await tap('#expand')
            await tap('#mapHandle')
            await shot('map')
            await act('layer People')
            await page.waitForSelector('[data-act="go flavia"]')
            await act('layer Supplies')
            await page.waitForSelector('[data-act="go loom"]')
            await tap('.close')
            // Tap the spring where it is on screen now, clear of roaming rivals
            // (fixed pixels went stale as the scenery and rivals changed).
            const spring = await spot(page, /Spring water/)
            assert.ok(spring, 'spring on screen')
            await page.touchscreen.tap(...spring)
            await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).bag.water === 2, saveKey)
            await tap('#repeat')
            await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).bag.water === 4, saveKey)
            await go(page)
            await tap('#skipLine')
            await act('history')
            assert.match(await page.locator('section[data-page="history"]').textContent(), /Ariminum/) // round 12 added the docked #dock section
            await shot('history')
            await tap('.close')
          }
          let presses = 0
          const stopAt = full ? 96 : model === 'iPhone 13' ? 4 : 1
          for (let i = 0; i < stopAt; i++) {
            let state = await get()
            if (full && [3, 6, 13, 24].includes(i)) {
              await page.evaluate(() => document.querySelector('[data-open=Inventory]').click())
              await act('go titus')
              await page.getByText('Upgrades take effect immediately.').waitFor()
              await page.evaluate(() => {
                for (const k of ['basket', 'sandals', 'wraps', 'pads'])
                  document.querySelector('[data-act="trade ' + k + '"]')?.click()
              })
              await tap('.close')
            }
            for (let j = 0; j < 40; j++) {
              if (full) await page.evaluate(() => document.querySelector('#advance').click())
              else await go(page)
              await page.waitForFunction(() => !document.body.classList.contains('moving'), null, {
                timeout: 65000,
              })
              if (await page.locator('#skipLine').isVisible()) await tap('#skipLine')
              if (await page.locator('[data-act=enter]').isVisible()) break
              assert.ok(j < 39, 'Could not reach stop ' + i)
            }
            if (i === 0) await shot('mission')
            await act('enter')
            if (i === 0 || i === 3) {
              await shot(i ? 'seal' : 'street')
              const metrics = await page.evaluate(() => {
                const el = document.querySelector('section'),
                  tile = document.querySelector('.grid button')
                return [
                  el.scrollHeight - el.clientHeight,
                  tile.offsetWidth,
                  el.getBoundingClientRect().bottom,
                  innerHeight,
                ]
              })
              console.log('layout', metrics)
              assert.ok(metrics[0] < 2 && metrics[1] >= 44 && metrics[2] <= metrics[3] + 1)
            }
            state = await get()
            if (!i) {
              await act('turn ' + move(state))
              presses++
              const before = await get()
              await page.reload()
              await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
              await page.waitForSelector('#labels button', { state: 'attached' })
              assert.deepEqual({ ...(await get()), played: before.played }, before)
              await go(page)
              state = await get()
            }
            while (!won(state.watch.board)) {
              const input = move(state)
              const cmd = 'turn ' + input
              if (!full) await act(cmd)
              else
                await page.evaluate((cmd) => document.querySelector('[data-act="' + cmd + '"]').click(), cmd)
              const next = await get()
              assert.equal(next.watch.board.turn, state.watch.board.turn + 1)
              state = next
              presses++
            }
            if (i % 8 === 7) await tap('#skipLine')
            if (i === 7) await shot('choice')
            await act('settle ' + (i % 16 === 15 ? 1 : 0))
            assert.equal((await get()).watch.index, i + 1)
            if (i % 8 === 7) {
              console.log('Chapter', (i + 1) / 8, 'moves', presses)
              await act('close')
              await page.reload()
              await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
              await page.waitForSelector('#labels button', { state: 'attached' })
            }
          }
          assert.deepEqual(errors, [])
          console.log(engine, model, 'passed', stopAt, 'stops,', presses, 'moves')
        } catch (e) {
          await page.screenshot({ path: '.playtest/phone-fail.png', scale: 'css' })
          console.error((await get())?.watch)
          throw e
        } finally {
          await page.close()
        }
      }
    } finally {
      await b.close()
    }
  }
} finally {
  server.close()
}
