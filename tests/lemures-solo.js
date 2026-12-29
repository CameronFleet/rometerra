// M1 playtest: the Lemures of the Puticuli, solo, on an iPhone-size WebKit page (393x659 @2x, touch).
// A slice-level Lucius (Brawling 10, hide jerkin, felt cap, parma, dock gloves) plays the rite with scripted taps on
// the three buttons, dodges the grab rings with the joystick, taps the masked chief to fight him, and wins.
// It also checks that ?lemures=1 starts the fight, and measures frame times in the city and in the fight in the
// same run. Screenshots: .playtest/m1-lemures/ (OUT to change). Run: node tests/lemures-solo.js
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || '.playtest/m1-lemures'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const errors = []
const s = fresh()
Object.assign(s, { x: 601, z: -222, tips: 31 })
s.xp.Brawling = 1620 // level 10
s.kit.owned.push('hide', 'cap', 'parma', 'gloves')
Object.assign(s.kit, { weapon: 'gloves', armour: 'hide', head: 'cap', shield: 'parma' })

// Frame times from requestAnimationFrame, over `ms`.
const sample = (page, ms) =>
  page.evaluate(
    (ms) =>
      new Promise((done) => {
        const f = []
        let last = performance.now()
        const end = last + ms
        const step = (t) => {
          f.push(t - last)
          last = t
          if (t < end) requestAnimationFrame(step)
          else {
            const d = f.slice(5).sort((a, b) => a - b)
            done({ median: +d[d.length >> 1].toFixed(1), p95: +d[Math.floor(d.length * 0.95)].toFixed(1), frames: d.length })
          }
        }
        requestAnimationFrame(step)
      }),
    ms,
  )

// The scripted player runs inside the page (so its rhythm doesn't depend on round trips): real pointer events on
// the rite buttons, a touch joystick on the pad, a tap on the chief.
function bot() {
  const api = window.__lemures
  const root = document.querySelector('#lemures')
  const pad = root.querySelector('.lm-pad')
  const btn = (a) => root.querySelector('[data-rite="' + a + '"]')
  const fire = (el, type, x, y, id = 1, pointerType = 'touch') =>
    el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id, pointerType, clientX: x, clientY: y, isPrimary: true }))
  const centre = (el) => {
    const r = el.getBoundingClientRect()
    return [r.left + r.width / 2, r.top + r.height / 2]
  }

  let aim = null,
    release = null,
    stickOn = false,
    react = new Map(),
    engaged = false,
    log = { presses: 0, dodges: 0, taps: 0 }
  const sx = 90,
    sy = innerHeight - 150
  function stick(dx, dz) {
    if (!stickOn) {
      fire(pad, 'pointerdown', sx, sy, 7)
      stickOn = true
    }
    // Ground direction to screen (the camera looks from api.stage.yaw).
    const g = api.stage.yaw
    ;[dx, dz] = [dx * Math.cos(g) - dz * Math.sin(g), dx * Math.sin(g) + dz * Math.cos(g)]
    const d = Math.hypot(dx, dz) || 1
    fire(pad, 'pointermove', sx + (dx / d) * 44, sy + (dz / d) * 44, 7)
  }
  function unstick() {
    if (!stickOn) return
    fire(pad, 'pointerup', sx + 40, sy, 7)
    stickOn = false
  }
  window.__bot = log
  const id = setInterval(() => {
    // The Ready card (the intro) holds the fight's clock until it is tapped.
    const ready = root.querySelector('[data-lm="ready"]')
    if (ready) return ready.click()
    const st = api.state
    if (!st || st.over) {
      unstick()
      if (st?.over) clearInterval(id)
      return
    }
    const t = api.clock()
    const me = api.stage.me
    // Dodge: once "reacted" (~0.5 s), walk out of any ring Lucius stands in.
    let away = null
    for (const tl of st.teles) {
      if (!react.has(tl.id)) react.set(tl.id, t + 450 + Math.random() * 300)
      if (t < react.get(tl.id) || Math.hypot(me.x - tl.x, me.z - tl.z) > tl.r + 0.4) continue
      let ax = me.x - tl.x,
        az = me.z - tl.z
      if (Math.hypot(ax, az) < 0.2) [ax, az] = [-me.x || 1, -me.z]
      if (Math.hypot(me.x + ax, me.z + az) > 10) [ax, az] = [-tl.x, -tl.z]
      away = [ax, az]
    }
    if (away) {
      if (!stickOn) log.dodges++
      stick(away[0], away[1])
    } else unstick()
    // The chief: tap him once he's up.
    if (st.chief?.hp && t >= st.chief.from + 300 && !engaged && !stickOn) {
      const [u, v] = api.stage.screen(st.chief.x, 1.1, st.chief.z)
      fire(pad, 'pointerdown', u, v, 9)
      fire(pad, 'pointerup', u, v, 9)
      log.taps++
      engaged = api.stage.state().you.fight
    }
    if (st.chief?.hp && !st.you.fight) engaged = false
    // The rite, on the beat.
    if (st.banished >= 9) return
    if (aim === null) aim = st.rite.beatAt(Math.max(t, st.beat0)).at
    if (release !== null && t >= release) {
      const [x, y] = centre(btn('words'))
      fire(btn('words'), 'pointerup', x, y, 3)
      release = null
      aim = st.rite.beatAt(t + 50).next
      return
    }
    if (release === null && t >= aim - 15) {
      const a = st.rite.want
      const [x, y] = centre(btn(a))
      fire(btn(a), 'pointerdown', x, y, 3)
      log.presses++
      if (a === 'words') release = t + st.rite.holdMs + 150
      else fire(btn(a), 'pointerup', x, y, 3)
      aim += st.rite.beatMs
    }
  }, 16)
}

let browser
try {
  browser = await webkit.launch()
  const opts = { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 }
  // 1) ?lemures=1 starts the fight from the title screen.
  {
    const page = await browser.newPage(opts)
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [saveKey, s])
    await page.goto(url + '/?lemures=1')
    await page.click('#begin')
    await page.waitForFunction(() => window.__lemures?.active, null, { timeout: 15000 })
    assert.ok(await page.locator('#lemures').isVisible())
    await page.close()
  }
  // 2) The city baseline, then the fight, on one page.
  const page = await browser.newPage(opts)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.addInitScript(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [saveKey, s])
  await page.goto(url + '/')
  await page.click('#begin')
  await page.waitForFunction(() => !!window.__lemures, null, { timeout: 15000 })
  await page.waitForTimeout(2500)
  const city = await sample(page, 6000)
  const cityCalls = await page.evaluate(() => window.__lemures.calls)
  await page.screenshot({ path: out + '/0-city-esquiline-gate.png' })
  await page.evaluate(() => window.__lemures.start())
  await page.waitForTimeout(1500)
  await page.screenshot({ path: out + '/1-start.png' })
  // The Ready card teaches the fight and holds its clock; no grab can start before it closes.
  assert.ok(await page.locator('[data-lm="ready"]').isVisible(), 'the intro card shows')
  const held = await page.evaluate(() => window.__lemures.clock())
  await page.waitForTimeout(500)
  assert.equal(await page.evaluate(() => window.__lemures.clock()), held, 'the clock waits for Ready')
  await page.tap('[data-lm="ready"]')
  await page.waitForTimeout(300)
  // One thumb: a tap on the ground (away from the buttons) walks Lucius there.
  const walked = await page.evaluate(async () => {
    const api = window.__lemures,
      pad = document.querySelector('#lemures .lm-pad')
    const from = { ...api.stage.me }
    const [u, v] = api.stage.screen(from.x + 2.5, 0, from.z - 2)
    const fire = (type) => pad.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 11, pointerType: 'touch', clientX: u, clientY: v, isPrimary: true }))
    fire('pointerdown')
    fire('pointerup')
    await new Promise((r) => setTimeout(r, 1400))
    const to = api.stage.me
    return { from, to: { x: to.x, z: to.z } }
  })
  assert.ok(Math.hypot(walked.to.x - walked.from.x - 2.5, walked.to.z - walked.from.z + 2) < 0.6, 'tap-to-walk: ' + JSON.stringify(walked))
  assert.equal(await page.evaluate(() => window.__lemures.state.teles.length), 0, 'no grab in the grace')
  await page.evaluate(bot)
  const shots = new Set()
  const started = Date.now()
  let fight = null,
    phase1 = null,
    phase2 = null
  while (Date.now() - started < 330000) {
    const st = await page.evaluate(() => {
      const st = window.__lemures.state
      const t = window.__lemures.clock()
      return st && {
        over: st.over,
        banished: st.banished,
        meter: st.meter,
        chief: st.chief && { hp: st.chief.hp, max: st.chief.max, up: t >= st.chief.from + 1500 },
        tele: st.teles.map((x) => 1 - (x.at - t) / x.ms),
        fight: st.you.fight,
        hp: st.you.hp,
      }
    })
    if (!st) break
    if (!shots.has('rite') && st.meter >= 5 && !st.tele.length) {
      shots.add('rite')
      await page.screenshot({ path: out + '/2-rite.png' })
      phase1 = await sample(page, 6000)
    }
    if (!shots.has('telegraph') && st.tele.some((u) => u > 0.35 && u < 0.75)) {
      shots.add('telegraph')
      await page.screenshot({ path: out + '/3-telegraph.png' })
    }
    if (!shots.has('chief') && st.chief?.up && st.fight && st.chief.hp < st.chief.max - 6) {
      shots.add('chief')
      fight = await page.evaluate(() => ({ calls: window.__lemures.calls, triangles: window.__lemures.triangles }))
      await page.screenshot({ path: out + '/4-chief-phase.png' })
      phase2 = await sample(page, 6000)
    }
    if (st.over) break
    await page.waitForTimeout(150)
  }
  const final = await page.evaluate(() => ({ over: window.__lemures.state.over, ms: window.__lemures.clock(), banished: window.__lemures.state.banished, hp: window.__lemures.state.you.hp, stats: window.__lemures.state.stats, bot: window.__bot, fps: window.__lemures.fps() }))
  console.log('fight', JSON.stringify(final))
  assert.equal(final.over, 'win', 'the scripted slice player should win')
  await page.waitForSelector('[data-lm="won"]', { timeout: 8000 })
  await page.screenshot({ path: out + '/5-win.png' })
  const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  await page.tap('[data-lm="won"]')
  await page.waitForTimeout(600)
  assert.ok(!(await page.evaluate(() => window.__lemures.active)), 'the stage closes after Continue')
  await page.screenshot({ path: out + '/6-back-in-the-city.png' })
  const report = {
    fightSeconds: Math.round(final.ms / 1000),
    city: { ...city, calls: cityCalls },
    lemures: { whole: final.fps, phase1, phase2, ...fight },
    stats: final.stats,
    bot: final.bot,
    gold: saved.gold,
    bag: saved.bag,
    papers: saved.papers,
  }
  console.log(JSON.stringify(report, null, 1))
  await writeFile(out + '/report.json', JSON.stringify(report, null, 1))
  assert.ok(saved.gold > s.gold, 'loot paid')
  assert.ok(fight.calls < (cityCalls || Infinity), 'the fight draws fewer calls than the city')
  assert.ok(fight.calls < 40, 'draw calls in the fight: ' + fight.calls)
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  server.close()
}
