// M2 (W3) WebKit playtest at iPhone (393x659 @2x, touch) and desktop (1280x800) sizes:
//   1. the stamina bar under the health bar (drains while running);
//   2. a Circus Maximus lap through every gate, timed, XP paid, best saved;
//   3. the map's shortcut pins (locks and requirements);
//   4. a locked shortcut (a message with its requirement) and an unlocked one (the traversal);
//   5. a vow made at the Lacus Curtius altar (stand 2 s, pick Mars), then broken in a rival
//      fight by breaking away out of the ring: Favour down, amends owed, Standing shows it.
// Frame time is sampled during the lap and the traversal. No page or console errors.
// Screenshots: ~/tiro/assets/rome-game/m2/skills/ (OUT to override).
import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { saveKey } from '../src/game/game.js'
import { xpFor } from '../src/player/xp.js'
import { turf } from '../src/city/world.js'
import { courses } from '../src/player/courses.js'
import { byId } from '../src/map/shortcuts.js'
import { boot, harness, wait } from './m1-helpers.js'

const out = process.env.OUT || homedir() + '/tiro/assets/rome-game/m2/skills'
await mkdir(out, { recursive: true })
const env = await boot()
const report = {}
const sizes = (process.env.SIZES || 'iphone,desktop').split(',')

// The M1-era veteran (tests/fixtures/v3-m1-veteran.json), with Athletics 22 (so the Velabrum gap
// and the swim are open, the Subura's east roofs locked) and Pietas 15 (Mars known), standing at
// the Circus start.
async function seed() {
  const s = JSON.parse(await readFile('tests/fixtures/v3-m1-veteran.json', 'utf8'))
  s.xp.Athletics = xpFor(22)
  s.xp.Pietas = xpFor(15)
  s.vows = { known: ['jupiter', 'mars'] }
  s.unlocks = [...new Set([...(s.unlocks || []), 'athletics-laps', 'vow-mars'])] // laps from 3.1, Mars from The Muster Line (W7)
  s.gold = 200
  Object.assign(s, courses.circus.start)
  s.tips = 0xffff
  return s
}

async function play(size) {
  const r = (report[size] = { frames: {} })
  const save = await seed()
  const ctx = await env.browser.newContext(size === 'iphone' ? { ...env.devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } })
  await ctx.addInitScript(
    ([k, v]) => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.setItem(k, v)
        sessionStorage.setItem('seeded', '1')
      }
    },
    [saveKey, JSON.stringify(save)],
  )
  const page = await ctx.newPage()
  const h = await harness(env, size, { out, prefix: size, page })
  await page.goto(env.url)
  await page.waitForSelector('#begin')
  await h.click('#begin')
  await wait(1500)
  for (let i = 0; i < 4 && (await h.visible('#film:not([hidden]) button')); i++) (await h.click('#film button'), await wait(500))
  for (let i = 0; i < 3 && (await h.visible('#questCard:not([hidden]) button')); i++) (await h.click('#questCard button'), await wait(400))
  await page.waitForFunction(() => !!globalThis.__skills)
  const S = (k) => page.evaluate((k) => globalThis.__skills[k], k)
  const walkTo = (q) => page.evaluate(([x, z]) => globalThis.__skills.walkTo(x, z), [q.x, q.z])
  const near = async (q, d = 2, tries = 200) => {
    for (let i = 0; i < tries; i++) {
      const at = await S('p')
      if (Math.hypot(at.x - q.x, at.z - q.z) <= d) return true
      await wait(100)
    }
    return false
  }
  // Frame time: the mean and the worst of the next n frames.
  const frames = (n = 90) =>
    page.evaluate(
      (n) =>
        new Promise((done) => {
          const t = []
          let last = performance.now()
          const f = (now) => {
            t.push(now - last)
            last = now
            if (t.length < n) requestAnimationFrame(f)
            else done({ mean: +(t.reduce((a, b) => a + b) / n).toFixed(1), worst: +Math.max(...t).toFixed(1) })
          }
          requestAnimationFrame(f)
        }),
      n,
    )
  const notice = () => page.locator('#notice').textContent()

  // ---- 1. Stamina: run a stretch, the bar drains.
  assert.equal(await h.visible('#skillsHud'), true, 'the skills HUD shows')
  await walkTo({ x: courses.circus.gates[2].x, z: courses.circus.gates[2].z })
  await wait(2500)
  const st = await S('stamina')
  assert.ok(st.value < st.max, 'running spends stamina: ' + st.value.toFixed(1) + ' / ' + st.max)
  r.stamina = { value: Math.round(st.value), max: st.max }
  await h.shot('01-stamina')
  await walkTo(courses.circus.start)
  await near(courses.circus.start, 1.5)
  await wait(400)

  // ---- 2. A Circus lap.
  assert.match(await page.locator('#skillAct').textContent(), /Start · Circus Maximus lap/)
  await h.press('#skillAct button')
  await wait(300)
  assert.ok(await S('run'), 'the lap is running')
  const xp0 = (await h.state()).xp.Athletics
  const gates = courses.circus.gates
  for (let i = 0; i < gates.length; i++) {
    await walkTo(gates[i])
    for (let k = 0; k < 200; k++) {
      const run = await S('run')
      if (!run || run.at > i) break
      await wait(100)
    }
    if (i === 3) {
      r.frames.lap = await frames()
      await h.shot('02-circus-lap')
    }
  }
  await wait(600)
  assert.equal(await S('run'), null, 'the lap is finished')
  r.lapNotice = await notice()
  await h.shot('03-circus-finish')
  const after = await h.state()
  assert.ok(after.athletics.best.circus > 10, 'best lap saved: ' + after.athletics.best.circus)
  assert.ok(after.xp.Athletics - xp0 >= 66, 'XP paid (W1: 45 + 21 a level, +10 under par, plus the running trickle)')
  r.lap = { secs: after.athletics.best.circus, xp: after.xp.Athletics - xp0 }

  // ---- 3. The map: shortcut pins with locks.
  await page.evaluate(() => document.querySelector('[data-open=Map]')?.click())
  await wait(1200)
  if (await h.visible('#veil:not([hidden])')) {
    await page.evaluate(() => {
      const b = document.createElement('button')
      b.dataset.act = 'mapfocus extra:sc:aventine-stair'
      b.hidden = true
      document.body.append(b)
      b.click()
      b.remove()
    })
    await wait(800)
    await h.shot('04-map-shortcuts')
    assert.match(await page.locator('#veil').textContent(), /Aventine stair/)
    await h.act('close')
    await wait(300)
  }

  // ---- 4a. A locked shortcut: the Subura's east roofs (Athletics 30).
  await h.act('m1 shortcut subura-roofs-east')
  await wait(200)
  // 21 Dec: a big notice (the lap's rewards) finishes its turn before a small one shows, at most 2.4 s later.
  for (let i = 0; i < 20 && !/Subura roofs/.test(await notice()); i++) await wait(200)
  assert.match(await notice(), /Subura roofs \(east\) · Athletics 30/)
  await h.shot('05-shortcut-locked')
  // ---- 4b. An unlocked one: the Velabrum wall gap, taken from the map pin (walk to it, then through).
  const gap = byId('velabrum-gap')
  await h.act('m1 shortcut velabrum-gap')
  let seen = null
  for (let i = 0; i < 400 && !seen; i++) {
    seen = await S('traversing')
    if (!seen) await wait(100)
  }
  assert.ok(seen, 'the traversal starts')
  assert.equal(seen.kind, 'gap')
  await wait(250)
  await h.shot('06-shortcut-gap')
  const far = { x: gap.line.at(-1)[0], z: gap.line.at(-1)[1] },
    nearEnd = { x: gap.line[0][0], z: gap.line[0][1] }
  const end = (await near(far, 1)) ? far : nearEnd
  assert.ok(await near(end, 1), 'Lucius comes out at the other end')
  // ---- 4c. The swim across the Tiber, from the Campus bank.
  const swim = byId('swim-tiber')
  await h.act('m1 shortcut swim-tiber')
  seen = null
  for (let i = 0; i < 900 && !(seen?.kind === 'swim' && seen.u > 0.35); i++) {
    seen = await S('traversing')
    await wait(60)
  }
  assert.equal(seen?.kind, 'swim')
  r.frames.swim = await frames(45)
  assert.ok((await S('p')).lift < 0, 'he sinks into the river')
  await h.shot('07-shortcut-swim')
  const banks = [swim.line[0], swim.line.at(-1)].map(([x, z]) => ({ x, z }))
  let landed = false
  for (let i = 0; i < 120 && !landed; i++) {
    const at = await S('p')
    landed = !(await S('traversing')) && banks.some((b) => Math.hypot(at.x - b.x, at.z - b.z) < 1.5)
    await wait(100)
  }
  assert.ok(landed, 'out on the far bank')

  // ---- 5. A vow at the Lacus Curtius altar, broken in a rival fight.
  const altar = { x: 1, z: 14 }
  await walkTo(altar)
  assert.ok(await near(altar, 2.5, 900), 'at the altar')
  await page.waitForSelector('#vowChoose:not([hidden])', { timeout: 8000 })
  await h.shot('08-shrine-vows')
  await h.press('#vowChoose button[data-vow=mars]')
  await wait(300)
  assert.match(await notice(), /Vow to Mars made · 2 d/)
  assert.equal((await h.state()).vows.active, 'mars')
  const k = turf.findIndex((e) => e.name === 'Forum steps' && e.level === 2)
  await h.act('target ' + k)
  let vow = null
  for (let i = 0; i < 60 && !vow?.id; i++) {
    vow = await S('vow')
    await wait(100)
  }
  assert.deepEqual(vow, { id: 'mars', state: 'kept' })
  assert.match(await page.locator('#skillsHud').textContent(), /Mars · kept · stay in the ring/)
  await h.shot('09-vow-in-fight')
  // Break away: out of the ring.
  await walkTo({ x: 30, z: 40 })
  for (let i = 0; i < 30 && !/Mars broken/.test(await notice()); i++) await wait(100)
  assert.match(await notice(), /Vow to Mars broken · the protection lapses/)
  await h.shot('10-vow-broken')
  const s2 = await h.state()
  assert.deepEqual(s2.vows.owed, ['mars'])
  assert.equal(s2.vows.favour.mars, -10)
  await h.act('m1 standing')
  await wait(500)
  // Phone: the Journal is the panel; desktop: it docks at the side.
  const standing = await page.evaluate(() => ['#veil', '#dock'].map((q) => document.querySelector(q)?.textContent || '').join(' '))
  assert.match(standing, /Favour/)
  assert.match(standing, /Amends · 2 d/)
  await h.shot('11-standing-favour')
  r.errors = [...h.errors, ...h.consoleErrors]
  assert.deepEqual(r.errors, [], 'no page or console errors')
  await ctx.close()
}

try {
  for (const size of sizes) await play(size)
  console.log(JSON.stringify(report, null, 1))
  await writeFile(out + '/report.json', JSON.stringify(report, null, 1))
} finally {
  await env.close()
}
