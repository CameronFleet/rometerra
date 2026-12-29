// M2 (W6) city mood 'arrival' with two real players (WebKit), the pattern of tests/m1-mood-mp.js: the game
// (server.js) and the real multiplayer service (~/little-stalling-server/server/rome-mp/mp.ts, run with bun)
// on a spare port. Two pages at the Cattle market: one in 'arrival' (The Doors of Saturn started), one
// normal. Each sees the other player; each has its own traffic (arrival 50% of normal) and only the arrival
// page shows Caesar's pickets; the shared rival is still fightable from the arrival page and both see the
// blows; then 1.7 is finished on the arrival page (its last card through the real runner) and the city
// comes back. Screenshots: .playtest/m2-mood-mp/.   MP_PORT=5598 by default.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { homedir } from 'node:os'
import { fresh, saveKey } from '../src/game/game.js'
import { quests as registry } from '../quests/index.js'
import { doorsSave } from './m2-doors-fixture.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = '.playtest/m2-mood-mp/'
mkdirSync(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const MP_PORT = Number(process.env.MP_PORT || 5598)
const mpSource = process.env.MP_SERVER || homedir() + '/little-stalling-server/server/rome-mp/mp.ts'
const mp = spawn('bun', [mpSource], {
  env: { ...process.env, PORT: String(MP_PORT), MP_ORIGINS: url, MP_PER_IP: '20', MP_TRUST_PROXY: '0' },
  stdio: ['ignore', 'pipe', 'inherit'],
})
await new Promise((r) => mp.stdout.once('data', r))
const mpUrl = 'ws://127.0.0.1:' + MP_PORT + '/mp'
const errors = []
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const until = async (f, what, ms = 20000) => {
  const end = Date.now() + ms
  for (;;) {
    const v = await f()
    if (v) return v
    if (Date.now() > end) throw new Error('timed out: ' + what)
    await wait(150)
  }
}
const base = (x, z) => ({ ...fresh(), track: 'orders', tips: 31, x, z, xp: { ...fresh().xp, Brawling: 400 } })
const normalSave = { ...base(-124, 133), quests: Object.fromEntries(['prologue', 'morning-call'].map((id) => [id, { at: registry[id].steps.length, done: true }])), calendar: 6 }
// Arrival: The Doors of Saturn at its last card (the History note), Lucius at the Cattle market.
const last = registry.doors.steps.findIndex((s) => s.id === 'history')
const arrivalSave = doorsSave({ x: -120, z: 133, focus: 'q:doors' })
arrivalSave.quests.doors = { at: last, flags: { hide: 'decrees' } }
arrivalSave.xp.Brawling = 400 // the Cattle market thug is Lv 3: keep the fight short either way
let slot = 0
async function join(browser, name, save) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  page.on('pageerror', (e) => errors.push(name + ': ' + e.message))
  slot++
  await page.addInitScript(
    ([k, d, i]) => {
      if (location.search.includes('slot=' + i + '&') && !localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(d))
    },
    [saveKey, save, slot],
  )
  await page.goto(url + '/?slot=' + slot + '&hour=11&mp=' + encodeURIComponent(mpUrl))
  await page.waitForSelector('#mpName')
  await page.fill('#mpName', name)
  await page.click('#begin')
  await page.waitForFunction(() => !document.querySelector('#welcome'))
  return page
}
const traffic = (page) => page.evaluate(() => ({ density: __traffic.sim.density, ...__traffic.sim.stats() }))
const splats = (page) => page.evaluate(() => document.querySelectorAll('#turf em.splat').length)
const browser = await webkit.launch()
try {
  const calm = await join(browser, 'Cassia', normalSave)
  const army = await join(browser, 'Brutus', arrivalSave)
  for (const page of [calm, army]) await until(() => page.locator('#mpBadge').getAttribute('aria-label').then((t) => t === '2 citizens online'), '2 online')
  for (const page of [calm, army]) await until(() => page.$$eval('.mp-tag b', (els) => els.length >= 1), 'the other player drawn')
  assert.deepEqual(await calm.$$eval('.mp-tag b', (els) => els.map((e) => e.textContent)), ['Brutus'])
  assert.deepEqual(await army.$$eval('.mp-tag b', (els) => els.map((e) => e.textContent)), ['Cassia'])
  await wait(6000)
  const a = await traffic(calm),
    b = await traffic(army)
  console.log('normal', JSON.stringify(a), '\narrival', JSON.stringify(b))
  assert.equal(a.density, 1)
  assert.equal(b.density, 0.5)
  assert.ok(b.want.foot <= Math.max(2, a.want.foot * 0.8), 'arrival wants fewer walkers: ' + b.want.foot + ' vs ' + a.want.foot)
  // Pickets only in the arrival player's city; the other player's figure is drawn on both pages regardless.
  await until(() => army.evaluate(() => window.__aerarium?.pickets === true), 'pickets on the arrival page')
  assert.equal(await calm.evaluate(() => window.__aerarium?.pickets), false)
  await calm.screenshot({ path: out + 'normal-desktop.png' })
  await army.screenshot({ path: out + 'arrival-desktop.png' })
  // The shared rival is still there and fightable from the arrival page; the normal player sees the blows.
  const box = await until(
    () =>
      army.evaluate(() => {
        const el = [...document.querySelectorAll('#turf > div')].find((d) => !d.hidden && d.textContent.includes('Lv 3'))
        if (!el) return null
        const r = el.getBoundingClientRect()
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      }),
    'rival label',
  )
  await army.mouse.click(box.x, box.y)
  await until(async () => (await splats(army)) > 0, 'blows on the shared rival', 30000)
  await until(async () => (await splats(calm)) > 0, 'the normal player sees the blows', 30000)
  // Finish 1.7 on the arrival page: its last card through the runner, then the completion cards.
  await army.keyboard.press('Escape').catch(() => {})
  await army.evaluate(() => {
    const b = document.createElement('button')
    b.dataset.act = 'm1 run doors'
    document.body.append(b)
    b.click()
    b.remove()
  })
  for (let i = 0; i < 6; i++) await army.click('#questCard:not([hidden]) button', { timeout: 4000 }).catch(() => {})
  await until(() => army.evaluate(() => window.__traffic.sim.density === 1), 'density restored')
  await until(() => army.evaluate(() => window.__aerarium.pickets === false), 'pickets gone')
  assert.equal(await calm.evaluate(() => __traffic.sim.density), 1)
  assert.equal(await army.locator('#mpBadge').getAttribute('aria-label'), '2 citizens online')
  await army.screenshot({ path: out + 'restored-desktop.png' })
  assert.deepEqual(errors, [])
  console.log('M2 arrival mood multiplayer test passed')
} catch (e) {
  console.error(e)
  console.error(errors)
  process.exitCode = 1
} finally {
  await browser.close()
  mp.kill()
  server.close()
}
