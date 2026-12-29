import { sourcePath } from '../tools/source.js'
// The three landmark buildings (22 Dec 2026), from the same cameras in any checkout, at iPhone size in WebKit, with
// what each view costs (draws, triangles, median frame time).
//   ROOT=/path/to/another/checkout node tests/landmark-shots.js <outdir> [name ...]
import { mkdir, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const root = resolve(process.env.ROOT || '.'),
  out = resolve(process.argv[2])
process.chdir(root)
process.env.PORT = '0'
const { fresh, saveKey } = await import(root + '/' + sourcePath('game.js', root))
const { webkit, devices } = await import(root + '/node_modules/playwright/index.mjs')
const server = (await import(root + '/server.js')).default
if (!server.listening) await once(server, 'listening')
// name: [x, z, yaw, pitch, zoom, light]   (the lens stands off from Lucius towards yaw)
const N = Math.PI
const shop = (x, z, w, d, yaw, zoom = 26, turn = 0.45) => [Math.round(x + Math.sin(yaw) * (d / 2 + 5)), Math.round(z + Math.cos(yaw) * (d / 2 + 5)), yaw + turn, 0.22, zoom]
export const SPOTS = {
  'pantheon': [-337, -357, N - 0.5, 0.28, 52], 'pantheon-in': [-340, -322, 0.05, 0.12, 14],
  'pompey': [-405, -150, 1.35, 0.62, 100], 'pompey-in': [-440, -151, 1.57, 0.25, 16],
  'jupiter': [-104, 13, 0.2, 0.3, 62], 'jupiter-in': [-118, -8, 0.56, 0.1, 13],
  'colosseum': [276, 200, 0.05, 0.1, 40], 'colosseum-in': [276, 110, 0.4, 0.2, 30], 'colosseum-air': [276, 99, 0.4, 0.75, 190],
  'circus': [18, 338, 0.95, 0.5, 210], 'circus-in': [60, 366, 0.95, 0.16, 26],
  'caracalla': [288, 690, 0.8, 0.6, 190], 'caracalla-in': [288, 690, 0.8, 0.15, 22],
  'trajan': [-7, -154, 0.73, 0.6, 110], 'trajan-in': [-7, -150, 0.73, 0.15, 22],
  'palace': [84, 207, -0.5, 0.6, 150], 'palace-in': [84, 215, -0.5, 0.15, 24],
  'insula': shop(99, -145, 10, 16, 0.76), 'insula-2': shop(-76, 199, 15, 8, 1.71), 'domus': shop(-42, 58, 13, 8, 0.87), 'domus-2': shop(40, 73, 9, 10, -2.69),
  'bakery': shop(158, -728, 14, 12, 0.56), 'thermopolium': shop(-105, 110, 10, 8, 0.48), 'thermopolium-2': shop(-99, 166, 10, 8, -2.62), 'horreum': shop(-107, -82, 14, 16, 2.11),
  'workshop': shop(161, -665, 14, 12, 0.59), 'fullonica': shop(85, 83, 12, 14, -3.19), 'baths': [84, 45, 0.4, 0.4, 52],
  'horreum-big': [-430, 600, 0.8, 0.45, 110],
}
const names = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(SPOTS)
await mkdir(out, { recursive: true })
const browser = await webkit.launch()
const rows = {}
let bad = 0
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message)))
  page.on('console', (m) => m.type() === 'error' && (bad++, console.log('console', m.text())))
  const s = fresh()
  Object.assign(s, { x: -150, z: 170, tips: 31, graduate: true })
  delete s.intro
  await page.route('**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get view(){return view}}' })
  })
  await page.addInitScript(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [saveKey, s])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11')
  await page.click('#begin')
  await page.waitForTimeout(5000)
  for (const name of names) {
    const [x, z, yaw, pitch, zoom, light = 'day', swap] = SPOTS[name]
    await page.evaluate(async ([x, z, light, swap]) => {
      const m = await import('/landmarks.js').catch(() => null)
      for (const o of m?.landmarks || []) (o.first ??= o.near), (o.near = swap ?? o.first)
      const { p, view, travel } = window.__t
      travel(null)
      p.x = x
      p.z = z
      view.light(light)
      for (const e of document.body.children) if (e.id !== 'world' && !e.querySelector?.('#world')) e.style.display = 'none'; for (const e of document.querySelectorAll('#world ~ *')) e.style.display = 'none'
    }, [x, z, light, swap])
    await page.waitForTimeout(700)
    await page.evaluate((c) => globalThis.__cam(...c), [yaw, pitch, zoom])
    await page.waitForTimeout(light === 'day' ? 2600 : 5000)
    rows[name] = await page.evaluate(async () => {
      const t = []
      let last = performance.now()
      for (let i = 0; i < 90; i++) {
        const now = await new Promise(requestAnimationFrame)
        t.push(now - last)
        last = now
      }
      t.sort((a, b) => a - b)
      const v = window.__t.view, r = v.renderer.info.render
      return { draws: r.calls, triangles: r.triangles, ms: +t[45].toFixed(1), slow: +t[85].toFixed(1), landmarks: v.landmarks?.(), faded: v.lens?.fadedKeys, ghost: v.lens?.minGhost }
    })
    console.log(name, JSON.stringify(rows[name]))
    await page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 86 })
  }
} finally {
  await browser.close()
  server.close()
}
await writeFile(out + '/costs.json', JSON.stringify(rows, null, 1))
console.log('shots in', out, 'errors', bad)
process.exit(bad ? 1 : 0)
