// Walkers outside the picture are not drawn (art.js streetLife). The picture must be the same as with all of them: each view
// is drawn both ways in one frame and compared point by point, in WebKit at iPhone size.
//   ROME_MAP=2 node tests/crowd-cull.js <outdir>
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const out = resolve(process.argv[2])
const { fresh, saveKey } = await import('../src/game/game.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const two = process.env.ROME_MAP !== '1'
// name: [x, z, yaw, pitch, zoom]
const VIEWS = two
  ? { forum: [14, 12, 0.75, 0.42, 48], 'forum-back': [14, 12, -2.4, 0.3, 30], subura: [446, -268, -1.1, 0.28, 25], sacra: [226, 31, 1.4, 0.28, 25], argiletum: [188, -157, 0.45, 0.3, 25], 'aventine-steps': [-213, 428, 2.83, 0.28, 24], 'quirinal-top': [208, -396, -3.04, 0.32, 24], capitoline: [-160, 40, 2.2, 0.5, 60], flaminia: [-265, -638, 0.2, 0.16, 22], 'palatine-stair': [143, 107, 2.11, 0.28, 24] }
  : { forum: [14, 12, 0.75, 0.42, 48], subura: [357, -214, -1.1, 0.28, 25], sacra: [182, 25, 1.4, 0.28, 25] }
await mkdir(out, { recursive: true })
const browser = await webkit.launch()
let bad = 0
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 1 })
  page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message)))
  const s = fresh()
  Object.assign(s, { tips: 31, graduate: true, calendar: 7, denarii: 500 })
  delete s.intro
  await page.route('**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get view(){return view}}' })
  })
  await page.addInitScript(([k, s]) => {
    localStorage.setItem(k, JSON.stringify(s))
    localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
  }, [saveKey, s])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11&cull=1&map=' + (two ? 2 : 1))
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  await page.click('#begin')
  await page.waitForTimeout(6000)
  // both(): this frame with those in the picture only, twice (the second shows what differs of itself), and with everybody.
  await page.evaluate(async () => {
    const T = await import('three')
    window.__both = async () => {
      await new Promise(requestAnimationFrame)
      const { view } = window.__t, { renderer, scene, camera } = view, W = 393, H = 659, target = new T.WebGLRenderTarget(W, H), draw = (all) => {
        view.crowdAgain(all)
        renderer.setRenderTarget(target)
        renderer.info.reset()
        renderer.render(scene, camera)
        const px = new Uint8Array(W * H * 4)
        renderer.readRenderTargetPixels(target, 0, 0, W, H, px)
        renderer.setRenderTarget(null)
        return [px, renderer.info.render.triangles, view.people.length]
      }
      const differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 6) n++; return n }
      const a = draw(false), b = draw(false), c = draw(true)
      target.dispose()
      return { points: differ(b[0], c[0]), ofItself: differ(a[0], b[0]), culled: b[1], all: c[1], people: [b[2], c[2]] }
    }
  })
  for (const light of ['day', 'dusk'])
    for (const [name, [x, z, ...cam]] of Object.entries(VIEWS)) {
      await page.evaluate(([x, z, light]) => { window.__t.travel(null); Object.assign(window.__t.p, { x, z }); window.__t.view.light(light) }, [x, z, light])
      await page.waitForTimeout(500)
      await page.evaluate((c) => globalThis.__cam(...c), cam)
      await page.waitForTimeout(1500)
      const r = await page.evaluate(() => window.__both())
      if (r.points > r.ofItself || r.people[0] !== r.people[1]) bad++
      console.log(light, name, JSON.stringify(r))
    }
  // The camera swings round and he is moved about: the crowd is still that of the very frame drawn.
  for (let i = 0; i < 6; i++) {
    const [x, z] = Object.values(VIEWS)[i % 3]
    const r = await page.evaluate(async ([x, z, i]) => { Object.assign(window.__t.p, { x, z }); globalThis.__cam(i * 1.1, 0.3, 24 + i * 5); return window.__both() }, [x, z, i])
    if (r.points > r.ofItself) bad++
    console.log('moved', i, JSON.stringify(r))
  }
  // A cutscene's lens looks elsewhere than his: everybody is there for it.
  const sweep = await page.evaluate(async () => {
    const { p, view } = window.__t
    await new Promise(requestAnimationFrame)
    const few = view.crowdDrawn
    view.sweep({ eye: [p.x + 40, 30, p.z - 40], aim: [p.x, 1, p.z] })
    const all = view.crowdDrawn
    view.crowdAgain(true)
    return { few, all, should: view.crowdDrawn }
  })
  if (sweep.all !== sweep.should || !(sweep.few < sweep.all)) bad++
  console.log('cutscene', JSON.stringify(sweep))
} finally {
  await browser.close()
  server.close()
}
console.log('done', out, 'wrong', bad)
process.exit(bad ? 1 : 0)
