// M1 slice mini-games in the browser: each game is mounted on the dev-only
// bench page (mg-dev.html?mg=<id>) served by server.js, and played to a win
// with scripted taps at iPhone size (393x659 @2x, WebKit, touch) and at
// desktop size (1280x800, WebKit, mouse and keys). Checks tap targets are at
// least 44 px, no canvas text is under 12 px, the game fits the screen and the
// page has no errors. Screenshots go to OUT (default .playtest/m1-games).
// ONLY=copy,rite runs some games; SIZE=iphone or desktop runs one size.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { lit, FW } from '../src/minigames/slice-games.js'
import { guideOff } from './guide-off.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || '.playtest/m1-games'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const only = process.env.ONLY?.split(',')
const ids = ['salutatio', 'copy', 'posting', 'count', 'chickens', 'rite'].filter((id) => !only || only.includes(id))
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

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

// Scripted players: they read the state the way a player reads the screen,
// then tap. `tap(id)` taps the centre of a hit region; `at(x, y)` taps canvas px.
const players = {
  async salutatio({ page, tap, shot }) {
    for (let k = 0; k < 40; k++) {
      const s = await snap(page)
      if (s.st.status !== 'play') return
      if (s.st.phase === 'self') {
        await shot('self')
        await tap(s, 'option ' + s.st.options.findIndex((o) => o.ok))
      } else {
        await tap(s, 'caller ' + s.st.sel)
        if (k === 2) await shot('mid')
        await tap(s, 'group ' + s.st.callers[s.st.sel].group)
      }
      await wait(120)
    }
  },
  async copy({ page, tap, phone, shot }) {
    let s = await snap(page)
    await tap(s, 'line ' + s.st.odd)
    // Each line is traced a word or two at a time: one drag per pass.
    for (let pass = 0; pass < 40; pass++) {
      s = await snap(page)
      if (s.st.status !== 'play') break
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
            j = Math.max(j, st.at) + 1 // about a finger-width ahead of the ink
          }
          ptr('pointerup', 0, 0)
        })
      else {
        // A real mouse drag, point by point.
        s = await snap(page)
        const a = s.regions.find((r) => r.id === 'trace'),
          P = (p) => [s.box.x + (a.ox + p.x * a.k) * s.box.k, s.box.y + (a.oy + p.y * a.k) * s.box.k]
        const pts = s.st.path.pts
        await page.mouse.move(...P(pts[0]))
        await page.mouse.down()
        for (let j = 1; j < pts.length; j += 2) await page.mouse.move(...P(pts[j]))
        await page.mouse.move(...P(pts[pts.length - 1]))
        await page.mouse.up()
      }
      if (line === 1 && s.st.chunk === 0) await shot('mid')
      await wait(150)
    }
  },
  async posting({ page, tap, shot }) {
    for (let k = 0; k < 600; k++) {
      const s = await snap(page),
        st = s.st
      if (st.status !== 'play') return
      if (k === 40) await shot('mid')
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
          const i = st.boards.indexOf(st.boards.find((b) => b.name === torn.name))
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
  async count({ page, tap, shot }) {
    let shots = 0
    for (let k = 0; k < 500; k++) {
      const s = await snap(page),
        st = s.st
      if (st.status !== 'play') return
      if (st.dark > 0) {
        await wait(300)
        continue
      }
      if (st.phase === 'check') {
        await shot('check')
        await tap(s, 'line ' + st.lines.findIndex((l) => l.entered !== l.ledger))
        continue
      }
      if (st.phase === 'ledger') {
        await tap(s, 'line ' + st.lines.findIndex((l) => l.entered == null))
        continue
      }
      const l = st.lines[st.open]
      if (!shots++) {
        // Let the lamp burn low once, to see the dark close in.
        await tap(s, 'item 0')
        await page.waitForFunction(() => document.querySelector('.mgCanvas').mg.light < 0.5, null, { timeout: 20000 })
        await shot('dim')
        continue
      }
      if (st.light < 0.45) {
        await tap(s, 'trim')
        continue
      }
      const j = l.items.findIndex((it, j) => !it.on && lit(st, it, j))
      if (j >= 0) await tap(s, 'item ' + j)
      else if (l.items.some((it) => !it.on)) await tap(s, 'trim')
      else await tap(s, 'enter')
    }
  },
  async chickens({ page, tap, at, shot }) {
    let s = await snap(page)
    for (let k = 0; k < 4; k++) await tap(s, 'next')
    await shot('card')
    await tap(s, 'who ' + s.st.answer.feeder)
    await tap(s, 'coop ' + s.st.answer.coop)
    await tap(s, 'accuse')
    for (let k = 0; k < 200; k++) {
      s = await snap(page)
      if (s.st.status !== 'play') return
      if (k === 1) await shot('feed')
      if (!s.st.piles.some((p) => p.left > 0)) {
        // By the hungry white hens, as the tip says (they come out of the cage on the right).
        const y = s.regions[0],
          hungry = s.st.hens.filter((h) => h.hungry),
          c = hungry.reduce((a, h) => ({ x: a.x + h.x / hungry.length, y: a.y + h.y / hungry.length }), { x: 0, y: 0 })
        await at(s, ((c.x + 0.04) / FW) * y.w, c.y * y.h)
      }
      await wait(250)
    }
  },
  async rite({ page, phone, shot }) {
    const done = page.evaluate(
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
        const key = (type, a) =>
          document.body.dispatchEvent(new KeyboardEvent(type, { key: { bean: 'a', bronze: 's', words: 'd' }[a], bubbles: true, cancelable: true }))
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
    await wait(9000)
    await shot('mid')
    await done
  },
}

async function run(name, context, phone) {
  const browser = await webkit.launch()
  const page = await browser.newPage(context)
  await page.addInitScript(guideOff) // guide.js: tests/guide.js covers the cards and hints
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(30000)
  // Record the smallest font any canvas text is drawn in.
  await page.addInitScript(() => {
    window.minFont = Infinity
    const fill = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (s, ...rest) {
      const px = +(/([\d.]+)px/.exec(this.font)?.[1] || 99)
      if (String(s).trim() && px < window.minFont) window.minFont = px
      return fill.call(this, s, ...rest)
    }
  })
  const results = []
  for (const id of ids) {
    const shot = (n) => page.screenshot({ path: out + '/' + name + '-' + id + '-' + n + '.png', scale: 'css' })
    const tap = async (s, rid) => {
      const [x, y] = centre(s, rid)
      phone ? await page.touchscreen.tap(x, y) : await page.mouse.click(x, y)
      await wait(60)
    }
    const at = async (s, x, y) => {
      const p = [s.box.x + x * s.box.k, s.box.y + y * s.box.k]
      phone ? await page.touchscreen.tap(...p) : await page.mouse.click(...p)
    }
    await page.goto(url + '/mg-dev.html?mg=' + id + '&seed=1&level=1')
    await page.waitForSelector('.mgCanvas')
    await page.evaluate(() => document.fonts.ready)
    await wait(400)
    await shot('start')
    // Layout checks: tap targets, fit on screen.
    const s = await snap(page)
    for (const r of s.regions) {
      if (['field', 'trace', 'pile', 'card', 'yard', 'detail', 'title'].includes(r.id)) continue
      assert.ok(r.w * s.box.k >= 44 && r.h * s.box.k >= 44, name + ' ' + id + ' ' + r.id + ' is ' + r.w.toFixed(0) + 'x' + r.h.toFixed(0))
    }
    const vh = await page.evaluate(() => innerHeight)
    const note = await page.locator('.mgNote').boundingBox()
    assert.ok(note.y + note.height <= vh + 1, name + ' ' + id + ': the game fits the screen (' + (note.y + note.height) + ' > ' + vh + ')')
    const t0 = Date.now()
    await players[id]({ page, tap, at, phone, shot })
    await page.waitForFunction(() => window.mgResult, null, { timeout: 60000 })
    const res = await page.evaluate(() => window.mgResult)
    await shot('end')
    assert.equal(res.won, true, name + ' ' + id + ' ' + JSON.stringify(res))
    const minFont = await page.evaluate(() => window.minFont)
    assert.ok(minFont >= 12, name + ' ' + id + ' draws text at ' + minFont + 'px')
    results.push(id + ' ' + ((Date.now() - t0) / 1000).toFixed(0) + 's q' + res.quality)
  }
  // Reduced motion: the rite's notes stand still.
  if (phone && ids.includes('rite')) {
    await page.goto(url + '/mg-dev.html?mg=rite&seed=2&still')
    await page.waitForSelector('.mgCanvas')
    await wait(2600)
    await page.screenshot({ path: out + '/' + name + '-rite-still.png', scale: 'css' })
  }
  assert.deepEqual(errors, [], name + ' page errors')
  console.log(name, 'won:', results.join(', '))
  await browser.close()
}

try {
  if (process.env.SIZE !== 'desktop')
    await run('iphone', { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 }, true)
  if (process.env.SIZE !== 'iphone') await run('desktop', { viewport: { width: 1280, height: 800 } }, false)
} finally {
  server.close()
}
console.log('M1 games passed; screenshots in ' + out)
