// Round 14 playtest: one citizen wakes Cacus alone and beats him, on an iPhone-size WebKit page.
// 1) online, against the real multiplayer server (MP_BOSS_NOW=altar: the altar starts unlocked), 2) offline (no server).
// Screenshots go to ~/tiro/assets/rome-game/round14/boss/. Run: node tests/boss-solo.js
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { homedir } from 'node:os'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || homedir() + '/tiro/assets/rome-game/round14/boss'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const MP_PORT = Number(process.env.MP_PORT || 5595)
const mpSource = process.env.MP_SERVER || homedir() + '/little-stalling-server/server/rome-mp/mp.ts'
const only = process.argv[2] // 'online' | 'offline'
const errors = []
let mp
async function solo(browser, online) {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  page.on('pageerror', (e) => errors.push(e.message))
  const s = fresh()
  Object.assign(s, { x: -191, z: 313, tips: 31 })
  s.xp.Brawling = 7200
  s.gear.push('pads')
  s.kit.owned.push('fulmen', 'galea', 'mail', 'clinker')
  Object.assign(s.kit, { weapon: 'fulmen', head: 'galea', armour: 'mail', cape: 'clinker' })
  await page.addInitScript(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [saveKey, s])
  const tag = online ? 'online' : 'offline'
  await page.goto(url + (online ? '/?mp=' + encodeURIComponent('ws://127.0.0.1:' + MP_PORT + '/mp') : '/'))
  if (online) await page.fill('#mpName', 'Sabina')
  await page.click('#begin')
  const card = page.locator('#cacus')
  await page.waitForFunction(() => /offer flame|Offer flame/.test(document.querySelector('#cacus')?.innerText || ''), null, { timeout: 20000 })
  await page.waitForTimeout(500)
  await page.screenshot({ path: out + '/' + tag + '-1-altar.png' })
  // Walk onto the altar, then offer flame, alone.
  await page.tap('#cacus')
  // Generous: the walk onto the altar is frame-driven, and a busy machine drops frames.
  // If Lucius already stands on the altar, that first tap offers flame at once (he stirs); otherwise
  // he walks there and the card asks again.
  await page.waitForFunction(() => /Tap to offer flame|stirs/.test(document.querySelector('#cacus').innerText), null, { timeout: 60000 })
  if (!/stirs/.test(await card.innerText())) await page.tap('#cacus')
  await page.waitForFunction(() => /stirs/.test(document.querySelector('#cacus').innerText), null, { timeout: 20000 })
  await page.screenshot({ path: out + '/' + tag + '-2-kindling.png' })
  await page.waitForSelector('#cacus[data-phase="1"]', { timeout: 45000 })
  const max = Number((await card.innerText()).match(/\/ (\d+)/)[1])
  assert.equal(max, 340, 'solo health')
  const start = Date.now()
  let shots = 0
  // Fight: re-engage whenever not attacking (after a knock-down), screenshot the first telegraph and phase 3.
  while (Date.now() - start < 300000) {
    const text = await card.innerText()
    const phase = await card.getAttribute('data-phase')
    if (/12 denarii/.test(text)) break
    if (/Attack · Son of Vulcan/.test(text)) await page.tap('#cacus').catch(() => {})
    if (shots === 0 && (await card.getAttribute('data-shape'))) {
      await page.waitForTimeout(700)
      await page.screenshot({ path: out + '/' + tag + '-3-telegraph.png' })
      shots = 1
    }
    if (shots === 1 && phase === '3') {
      await page.screenshot({ path: out + '/' + tag + '-4-phase3.png' })
      shots = 2
    }
    await page.waitForTimeout(400)
  }
  const took = (Date.now() - start) / 1000
  assert.match(await card.innerText(), /12 denarii/, tag + ': Cacus should fall')
  await page.screenshot({ path: out + '/' + tag + '-5-loot.png' })
  console.log(tag, 'solo kill took', took.toFixed(0), 's (no dodging, strong kit)')
  await page.close()
}
let browser
try {
  browser = await webkit.launch()
  if (only !== 'offline') {
    mp = spawn('bun', [mpSource], {
      env: { ...process.env, PORT: String(MP_PORT), MP_ORIGINS: url, MP_PER_IP: '20', MP_BOSS_NOW: 'altar', MP_TRUST_PROXY: '0' },
      stdio: ['ignore', 'pipe', 'inherit'],
    })
    await new Promise((r, reject) => {
      mp.stdout.once('data', r)
      mp.once('exit', () => reject(Error('MP failed to start')))
    })
    await solo(browser, true)
  }
  if (only !== 'online') await solo(browser, false)
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  mp?.kill()
  server.close()
}
