// Round 13 shared rivals, end to end: the game (server.js) and the real multiplayer service with foes.ts, then
// three players (two desktop, one iPhone-size, all WebKit) fighting the same rival, and a hostile rival outside the walls.
//   npm run shared        (MP_PORT=5595 by default; with ROME_MAP=2, MP_SERVER=<a patched copy, tools/rome-mp2>; OUT=screenshots/round13-combat)
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { homedir } from 'node:os'
import { fresh, saveKey } from '../game.js'
import { MAP } from '../extent.js'
import { asked, onMap } from './on-map.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { chromium, webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || 'screenshots/round13-combat'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const MP_PORT = Number(process.env.MP_PORT || 5595)
const mpSource = process.env.MP_SERVER || homedir() + '/little-stalling-server/server/rome-mp/mp.ts'
const mp = spawn('bun', [mpSource], {
  env: { ...process.env, PORT: String(MP_PORT), MP_ORIGINS: url, MP_PER_IP: '20', MP_TRUST_PROXY: '0', MP_MAP: String(MAP.version) },
  stdio: ['ignore', 'pipe', 'inherit'],
})
await new Promise((r) => mp.stdout.once('data', r))
const mpUrl = 'ws://127.0.0.1:' + MP_PORT + (MAP.version > 1 ? '/mp' + MAP.version : '/mp')
const errors = []
const save = (x, z) => ({ ...fresh(), track: 'main', tips: 31, x, z, xp: { ...fresh().xp, Brawling: 400 } })
let slot = 0
async function join(browser, name, x, z, ctx, extra = {}) {
  const page = await (ctx || browser).newPage(ctx ? undefined : { viewport: { width: 1280, height: 800 } })
  page.on('pageerror', (e) => errors.push(name + ': ' + e.message))
  slot++
  await page.addInitScript(
    ([k, d, i]) => {
      if (location.search.includes('slot=' + i + '&') && !localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(d))
    },
    [saveKey, { ...save(x, z), ...extra }, slot],
  )
  await page.goto(url + '/?slot=' + slot + '&' + asked + '&mp=' + encodeURIComponent(mpUrl))
  await onMap(page)
  await page.waitForSelector('#mpName')
  await page.fill('#mpName', name)
  await page.click('#begin')
  await page.waitForFunction(() => !document.querySelector('#welcome'))
  return page
}
const until = async (f, what, ms = 15000) => {
  const end = Date.now() + ms
  for (;;) {
    const v = await f()
    if (v) return v
    if (Date.now() > end) throw new Error('timed out: ' + what)
    await new Promise((r) => setTimeout(r, 120))
  }
}
// Tap (or click) the label of the rival whose text matches.
async function attack(page, text, tap = false) {
  const box = await until(
    () =>
      page.evaluate((t) => {
        const el = [...document.querySelectorAll('#turf > div')].find((d) => !d.hidden && d.textContent.includes(t))
        if (!el) return null
        const r = el.getBoundingClientRect()
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      }, text),
    'label ' + text,
  )
  if (tap) await page.touchscreen.tap(box.x, box.y)
  else await page.mouse.click(box.x, box.y)
}
const splats = (page) => page.evaluate(() => document.querySelectorAll('#turf em.splat').length)
const purse = (page, key) => page.evaluate(([k, sk]) => JSON.parse(localStorage.getItem(sk))?.kit?.fallen?.[k], [key, saveKey])

// Playwright's own WebKit for everyone; the installed Chrome only when asked for (CHANNEL=chrome).
const chrome = process.env.CHANNEL ? await chromium.launch({ channel: process.env.CHANNEL, args: ['--enable-unsafe-swiftshader'] }) : await webkit.launch()
let phoneBrowser
try {
  // The cattle market: two street thugs (turf keys 6 and 7, levels 3 and 4) at about (-122, 137) and (-114, 141).
  const a = await join(chrome, 'Brutus', -120, 133)
  const b = await join(chrome, 'Cassia', -124, 133)
  phoneBrowser = await webkit.launch()
  const ctx = await phoneBrowser.newContext({ ...devices['iPhone 15'] })
  const c = await join(null, 'Sarah', -122, 132, ctx)
  for (const page of [a, b, c]) await until(() => page.locator('#mpBadge').textContent().then((t) => t === '3 citizens online'), '3 online')
  await a.screenshot({ path: out + '/before-fight-desktop.png' })
  await attack(a, 'Lv 3')
  await new Promise((r) => setTimeout(r, 700))
  await attack(b, 'Lv 3')
  await new Promise((r) => setTimeout(r, 400))
  await attack(c, 'Lv 3', true)
  // Every player sees blows, their own and the others'.
  for (const page of [a, b, c]) await until(async () => (await splats(page)) > 0, 'hitsplats')
  await a.screenshot({ path: out + '/three-on-one-desktop.png' })
  await c.screenshot({ path: out + '/three-on-one-iphone.png' })
  // The thug falls once, for everyone; each contributor gets a purse of their own.
  const purses = await until(async () => {
    const p = await Promise.all([a, b, c].map((page) => purse(page, 6)))
    return p.filter(Boolean).length >= 2 ? p : null
  }, 'purses for contributors', 40000)
  console.log('Shared kill: purses for', purses.filter(Boolean).length, 'of 3 players')
  await new Promise((r) => setTimeout(r, 700))
  await a.screenshot({ path: out + '/shared-kill-desktop.png' })
  await c.screenshot({ path: out + '/shared-kill-iphone.png' })

  // Outside the walls: the North road veterans (keys 4, 5 at about (157, -298)) attack on sight.
  const d = await join(chrome, 'Decimus', 158, -293)
  await until(() => d.locator('#turf .mark.hostile').count(), 'hostile mark')
  await d.screenshot({ path: out + '/hostile-mark.png' })
  // Standing still nearby: the veteran comes over and strikes, Lucius fights back on his own.
  await until(async () => (await splats(d)) > 0, 'aggro strikes', 20000)
  await until(() => d.evaluate(() => !document.querySelector('#turf .mark.self')?.hidden), 'auto-retaliate health bar')
  await d.screenshot({ path: out + '/aggro-desktop.png' })
  console.log('Hostile rivals attack on sight and Lucius fights back')

  // F3: online, the First Day's lesson is still Lucius's own fight (telegraphs and all); a shared rival is not.
  assert.equal(await a.evaluate(() => window.__street.state), null, 'an online street fight is the server\'s')
  const f = await join(chrome, 'Novus', 0, 14, null, { intro: 3 })
  await until(() => f.locator('#mpBadge').textContent().then((t) => /online/.test(t)), 'the new player online')
  await f.click('#advance')
  await until(() => f.evaluate(() => window.__street.state?.tele), 'the lesson\'s wind-up, online')
  await until(() => f.evaluate((k) => JSON.parse(localStorage.getItem(k)).intro === 4, saveKey), 'the lesson done, online', 40000)
  console.log('The First Day lesson is local, online too')

  // Offline still works with local rivals.
  const solo = await join(chrome, '', -120, 133)
  await attack(solo, 'Lv 3')
  await until(async () => (await splats(solo)) > 0, 'offline fight')
  assert.ok(await solo.evaluate(() => !!window.__street.state), 'offline street fights run on arena.js')
  console.log('Offline fights are local')

  assert.deepEqual(errors, [])
  console.log('Shared combat browser test passed')
} catch (e) {
  console.error(e)
  console.error(errors)
  process.exitCode = 1
} finally {
  await chrome.close()
  await phoneBrowser?.close()
  mp.kill()
  server.close()
}
