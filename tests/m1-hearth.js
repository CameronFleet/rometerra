// M1 (W6b) playtest: The Hearth through the real UI, in WebKit at iPhone size (393x659 @2x,
// touch) and desktop size (1280x800, mouse and keys).
//  1. The Birds Will Not Be Hurried, from a save just after The Morning Call: Journal → Begin,
//     the title card, Aquila at the Temple of Saturn, Go up to the auguraculum, the augur's
//     scenes, the sacred chickens (W3's puzzle in W4's game, named by taps), the accusation and
//     the ruling, then the feeding (the cage opens after the silence), the sign, the vow card, the Commentarii page and the soft-coin hook. Pietas
//     shows in Skills, the Vow to Jupiter is known, the story date moves to 7 January.
//  2. Nine Black Beans, from a save after The Open Door: the page out of order (Fasti dimmed,
//     9 May), Minucius the fuller, the Lemuria rite (played on the beat), the household's
//     flatbreads, the Vow to Jupiter at the shrine by the pits, the Lemures fight to a win
//     with scripted inputs (window.__lemures), one flatbread eaten mid-fight, the loot, the
//     "What did you see?" reading, then Journal → Commentarii and Papers.
//  3. The loss path (iPhone): the advised combat line in the Journal, a lost fight wakes
//     Lucius at the Esquiline gate, and Go starts the fight again from the quest step.
// Screenshots: .playtest/m1-hearth/<size>-<nn>-<beat>.png. SIZE=iphone|desktop, PART=birds|beans|loss.
import assert from 'node:assert/strict'
import { guideOff } from './guide-off.js'
import { mkdir, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { saveKey } from '../game.js'
import { FW } from '../slice-games.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || '.playtest/m1-hearth'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const sizes = { iphone: { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 }, desktop: { viewport: { width: 1280, height: 800 } } }
const only = process.env.SIZE
const parts = process.env.PART?.split(',') || ['birds', 'beans', 'loss']
const report = {}

// The Lemures bot (as tests/lemures-solo.js): plays the rite on the beat with real pointer
// events on the three buttons, dodges the grab rings with the touch joystick, taps the chief.
// opts.idle: does nothing (the loss path). opts.eat: taps Eat once when he is hurt.
function bot(opts = {}) {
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
    engaged = false
  const log = { presses: 0, dodges: 0, taps: 0, ate: 0, eatSeen: false }
  const sx = 90,
    sy = innerHeight - 150
  function stick(dx, dz) {
    if (!stickOn) {
      fire(pad, 'pointerdown', sx, sy, 7)
      stickOn = true
    }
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
    if (opts.idle) return
    const t = api.clock()
    const me = api.stage.me
    // Eat once, when the Eat button shows and he has lost some health.
    const eat = root.querySelector('.lm-eat')
    if (!eat.hidden) log.eatSeen = true
    if (opts.eat && !log.ate && !eat.hidden && !eat.disabled && st.you.hp <= st.you.max - 3) {
      eat.click()
      log.ate++
    }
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
    if (st.chief?.hp && t >= st.chief.from + 300 && !engaged && !stickOn) {
      const [u, v] = api.stage.screen(st.chief.x, 1.1, st.chief.z)
      fire(pad, 'pointerdown', u, v, 9)
      fire(pad, 'pointerup', u, v, 9)
      log.taps++
      engaged = api.stage.state().you.fight
    }
    if (st.chief?.hp && !st.you.fight) engaged = false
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

async function play(size) {
  const phone = size === 'iphone'
  const browser = await webkit.launch()
  const page = await browser.newPage(sizes[size])
  await page.addInitScript(guideOff) // guide.js: no first-time cards in scripted play
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load resource|WebSocket/.test(m.text()) && errors.push(m.text()))
  page.setDefaultTimeout(30000)
  let n = 0
  const shot = (name) => page.screenshot({ path: out + '/' + size + '-' + String(++n).padStart(2, '0') + '-' + name + '.png' })
  const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  const tapAt = (x, y) => (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y))
  const press = async (sel) => {
    const el = page.locator(sel).first()
    await el.waitFor({ state: 'visible' })
    phone ? await el.tap() : await el.click()
  }
  const act = (k) => press('[data-act="' + k + '"]')
  const strip = () => page.locator('#quest').textContent()
  const fasti = () => page.locator('#fasti').textContent()
  // Write a save and reload (the page can't save over it before the reload).
  const seed = async (edit) => {
    await page.evaluate(
      ([k, src]) => {
        const s = new Function('s', src)(JSON.parse(localStorage.getItem(k)))
        localStorage.setItem(k, JSON.stringify(s))
        Storage.prototype.setItem = () => {}
      },
      [saveKey, edit],
    )
    await page.reload()
    await press('#begin')
    await page.waitForTimeout(1500)
  }
  // Read through a conversation and press its button.
  const converse = async (k) => {
    await page.waitForSelector('#skipLine', { timeout: 90000 })
    await page.waitForTimeout(300)
    await press('#skipLine')
    await act(k)
  }
  const at = async (id) => (await state()).quests?.[id]?.at
  // Tap Go until the step moves on (a street event or a thug may stop the walk).
  const goUntil = async (id, ok, label) => {
    for (let i = 0; i < 40; i++) {
      if (await ok()) return
      await press('#advance').catch(() => {})
      await page.waitForTimeout(2500)
    }
    await shot('stuck-' + label)
    throw new Error(size + ': stuck walking to ' + label + ' (step ' + (await at(id)) + ')')
  }
  const snap = () =>
    page.evaluate(() => {
      const c = document.querySelector('.mgCanvas')
      if (!c?.mg) return null
      const b = c.getBoundingClientRect()
      const st = JSON.parse(JSON.stringify(c.mg, (k, v) => (v === Infinity ? 1e9 : k === 'rand' || k === 'core' ? undefined : v)))
      return { st, regions: c.regions, box: { x: b.left, y: b.top, w: b.width, h: b.height, k: b.width / c.cssW } }
    })
  const tapRegion = async (s, id) => {
    const r = s.regions.find((r) => r.id === id)
    if (!r) throw new Error('no region ' + id)
    await tapAt(s.box.x + (r.x + r.w / 2) * s.box.k, s.box.y + (r.y + r.h / 2) * s.box.k)
    await wait(80)
  }

  try {
    await page.goto(url)
    await press('#seasoned')
    await page.waitForTimeout(800)

    // ---------------------------------------------------------------- 1. The Birds
    if (parts.includes('birds')) {
      await seed(`
        Object.assign(s, { calendar: 6, x: -20, z: -10, gold: 20 })
        s.quests = { prologue: { at: 9, done: true }, 'morning-call': { at: 9, done: true } }
        s.xp.Scribing = 450; s.xp.Streetwise = 250; s.xp.Oratory = 100; s.xp.Brawling = 60
        delete s.focus
        return s`)
      assert.match(await fasti(), /a\.d\. VIII Id\. Ian\..*6 January/)
      await press('#quest')
      await page.waitForSelector('.jTabs')
      assert.ok(await page.locator('h2', { hasText: 'The Hearth' }).count(), 'the Journal lists The Hearth series')
      await shot('birds-journal')
      await act('m1 begin birds')
      await page.waitForSelector('#questCard:not([hidden])')
      assert.match(await page.locator('#questCard').textContent(), /The Birds Will Not Be Hurried.*Senate sits at first light/)
      await shot('birds-card')
      await press('#questCard button')
      assert.match(await strip(), /The Birds Will Not Be Hurried.*Aquila on the treasury steps/)
      // Aquila at the Temple of Saturn.
      await goUntil('birds', async () => (await page.locator('#skipLine:visible').count()) > 0, 'Aquila')
      await shot('birds-aquila')
      await converse('m1 next birds')
      assert.equal(await at('birds'), 2)
      assert.match(await strip(), /Up to the augur on the Arx/)
      // Up to the auguraculum: the reach step, then the augur's scene opens at once.
      await goUntil('birds', async () => (await at('birds')) >= 3, 'the auguraculum')
      await page.waitForSelector('#skipLine')
      await page.waitForTimeout(400)
      await shot('birds-augur')
      assert.match(await page.locator('.speaker strong').textContent(), /Spurius Ancharius/)
      await converse('m1 next birds')
      await converse('m1 next birds') // Claudius Pulcher
      assert.equal(await at('birds'), 5)
      assert.match(await strip(), /Find out who fed the birds/)
      // The sacred chickens: Go to the coops, the puzzle mounts.
      await goUntil('birds', async () => (await page.locator('.mgCanvas').count()) > 0, 'the coops')
      await page.waitForTimeout(600)
      let s = await snap()
      assert.equal(s.st.id, 'chickens')
      assert.equal(s.st.suspects.map((x) => x.name).join(','), 'Ancharius,Pudens,Zoilus,Cominia')
      for (let k = 0; k < 2; k++) await tapRegion(s, 'next')
      await shot('birds-chickens-evidence')
      await tapRegion(s, 'who rival')
      await tapRegion(s, 'coop r')
      await shot('birds-chickens-named')
      await tapRegion(s, 'accuse')
      // Named: the game closes, Zoilus is accused, the augur rules, silence, the cage opens.
      await page.waitForFunction(() => !document.querySelector('.mgCanvas'), null, { timeout: 20000 })
      assert.equal(await at('birds'), 6)
      await shot('birds-accuse')
      await converse('m1 next birds')
      await converse('m1 next birds')
      // Only now the feeding: grain by the hungry white birds, away from the fed ones.
      await page.waitForSelector('.mgCanvas', { timeout: 20000 })
      await page.waitForTimeout(600)
      assert.equal(await at('birds'), 8)
      for (let k = 0; k < 300; k++) {
        s = await snap()
        if (!s || s.st.status !== 'play') break
        if (k === 0) await shot('birds-chickens-feed')
        if (s.st.phase === 'feed' && !s.st.piles.some((p) => p.left > 0)) {
          const y = s.regions[0],
            hungry = s.st.hens.filter((h) => h.hungry),
            c = hungry.reduce((a, h) => ({ x: a.x + h.x / hungry.length, y: a.y + h.y / hungry.length }), { x: 0, y: 0 })
          await tapAt(s.box.x + ((c.x + 0.04) / FW) * y.w * s.box.k, s.box.y + c.y * y.h * s.box.k)
        }
        await wait(250)
      }
      await page.waitForFunction(() => !document.querySelector('.mgCanvas'), null, { timeout: 20000 })
      assert.equal(await at('birds'), 9)
      await page.waitForSelector('#skipLine')
      await shot('birds-sign')
      await converse('m1 next birds')
      // Back to the augur for the vow.
      await goUntil('birds', async () => (await page.locator('#skipLine:visible').count()) > 0, 'the augur again')
      await converse('m1 next birds')
      await page.waitForSelector('#questCard:not([hidden])')
      assert.match(await page.locator('#questCard').textContent(), /Jupiter Best and Greatest.*Strike first/)
      await shot('birds-vow')
      await press('#questCard button')
      // Finished: the Commentarii page, then the hook.
      await page.waitForSelector('#questCard.page:not([hidden])')
      assert.match(await page.locator('#questCard').textContent(), /four starved chickens/)
      await shot('birds-commentarii')
      await press('#questCard button')
      await page.waitForSelector('#questCard.hook:not([hidden])')
      assert.match(await page.locator('#questCard').textContent(), /softer than it should have been/)
      await shot('birds-hook')
      await press('#questCard button')
      s = await state()
      assert.equal(s.quests.birds.done, true)
      assert.ok(s.unlocks.includes('pietas'))
      assert.deepEqual(s.vows.known, ['jupiter'])
      assert.equal(s.xp.Pietas, 1300)
      assert.equal(s.calendar, 7)
      assert.equal(s.flags['dolphin-soft-coin'], true)
      assert.match(await fasti(), /a\.d\. VII Id\. Ian\..*7 January/)
      // The slice chains on: Seven Copies begins by itself (its card), the same morning.
      await page.waitForSelector('#questCard:not([hidden])')
      assert.equal((await state()).focus, 'q:seven-copies')
      await shot('birds-next-seven-copies')
      await press('#questCard button')
      // Its brief waits at the treasury (Go), not here on the Arx.
      assert.equal(await page.locator('#skipLine:visible').count(), 0)
      // Pietas in Skills, no longer greyed.
      await press('#profile')
      await page.waitForSelector('.skills')
      assert.equal(await page.locator('.skills button.locked').count(), 0)
      assert.match(await page.locator('.skills').textContent(), /Pietas/)
      await page.locator('.skills button', { hasText: 'Pietas' }).first().scrollIntoViewIfNeeded()
      await shot('birds-skills-pietas')
      await act('close').catch(() => page.keyboard.press('Escape'))
      report[size + ' birds'] = 'ok'
    }

    // ---------------------------------------------------------------- 2. Nine Black Beans
    if (parts.includes('beans')) {
      await seed(`
        Object.assign(s, { calendar: 19, x: 597, z: -231, gold: 30 })
        s.quests = Object.fromEntries(['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings', 'open-door'].map((k) => [k, { at: 9, done: true }]))
        s.unlocks = ['pietas', 'feud', 'grain', 'aerarium']
        s.vows = { known: ['jupiter'] }
        Object.assign(s.xp, { Pietas: 1300, Brawling: 1620, Scribing: 1300, Streetwise: 1700, Oratory: 750 })
        s.kit.owned.push('hide', 'cap', 'parma', 'gloves')
        Object.assign(s.kit, { weapon: 'gloves', armour: 'hide', head: 'cap', shield: 'parma' })
        s.bag.bread = 1
        delete s.focus
        return s`)
      await press('#quest')
      await page.waitForSelector('.jTabs')
      const row = page.locator('.qRow', { hasText: 'Nine Black Beans' })
      assert.match(await row.textContent(), /Recollection · 9 May.*Advised combat 8/)
      await row.scrollIntoViewIfNeeded()
      await shot('beans-journal')
      await act('m1 begin beans')
      await page.waitForSelector('#questCard:not([hidden])')
      assert.match(await page.locator('#questCard').textContent(), /a\.d\. VII Id\. Mai\..*Nine Black Beans.*out of order/)
      await shot('beans-card')
      await press('#questCard button')
      assert.match(await fasti(), /a\.d\. VII Id\. Mai\..*9 May/)
      assert.ok(await page.locator('#fasti.recollection').count(), 'the Fasti strip shows the recollection dimmed')
      assert.match(await strip(), /Nine Black Beans.*Publius Minucius/)
      // Minucius at his door, the rite explained, the rite played.
      await goUntil('beans', async () => (await page.locator('#skipLine:visible').count()) > 0, 'the fuller')
      await shot('beans-fuller')
      await converse('m1 next beans')
      await converse('m1 next beans')
      await page.waitForSelector('.mgCanvas')
      await page.waitForTimeout(500)
      const rite = page.evaluate(
        async ({ keys }) => {
          const c = document.querySelector('.mgCanvas'),
            st = c.mg
          const b = () => c.getBoundingClientRect()
          const ids = { bean: 1, bronze: 2, words: 3 }
          const ptr = (type, a) => {
            const r = c.regions.find((r) => r.id === 'act ' + a)
            c.dispatchEvent(
              new PointerEvent(type, {
                bubbles: true,
                cancelable: true,
                pointerId: ids[a],
                pointerType: 'touch',
                isPrimary: a === 'bean',
                buttons: type === 'pointerup' ? 0 : 1,
                clientX: b().left + ((r.x + r.w / 2) * b().width) / c.cssW,
                clientY: b().top + ((r.y + r.h / 2) * b().width) / c.cssW,
              }),
            )
          }
          const key = (type, a) => document.body.dispatchEvent(new KeyboardEvent(type, { key: { bean: 'a', bronze: 's', words: 'd' }[a], bubbles: true, cancelable: true }))
          const press = (a) => (keys ? key('keydown', a) : ptr('pointerdown', a))
          const release = (a) => (keys ? key('keyup', a) : ptr('pointerup', a))
          const until = performance.now() + 90000
          while (st.status === 'play' && performance.now() < until) {
            await new Promise(requestAnimationFrame)
            const t = st.t * 1000
            for (const a of ['bean', 'bronze']) if (st.down[a]) release(a)
            for (const n of st.core.beats) {
              if (n.state === 'due' && t >= n.t - 40 && t <= n.t + 120) press(n.action)
              if (n.state === 'holding' && t >= n.t + n.hold * 0.8) release('words')
            }
          }
          return st.status
        },
        { keys: !phone },
      )
      await wait(7000)
      await shot('beans-rite')
      assert.equal(await rite, 'won')
      await page.waitForSelector('#skipLine', { timeout: 15000 })
      await shot('beans-lamps')
      const bread = (await state()).bag.bread || 0
      await converse('m1 next beans')
      assert.equal((await state()).bag.bread, bread + 2, 'the household gives two flatbreads')
      assert.match(await strip(), /Optional: make a vow at the shrine/)
      // The shrine at the pits' edge: make the Vow to Jupiter (1 d).
      await goUntil('beans', async () => (await page.locator('[data-act="m1 choose beans:jupiter"]').count()) > 0, 'the shrine')
      assert.equal(await page.locator('[data-act="m1 choose beans:carna"]').count(), 0, 'Carna is not offered before it is learned')
      await shot('beans-shrine')
      const gold = (await state()).gold
      await act('m1 choose beans:jupiter')
      await page.waitForTimeout(400)
      let s = await state()
      assert.equal(s.vows.active, 'jupiter')
      assert.equal(s.gold, gold - 1)
      assert.match(await strip(), /The pits · Advised combat 8/)
      // The pits: Go, and the fight begins.
      await goUntil('beans', async () => !!(await page.evaluate(() => window.__lemures?.active)), 'the pits')
      await page.waitForTimeout(1500)
      await shot('beans-lemures-start')
      await page.evaluate(bot, { eat: true })
      const shots = new Set()
      const started = Date.now()
      let budget = null
      while (Date.now() - started < 330000) {
        const st = await page.evaluate(() => {
          const st = window.__lemures.state
          const t = window.__lemures.clock()
          return st && { over: st.over, meter: st.meter, chief: st.chief && { hp: st.chief.hp, max: st.chief.max, up: t >= st.chief.from + 1500 }, tele: st.teles.map((x) => 1 - (x.at - t) / x.ms), fight: st.you.fight }
        })
        if (!st) break
        if (!shots.has('rite') && st.meter >= 5 && !st.tele.length) shots.add('rite') && (await shot('beans-lemures-rite'))
        if (!shots.has('tele') && st.tele.some((u) => u > 0.45 && u < 0.8)) shots.add('tele') && (await shot('beans-lemures-grab'))
        if (!shots.has('chief') && st.chief?.up && st.fight && st.chief.hp < st.chief.max - 6) {
          shots.add('chief')
          budget = await page.evaluate(() => ({ calls: window.__lemures.calls, triangles: window.__lemures.triangles }))
          await shot('beans-lemures-chief')
        }
        if (st.over) break
        await page.waitForTimeout(150)
      }
      const fight = await page.evaluate(() => ({ over: window.__lemures.state.over, ms: window.__lemures.clock(), bot: window.__bot, hp: window.__lemures.state.you.hp }))
      assert.equal(fight.over, 'win', size + ': the scripted player wins ' + JSON.stringify(fight))
      assert.ok(fight.bot.eatSeen, 'the Eat button shows with food in the bag')
      assert.ok(budget && budget.calls < 40 && budget.triangles < 30000, 'fight scene budget ' + JSON.stringify(budget))
      await page.waitForSelector('[data-lm="won"]', { timeout: 8000 })
      await shot('beans-lemures-loot')
      await press('[data-lm="won"]')
      // "What did you see?"
      await page.waitForSelector('[data-act="m1 choose beans:pious"]')
      assert.match(await page.locator('#veil section').textContent(), /What did you see\?/)
      await shot('beans-reading')
      await act('m1 choose beans:pious')
      await page.waitForSelector('#questCard.page:not([hidden])')
      assert.match(await page.locator('#questCard').textContent(), /written out of order|a\.d\. VII Id\. Mai\./)
      assert.match(await page.locator('#questCard').textContent(), /The restless dead came up from the pits/)
      await shot('beans-commentarii-card')
      await press('#questCard button')
      // The end of the opening (F3): what is open now; Later closes it.
      await page.waitForSelector('#questCard.end:not([hidden])')
      assert.match(await page.locator('#questCard').textContent(), /End of the opening.*Feud/s)
      await shot('beans-end-card')
      await press('#questCard [data-end="close"]')
      s = await state()
      assert.equal(s.quests.beans.done, true)
      assert.equal(s.quests.beans.flags.reading, 'pious')
      assert.equal(s.calendar, 19, 'a recollection never moves the story date')
      assert.ok(s.papers.includes('chief-ledger'))
      assert.equal(s.collection.lemures.kills, 1)
      assert.ok(!s.vows.active, 'the vow is used up')
      report[size + ' beans'] = { fightSeconds: Math.round(fight.ms / 1000), budget, bot: fight.bot, favour: s.vows.favour, owed: s.vows.owed || [], bread: s.bag.bread }
      // The Journal: the page written out of order, and the chief's ledger in Papers.
      await press('#quest')
      await page.waitForSelector('.jTabs')
      await act('m1 tab commentarii')
      await page.waitForSelector('article.diary.recollection')
      assert.match(await page.locator('article.diary.recollection').textContent(), /written out of order.*The restless dead/)
      await page.locator('article.diary.recollection').scrollIntoViewIfNeeded()
      await shot('beans-journal-commentarii')
      await act('m1 tab papers')
      await act('m1 paper chief-ledger')
      await page.waitForSelector('.paper')
      assert.match(await page.locator('.paper').textContent(), /dolphin/)
      await shot('beans-journal-paper')
      await act('close').catch(() => page.keyboard.press('Escape'))
    }

    // ---------------------------------------------------------------- 3. Losing
    if (parts.includes('loss') && phone) {
      await seed(`
        Object.assign(s, { calendar: 19, x: 634, z: -211, gold: 30 })
        s.quests = Object.fromEntries(['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings', 'open-door'].map((k) => [k, { at: 9, done: true }]))
        s.quests.beans = { at: 6 }
        s.focus = 'q:beans'
        s.unlocks = ['pietas', 'feud', 'grain', 'aerarium']
        s.vows = { known: ['jupiter'] }
        Object.assign(s.xp, { Pietas: 1300, Brawling: 180 })
        s.bag.bread = 2
        return s`)
      await press('#quest')
      await page.waitForSelector('.jTabs')
      const row = page.locator('.qRow', { hasText: 'Nine Black Beans' })
      assert.match(await row.textContent(), /Advised combat 8.*Your combat is \d\. Spar with the rivals at the Salt quay or the Cattle market/)
      await row.scrollIntoViewIfNeeded()
      await shot('loss-journal-advice')
      await act('close').catch(() => page.keyboard.press('Escape'))
      await goUntil('beans', async () => !!(await page.evaluate(() => window.__lemures?.active)), 'the pits')
      await page.evaluate(bot, { idle: true })
      await page.waitForFunction(() => window.__lemures.state?.you, null, { timeout: 10000 })
      await page.evaluate(() => (window.__lemures.state.you.hp = 1))
      await page.waitForTimeout(800)
      await shot('loss-eat-button')
      await page.waitForFunction(() => window.__lemures.state?.over === 'lose', null, { timeout: 60000 })
      await page.waitForSelector('[data-lm="leave"]', { timeout: 8000 })
      await shot('loss-dark')
      await press('[data-lm="leave"]')
      await page.waitForTimeout(1500)
      const s = await state()
      assert.equal(s.quests.beans.at, 6, 'still at the fight')
      assert.ok(Math.hypot(s.x - 601, s.z + 222) < 3, 'woke at the Esquiline gate (' + s.x + ', ' + s.z + ')')
      assert.match(await strip(), /The pits/)
      await shot('loss-wake-gate')
      // Retry from the quest step: Go walks back out and the fight starts again.
      await goUntil('beans', async () => !!(await page.evaluate(() => window.__lemures?.active)), 'the pits again')
      await page.waitForTimeout(1200)
      await shot('loss-retry')
      report[size + ' loss'] = 'ok'
    }
    assert.deepEqual(errors, [])
  } catch (e) {
    await shot('failed').catch(() => {})
    throw e
  } finally {
    await browser.close()
  }
}

try {
  for (const size of ['iphone', 'desktop']) if (!only || only === size) await play(size)
  console.log(JSON.stringify(report, null, 1))
  await writeFile(out + '/report.json', JSON.stringify(report, null, 1))
  console.log('M1 hearth playtest passed')
} finally {
  server.close()
}
