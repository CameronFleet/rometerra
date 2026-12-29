// Round 13 multiplayer, end to end on this Mac: the game (server.js) and the real multiplayer service
// (little-stalling-server/server/rome-mp/mp.ts, run with bun) on spare ports, then several browser pages.
//   npm run mp                       Chrome pages + an iPhone-size WebKit page against a local server
//   MP_URL=wss://host/mp GAME_URL=https://host/ npm run mp   (production: see tests/mp-live.js instead)
// Screenshots go to OUT (default screenshots/round13).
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
const out = process.env.OUT || 'screenshots/round13'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const MP_PORT = Number(process.env.MP_PORT || 5593)
const mpSource = process.env.MP_SERVER || homedir() + '/little-stalling-server/server/rome-mp/mp.ts'
const mp = spawn('bun', [mpSource], {
  env: { ...process.env, PORT: String(MP_PORT), MP_ORIGINS: url, MP_PER_IP: '20', MP_TRUST_PROXY: '0' },
  stdio: ['ignore', 'pipe', 'inherit'],
})
await new Promise((r) => mp.stdout.once('data', r))
const mpUrl = 'ws://127.0.0.1:' + MP_PORT + '/mp'
const errors = []
const save = (x, z, kit) => ({ ...fresh(), track: 'main', tips: 31, x, z, ...(kit ? { kit: { ...fresh().kit, ...kit } } : {}) })
let slot = 0
async function join(browser, name, x, z, opts = {}) {
  const page = await browser.newPage(opts.ctx || { viewport: { width: 1280, height: 800 } })
  page.on('pageerror', (e) => errors.push(name + ': ' + e.message))
  slot++
  await page.addInitScript(
    ([k, d, i]) => {
      if (location.search.includes('slot=' + i + '&') && !localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(d))
    },
    [saveKey, save(x, z, opts.kit), slot],
  )
  await page.goto(url + '/?slot=' + slot + '&mp=' + encodeURIComponent(opts.mp || mpUrl), { timeout: 90000 }) // generous: several WebGL pages share a busy machine
  await page.waitForSelector('#mpName')
  await page.fill('#mpName', name)
  if (opts.shotPrompt) await page.screenshot({ path: out + '/' + opts.shotPrompt + '.png' })
  await page.click('#begin')
  await page.waitForFunction(() => !document.querySelector('#welcome'))
  return page
}
const badge = (page) => page.locator('#mpBadge').getAttribute('aria-label')
const tagNames = (page) => page.$$eval('.mp-tag b', (els) => els.map((e) => e.textContent).sort())
const visibleTags = (page) => page.$$eval('.mp-tag', (els) => els.filter((e) => e.style.visibility === 'visible' && e.querySelector('b')).length)
const until = async (f, what, ms = 10000) => {
  const end = Date.now() + ms
  for (;;) {
    const v = await f()
    if (v) return v
    if (Date.now() > end) throw new Error('timed out: ' + what)
    await new Promise((r) => setTimeout(r, 100))
  }
}

const chrome = await chromium.launch({ channel: process.env.CHANNEL || 'chrome', args: ['--enable-unsafe-swiftshader'] })
let phoneBrowser
try {
  // Three citizens in the Forum, a few steps apart, in front of the first one's camera.
  const marcus = await join(chrome, 'Marcus', 0, 3, { shotPrompt: 'name-prompt' })
  const julia = await join(chrome, 'Julia', -3, -1, { kit: { owned: ['linen', 'tunic', 'galea', 'parma', 'hide'], head: 'galea', shield: 'parma', armour: 'hide' } })
  const livia = await join(chrome, 'Livia', 3, -2, { kit: { owned: ['linen', 'bronze', 'cap', 'sagum'], armour: 'bronze', head: 'cap', cape: 'sagum' } })
  // (Saves keep whole-metre positions; anything else starts at the Forum fountain.)
  for (const page of [marcus, julia, livia]) await until(async () => (await badge(page)) === '3 citizens online', '3 online')
  for (const page of [marcus, julia, livia]) await until(async () => (await tagNames(page)).length === 2, 'two tags')
  assert.deepEqual(await tagNames(marcus), ['Julia', 'Livia'])
  assert.deepEqual(await tagNames(julia), ['Livia', 'Marcus'])
  await until(async () => (await visibleTags(marcus)) === 2, 'tags on screen')
  console.log('Three players see each other with name tags')

  // Chat: Enter opens the bar on desktop, the line reaches everyone, with a bubble over the speaker.
  await marcus.keyboard.press('Enter')
  await marcus.waitForSelector('#mpSay:not([hidden]) input:focus')
  await marcus.keyboard.type('Ave, citizens! Who has seen the grain?')
  await marcus.keyboard.press('Enter')
  for (const page of [julia, livia, marcus]) await until(() => page.locator('#mpLog').textContent().then((t) => t.includes('Who has seen the grain?')), 'chat log')
  await until(() => julia.locator('.mp-tag .mp-bubble:not([hidden])').count(), 'bubble')
  await livia.keyboard.press('Enter')
  await livia.keyboard.type('Ask Flavia at the bakery')
  await livia.keyboard.press('Enter')
  await new Promise((r) => setTimeout(r, 1600))
  // The chat button on its own, then an emote.
  await julia.click('#mpChat')
  await julia.click('#mpSay [data-emote="wave"]')
  await until(() => marcus.locator('.mp-bubble:not([hidden])', { hasText: 'waves' }).count(), 'emote')
  // The word filter (chat and emotes share the 1.5 s limit).
  await new Promise((r) => setTimeout(r, 1600))
  await julia.keyboard.press('Enter')
  await julia.keyboard.type('what the fuck')
  await julia.keyboard.press('Enter')
  await until(() => livia.locator('#mpLog').textContent().then((t) => t.includes('what the ****')), 'filtered chat')
  console.log('Chat, bubbles, emotes and the filter work')
  await new Promise((r) => setTimeout(r, 400))
  await marcus.screenshot({ path: out + '/forum-three-players.png' })
  await marcus.locator('#radar').screenshot({ path: out + '/minimap-dots.png' })
  await livia.screenshot({ path: out + '/forum-chat-livia.png' })

  // Walking: Julia walks with WASD, Marcus sees her move smoothly.
  const before = await marcus.evaluate(() => [...document.querySelectorAll('.mp-tag')].map((t) => t.style.transform))
  await julia.keyboard.down('w')
  await new Promise((r) => setTimeout(r, 900))
  await julia.keyboard.up('w')
  await until(async () => JSON.stringify(await marcus.evaluate(() => [...document.querySelectorAll('.mp-tag')].map((t) => t.style.transform))) !== JSON.stringify(before), 'movement')
  console.log('Movement arrives')

  // The list of who's online, in Settings.
  await marcus.keyboard.press('o')
  await marcus.waitForSelector('#mpWho .mp-who li')
  await until(() => marcus.locator('#mpWho li').count().then((n) => n === 3), 'who list')
  await marcus.locator('#veil section').screenshot({ path: out + '/settings-citizens.png' })
  await marcus.keyboard.press('Escape')

  // A name already in use gets a number; a rude one is refused and plays alone.
  const second = await join(chrome, 'Marcus', 1, 6)
  await until(async () => (await badge(second)) === '4 citizens online', 'fourth')
  await until(() => marcus.locator('.mp-tag b', { hasText: 'Marcus 2' }).count(), 'Marcus 2')
  const rude = await join(chrome, 'Big Dick', 1, 7)
  await until(async () => (await badge(rude)) === 'Name refused · offline', 'refused')
  console.log('Duplicate names get a number; rude names are refused')

  // Leaving: the others lose the figure and the count goes down.
  await livia.close()
  await second.close()
  await until(async () => (await tagNames(marcus)).join() === 'Julia', 'cleanup')
  await until(async () => (await badge(marcus)) === '2 citizens online', 'count down', 8000)
  console.log('Disconnects clean up')

  // Offline: an unreachable server leaves the game playable alone, with a small badge.
  const alone = await join(chrome, 'Solo', 0, 3, { mp: 'ws://127.0.0.1:9/mp' })
  await until(async () => (await badge(alone)) === 'offline', 'offline badge')
  await alone.keyboard.press('i')
  await alone.waitForSelector('#dock .satchel, section .satchel')
  await alone.screenshot({ path: out + '/offline-badge.png' })
  // Blank name: no multiplayer at all, exactly as before.
  const blank = await join(chrome, '', 0, 3)
  assert.equal(await blank.locator('#mp').isVisible(), false)
  console.log('Offline and solo play unchanged')

  // iPhone size in WebKit: the chat button, the bar and the bubbles fit.
  phoneBrowser = await webkit.launch()
  const ctx = await phoneBrowser.newContext({ ...devices['iPhone 15'] })
  const phone = await join(ctx, 'Sarah', 2, 1)
  await until(async () => (await badge(phone)) === '3 citizens online', 'phone joins')
  await until(async () => (await visibleTags(phone)) >= 1, 'phone tags')
  await phone.tap('#mpChat')
  await phone.fill('#mpText', 'Hello from the phone')
  await phone.screenshot({ path: out + '/iphone-chat-bar.png' })
  await phone.tap('#mpSay button[type=submit]')
  await until(() => marcus.locator('#mpLog').textContent().then((t) => t.includes('Hello from the phone')), 'phone chat')
  await new Promise((r) => setTimeout(r, 500))
  await phone.screenshot({ path: out + '/iphone-forum.png' })
  console.log('iPhone-size WebKit joins and chats')

  assert.deepEqual(errors, [])
  console.log('Multiplayer browser test passed')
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
