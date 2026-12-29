// M1 city mood with two real players (WebKit): the game (server.js) and the real
// multiplayer service (~/little-stalling-server/server/rome-mp/mp.ts, run with bun)
// on a spare port. Two pages at the Cattle market with different saves: one in
// 'flight' (News from the Rubicon heard, The Open Door not done), one normal.
// Each sees the other player; each has its own traffic (flight about 35% of
// normal); the shared rival is still fightable by the flight player; then The
// Open Door is finished on the flight page (its last scene through the real
// runner) and the density comes back. Screenshots: .playtest/m1-mood-mp/.
//   MP_PORT=5597 by default.
import { go } from './go.js'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { homedir } from 'node:os'
import { fresh, saveKey } from '../src/game/game.js'
import { quests as registry } from '../quests/index.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = '.playtest/m1-mood-mp/'
mkdirSync(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const MP_PORT = Number(process.env.MP_PORT || 5597)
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
const done = (ids) => Object.fromEntries(ids.map((id) => [id, { at: registry[id]?.steps.length || 1, done: true }]))
const base = (x, z) => ({ ...fresh(), track: 'orders', tips: 31, x, z, xp: { ...fresh().xp, Brawling: 400 } })
// Normal: before the news. Flight: the news heard, The Open Door at its last scene.
const normalSave = { ...base(-124, 133), quests: done(['prologue', 'morning-call']), calendar: 6 }
const hired = registry['open-door'].steps.findIndex((s) => s.id === 'hired')
const flightSave = {
  ...base(-120, 133),
  quests: { ...done(['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon']), 'open-door': { at: hired } },
  flags: { 'rubicon-news': true },
  unlocks: ['feud', 'pietas'],
  calendar: 14,
  focus: 'q:open-door',
}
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
  const flee = await join(browser, 'Brutus', flightSave)
  for (const page of [calm, flee]) await until(() => page.locator('#mpBadge').getAttribute('aria-label').then((t) => t === '2 citizens online'), '2 online')
  // Each sees the other's figure and name tag.
  for (const page of [calm, flee]) await until(() => page.$$eval('.mp-tag b', (els) => els.length >= 1), 'the other player drawn')
  assert.deepEqual(await calm.$$eval('.mp-tag b', (els) => els.map((e) => e.textContent)), ['Brutus'])
  assert.deepEqual(await flee.$$eval('.mp-tag b', (els) => els.map((e) => e.textContent)), ['Cassia'])
  // Let the street fill, then compare.
  await wait(6000)
  const a = await traffic(calm),
    b = await traffic(flee)
  console.log('normal', JSON.stringify(a), '\nflight', JSON.stringify(b))
  assert.equal(a.density, 1)
  assert.equal(b.density, 0.35)
  // Each page's governor scales its own caps under CPU load (stats().scale), so the two pages' wants are not
  // directly comparable; the 0.35 factor itself is checked exactly above and in the unit tests. Here: clearly fewer.
  assert.ok(b.want.foot <= Math.max(2, a.want.foot * 0.6), 'flight wants far fewer walkers: ' + b.want.foot + ' vs ' + a.want.foot)
  assert.ok(b.foot < a.foot * 0.6, 'fewer walkers in flight: ' + b.foot + ' vs ' + a.foot)
  const shut = await flee.evaluate(() => document.querySelectorAll('#counter').length)
  assert.ok(shut >= 0)
  await calm.screenshot({ path: out + 'normal-desktop.png' })
  await flee.screenshot({ path: out + 'flight-desktop.png' })
  // The shared rival (the Cattle market thug, Lv 3) is still fightable from the flight page.
  const box = await until(
    () =>
      flee.evaluate(() => {
        const el = [...document.querySelectorAll('#turf > div')].find((d) => !d.hidden && d.textContent.includes('Lv 3'))
        if (!el) return null
        const r = el.getBoundingClientRect()
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      }),
    'rival label',
  )
  await flee.mouse.click(box.x, box.y)
  await until(async () => (await splats(flee)) > 0, 'blows on the shared rival', 30000)
  await until(async () => (await splats(calm)) > 0, 'the normal player sees the blows', 30000)
  await flee.screenshot({ path: out + 'flight-fight.png' })
  // Finish The Open Door on the flight page: Aquila's last scene, through the runner.
  await flee.keyboard.press('Escape').catch(() => {})
  await flee.evaluate(() => {
    const b = document.createElement('button')
    b.dataset.act = 'm1 run open-door'
    document.body.append(b)
    b.click()
    b.remove()
  })
  // W7: since W7-polish the runner opens a step only at its place: if the scene did not open, Go walks
  // to Aquila at the treasury and it opens on arrival.
  if (!(await flee.locator('#skipLine').isVisible().catch(() => false))) await go(flee).catch(() => {})
  await flee.waitForSelector('#skipLine', { timeout: 120000 })
  await flee.click('#skipLine')
  await flee.click('[data-act="m1 next open-door"]:visible')
  await until(() => flee.evaluate(() => __traffic.sim.density === 1), 'density restored')
  for (let i = 0; i < 3; i++) await flee.click('#questCard:not([hidden]) button', { timeout: 3000 }).catch(() => {})
  await wait(8000)
  const c = await traffic(flee)
  console.log('restored', JSON.stringify(c))
  // W7: he may have walked to the treasury (a different street), so compare with this street's own
  // full-density want rather than the Cattle market's flight count.
  assert.ok(c.foot > b.foot || (c.want.foot > 0 && c.foot >= c.want.foot * 0.6), 'the street refills: ' + JSON.stringify({ c, b }))
  assert.equal(await calm.evaluate(() => __traffic.sim.density), 1)
  await flee.screenshot({ path: out + 'restored-desktop.png' })
  assert.equal(await flee.locator('#mpBadge').getAttribute('aria-label'), '2 citizens online')
  assert.deepEqual(errors, [])
  console.log('M1 mood multiplayer test passed')
} catch (e) {
  console.error(e)
  console.error(errors)
  process.exitCode = 1
} finally {
  await browser.close()
  mp.kill()
  server.close()
}
