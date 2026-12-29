// What people cost: triangles, draws and the time one picture takes, in the great halls and in a busy street, with the
// street's walkers (crowd-pool.js) and without them. WebKit at iPhone size; each picture is waited for, so the times are
// not held to the screen's own pace. For comparing places with each other, not for a phone's real numbers.
//   ROME_MAP=2 node tests/crowd-cost.js <outdir> [day|dusk]
//   VARIANTS=outside=110,outside=220 PLACES=forums ... compares other things in the address, among the great buildings
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
const out = process.argv[2], light = process.argv[3] || 'day'
await mkdir(out, { recursive: true })
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const { fresh, saveKey } = await import('../src/game/game.js')
const { great, without } = await import('../src/landmarks/great.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const hall = (id, u, v, yaw, pitch, zoom) => { const q = without(great[id], u, v); return [Math.round(q.x), Math.round(q.z), great[id].yaw + yaw, pitch, zoom] }
const variants = (process.env.VARIANTS || 'pool=96,pool=0').split(',')
const HALLS = { // x, z, the lens: yaw, pitch, zoom
  'Vicus Tuscus, upper end': [-20, 76, 2.43, 0.12, 24],
  'Vicus Tuscus, lower end': [-62, 135, 2.63, 0.12, 24],
  'Trajan, square to the gate': hall('forumtrajan', 6, -28, 3.1, 0.12, 24),
  'Trajan, square to the basilica': hall('forumtrajan', 6, -30, 0.12, 0.1, 24),
  'Trajan, by the rider': hall('forumtrajan', 2, 14, 3.3, 0.1, 18),
  'Ulpia, nave': hall('ulpia', 22, -3, 1.5, 0.1, 22),
  'Ulpia, Latin library': hall('ulpia', 14, -24, -1.57, 0.12, 18),
}
const FORUMS = {
  'Forum square, north-west': [0, 12, 2.3, 0.17, 25],
  'Forum square, south-east': [-40, -20, -2.2, 0.17, 25],
  'between the forums': [60, -100, 1.2, 0.17, 25],
  'before the Colosseum': [230, 60, -1.4, 0.17, 25],
  'Capitol, over the forums': hall('ulpia', -145, 43, -1.13, 0.17, 25),
  'Trajan, square to the gate': hall('forumtrajan', 6, -28, 3.1, 0.12, 24),
  'high over the forums': [20, -110, 0.3, 0.5, 90],
  'Clivus Publicius, half-way': [-206, 378, 0.87, 0.17, 25],
}
// ONLY=Capitol,Clivus: only the places whose names begin so
const only = process.env.ONLY?.split(','), SPOTS = Object.fromEntries(Object.entries(process.env.PLACES === 'forums' ? FORUMS : HALLS).filter(([k]) => !only || only.some((q) => k.startsWith(q))))
const browser = await webkit.launch()
let bad = 0
try {
  for (const pool of variants) {
    const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
    page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message)))
    await page.route('**/main.js*', async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,travel,get view(){return view}}' }) })
    const s = Object.assign(fresh(), { tips: 31, graduate: true, calendar: 7, denarii: 500 })
    delete s.intro
    await page.addInitScript(([k, s]) => { localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true })) }, [saveKey, saveFile(s)])
    await page.goto(`http://127.0.0.1:${server.address().port}/?dev=1&hour=11&map=2&${pool}`)
    await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
    await page.click('#begin')
    await page.waitForTimeout(6000)
    await page.addStyleTag({ content: '#viaCard,#questCard,#callout,#labels,#film,body>*:not(canvas):not(main):not(script){display:none!important}' })
    await page.evaluate((l) => window.__t.view.light(l), light)
    for (const [name, [x, z, ...lens]] of Object.entries(SPOTS)) {
      await page.evaluate(([x, z]) => (window.__t.travel(null), Object.assign(window.__t.p, { x, z })), [x, z])
      await page.waitForTimeout(process.env.PLACES ? 7000 : 4000)
      await page.evaluate((c) => globalThis.__cam(...c), lens)
      await page.waitForTimeout(2500)
      console.log(pool.padEnd(12), name.padEnd(32), JSON.stringify(await page.evaluate(async (rounds) => {
        const { view, p } = window.__t, { renderer, scene, camera } = view, gl = renderer.getContext(), px = new Uint8Array(4)
        await new Promise(requestAnimationFrame)
        const { triangles, calls } = renderer.info.render, drawn = view.crowdDrawn
        const each = (n, f) => { let best = Infinity; for (let k = 0; k < rounds; k++) { const t = performance.now(); for (let i = 0; i < n; i++) f(); best = Math.min(best, (performance.now() - t) / n) } return +best.toFixed(2) } // (the quietest of five: other work on this machine only adds)
        const wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
        const near = view.pool?.list.filter((q) => q.active && Math.hypot(q.px - p.x, q.pz - p.z) < 50).length ?? 0
        return { triangles, draws: calls, picture: each(20, () => (renderer.render(scene, camera), wait())), walkers: each(100, () => view.crowdAgain(false)), out: view.pool?.active ?? 0, near, drawn, held: +(view.greats().held / 1048576).toFixed(1), full: view.greats().buildings.filter((b) => Object.values(b.mix).some((m) => m > 0.5)).map((b) => b.id).join(' '), at: [p.x, p.z].map(Math.round) }
      }, only ? 15 : 5)))
      await page.screenshot({ path: `${out}/${name.replace(/[^a-z]+/gi, '-').toLowerCase()}-${light}-${pool.replace('=', '-')}.jpg`, type: 'jpeg', quality: 80 })
    }
    await page.close()
  }
} finally { await browser.close(); server.close() }
process.exit(bad ? 1 : 0)
