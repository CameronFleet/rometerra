import { go } from './go.js'
import { arenaPlay } from './arena-bot.js'
// Shared helpers for the M1 WebKit playtests (tests/m1-slice.js, tests/m1-oldsave.js,
// tests/m1-perf.js). Factored from tests/m1-ink.js (the generic quest driver and the
// mini-game players) and tests/m1-hearth.js (the Lemures bot, the rite player).
//   const env = await boot()                     // server on port 0 + WebKit
//   const h = await harness(env, 'iphone', { out, prefix })
//   await h.drive('morning-call', { picks })     // plays a quest to the end through the UI
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { saveKey } from '../src/game/game.js'
import { guideOff } from './guide-off.js'
// Loaded softly so the perf tour (tests/m1-perf.js) can also run on a pre-M1 checkout (main).
const { quests: registry } = await import('../quests/index.js').catch(() => ({ quests: {} }))
const { FW } = await import('../src/minigames/slice-games.js').catch(() => ({ FW: 1 }))

export const wait = (ms) => new Promise((r) => setTimeout(r, ms))
export const sizes = {
  iphone: { viewport: { width: 393, height: 659 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  desktop: { viewport: { width: 1280, height: 800 } },
}
// Console noise that is not a game error (network for the optional multiplayer socket, missing favicons).
export const benign = /Failed to load resource|WebSocket|favicon/

// The page picks its map by its address, not by ROME_MAP: without this a playtest run for the bigger city would play today's.
export function onMap(page) {
  if (process.env.ROME_MAP !== '2') return page
  const go = page.goto.bind(page)
  page.goto = (to, options) => {
    const at = new URL(to)
    if (!at.searchParams.has('map')) at.searchParams.set('map', '2')
    return go(at.href, options)
  }
  return page
}
export async function boot() {
  process.env.PORT = '0'
  process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
  const { webkit, devices } = await import('playwright')
  const { default: server } = await import('../server.js')
  if (!server.listening) await once(server, 'listening')
  const browser = await webkit.launch()
  const single = browser.newPage.bind(browser), room = browser.newContext.bind(browser)
  browser.newPage = async (o) => onMap(await single(o))
  browser.newContext = async (o) => {
    const ctx = await room(o), add = ctx.newPage.bind(ctx)
    ctx.newPage = async () => onMap(await add())
    return ctx
  }
  const url = 'http://127.0.0.1:' + server.address().port
  const close = async () => {
    await browser.close().catch(() => {})
    server.close()
  }
  return { webkit, devices, server, browser, url, close }
}

// The story date as the Quests page writes it (quests-view.js, .today), worked out from the save: nothing is opened for it.
export async function storyDate(s) {
  const { followed, recalled } = await import('../src/quests/quests-view.js'), { dateLabel } = await import('../src/game/calendar.js')
  const q = followed(s), rec = recalled(s, q)
  const { roman, english } = dateLabel(rec ? q.date : Math.max(s.calendar || 5, q?.date || 0))
  return roman + ' ' + english + ' · 49 BC' + (rec ? ' · recollection' : '')
}
// Expected fixed XP of a quest, as the registry pays it: rewards.xp + every step's xp/grant.xp
// (+ the chosen options' xp). Combat-paid XP (rival blows, the crew fight, the Lemures) is not in it.
export function questXp(id, picks = {}) {
  const q = registry[id]
  const out = {}
  const add = (xp) => {
    for (const [k, v] of Object.entries(xp || {})) out[k] = (out[k] || 0) + v
  }
  add(q.rewards?.xp)
  for (const st of q.steps) {
    add(st.xp)
    add(st.grant?.xp)
    if (st.options && picks[st.id]) add(st.options.find((o) => o.id === picks[st.id])?.xp)
  }
  return out
}
// Expected money (in asses, 16 to the denarius) a quest pays by itself: rewards.gold plus every
// step's grant (gold/asses), e.g. Aquila's two sesterces (8 asses) in The Morning Call.
export function questMoney(id) {
  const q = registry[id]
  let m = (q.rewards?.gold || 0) * 16
  for (const st of q.steps) m += (st.grant?.gold || 0) * 16 + (st.grant?.asses || 0)
  return m
}
export const tierDignitas = { none: 0, Tiro: 1, Miles: 2, Optio: 3, Centurio: 4, Legatus: 5 }
export const questDignitas = (id) => registry[id].rewards?.dignitas ?? tierDignitas[registry[id].tier] ?? 0

export async function harness(env, size, { out, prefix = size, page: given, context } = {}) {
  const phone = size === 'iphone'
  const opts = { ...(phone ? { ...env.devices['iPhone 13'], ...sizes.iphone } : sizes.desktop), ...(context || {}) }
  const page = given || (await env.browser.newPage(opts))
  await page.addInitScript(guideOff) // guide.js: no first-time cards in scripted play
  const errors = []
  const consoleErrors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && !benign.test(m.text()) && consoleErrors.push(m.text().slice(0, 300)))
  page.setDefaultTimeout(30000)
  let n = 0
  const shots = []
  const litters = []
  const shot = async (name, dir = out) => {
    await wait(300)
    const file = dir + '/' + (/^\d/.test(name) ? name : String(++n).padStart(2, '0') + '-' + name) + '-' + prefix + '.png'
    await page.screenshot({ path: file })
    shots.push(file)
    return file
  }
  const state = () => (page.url().startsWith('http') ? page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey) : Promise.resolve(null))
  const click = (sel) => (phone ? page.tap(sel) : page.click(sel))
  const press = async (sel) => {
    const el = page.locator(sel).first()
    await el.waitFor({ state: 'visible' })
    phone ? await el.tap() : await el.click()
  }
  const tapAt = (x, y) => (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y))
  // A hidden button with data-act, clicked: the game's own action router (used by tests/m1-*.js
  // for actions whose buttons are inside a scrolled panel).
  const act = (k) =>
    page.evaluate((k) => {
      const b = document.createElement('button')
      b.dataset.act = k
      b.hidden = true
      document.body.append(b)
      b.click()
      b.remove()
    }, k)
  const visible = (sel) =>
    page
      .locator(sel)
      .first()
      .isVisible()
      .catch(() => false)
  const strip = () => page.locator('#quest').textContent()
  const fasti = async () => storyDate(await state())
  const snap = () =>
    page.evaluate(() => {
      const c = document.querySelector('.mgCanvas')
      if (!c?.mg) return null
      const b = c.getBoundingClientRect()
      const st = JSON.parse(JSON.stringify(c.mg, (k, v) => (v === Infinity ? 1e9 : k === 'rand' || k === 'core' ? undefined : v)))
      return { st, regions: c.regions, box: { x: b.left, y: b.top, w: b.width, h: b.height, k: b.width / c.cssW } }
    })
  const centre = (s, id) => {
    const r = s.regions.find((r) => r.id === id)
    if (!r) throw new Error('no region ' + id + ' in ' + s.regions.map((r) => r.id).join(','))
    return [s.box.x + (r.x + r.w / 2) * s.box.k, s.box.y + (r.y + r.h / 2) * s.box.k]
  }
  // A region may vanish between the snapshot and the tap (the game moved on): skip, the loop re-reads.
  const tap = async (s, id) => {
    const s2 = (await snap()) || s
    if (!s2.regions.some((r) => r.id === id)) return wait(100)
    return tapAt(...centre(s2, id))
  }
  const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  // The Go arrow's target: the bearing chip and the walk target the game would follow.
  const goTarget = () =>
    page.evaluate(() => {
      const b = document.querySelector('#bearing')
      const a = document.querySelector('#advance')
      return { bearing: b && !b.hidden ? b.textContent.trim() : '', go: !!a && !a.hidden && !a.disabled }
    })

  // ---- mini-game players (the way tests/m1-games.js, m1-ink.js and m1-hearth.js play them) ----
  const games = {
    async salutatio() {
      for (let k = 0; k < 60; k++) {
        const s = await snap()
        if (!s || s.st.status !== 'play') return
        if (s.st.phase === 'self') await tap(s, 'option ' + s.st.options.findIndex((o) => o.ok))
        else {
          await tap(s, 'caller ' + s.st.sel)
          await tap(s, 'group ' + s.st.callers[s.st.sel].group)
        }
        await wait(120)
      }
    },
    async copy() {
      let s = await snap()
      if (s.st.odd >= 0) await tap(s, 'line ' + s.st.odd)
      // Each line is traced a word or two at a time (tests/m1-ink.js): one drag per pass.
      for (let pass = 0; pass < 40; pass++) {
        s = await snap()
        if (!s || s.st.status !== 'play') break
        if (phone)
          await page.evaluate(async () => {
            const c = document.querySelector('.mgCanvas'),
              st = c?.mg
            if (!st) return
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
          s = await snap()
          if (!s || s.st.status !== 'play') break
          const a = s.regions.find((r) => r.id === 'trace'),
            P = (p) => [s.box.x + (a.ox + p.x * a.k) * s.box.k, s.box.y + (a.oy + p.y * a.k) * s.box.k]
          const pts = s.st.path.pts
          await page.mouse.move(...P(pts[0]))
          await page.mouse.down()
          for (let j = 1; j < pts.length; j += 2) await page.mouse.move(...P(pts[j]))
          await page.mouse.move(...P(pts[pts.length - 1]))
          await page.mouse.up()
        }
        await wait(150)
      }
    },
    async posting() {
      for (let k = 0; k < 900; k++) {
        const s = await snap()
        if (!s) return
        const st = s.st
        if (st.status !== 'play') return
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
      for (let k = 0; k < 1200; k++) {
        const s = await snap()
        if (!s) return
        const st = s.st
        if (st.status !== 'play') return
        if (st.dark > 0) {
          await wait(300)
          continue
        }
        if (st.phase === 'check') {
          await tap(s, 'line ' + st.lines.findIndex((l) => l.entered !== l.ledger && !l.found))
          await wait(200)
          continue
        }
        if (st.phase === 'ledger') {
          await tap(s, 'line ' + st.lines.findIndex((l) => l.entered == null))
          continue
        }
        const l = st.lines[st.open]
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
    // The sacred chickens (F3 order, tests/m1-hearth.js): the naming puzzle first (read the
    // evidence, name Zoilus and the right-hand coop, accuse: the game closes). Since the M2 (W7)
    // puzzle audit the feeding is a cutscene (the driver skips it); the 'feed' branch stays for
    // the stand-alone 'birds-feed' game.
    async chickens() {
      let s = await snap()
      if (s && s.regions.some((r) => r.id === 'accuse')) {
        for (let k = 0; k < 2; k++) await tap(s, 'next')
        s = await snap()
        await tap(s, 'who rival')
        await tap(s, 'coop r')
        await tap(s, 'accuse')
        await wait(800)
      }
      for (let k = 0; k < 400; k++) {
        s = await snap()
        if (!s || s.st.status !== 'play') break
        if (s.st.phase === 'feed' && !s.st.piles.some((p) => p.left > 0)) {
          const y = s.regions[0],
            hungry = s.st.hens.filter((h) => h.hungry).length ? s.st.hens.filter((h) => h.hungry) : s.st.hens,
            c = hungry.reduce((a, h) => ({ x: a.x + h.x / hungry.length, y: a.y + h.y / hungry.length }), { x: 0, y: 0 })
          await tapAt(s.box.x + ((c.x + 0.04) / FW) * y.w * s.box.k, s.box.y + c.y * y.h * s.box.k)
        }
        await wait(250)
      }
    },
    // The Lemuria rite, on the beat: touch on the three action regions (phone), keys A/S/D (desktop).
    async rite() {
      const status = await page.evaluate(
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
          const until = performance.now() + 120000
          while (st.status === 'play' && performance.now() < until) {
            await new Promise(requestAnimationFrame)
            const t = st.t * 1000
            for (const a of ['bean', 'bronze']) if (st.down[a]) release(a)
            // The untimed in-order rite (Lemuria hotfix): press the next action, release, repeat. Waiting
            // for each beat's old time window stalled for good when a slow frame skipped a window.
            if (st.free) {
              if (st.down.words) release('words')
              const n = st.core.beats.find((b) => b.state === 'due')
              if (n) press(n.action)
              await new Promise(requestAnimationFrame)
              continue
            }
            for (const n of st.core.beats) {
              if (n.state === 'due' && t >= n.t - 40 && t <= n.t + 120) press(n.action)
              if (n.state === 'holding' && t >= n.t + n.hold * 0.8) release('words')
            }
          }
          return st.status
        },
        { keys: !phone },
      )
      assert.equal(status, 'won', 'the rite is won')
    },
  }

  // ---- the generic driver: read the screen, do the obvious next thing, until the quest is done ----
  // until: a step to stop at. hooks.step(stepId, tag) is called once per step the first time it is seen (screenshots, checks);
  // hooks.boss(id) plays a boss step (the Lemures); picks names the choice per choose step.
  async function drive(id, { picks = {}, hooks = {}, limit = 500, stepMs = 0, until = '' } = {}) {
    const steps = registry[id].steps
    const seen = new Set()
    const timing = {}
    let windups = 0
    let stepAt = null,
      stepT0 = Date.now()
    for (let k = 0; k < limit; k++) {
      const s = await state()
      if (s.quests?.[id]?.done) break
      const step = steps[s.quests?.[id]?.at ?? 0]
      if (until && step.id === until) return { timing, windups } // a run in parts stops here
      // Fail fast (stepMs): one step that does not move on in time is a stuck run, not a slow one.
      if (step.id !== stepAt) (stepAt = step.id), (stepT0 = Date.now())
      else if (stepMs && Date.now() - stepT0 > stepMs) throw new Error(size + ': ' + id + ' stuck at step ' + step.id + ' for ' + Math.round((Date.now() - stepT0) / 1000) + ' s')
      if (!seen.has(step.id)) {
        seen.add(step.id)
        await hooks.step?.(step.id, step)
      }
      if (await visible('#questCard:not([hidden]) button')) {
        await click('#questCard button')
        await wait(300)
        continue
      }
      // Quest fights in the street (arena.js, 20 Dec): a careful bot walks out of telegraphs (tests/arena-bot.js).
      if (await page.evaluate(() => !!window.__arena?.state)) {
        const r = await arenaPlay(page)
        windups += (r.steps || 0) + (r.stats?.booms || 0)
        continue
      }
      if (await visible('#inkFight')) {
        // The fight takes input (F3): Duck Ursus's 1.3 s wind-up, Strike while he is open.
        if (await page.locator('#inkFight .fight').count()) {
          const phase = await page.locator('#inkFight article').getAttribute('data-phase').catch(() => null)
          if (phase === 'windup') windups++
          await click('#inkFight [data-ink="' + (phase === 'windup' ? 'duck' : 'strike') + '"]').catch(() => {})
          await wait(90)
          continue
        }
        const b = page.locator('#inkFight [data-ink="next"], #inkFight [data-ink="won"], #inkFight [data-ink="fight"]')
        if (await b.count()) await b.first().click()
        else if ((await page.locator('#inkFight [data-ink="lost"]').count()) && (await page.locator('#inkFight .fight').count()) === 0)
          await page.locator('#inkFight [data-ink="lost"]').click()
        await wait(phone ? 400 : 300)
        continue
      }
      if (step.type === 'boss' && hooks.boss && (await page.evaluate(() => !!window.__lemures?.active))) {
        await hooks.boss(step)
        continue
      }
      const mg = await snap()
      if (mg && mg.st.status === 'play') {
        const g0 = Date.now()
        await hooks.game?.(mg.st.id, step)
        await games[mg.st.id]()
        timing[mg.st.id] = (timing[mg.st.id] || 0) + (Date.now() - g0)
        await wait(1500)
        continue
      }
      const choose = page.locator('[data-act^="m1 choose ' + id + ':' + (picks[step.id] || '') + '"]:visible')
      if (await choose.count()) {
        await hooks.choice?.(step.id, step)
        await choose.first().click()
        await wait(400)
        continue
      }
      if (await visible('#skipLine:not([disabled])')) {
        await click('#skipLine')
        await wait(200)
        continue
      }
      // A long Go (> 400 m) offers a hired litter (F3): the phone hires, the desktop walks.
      const litter = page.locator('[data-act="m1 ' + (phone ? 'litter' : 'walk') + ' ' + id + '"]:visible')
      if (await litter.count()) {
        const m0 = await state()
        await litter.first().click()
        await wait(phone ? 1500 : 400)
        const m1 = await state()
        litters.push({ quest: id, step: step.id, choice: phone ? 'litter' : 'walk', cost: m0.gold * 16 + (m0.asses || 0) - (m1.gold * 16 + (m1.asses || 0)) })
        continue
      }
      const next = page.locator('[data-act="m1 next ' + id + '"]:visible, [data-act="m1 run ' + id + '"]:visible')
      if (await next.count()) {
        await next.first().click()
        await wait(400)
        continue
      }
      // Nothing on screen for this step: close any panel and follow Go (walking is the game's own travel).
      if (await visible('#film:not([hidden]) button')) await click('#film button').catch(() => {})
      await act('close')
      await go(page).catch(() => {})
      await wait(2500)
    }
    const s = await state()
    if (!s.quests?.[id]?.done)
      console.log(
        size + ' drive stuck: ',
        JSON.stringify({ focus: s.focus, track: s.track, errand: s.errand, intro: s.intro, q: s.quests?.[id], parked: s.parked }),
        JSON.stringify(
          await page.evaluate(() => ({
            me: window.__arena?.me?.(),
            card: document.querySelector('#questCard:not([hidden])')?.textContent?.slice(0, 120),
            note: document.querySelector('#toast, .toast, #notify')?.textContent?.slice(0, 120),
            body: document.body.className,
            buttons: [...document.querySelectorAll('button:not([hidden])')].filter((b) => b.offsetParent).map((b) => b.dataset.act || b.id || b.textContent.trim().slice(0, 20)).slice(0, 30),
          })),
        ),
      )
    assert.ok(s.quests?.[id]?.done, size + ': ' + id + ' finished (at ' + s.quests?.[id]?.at + ', ' + steps[s.quests?.[id]?.at]?.id + ')')
    if (windups) timing.windups = windups
    return timing
  }
  // The completion cards (Commentarii page, then the hook), read with a screenshot callback.
  async function closeCards(each) {
    // Only the finished quest's own cards (.page, .hook): the next quest's title card is left for its beat,
    // and so is the end-of-opening card ('page end', F3), whose buttons choose what to follow.
    for (let i = 0; i < 4 && (await visible('#questCard.page:not(.end):not([hidden]) button, #questCard.hook:not([hidden]) button')); i++) {
      await each?.(i)
      await click('#questCard button')
      await wait(400)
    }
  }
  // Write a save and reload (the page can't save over it before the reload). Used only by tests
  // that start from a fixture, never mid-run in the slice.
  async function seed(src) {
    await page.evaluate(
      ([k, f]) => {
        const s = new Function('s', f)(JSON.parse(localStorage.getItem(k)))
        localStorage.setItem(k, JSON.stringify(s))
        Storage.prototype.setItem = () => {}
      },
      [saveKey, src],
    )
    await page.reload()
    await page.waitForSelector('#begin')
    await click('#begin')
    await wait(1200)
  }
  return {
    page,
    phone,
    size,
    errors,
    consoleErrors,
    shots,
    shot,
    state,
    click,
    press,
    tapAt,
    act,
    visible,
    strip,
    fasti,
    snap,
    tap,
    goTarget,
    games,
    drive,
    closeCards,
    seed,
    litters,
  }
}

// The Lemures bot (tests/lemures-solo.js, tests/m1-hearth.js): runs inside the page, so its rhythm
// does not depend on round trips. Plays the rite on the beat with real pointer events on the three
// buttons, dodges the grab rings with the touch joystick, taps the chief, eats once when hurt.
export function lemuresBot(opts = {}) {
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
    // The Ready card (the fight's intro) holds the clock until it is tapped (F3).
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
    const eat = root.querySelector('.lm-eat')
    if (!eat.hidden) log.eatSeen = true
    if (opts.eat && log.ate < (opts.eat === true ? 1 : opts.eat) && !eat.hidden && !eat.disabled && st.you.hp <= st.you.max - 6) {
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

// Frame JS (every requestAnimationFrame callback, timed) and frame intervals; install with
// page.addInitScript(frameTimer) before the game loads, then measure(page, ms).
export function frameTimer() {
  window.__cpu = []
  const raf = window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame = (cb) =>
    raf((t) => {
      const t0 = performance.now()
      cb(t)
      if (window.__cpu.length < 5000) window.__cpu.push(performance.now() - t0)
    })
}
export function measure(page, ms) {
  return page.evaluate(async (ms) => {
    const d = []
    window.__cpu.length = 0
    let last = performance.now()
    await new Promise((res) => {
      const end = last + ms
      function f(t) {
        d.push(t - last)
        last = t
        if (t < end) requestAnimationFrame(f)
        else res()
      }
      requestAnimationFrame(f)
    })
    d.sort((a, b) => a - b)
    const cpu = window.__cpu.slice().sort((a, b) => a - b)
    const info = window.__t?.view?.renderer?.info?.render || null
    return {
      median: +d[Math.floor(d.length / 2)].toFixed(1),
      p95: +d[Math.floor(d.length * 0.95)].toFixed(1),
      frames: d.length,
      cpu: +cpu[Math.floor(cpu.length / 2)].toFixed(2),
      cpu95: +cpu[Math.floor(cpu.length * 0.95)].toFixed(2),
      calls: info?.calls ?? null,
      triangles: info?.triangles ?? null,
    }
  }, ms)
}
