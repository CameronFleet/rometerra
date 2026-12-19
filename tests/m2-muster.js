// M2-W12: The Muster Line, rebuilt. A full play at iPhone size (393x659 @2x, touch) and a desktop
// check (1280x800, keyboard), in WebKit:
//   Decimus offers the drill; each order's first-time card, the yellow highlight and ghost hand;
//   fall in (Vettius walks the line), the run at the double (hold, stamina), pila at the straw
//   posts (tapping the posts), the tortoise and the push (hold), the bout with the optio (Shield
//   on the big swing, Bash when he is open, Strike); the reward (quest XP, phalerae, Vow to Mars
//   opened) and the walk to the Ara Martis. Then the M1 veteran save, mid-drill in the Round 13
//   drill, resumes at the right order. Frame time and draw calls are sampled at iPhone size.
// Screenshots: ~/tiro/assets/rome-game/m2/muster/after/ (OUT to override). SIZES=iphone,desktop.
import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { saveKey } from '../game.js'
import { boot, harness, wait } from './m1-helpers.js'

const out = process.env.OUT || homedir() + '/tiro/assets/rome-game/m2/muster/after'
await mkdir(out, { recursive: true })
const env = await boot()
const report = {}
const sizes = (process.env.SIZES || 'iphone,desktop').split(',')
const veteran = JSON.parse(await readFile('tests/fixtures/v3-m1-veteran.json', 'utf8'))

const state = (page) => page.evaluate(() => window.__legion?.state && JSON.parse(JSON.stringify(window.__legion.state)))
async function until(page, f, ms = 40000) {
  const end = Date.now() + ms
  while (Date.now() < end) {
    const d = await state(page)
    if (d && f(d)) return d
    await wait(40)
  }
  throw new Error('timed out: ' + f + ' ' + JSON.stringify(await state(page)).slice(0, 600))
}
const hold = (page, down) =>
  page.evaluate((down) => {
    const b = document.querySelector('#legion [data-hold]')
    b?.dispatchEvent(new PointerEvent(down ? 'pointerdown' : 'pointerup', { bubbles: true, pointerId: 7 }))
  }, down)
const hinted = (page) => page.evaluate(() => [...document.querySelectorAll('#legion .hint')].map((e) => e.dataset.lg || (e.hasAttribute('data-hold') ? 'hold' : '?')))
const handOn = (page) => page.evaluate(() => !document.querySelector('#legion .lg-hand').hidden)

// Click through Decimus's lines until the button shows.
async function talk(page, act) {
  for (let i = 0; i < 12 && !(await page.locator('[data-act="' + act + '"]').count()); i++) {
    if (await page.locator('#nextLine').count()) await page.locator('#nextLine').click()
    await wait(300)
  }
  await page.waitForSelector('[data-act="' + act + '"]')
}
async function boot1(size, save) {
  const h = await harness(env, size, { out, prefix: size })
  const page = h.page
  await page.addInitScript(
    ([k, v]) => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.setItem(k, v)
        sessionStorage.setItem('seeded', '1')
      }
    },
    [saveKey, JSON.stringify(save)],
  )
  await page.goto(env.url)
  await page.waitForSelector('#begin')
  await h.click('#begin')
  await wait(1500)
  for (let i = 0; i < 4 && (await h.visible('#film:not([hidden]) button')); i++) (await h.click('#film button'), await wait(500))
  return h
}

async function play(size) {
  const phone = size === 'iphone'
  const r = (report[size] = {})
  const save = JSON.parse(JSON.stringify(veteran))
  delete save.legion
  save.tips = 0xffff
  save.unlocks = (save.unlocks || []).filter((k) => k !== 'vow-mars')
  const h = await boot1(size, save)
  const page = h.page
  const before = await h.state()
  // Decimus offers the drill.
  await h.act('legion offer')
  await talk(page, 'legion start')
  await h.press('[data-act="legion start"]')
  await page.waitForSelector('#legion:not([hidden])')
  await wait(1500)
  const ready = async (name) => {
    await until(page, (d) => d.phase === 'brief')
    await page.waitForSelector('#legion [data-lg="ready"]')
    const how = await page.locator('#legion .lg-card .how').count()
    assert.equal(how, 1, name + ': first-time card')
    assert.ok((await hinted(page)).includes('ready'), name + ': Ready is highlighted')
    if (name === 'form') await h.shot('01-brief')
    if (phone) await h.press('#legion [data-lg="ready"]')
    else await page.keyboard.press('Space')
    await until(page, (d) => d.phase === 'live')
  }
  const done = async (beat) => (await until(page, (d) => d.marks.length > beat || d.phase === 'end')).marks[beat]
  const marks = []

  // 1. Fall in: Vettius walks the front; the highlight and ghost hand show the first move.
  await ready('form')
  await wait(2200)
  assert.deepEqual(await hinted(page), ['go'], 'Take your place highlighted')
  assert.ok(await handOn(page), 'ghost hand on the first move')
  await h.shot('02-centurion')
  if (phone) await h.press('#legion [data-lg="go"]')
  else await page.keyboard.press('Space')
  await until(page, (d) => d.order?.la === 'Dirigite aciem!')
  assert.ok(!(await handOn(page)), 'hand gone after the first move')
  await wait(900)
  await h.shot('03-line-formed')
  marks.push(await done(0))

  // 2. The run: hold Run, let go when tired, catch up.
  await ready('march')
  await wait(400)
  assert.deepEqual(await hinted(page), ['hold'])
  const down = (v) => (phone ? hold(page, v) : v ? page.keyboard.down(' ') : page.keyboard.up(' '))
  await down(true)
  let low = 100,
    shotRun = false
  for (;;) {
    const d = await state(page)
    if (d.marks.length > 1) break
    low = Math.min(low, d.stamina.value)
    if (!shotRun && d.line > 20) (await h.shot('04-march'), (shotRun = true))
    if (d.stamina.tired) await down(false)
    else if (d.stamina.value > 60 && !d.shield) await down(true)
    await wait(80)
  }
  await down(false)
  r.runLowStamina = Math.round(low)
  marks.push(await done(1))

  // 3. Pila: tap the posts on screen (no timing).
  await ready('pila')
  await wait(900)
  assert.ok((await page.evaluate(() => !document.querySelector('#legion .lg-ring').hidden)), 'ring on the first post')
  await h.shot('05-pila-aim')
  for (let i = 0; i < 4; i++) {
    const posts = await page.evaluate(() => window.__legion.posts())
    assert.equal(posts.length, 3)
    const q = posts[i % 3]
    assert.ok(q.x > 0 && q.x < (phone ? 393 : 1280) && q.y > 60 && q.y < (phone ? 560 : 700), 'post on screen ' + JSON.stringify(q))
    if (phone || i % 2) await h.tapAt(q.x, q.y)
    else await page.keyboard.press(String((i % 3) + 1))
    if (i === 0) (await wait(260), await h.shot('06-pila-throw'))
    await wait(750)
  }
  await wait(600)
  await h.shot('07-pila-posts')
  const pilaState = await state(page)
  r.pila = pilaState.throws?.map((x) => x.q)
  marks.push(await done(2))

  // 4. Tortoise and push: one long hold.
  await ready('push')
  await down(true)
  await until(page, (d) => d.t > 1.5)
  await h.shot('08-testudo')
  await until(page, (d) => d.push > 0.25)
  await h.shot('09-push')
  for (;;) {
    const d = await state(page)
    if (d.marks.length > 3) break
    if (d.stamina.tired) await down(false)
    else if (!d.shield && d.stamina.value > 50) await down(true)
    await wait(80)
  }
  await down(false)
  marks.push(await done(3))

  // 5. The bout: Strike, Shield on the big swing, Bash when he is open.
  await ready('bout')
  let shotBout = false,
    shotBlock = false,
    blocks = 0
  const tap = (k, key) => (phone ? h.press('#legion [data-lg="' + k + '"]').catch(() => {}) : page.keyboard.press(key))
  for (let i = 0; i < 2000; i++) {
    const d = await state(page)
    if (d.marks.length > 4 || d.phase === 'end') break
    const hint = await page.evaluate(() => window.__legion.hint())
    if (hint.target === 'shield' && d.bout.guard < d.t) {
      assert.ok((await hinted(page)).includes('shield'), 'Shield glows on the big swing')
      await tap('shield', 'a')
    } else if (hint.target === 'bash') {
      if (!shotBlock) (await h.shot('11-bout-open'), (shotBlock = true))
      blocks++
      await tap('bash', 'w')
    } else if (hint.target === 'skip') await tap('skip', 'x')
    else if (hint.target === 'stab') await tap('stab', 'd')
    if (!shotBout && d.t > 2.4) (await wait(120), await h.shot('10-bout'), (shotBout = true))
    await wait(150)
  }
  r.blocks = blocks
  marks.push(await done(4))
  const end = await until(page, (d) => d.phase === 'end')
  await wait(1200)
  await h.shot('12-reward')
  r.marks = marks
  r.result = end.result
  r.perf = await page.evaluate(() => ({ ...window.__legion.fps(), calls: window.__legion.calls, triangles: window.__legion.triangles }))
  assert.ok(end.result.win, 'the drill is won')
  assert.ok(r.perf.maxTriangles <= 350000, 'triangle budget: ' + r.perf.maxTriangles)
  const after = await h.state()
  assert.equal(after.legion.wins, 1)
  assert.ok(after.legion.paid)
  assert.ok(after.kit.owned.includes('phalerae'))
  assert.ok(after.unlocks.includes('vow-mars'), 'the Vow to Mars is open')
  assert.ok(after.xp.Brawling - before.xp.Brawling >= 1500)
  assert.equal(after.xp.Missile - (before.xp.Missile || 0), 500)
  assert.ok(after.xp.Athletics - (before.xp.Athletics || 0) >= 500)
  assert.deepEqual(after.legion.seen, ['form', 'march', 'pila', 'push', 'bout'])
  assert.ok(!after.legion.at)
  // The Ara Martis.
  assert.ok(await page.locator('#legion [data-lg="ara"]').count(), 'Walk to the Ara Martis offered')
  await h.press('#legion [data-lg="ara"]')
  await wait(800)
  assert.ok(!(await page.evaluate(() => document.body.classList.contains('legion'))), 'back in Rome')
  await wait(2500)
  r.errors = h.errors ?? []
  await page.close()
}

// The M1 veteran: won the Round 13 drill, and stopped mid-way through another (old order 3).
async function oldSave(size) {
  const save = JSON.parse(JSON.stringify(veteran))
  save.tips = 0xffff
  const h = await boot1(size, save)
  const page = h.page
  const s = await h.state()
  assert.deepEqual(s.legion.at, { v: 2, beat: 2, marks: [3, 2] }, 'migrated checkpoint')
  assert.ok(s.unlocks.includes('vow-mars'), 'a past win keeps Mars open')
  await h.act('legion offer')
  await talk(page, 'legion resume')
  await h.press('[data-act="legion resume"]')
  await page.waitForSelector('#legion:not([hidden])')
  const d = await until(page, (d) => d.phase === 'brief')
  assert.equal(d.beat, 2, 'resumes at the pila')
  report.oldSave = { at: s.legion.at, resumedAt: d.beat }
  await page.close()
}

try {
  for (const size of sizes) await play(size)
  await oldSave('iphone')
} finally {
  await writeFile(out + '/report.json', JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
  await env.close()
}
