import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { homedir } from 'node:os'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { chromium, webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || homedir() + '/tiro/assets/rome-game/round13/boss'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const MP_PORT = Number(process.env.MP_PORT || 5594)
const mpSource = process.env.MP_SERVER || homedir() + '/little-stalling-server/server/rome-mp/mp.ts'
const mp = spawn('bun', [mpSource], {
  env: {
    ...process.env,
    PORT: String(MP_PORT),
    MP_ORIGINS: url,
    MP_PER_IP: '20',
    MP_BOSS_NOW: '1',
    MP_TRUST_PROXY: '0',
  },
  stdio: ['ignore', 'pipe', 'inherit'],
})
await new Promise((r, reject) => {
  mp.stdout.once('data', r)
  mp.once('exit', () => reject(Error('MP failed to start')))
})
const mpUrl = 'ws://127.0.0.1:' + MP_PORT + '/mp'
const errors = []
async function join(browser, phone) {
  const page = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }
      : {
          viewport: { width: 1280, height: 800 },
          recordVideo: { dir: '.playtest', size: { width: 1280, height: 800 } },
        },
  )
  const messages = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  page.on('websocket', (s) =>
    s.on('framereceived', ({ payload }) => {
      if (typeof payload === 'string') {
        const m = JSON.parse(payload)
        messages.push(m)
        if (!phone && ['tele', 'boom', 'kill', 'fi'].includes(m.t)) console.log(m)
      }
    }),
  )
  const s = fresh(),
    weapon = phone ? 'hasta' : 'sling'
  Object.assign(s, { x: phone ? -193 : -191, z: phone ? 309 : 313, tips: 31 })
  s.xp.Brawling = 7200
  s.gear.push('pads')
  s.kit.owned.push(weapon, 'galea', 'mail', 'clinker')
  Object.assign(s.kit, { weapon, head: 'galea', armour: 'mail', cape: 'clinker' })
  await page.addInitScript(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [saveKey, s])
  await page.goto(url + '/?mp=' + encodeURIComponent(mpUrl))
  await page.fill('#mpName', phone ? 'Sabina' : 'Titus')
  await page.click('#begin')
  await page.waitForSelector('#cacus[data-phase="1"]', { timeout: 15000 })
  return { page, messages }
}
const shot = (page, name) => page.screenshot({ path: out + '/' + name + '.png' })
let phone, desktop
try {
  phone = await webkit.launch()
  desktop = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  const a = await join(phone, true),
    b = await join(desktop, false)
  const p = a.page,
    d = b.page
  await shot(p, 'iphone-arrival')
  await p.evaluate(() => {
    window.times = []
    requestAnimationFrame(function frame(t) {
      times.push(t)
      requestAnimationFrame(frame)
    })
  })
  await d.click('#cacus')
  await p.waitForSelector('#cacus[data-shape="cone"]')
  await p.waitForTimeout(700)
  await shot(p, 'iphone-breath')
  await d.waitForSelector('#cacus[data-shape="ring"]')
  await p.tap('#cacus')
  await d.keyboard.down('w')
  await d.waitForTimeout(610)
  await d.keyboard.up('w')
  await shot(d, 'desktop-dodge')
  await d.click('#cacus')
  await p.waitForSelector('#cacus[data-shape="line"]')
  await p.waitForTimeout(700)
  await shot(p, 'iphone-split')
  await d.waitForSelector('#cacus[data-phase="3"]')
  await shot(d, 'desktop-enrage')
  await p.waitForSelector('#cacus[data-phase="0"]', { timeout: 45000 })
  await p.waitForTimeout(1100)
  assert.match(await p.locator('#cacus').innerText(), /12 denarii/)
  const fps = await p.evaluate(() => (1000 * (times.length - 1)) / (times.at(-1) - times[0]))
  console.log('iPhone WebKit RAF fps', fps)
  await shot(p, 'iphone-loot')
  const video = d.video()
  await d.close()
  await video.saveAs(out + '/boss-fight.webm')
  await video.delete()
  for (const client of [a, b]) assert.ok(client.messages.some((m) => m.t === 'kill' && m.loot === 'boss-cacus'))
  const ring = b.messages.find((m) => m.sh === 'ring')
  assert.ok(b.messages.some((m) => m.t === 'boom' && m.id === ring.id && !m.hit.length))
  assert.ok(b.messages.some((m) => m.t === 'boom' && m.hit.length))
  assert.deepEqual(errors, [])
} finally {
  await phone?.close()
  await desktop?.close()
  mp.kill()
  server.close()
}
