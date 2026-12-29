// M1 perf tour (W7), in WebKit at iPhone size (393x659 @2x, touch), the pattern of
// tests/round14-roads.js: at each spot, frame JS (every requestAnimationFrame callback, timed:
// median and p95, ms), frame interval median/p95, draw calls and triangles of the last frame.
// Spots: Forum normal, Forum in flight mood, Capitol auguraculum with the coops, Aquila's house,
// the Esquiline puticuli fight (phase 1: the rite and shades; phase 2: the chief), the treasury
// count mini-game, a street with traffic (the Subura).
// Run the same file on main for the before numbers (LABEL=before): spots that need M1 code
// (flight, the coops' quest, the fight, the count) are skipped there automatically.
//   LABEL=before|after (file prefix), OUT (folder; default .playtest/m1-perf), MS (sample ms, 4000)
import assert from 'node:assert/strict'
import { guideOff } from './guide-off.js'
import { mkdir, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { once } from 'node:events'
import { fresh, saveKey } from '../src/game/game.js'
import { nearest } from '../src/city/world.js'
import { frameTimer, measure, lemuresBot, wait } from './m1-helpers.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || '.playtest/m1-perf'
const label = process.env.LABEL || 'after'
const ms = Number(process.env.MS || 4000)
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const m1 = existsSync(new URL('../src/quests/quests-view.js', import.meta.url))
const errors = []
const done = (ids) => Object.fromEntries(ids.map((id) => [id, { at: 20, done: true }]))
const base = (x, z, more = {}) => ({ ...fresh(), track: 'orders', tips: 255, ...nearest({ x, z }), ...more })
const story = ['prologue', 'morning-call', 'birds', 'seven-copies']
// [name, save, yaw (camera), m1-only, query, after-start(page)]
const spots = [
  ['forum-normal', base(32, 8.2, { quests: done(story), calendar: 7 }), -2.05],
  ['forum-flight', base(32, 8.2, { quests: { ...done(story), rubicon: { at: 3, done: true }, 'open-door': { at: 1 } }, flags: { 'rubicon-news': true }, unlocks: ['feud', 'pietas'], calendar: 14, focus: 'q:open-door' }), -2.05, true],
  ['capitol-coops', base(-121, -55, { quests: { ...done(['prologue', 'morning-call']), birds: { at: 5 } }, focus: 'q:birds', calendar: 6 }), 0.9, true],
  ['aquila-house', base(-47, -86, { quests: { ...done(['prologue']), 'morning-call': { at: 4 } }, focus: 'q:morning-call', calendar: 6 }), 0.2],
  ['puticuli-phase1', base(601, -222, { xp: { ...fresh().xp, Brawling: 1620 } }), 0, true, '&lemures=1', 'phase1'],
  ['puticuli-phase2', base(601, -222, { xp: { ...fresh().xp, Brawling: 1620 } }), 0, true, '&lemures=1', 'phase2'],
  ['count-minigame', base(-48, -9, { quests: { ...done([...story, 'rubicon']), 'open-door': { at: 10 } }, flags: { 'rubicon-news': true }, unlocks: ['feud', 'pietas'], calendar: 14, focus: 'q:open-door', xp: { ...fresh().xp, Streetwise: 1000, Scribing: 400 } }), 0, true, '', 'count'],
  ['street-traffic-subura', base(135.1, -80.6), -1.21],
  // Easter egg: Otto visiting in the Forum (forced; his first visit is otherwise 12-22 s in).
  ['forum-otto', base(32, 8.2, { quests: done(story), calendar: 7 }), -2.05, false, '', 'otto'],
]
let slot = 0
const results = {}
const browser = await webkit.launch()
try {
  for (const [name, save, yaw, needsM1, query = '', mode] of spots) {
    if (needsM1 && !m1) {
      results[name] = 'n/a (not on this branch)'
      continue
    }
    const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
    const page = await ctx.newPage()
    await page.addInitScript(guideOff) // guide.js: no first-time cards in scripted play
    page.on('pageerror', (e) => errors.push(name + ': ' + e.message))
    await page.route('**/main.js', async (r) => {
      const response = await r.fetch()
      await r.fulfill({ response, body: (await response.text()) + '\nwindow.__t={travel,get path(){return path},p,s,get view(){return view}}' })
    })
    await page.addInitScript(frameTimer)
    slot++
    await page.addInitScript(
      ([k, d, i]) => {
        if (location.search.startsWith('?slot=' + i) && !sessionStorage.getItem('seeded')) {
          localStorage.setItem(k, JSON.stringify(d))
          sessionStorage.setItem('seeded', '1')
        }
      },
      [saveKey, save, slot],
    )
    await page.goto(url + '/?slot=' + slot + '&hour=11' + query)
    await page.tap('#begin')
    await page.waitForTimeout(1500)
    for (let i = 0; i < 4 && (await page.locator('#film:not([hidden]) button').count()); i++) {
      await page.tap('#film button')
      await page.waitForTimeout(600)
    }
    for (let i = 0; i < 3 && (await page.locator('#questCard:not([hidden]) button').count()); i++) {
      await page.tap('#questCard button')
      await page.waitForTimeout(400)
    }
    if (!mode || mode === 'otto') await page.evaluate((yaw) => window.__t.view.orbit((0.14 - yaw) / 0.006, 0), yaw)
    if (mode === 'phase1' || mode === 'phase2') {
      await page.waitForFunction(() => window.__lemures?.active && window.__lemures.state, null, { timeout: 30000 })
      await page.evaluate(lemuresBot, { eat: 4 })
      if (mode === 'phase2')
        await page.waitForFunction(
          () => {
            const st = window.__lemures.state
            return st?.chief && window.__lemures.clock() > st.chief.from + 1500
          },
          null,
          { timeout: 180000 },
        )
      else await wait(2500)
    } else if (mode === 'count') {
      await page.evaluate(() => {
        const b = document.createElement('button')
        b.dataset.act = 'm1 run open-door'
        document.body.append(b)
        b.click()
        b.remove()
      })
      await page.waitForSelector('.mgCanvas', { timeout: 20000 })
      await wait(1500)
    } else if (mode === 'otto') {
      await page.evaluate(() => window.__t.view.otto?.sim.visit(window.__t.p))
      await wait(5000)
    } else await wait(2500)
    if (mode?.startsWith('phase')) await page.evaluate(() => window.__lemures.stage?.resetFrames?.())
    const m = await measure(page, ms)
    if (mode?.startsWith('phase')) {
      // The fight draws inside the city's render call: its own frame intervals (lemures-view.js fps()).
      m.fight = await page.evaluate(() => window.__lemures.fps())
      m.calls = await page.evaluate(() => window.__lemures.calls)
      m.triangles = await page.evaluate(() => window.__lemures.triangles)
    }
    m.traffic = await page.evaluate(() => window.__traffic?.sim?.stats?.() || null)
    m.otto = await page.evaluate(() => window.__t.view.otto ? { state: window.__t.view.otto.sim.o.state, seen: window.__t.view.otto.seen } : null)
    results[name] = m
    await page.screenshot({ path: `${out}/${label}-iphone-${name}.png` })
    console.log(label, name, JSON.stringify(m))
    await ctx.close()
  }
} finally {
  await browser.close()
  await writeFile(`${out}/${label}-perf.json`, JSON.stringify(results, null, 1))
  server.close()
}
console.log(JSON.stringify(results, null, 1))
assert.deepEqual(errors, [], 'no page errors')
console.log('M1 perf tour done:', out)
