// A real fight in the Colosseum of the bigger city, at iPhone size in WebKit: in the middle of the sand and at the mouth
// of the south passage, by day and at dusk. The careful bot (arena-bot.js) must win, and walk out by the gate afterwards.
// Reports the longest frame, and how often something solid was before the lens or between it and him.
// `covered`: in how many of the looks an opponent stood so that he hid more than half of Lucius from the lens.
//   ROME_MAP=2 node tests/great-fight.js <outdir> [day,dusk] [middle,mouth] [fight]     ROME_MAP=1: today's arena, middle only
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const now = process.env.ROME_MAP === '1' // today's city
if (!now) process.env.ROME_MAP = '2'
const out = resolve(process.argv[2]), lights = (process.argv[3] || 'day,dusk').split(','), where = now ? ['middle'] : (process.argv[4] || 'middle,mouth').split(','), fight = process.argv[5] || 'crew'
const { fresh, saveKey } = await import('../src/game/game.js')
const { xpFor } = await import('../src/player/xp.js')
const { great, without, within } = await import('../src/landmarks/great.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { arenaPlay } = await import('./arena-bot.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
await mkdir(out, { recursive: true })
const o = now ? { id: 'colosseum', x: 276, z: 99, c: Math.cos(-0.2793), s: Math.sin(-0.2793), arrive: [0, 20] } : great.colosseum, SPOTS = { middle: [0, 3], mouth: [0, 19.6] }, whole = (u, v) => { const p = without(o, u, v); return { x: Math.round(p.x), z: Math.round(p.z) } }
const browser = await webkit.launch()
let bad = 0
try {
  for (const light of lights) for (const spot of where) {
    const page = await (await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })).newPage()
    page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message)))
    await page.route('**/main.js*', async (r) => {
      const res = await r.fetch()
      await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,travel,get view(){return view}}' })
    })
    const s = fresh()
    Object.assign(s, { tips: 31, graduate: true, calendar: 7, denarii: 500, ...whole(...SPOTS[spot]) })
    s.xp.Brawling = xpFor(13)
    s.bag.bread = 4
    delete s.intro
    await page.addInitScript(([k, s]) => (localStorage.setItem(k, JSON.stringify(s)), localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))), [saveKey, now ? s : saveFile(s)])
    await page.goto('http://127.0.0.1:' + server.address().port + '/?hour=11' + (now ? '' : '&map=2'))
    await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
    await page.click('#begin')
    await page.waitForTimeout(6000)
    await page.evaluate((l) => window.__t.view.light(l), light)
    await page.waitForTimeout(2000)
    await page.evaluate(async (id) => {
      const T = await import('three'), { elevation } = await import('/geography.js'), r = window.__t.view.renderer, draw = r.render, W = (window.__watch = { frames: [], looks: 0, solid: [], hidden: 0, covered: 0, share: 0 })
      let seen = null, last = performance.now(), looked = false, ray = new T.Raycaster()
      r.render = function (scene, camera) { if (camera.isPerspectiveCamera && !this.getRenderTarget()) seen = { scene, camera }; return draw.apply(this, arguments) }
      // Four times a second, seven rays into the building; the frame after one is not counted.
      setInterval(() => {
        if (!seen || !window.__arena.state) return
        looked = true
        W.looks++
        const { scene, camera } = seen, eye = camera.getWorldPosition(new T.Vector3()), p = window.__t.p, list = []
        scene.traverseVisible((m) => { if (m.isMesh && !m.isInstancedMesh && m.name === id && !m.material.transparent) list.push(m) })
        const sides = list.map((m) => m.material.side)
        for (const m of list) m.material.side = 2
        const d = [[0, 0], [-0.8, 0], [0.8, 0], [0, 0.8], [0, -0.8], [-0.8, 0.8], [0.8, 0.8]].filter((a) => { ray.setFromCamera(new T.Vector2(...a), camera); ray.near = 0; ray.far = 0.8; return ray.intersectObjects(list, false).length }).length
        if (d >= 2) W.solid.push([+p.x.toFixed(1), +p.z.toFixed(1), d])
        // Him and each opponent as upright boxes on the screen: how much of his lies behind one of theirs.
        const box = (q) => {
          const y = elevation(q.x, q.z), a = new T.Vector3(q.x, y, q.z).project(camera), b = new T.Vector3(q.x, y + 1.9, q.z).project(camera), h = (b.y - a.y) * innerHeight / 2, w = 0.45 * h, x = (a.x * innerWidth) / 2
          return { l: x - w / 2, r: x + w / 2, d: (a.y * innerHeight) / 2, u: (b.y * innerHeight) / 2, far: Math.hypot(eye.x - q.x, eye.z - q.z) }
        }
        const him = box(p), cover = Math.max(0, ...window.__arena.state.foes.filter((f) => f.hp > 0).map(box).filter((f) => f.far < him.far).map((f) => (Math.max(0, Math.min(f.r, him.r) - Math.max(f.l, him.l)) * Math.max(0, Math.min(f.u, him.u) - Math.max(f.d, him.d))) / ((him.r - him.l) * (him.u - him.d))))
        W.share += cover
        if (cover > 0.5) W.covered++
        const chest = new T.Vector3(p.x, elevation(p.x, p.z) + 1.6, p.z), to = chest.clone().sub(eye), far = to.length()
        ray.set(eye, to.normalize()); ray.far = far - 0.6
        if (ray.intersectObjects(list, false).length) W.hidden++
        list.forEach((m, i) => (m.material.side = sides[i]))
      }, 250)
      const tick = (t) => { if (!looked && window.__arena.state) W.frames.push(Math.round(t - last)); looked = false; last = t; requestAnimationFrame(tick) }
      requestAnimationFrame(tick)
    }, o.id)
    await page.evaluate((id) => window.__arena.start(id), fight)
    let shots = 0
    const r = await arenaPlay(page, {
      maxMs: 60000,
      before: async () => {
        for (let i = 0; i < 2; i++) {
          await page.waitForFunction(() => window.__arena.state?.foes.some((f) => f.tele && f.tele.left < 1200), null, { timeout: 15000, polling: 50 }).catch(() => {})
          await page.screenshot({ path: `${out}/${spot}-${light}-${++shots}.jpg`, type: 'jpeg', quality: 88 })
          await page.evaluate(() => (window.__watch.frames.length = 0)) // (the picture itself stops a frame)
          await page.waitForTimeout(900)
        }
      },
    })
    const w = await page.evaluate(() => { const W = window.__watch, f = W.frames.slice(2).sort((a, b) => b - a); return { ...W, n: f.length, longest: f.slice(0, 5), middle: f[f.length >> 1], share: +(W.share / W.looks).toFixed(2), frames: undefined } })
    // Out by the south gate, then back on the sand.
    const step = []
    for (const to of [whole(...o.arrive), whole(...SPOTS.middle)]) {
      await page.evaluate((to) => window.__t.travel(to), to)
      step.push(await page.waitForFunction((to) => Math.hypot(window.__t.p.x - to.x, window.__t.p.z - to.z) < 3, to, { timeout: 40000 }).then(() => 'there', () => 'STUCK'))
    }
    if (r.result !== 'won' || step.includes('STUCK') || w.longest[0] > 50) bad++
    const me = r.last && within(o, r.last.me.x, r.last.me.z).map((n) => +n.toFixed(1))
    console.log(spot, light, r.result, 'tries', r.tries, 'steps out', r.steps, Math.round(r.ms / 1000) + ' s; ended at', me, JSON.stringify(w), 'out and in again:', step.join(', '))
    await page.context().close()
  }
} finally {
  await browser.close()
  server.close()
}
console.log(bad ? bad + ' FAILED' : 'PASS')
process.exit(bad ? 1 : 0)
