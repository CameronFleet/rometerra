import { go } from './go.js'
import { arenaPlay } from './arena-bot.js'
// M1 W6a playtest (WebKit): a fresh new game through the opening and Ink and Wax
// 1.1–1.3, at iPhone size (393x659 @2x, touch) and desktop (1280x800, mouse),
// driven through the real UI: Go, the speech panel, choices, the quest cards,
// the mini-games (scripted taps, as tests/m1-games.js does) and the crew on the
// steps. The prologue's lessons are skipped by a seeded save (tests/m1-opening.js
// covers them); 'birds' (W6b's) is marked done in a seeded save with its rewards.
// Checks the Fasti date, the gates (The Feud after the Rubicon, the grain story
// after The Open Door), the city mood (flight: traffic 35%, shutters, extras;
// restored after), the Journal (series, Commentarii, Papers) and no page errors.
// Screenshots of every beat: .playtest/m1-ink/. SIZE=iphone|desktop runs one.
import { onMap, storyDate } from './m1-helpers.js'
import assert from 'node:assert/strict'
import { guideOff } from './guide-off.js'
import { mkdirSync } from 'node:fs'
import { saveKey } from '../game.js'
import { quests as registry } from '../quests/index.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await (await import('node:events')).once(server, 'listening')
const out = '.playtest/m1-ink/'
mkdirSync(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await webkit.launch()
const timings = {}

const snap = (page) =>
  page.evaluate(() => {
    const c = document.querySelector('.mgCanvas')
    if (!c?.mg) return null
    const b = c.getBoundingClientRect()
    const st = JSON.parse(JSON.stringify(c.mg, (k, v) => (v === Infinity ? 1e9 : k === 'rand' ? 0 : v)))
    return { st, regions: c.regions, box: { x: b.left, y: b.top, w: b.width, h: b.height, k: b.width / c.cssW } }
  })
const centre = (s, id) => {
  const r = s.regions.find((r) => r.id === id)
  if (!r) throw new Error('no region ' + id + ' in ' + s.regions.map((r) => r.id).join(','))
  return [s.box.x + (r.x + r.w / 2) * s.box.k, s.box.y + (r.y + r.h / 2) * s.box.k]
}
const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

async function size(name, opts, phone) {
  const page = onMap(await browser.newPage(opts))
  await page.addInitScript(guideOff) // guide.js: no first-time cards in scripted play
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(30000)
  const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  const shots = new Set()
  const shot = async (n, force) => {
    if (shots.has(n) && !force) return
    shots.add(n)
    await wait(350)
    await page.screenshot({ path: out + name + '-' + n + '.png', scale: 'css' })
  }
  const click = (sel) => (phone ? page.tap(sel) : page.click(sel))
  const tapAt = (x, y) => (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y))
  // A region may vanish between the snapshot and the tap (the game moved on): skip, the loop re-reads.
  const tap = async (s, id) => {
    const s2 = (await snap(page)) || s
    if (!s2.regions.some((r) => r.id === id)) return wait(100)
    return tapAt(...centre(s2, id))
  }
  const act = (k) =>
    page.evaluate((k) => {
      const b = document.createElement('button')
      b.dataset.act = k
      b.hidden = true
      document.body.append(b)
      b.click()
      b.remove()
    }, k)
  const seed = async (f) => {
    await page.evaluate(
      ([k, f]) => {
        const s = new Function('s', f)(JSON.parse(localStorage.getItem(k)))
        localStorage.setItem(k, JSON.stringify(s))
        Storage.prototype.setItem = () => {}
      },
      [saveKey, f],
    )
    await page.reload()
    await page.waitForSelector('#begin')
    await click('#begin')
  }
  const fasti = async () => storyDate(await state())
  const litters = []
  const visible = (sel) => page.locator(sel).first().isVisible().catch(() => false)
  // ---- mini-game players (the way tests/m1-games.js plays them) --------------------------
  const games = {
    async salutatio() {
      for (let k = 0; k < 40; k++) {
        const s = await snap(page)
        if (!s || s.st.status !== 'play') return
        if (s.st.phase === 'self') {
          await shot('morning-call-sort-self')
          await tap(s, 'option ' + s.st.options.findIndex((o) => o.ok))
        } else {
          await tap(s, 'caller ' + s.st.sel)
          if (k === 3) await shot('morning-call-sort')
          await tap(s, 'group ' + s.st.callers[s.st.sel].group)
        }
        await wait(120)
      }
    },
    async copy(tag) {
      let s = await snap(page)
      if (s.st.odd >= 0) await tap(s, 'line ' + s.st.odd)
      // Each line is traced a word or two at a time: one drag per pass.
      for (let pass = 0; pass < 40; pass++) {
        s = await snap(page)
        if (!s || s.st.status !== 'play') break
        const line = s.st.line
        if (phone)
          await page.evaluate(async () => {
            const c = document.querySelector('.mgCanvas'),
              st = c.mg
            const b = () => c.getBoundingClientRect()
            const ptr = (type, x, y) =>
              c.dispatchEvent(
                new PointerEvent(type, {
                  bubbles: true,
                  cancelable: true,
                  pointerId: 3,
                  pointerType: 'touch',
                  isPrimary: true,
                  buttons: type === 'pointerup' ? 0 : 1,
                  clientX: b().left + (x * b().width) / c.cssW,
                  clientY: b().top + (y * b().width) / c.cssW,
                }),
              )
            const pass = st.line + '/' + st.chunk
            let j = 0,
              down = false
            while (st.line + '/' + st.chunk === pass && st.status === 'play') {
              await new Promise(requestAnimationFrame)
              const a = c.regions.find((r) => r.id === 'trace'),
                p = st.path.pts[Math.min(j, st.path.pts.length - 1)]
              ptr(down ? 'pointermove' : 'pointerdown', a.ox + p.x * a.k + 3, a.oy + p.y * a.k - 2)
              down = true
              j = Math.max(j, st.at) + 1
            }
            ptr('pointerup', 0, 0)
          })
        else {
          s = await snap(page)
          if (s.st.status !== 'play') break
          const a = s.regions.find((r) => r.id === 'trace'),
            P = (p) => [s.box.x + (a.ox + p.x * a.k) * s.box.k, s.box.y + (a.oy + p.y * a.k) * s.box.k]
          const pts = s.st.path.pts
          await page.mouse.move(...P(pts[0]))
          await page.mouse.down()
          for (let j = 1; j < pts.length; j += 2) await page.mouse.move(...P(pts[j]))
          await page.mouse.move(...P(pts[pts.length - 1]))
          await page.mouse.up()
        }
        if (line === 1 && s.st.chunk === 0) await shot(tag + '-copy')
        await wait(150)
      }
    },
    async posting() {
      for (let k = 0; k < 700; k++) {
        const s = await snap(page)
        if (!s) return
        const st = s.st
        if (st.status !== 'play') return
        if (k === 40) await shot('seven-copies-post')
        const L = st.lucius
        if (!st.hand) {
          if (!st.goal?.desk) await tap(s, 'desk')
        } else {
          const torn = st.toughs
            .filter((t) => t.state === 'tear' && t.wait <= 0)
            .map((t) => st.boards[t.board])
            .filter((b) => b && b.tear > 0.25 && (1 - b.tear) * st.tearTime > near(b, L) / st.speed)
            .sort((a, b) => near(a, L) - near(b, L))[0]
          const g = st.goal
          if (torn) {
            const i = st.boards.findIndex((b) => b.name === torn.name)
            if (g?.board !== i) await tap(s, 'board ' + i)
          } else if (!(g && (g.desk || (g.board >= 0 && !st.boards[g.board].up)))) {
            const free = st.boards
              .map((b, i) => [b, i])
              .filter(([b]) => !b.up)
              .sort((a, b) => near(a[0], L) - near(b[0], L))[0]
            if (free) await tap(s, 'board ' + free[1])
          }
        }
        await wait(150)
      }
    },
    async count() {
      let pile = 0
      for (let k = 0; k < 900; k++) {
        const s = await snap(page)
        if (!s) return
        const st = s.st
        if (st.status !== 'play') return
        if (st.dark > 0) {
          await wait(300)
          continue
        }
        if (st.phase === 'check') {
          await shot('open-door-count-check')
          await tap(s, 'line ' + st.lines.findIndex((l) => l.entered !== l.ledger && !l.found))
          await wait(200)
          continue
        }
        if (st.phase === 'ledger') {
          if (!k) await shot('open-door-count-ledger')
          await tap(s, 'line ' + st.lines.findIndex((l) => l.entered == null))
          continue
        }
        const l = st.lines[st.open]
        if (process.env.DEBUG && k % 25 === 24) console.log('count', k, st.phase, st.open, st.light.toFixed(2), st.bright.toFixed(1), st.dark, st.last, l && l.items.filter((it) => !it.on).length)
        if (pile++ === 6) await shot('open-door-count-pile')
        // Trim early (trims are free): under load one loop can take a second or more, and a lamp that
        // goes out three times loses the count and starts it again (W8: the slow desktop count).
        if (st.bright <= 0 && st.light < 0.6) {
          await tap(s, 'trim')
          continue
        }
        // slice-games.js count.visible: a fresh trim lights the whole pile for a few seconds.
        const lit = (it) => st.dark <= 0 && (st.bright > 0 || Math.hypot(it.x - 0.8, it.y + 0.12) - 0.1 <= 0.45 + 1.2 * st.light)
        const j = l.items.findIndex((it) => !it.on && lit(it))
        if (j >= 0) await tap(s, 'item ' + j)
        else if (l.items.some((it) => !it.on)) await tap(s, 'trim')
        else await tap(s, 'enter')
      }
    },
  }
  // ---- the driver: read the screen, do the obvious next thing, until the quest is done ----
  async function drive(id, picks = {}) {
    const t0 = Date.now()
    const steps = registry[id].steps
    for (let k = 0; k < 400; k++) {
      const s = await state()
      if (s.quests?.[id]?.done) break
      const step = steps[s.quests?.[id]?.at ?? 0]
      const tag = id + '-' + step.id
      if (await visible('#questCard:not([hidden]) button')) {
        await shot(tag + '-card')
        await click('#questCard button')
        await wait(300)
        continue
      }
      if (await page.evaluate(() => !!window.__arena?.state)) {
        await shot(tag + '-crew')
        await arenaPlay(page, { before: () => wait(1200).then(() => shot(tag + '-crew-fight')) })
        continue
      }
      if (await visible('#inkFight')) {
        await shot(tag + '-crew')
        // The fight takes input (F3): duck Ursus's wind-up, strike while he is open.
        if (await page.locator('#inkFight .fight').count()) {
          const phase = await page.locator('#inkFight article').getAttribute('data-phase')
          if (phase === 'windup') await shot(tag + '-crew-windup')
          await click('#inkFight [data-ink="' + (phase === 'windup' ? 'duck' : 'strike') + '"]').catch(() => {})
          await wait(120)
          continue
        }
        const b = page.locator('#inkFight [data-ink="next"], #inkFight [data-ink="won"], #inkFight [data-ink="fight"]')
        if (await b.count()) await b.first().click()
        else if (await page.locator('#inkFight [data-ink="lost"]').count()) await page.locator('#inkFight [data-ink="lost"]').click()
        await wait(phone ? 400 : 300)
        continue
      }
      const mg = await snap(page)
      if (mg && mg.st.status === 'play') {
        await shot(tag + '-game')
        const g0 = Date.now()
        await games[mg.st.id](id)
        const key = name + ' ' + id + ' ' + mg.st.id
        timings[key] = (timings[key] || 0) + Math.round((Date.now() - g0) / 1000)
        await wait(1500)
        continue
      }
      const choose = page.locator('[data-act^="m1 choose ' + id + ':' + (picks[step.id] || '') + '"]:visible')
      if (await choose.count()) {
        await shot(tag + '-choice')
        await choose.first().click()
        await wait(400)
        continue
      }
      if (await visible('#skipLine:not([disabled])')) {
        await shot(tag + '-talk')
        await click('#skipLine')
        await wait(200)
        continue
      }
      // A long Go offers a hired litter (F3): the phone rides, the desktop walks.
      const litter = page.locator('[data-act="m1 ' + (phone ? 'litter' : 'walk') + ' ' + id + '"]:visible')
      if (await litter.count()) {
        await shot(tag + '-litter')
        litters.push(id + ' ' + step.id)
        await litter.first().click()
        await wait(phone ? 1500 : 400)
        continue
      }
      const next = page.locator('[data-act="m1 next ' + id + '"]:visible, [data-act="m1 run ' + id + '"]:visible')
      if (await next.count()) {
        await shot(tag + '-talk')
        await next.first().click()
        await wait(400)
        continue
      }
      // Nothing on screen for this step: close any panel and follow Go.
      await act('close')
      await go(page).catch(() => {})
      await wait(2500)
    }
    const s = await state()
    assert.ok(s.quests?.[id]?.done, name + ': ' + id + ' finished (at ' + s.quests?.[id]?.at + ')')
    timings[name + ' ' + id] = Math.round((Date.now() - t0) / 1000)
    // The completion cards (Commentarii page, then the hook).
    for (let i = 0; i < 3 && (await visible('#questCard:not([hidden]) button')); i++) {
      await shot(id + '-done-' + i)
      await click('#questCard button')
      await wait(400)
    }
  }
  // 0. A new game: Begin, the title card, the rent; lessons skipped by a seeded save.
  await page.goto(url)
  await page.waitForSelector('#begin')
  await click('#begin')
  await page.waitForSelector('#questCard:not([hidden])')
  await shot('prologue-card')
  await click('#questCard button')
  await click('#skipLine')
  await shot('prologue-rent')
  await click('[data-act="m1 next prologue"]')
  await seed('delete s.intro; s.graduate = true; s.issued = true; s.focus = "q:prologue"; return s')
  await drive('prologue')
  // 1. The Morning Call.
  assert.equal((await state()).focus, 'q:morning-call')
  await drive('morning-call', { })
  assert.equal((await state()).calendar, 6)
  // The slice chains on: The Birds begins by itself (W7 polish), its card read by drive().
  assert.equal((await state()).focus, 'q:birds')
  assert.match(await fasti(), /7 January/)
  // 'birds' is W6b's: mark it done with its rewards (PROGRESSION.md), unlocking Pietas and the Vow to Jupiter.
  await seed(
    's.quests.birds = { at: 1, done: true }; s.xp.Pietas += 1300; s.xp.Streetwise += 400; s.xp.Oratory += 300; s.unlocks = [...(s.unlocks || []), "pietas"]; s.vows = { known: ["jupiter"] }; s.calendar = 7; return s',
  )
  // 2. Seven Copies, begun from the Journal's next best quest.
  await click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
  await page.waitForSelector('.nextBest')
  assert.match(await page.locator('.nextBest').textContent(), /Seven Copies/)
  await shot('seven-copies-journal')
  await page.locator('.nextBest [data-act="m1 begin seven-copies"]').click()
  await drive('seven-copies', { tribunes: phone ? 'tell' : 'silent' })
  assert.equal((await state()).calendar, 7)
  // The Fasti shows the followed quest's day: News from the Rubicon, about 14 January.
  assert.match(await fasti(), /14 January/)
  // 3. News from the Rubicon begins by itself (its card), and the city empties.
  assert.equal((await state()).focus, 'q:rubicon')
  const before = await page.evaluate(() => ({ density: __traffic.sim.density, want: __traffic.sim.want.foot }))
  await drive('rubicon')
  let s = await state()
  assert.equal(s.flags['rubicon-news'], true)
  assert.ok(s.unlocks.includes('feud'))
  assert.equal(s.calendar, 14)
  assert.match(await fasti(), /15 January/) // Flavia's eight addresses, followed next
  await wait(1500)
  const flight = await page.evaluate(() => ({ density: __traffic.sim.density, want: __traffic.sim.want.foot, foot: __traffic.sim.stats().foot }))
  assert.equal(before.density, 1)
  assert.equal(flight.density, 0.35)
  await shot('rubicon-flight-street', true)
  // The Feud's first chapter is in the Journal now.
  await click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
  await page.waitForSelector('.jTabs')
  assert.ok(await page.locator('[data-act="follow watch"]').count(), 'The Feud chapter 1 is in the Journal')
  assert.equal(await page.locator('[data-act="follow main"]').count(), 0, 'no grain story yet')
  await page.locator('[data-act="follow watch"]').first().scrollIntoViewIfNeeded()
  await shot('rubicon-journal-feud', true)
  await act('close')
  // 4. Flavia's eight addresses: four doors across the emptying city, then Aquila's.
  assert.equal((await state()).focus, 'q:warnings')
  const w0 = Date.now()
  await drive('warnings', { vettia: phone ? 'read' : 'leave' })
  s = await state()
  assert.equal(s.calendar, 17)
  assert.equal(s.flags['rubicon-news'], true)
  assert.equal(await page.evaluate(() => __traffic.sim.density), 0.35, 'still in flight')
  console.log(name, 'warnings beat', Math.round((Date.now() - w0) / 1000) + ' s (driven)')
  assert.match(await fasti(), /18 January/) // The Open Door, followed next
  // 5. The Open Door begins by itself.
  assert.equal((await state()).focus, 'q:open-door', 'open-door followed (Streetwise ' + s.xp.Streetwise + ')')
  if (!phone) await page.evaluate(() => (globalThis.__inkFast = true))
  await drive('open-door', { crew: phone ? 'brawling' : 'oratory' })
  s = await state()
  assert.ok(s.unlocks.includes('grain') && s.unlocks.includes('aerarium'))
  assert.equal(s.flags.title, 'junior-scriba')
  assert.equal(s.calendar, 19)
  // M2-W10: recollections are never chained, so Nine Black Beans (a page set down out of order) is
  // not followed by itself any more; the story date stays on 19 January.
  assert.notEqual(s.focus, 'q:beans', 'a recollection is not chained')
  assert.match(await fasti(), /19 January/)
  await wait(1200)
  const after = await page.evaluate(() => ({ density: __traffic.sim.density }))
  assert.equal(after.density, 1, 'the city restored')
  await shot('open-door-restored', true)
  // The Journal: the grain story open, the series, Commentarii pages and Papers.
  await click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
  await page.waitForSelector('.jTabs')
  assert.ok(await page.locator('[data-act="follow main"]').count(), 'the grain story is in the Journal')
  await shot('journal-quests', true)
  await page.locator('[data-act="follow main"]').first().scrollIntoViewIfNeeded()
  await shot('journal-grain', true)
  const body = await page.textContent('body')
  assert.match(body, /Ink and Wax/)
  await act('m1 tab commentarii')
  await page.waitForSelector('.diary h3')
  assert.ok((await page.locator('article.diary').count()) >= 4)
  await shot('journal-commentarii', true)
  await act('m1 tab papers')
  assert.match(await page.textContent('body'), /Papers · 5/)
  await act('m1 paper ledger-leaf')
  await page.waitForSelector('.paper')
  await shot('journal-paper', true)
  await act('close')
  await click('#profile').catch(() => act('menu Skills'))
  await wait(600)
  await shot('skills-title', true)
  assert.deepEqual(errors, [])
  await page.close()
  console.log(name, 'litters', litters.join(', ') || 'none')
  console.log(name, 'passed')
}

try {
  const only = process.env.SIZE
  if (!only || only === 'iphone') await size('iphone', { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 }, true)
  if (!only || only === 'desktop') await size('desktop', { viewport: { width: 1280, height: 800 } }, false)
  console.log('Timings (s):', JSON.stringify(timings, null, 1))
  console.log('M1 Ink and Wax playtest passed')
} finally {
  await browser.close()
  server.close()
}
