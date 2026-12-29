// Lucius walks through every gate of the forums, out and in, and the lens may never come close to him: a wall or a roof
// between them fades instead. The camera follows as a player leaves it (it is not turned). WebKit at iPhone size.
//   node tests/forum-lens.js <outdir> [caesarforum,forumaugustus,nerva,peace]        ... [forums] swing: he stands under the
// colonnades (OPEN=1: out in the open) instead, and a finger drags the view all the way round, up and down.
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
process.env.ROME_MAP = '2'
const NEAREST = 4.4 // metres from the lens to his head: nearer than this he fills over a third of a phone held upright
const out = resolve(process.argv[2]), ids = (process.argv[3] || 'caesarforum,forumaugustus,nerva,peace,forumtrajan').split(',')
const { fresh, saveKey } = await import('../src/game/game.js')
const { PLAN } = await import('../src/city/city-plan.js')
const { walkable } = await import('../src/city/world.js')
const { great, greats, within, without } = await import('../src/landmarks/great.js')
const swing = process.argv[4] === 'swing', JUMP = 5 // metres from one frame to the next
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
await mkdir(out, { recursive: true })
const ground = (x, z) => { for (let r = 0; r < 5; r++) for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8, q = { x: Math.round(x + r * Math.sin(a)), z: Math.round(z + r * Math.cos(a)) }; if (walkable(q.x, q.z)) return q } }
const browser = await webkit.launch(), errors = []
let bad = 0, walks = 0
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 1 })
  page.on('pageerror', (e) => (errors.push(e.message), console.log('PAGE ERROR', e.message)))
  const s = fresh()
  Object.assign(s, { tips: 31, graduate: true, calendar: 7, denarii: 500 })
  delete s.intro
  await page.route('**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get view(){return view},get path(){return path}}' })
  })
  await page.addInitScript(([k, s]) => { localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true })) }, [saveKey, s])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11&map=2')
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  await page.tap('#begin')
  await page.waitForTimeout(5000)
  await page.evaluate(() => {
    const r = window.__t.view.renderer, draw = r.render
    window.__far = []
    r.render = function (scene, camera) {
      if (camera.isPerspectiveCamera && !this.getRenderTarget()) {
        const { p } = window.__t, e = camera.matrixWorld.elements, l = window.__t.view.lens
        window.__far.push([Math.hypot(e[12] - p.x, e[14] - p.z), e[13], +p.x.toFixed(1), +p.z.toFixed(1), l.minGhost ?? 1])
      }
      return draw.apply(this, arguments)
    }
  })
  if (swing) for (const id of ids) {
    // Places under a roof, well apart from each other.
    const o = great[id], under = []
    for (let u = -o.w / 2; u < o.w / 2; u++) for (let v = -o.d / 2; v < o.d / 2; v++) {
      const q = without(o, u, v), x = Math.round(q.x), z = Math.round(q.z)
      if (walkable(x, z) && o.room(u, v) && (process.env.OPEN ? o.ceiling(u, v) > 20 : o.ceiling(u, v) < 12) && under.every((k) => Math.hypot(k.x - x, k.z - z) > 24)) under.push({ x, z })
    }
    for (const q of under.slice(0, 4)) {
      walks++
      await page.evaluate((q) => { const t = window.__t; t.travel(null); Object.assign(t.p, q); globalThis.__cam(0.785, 0.3, 20) }, q)
      await page.waitForTimeout(1500)
      const r = await page.evaluate(async (base) => {
        const el = document.querySelector('#world'), wait = (ms) => new Promise((d) => setTimeout(d, ms)), { view, p } = window.__t
        el.setPointerCapture = () => {} // (a made-up finger cannot be captured)
        const from = view.yaw, was = [p.x, p.z]
        window.__far.length = 0
        // Four strokes to the left, each a little over a quarter turn, the finger wandering up and down as it goes.
        for (let k = 0; k < 4; k++) {
          const send = (type, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: 9, pointerType: 'touch', isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true, clientX: x, clientY: y }))
          send('pointerdown', 340, 330)
          for (let i = 1; i <= 36; i++) (send('pointermove', 340 - i * 8, 330 + [70, -90, 90, -70][k] * Math.sin((i / 36) * Math.PI)), await wait(28))
          send('pointerup', 52, 330)
          await wait(350)
        }
        const l = window.__far.map(([d, y, x, z, g]) => [Math.hypot(d, y - base), g])
        return { turned: Math.abs(view.yaw - from), moved: Math.hypot(p.x - was[0], p.z - was[1]), near: Math.min(...l.map((q) => q[0])), jump: Math.max(...l.slice(1).map((q, i) => Math.abs(q[0] - l[i][0]))), jumps: l.slice(1).filter((q, i) => Math.abs(q[0] - l[i][0]) > 2).length, close: l.filter((q) => q[0] < 4.4).length, of: l.length, ghost: Math.min(...l.map((q) => q[1])) }
      }, 1.6)
      const ok = r.near >= NEAREST && r.turned > 5 && r.jump < JUMP
      if (!ok) bad++
      await page.screenshot({ path: `${out}/swing-${id}-${q.x}_${q.z}.jpg`, type: 'jpeg', quality: 70 })
      console.log(ok ? 'good' : 'BAD ', id, JSON.stringify(q), 'turned', r.turned.toFixed(1), 'rad, he moved', r.moved.toFixed(1), 'm | nearest', r.near.toFixed(1), '| biggest jump between two frames', r.jump.toFixed(1), 'm, over 2 m', r.jumps, 'times | close in', r.close, 'of', r.of, '| faded to', r.ghost.toFixed(2))
    }
  }
  else for (const id of ids) for (const [i, [x, z, yaw]] of PLAN.landmarks.find((l) => l.id === id).ways.entries()) {
    const a = ground(x + 11 * Math.sin(yaw), z + 11 * Math.cos(yaw)), b = ground(x - 11 * Math.sin(yaw), z - 11 * Math.cos(yaw))
    if (!a || !b) { console.log('none ', id, i, 'no ground'); continue }
    for (const [name, from, to] of [['in', a, b], ['out', b, a]]) {
      walks++
      await page.evaluate(([q, y]) => { const t = window.__t; t.travel(null); Object.assign(t.p, q); globalThis.__cam(y, 0.3, 20) }, [from, Math.atan2(from.x - to.x, from.z - to.z)])
      await page.waitForTimeout(1500)
      await page.evaluate((q) => ((window.__far.length = 0), window.__t.travel(q)), to)
      let shown = 0
      for (let n = 0; n < 40; n++) {
        await page.waitForTimeout(250)
        const { left, at } = await page.evaluate(() => { const { path, p } = window.__t; return { left: path.length, at: [p.x, p.z] } })
        if (!shown && Math.hypot(at[0] - x, at[1] - z) < 3) (shown = 1, await page.screenshot({ path: `${out}/${id}-${i}-${name}.jpg`, type: 'jpeg', quality: 70 }))
        if (!left) break
      }
      const r = await page.evaluate((base) => { const l = window.__far.map(([d, y, x, z, g]) => [Math.hypot(d, y - base), x, z, g]); return { near: l.reduce((m, q) => (q[0] < m[0] ? q : m), [99]), close: l.filter((q) => q[0] < 4.4).length, of: l.length, ghost: Math.min(...l.map((q) => q[3])) } }, 1.6)
      const hall = greats.some((o) => !o.set && !o.arch && Math.abs(within(o, ...r.near.slice(1, 3))[0]) < o.w / 2 && Math.abs(within(o, ...r.near.slice(1, 3))[1] - o.mid) < o.d / 2) // (in a hall that is no forum the lens may come closer)
      const ok = r.near[0] >= NEAREST || hall
      if (!ok) (bad++, await page.screenshot({ path: `${out}/${id}-${i}-${name}-end.jpg`, type: 'jpeg', quality: 70 }))
      // A few steps out from under the roof he stops. The lens must have come in after him: no wall or roof as a veil over the picture.
      if (name === 'in') {
        // (The nearest place that has open sky for three metres all round, and two metres clear of any wall or column.)
        const o = great[id], sky = (u, v) => o.room(u, v) && o.ceiling(u, v) > 20, spots = []
        for (let u = -o.w / 2; u < o.w / 2; u++) for (let v = -o.d / 2; v < o.d / 2; v++) if ([0, 1, 2, 3, 4, 5, 6, 7].every((k) => sky(u + 3 * Math.cos(k * 0.785), v + 3 * Math.sin(k * 0.785)))) { const q = without(o, u, v), s = { x: Math.round(q.x), z: Math.round(q.z) }; if ([[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].every(([a, b]) => walkable(s.x + a, s.z + b))) spots.push(s) }
        const stop = spots.filter((q) => Math.hypot(q.x - x, q.z - z) > 6).sort((m, n) => Math.hypot(m.x - x, m.z - z) - Math.hypot(n.x - x, n.z - z))[0]
        if (stop) {
          await page.evaluate(([q, y]) => { const t = window.__t; t.travel(null); Object.assign(t.p, q); globalThis.__cam(y, 0.3, 20) }, [from, Math.atan2(from.x - to.x, from.z - to.z)])
          await page.waitForTimeout(1500)
          await page.evaluate((q) => window.__t.travel(q), stop)
          for (let n = 0; n < 60 && (await page.evaluate(() => window.__t.path.length)) + (n < 2); n++) await page.waitForTimeout(250)
          await page.waitForTimeout(2500)
          const { at, veil } = await page.evaluate(() => { const l = window.__t.view.faded().filter((o) => o.h > 6); return { at: [window.__t.p.x, window.__t.p.z], veil: Math.min(1, ...l.map((o) => o.ghost)) } })
          await page.screenshot({ path: `${out}/${id}-${i}-stops.jpg`, type: 'jpeg', quality: 70 })
          walks++
          if (veil < 0.99) bad++
          console.log(veil < 0.99 ? 'BAD ' : 'good', id, i, 'stops inside at', at.map(Math.round).join(), 'the faintest thing is at', veil.toFixed(2))
        }
      }
      console.log(ok ? 'good' : 'BAD ', id, i, name, JSON.stringify(from), '->', JSON.stringify(to), 'nearest', r.near[0].toFixed(1), 'at', r.near.slice(1, 3).join(), '| close in', r.close, 'of', r.of, 'frames | faded to', r.ghost.toFixed(2))
    }
  }
} finally {
  await browser.close()
  server.close()
}
console.log('done', walks, 'walks, bad', bad, 'errors', errors.length)
process.exit(bad || errors.length ? 1 : 0)
