// The living bath in WebKit at iPhone size: pictures of every part, a swim by its button, what its people cost.
//   ROME_MAP=2 node tests/bath-shots.js <outdir> [only,these,places]     COST=1: the figures too   SWIM=1: the swim too   LOOP=8: in and out so many times   GAMES=1: the ball game and the wrestling, played by a script
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
const out = process.argv[2], only = process.argv[3]?.split(',')
await mkdir(out, { recursive: true })
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const { fresh, saveKey } = await import('../src/game/game.js')
const { great, without } = await import('../src/landmarks/great.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const o = great.caracalla
const SPOTS = { // u, v, the lens: yaw, pitch, zoom
  pool: [0, -48.6, 0, 0.34, 17], corner: [15.6, -49, 0.9, 0.3, 14], cold: [2, -27, 0.4, 0.2, 14], trigon: [58.4, -33.4, 0.1, 0.3, 16], ring: [-57.2, -23, 0.1, 0.35, 15], change: [38, -52, 0.3, 0.3, 13], hot: [0, 10, 3.1, 0.22, 16], garden: [0, 74, 3.1, 0.25, 26],
}
const browser = await webkit.launch()
let bad = 0
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message)))
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.type(), m.text().slice(0, 300)))
  await page.route('**/main.js*', async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get path(){return path},get view(){return view}}' }) })
  const at = without(o, 0, -48.6), s = Object.assign(fresh(), { tips: 31, graduate: true, calendar: 7, x: Math.round(at.x), z: Math.round(at.z) })
  delete s.intro
  if (process.env.GAMES) await page.addInitScript(() => (globalThis.__bathGames = true))
  await page.addInitScript(([k, s]) => { if (sessionStorage.been) return; sessionStorage.been = 1; localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true })) }, [saveKey, saveFile(s)])
  const open = async () => { await page.goto(`http://127.0.0.1:${server.address().port}/?dev=1&hour=11&map=2`); await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 }); await page.click('#begin'); await page.waitForTimeout(6000) }
  await open()
  const shot = (name) => page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 82 })
  const go = async (u, v, yaw, pitch, zoom) => { const q = without(o, u, v); await page.evaluate(([x, z]) => { window.__t.travel(null); Object.assign(window.__t.p, { x, z }) }, [Math.round(q.x), Math.round(q.z)]); await page.waitForTimeout(4500); await page.evaluate((c) => globalThis.__cam(...c), [o.yaw + yaw, pitch, zoom]); await page.waitForTimeout(1500) }
  for (const [name, [u, v, ...lens]] of Object.entries(SPOTS)) {
    if (only && !only.includes(name)) continue
    await go(u, v, ...lens)
    await shot(name)
    console.log(name, JSON.stringify(await page.evaluate(() => window.__t.view.folk.stats())))
    if (process.env.COST) console.log(name.padEnd(8), JSON.stringify(await page.evaluate(async () => {
      const { view } = window.__t, { renderer, scene, camera } = view, gl = renderer.getContext(), px = new Uint8Array(4)
      await new Promise(requestAnimationFrame)
      const folk = scene.getObjectsByProperty('isInstancedMesh', true).filter((m) => m.name.startsWith('people ') && m.visible)
      const wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), best = {}
      const time = (k) => { const t = performance.now(); for (let i = 0; i < 12; i++) renderer.render(scene, camera), wait(); best[k] = Math.min(best[k] ?? 1e9, (performance.now() - t) / 12); return { triangles: renderer.info.render.triangles, draws: renderer.info.render.calls } }
      let a, b
      for (let r = 0; r < 8; r++) { for (const m of folk) m.visible = true; a = time('with'); for (const m of folk) m.visible = false; b = time('without') }
      for (const m of folk) m.visible = true
      const n = view.folk.stats()
      return { with: { ...a, ms: +best.with.toFixed(2) }, without: { ...b, ms: +best.without.toFixed(2) }, people: n.drawn, eachTriangles: Math.round((a.triangles - b.triangles) / n.drawn), eachMs: +((best.with - best.without) / n.drawn).toFixed(4), rules: n.ms }
    })))
  }
  if (process.env.WALK) for (const [n, u, v] of [['a', 0, -30], ['b', 14, -49]]) { // a second apart: who moves, and where to
    await go(u, v, n === 'a' ? 0.7 : 1.1, 0.5, 26)
    for (const i of [1, 2, 3]) { await shot('walk-' + n + i); await page.waitForTimeout(1000) }
  }
  if (process.env.SWIM) {
    await go(0, -48.6, 0, 0.42, 15)
    console.log('button', await page.evaluate(() => [document.querySelector('#bathLabel').hidden, document.querySelector('#bathLabel').textContent]))
    await page.click('#bathLabel')
    for (const n of [1, 2, 3]) { await page.waitForTimeout(700); await shot('swim-in' + n) }
    await page.waitForTimeout(3500)
    const far = without(o, 9, -57)
    await page.evaluate(([x, z]) => window.__t.travel({ x, z }), [far.x, far.z])
    for (const n of [1, 2, 3]) { await page.waitForTimeout(900); await shot('swim' + n) }
    console.log('in', JSON.stringify(await page.evaluate(() => ({ ...window.__bath.state, meal: window.__t.s.meal, lift: window.__t.p.lift }))))
    await page.waitForTimeout(5000)
    await open() // (reloaded in the water)
    await shot('reload')
    console.log('reloaded', JSON.stringify(await page.evaluate(() => ({ at: window.__t.p, swimming: window.__bath.active(), button: !document.querySelector('#bathLabel').hidden, meal: window.__t.s.meal }))))
    await page.click('#bathLabel'); await page.waitForTimeout(5000)
    await page.click('#bathLabel'); await page.waitForTimeout(4000)
    await shot('out')
    console.log('out', JSON.stringify(await page.evaluate(() => ({ at: window.__t.p, swimming: window.__bath.active(), pose: !!window.__t.view.hero.pose }))))
  }
  if (process.env.LOOP) {
    await go(0, -48.6, 0, 0.42, 15)
    const count = () => page.evaluate(() => { const v = window.__t.view, m = v.renderer.info; let n = 0; v.scene.traverse(() => n++); return { geometries: m.memory.geometries, textures: m.memory.textures, programs: m.programs.length, objects: n, elements: document.querySelectorAll('*').length } })
    console.log('before', JSON.stringify(await count()))
    for (let i = 1; i <= +process.env.LOOP; i++) {
      await page.click('#bathLabel'); await page.waitForFunction(() => window.__bath.state?.wet, null, { timeout: 15000 }); await page.waitForTimeout(1500)
      await page.click('#bathLabel'); await page.waitForFunction(() => !window.__bath.active(), null, { timeout: 25000 }); await page.waitForTimeout(500)
      console.log('round', i, JSON.stringify(await count()), JSON.stringify(await page.evaluate(() => ({ lift: window.__t.p.lift, meal: window.__t.s.meal }))))
    }
  }
  if (process.env.GAMES) for (const [k, u, v] of [['trigon', 58.4, -34.6], ['wrestle', -57.2, -23.4]]) {
    await go(u, v, 0, 0.35, 14)
    for (const round of [1, 2]) { // (in, out by the cross, and in again: nothing may be left behind)
      await page.click('#bathLabel')
      await page.waitForSelector('#' + k, { timeout: 15000 })
      if (round === 1) { await page.waitForTimeout(900); await shot(k + '-card'); await page.click(`#${k} [data-k=go]`); await page.waitForTimeout(3000); await page.click(`#${k} .leave`); await page.waitForTimeout(900) }
    }
    if (await page.locator(`#${k} [data-k=go]`).isVisible()) await page.click(`#${k} [data-k=go]`)
    // Plays as a fair thumb would, and stops for pictures at set moments.
    await page.evaluate((k) => { const it = setInterval(() => { const q = window.__bath.game, g = q?.game; if (!q) return clearInterval(it); if (!g || g.over) return; if (k === 'trigon') { const b = g.balls.find((b) => b.state === 'air' && b.to === 0); if (b && b.till - g.t < 0.08) q.press(b.from) } else if (g.state === 'circle' ? g.t - g.at > 0.6 : g.t - g.at > 0.4) q.press(g.state === 'circle' ? g.low : 3 - g.side) }, 40) }, k)
    for (let n = 1; n <= 7; n++) { await page.waitForTimeout(1300); await shot(k + n) }
    await page.waitForFunction((k) => document.querySelector(`#${k} .card`)?.hidden === false, k, { timeout: 130000 })
    await shot(k + '-over')
    console.log(k, JSON.stringify(await page.evaluate(() => ({ record: window.__t.s.games.bath, athletics: window.__t.s.xp.Athletics }))))
    await page.click(`#${k} [data-k=leave]`); await page.waitForTimeout(1200)
    console.log(k, 'left', JSON.stringify(await page.evaluate(() => ({ screens: document.querySelectorAll('.bathPlay').length, pose: !!window.__t.view.hero.pose, active: window.__bath.active() }))))
  }
} finally { await browser.close(); server.close() }
process.exit(bad ? 1 : 0)
