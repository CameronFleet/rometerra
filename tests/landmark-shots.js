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
export const SPOTS = {
  'portunus-near': [-178, 154, N - 0.35, 0.12, 14],
  'portunus-middle': [-172, 146, N - 0.3, 0.2, 40],
  'portunus-far': [-174, 154, N - 0.3, 0.35, 110],
  'portunus-side': [-158, 180, 1.4, 0.3, 34],
  'portunus-porch': [-177, 164, N, 0.25, 12],
  'portunus-dusk': [-172, 146, N - 0.3, 0.2, 40, 'dusk'],
  'round-near': [-171, 203, 1.35, 0.12, 14],
  'round-middle': [-158, 206, 1.35, 0.2, 40],
  'round-far': [-171, 202, 1.35, 0.35, 110],
  'round-ring': [-177, 206, 1, 0.4, 16],
  'round-dusk': [-162, 206, 1.35, 0.2, 34, 'dusk'],
  'boarium-both': [-155, 190, 1.7, 0.45, 70],
  'tabularium-near': [-86, -40, 0.7, 0.1, 12],
  'tabularium-middle': [-72, -28, 0.4, 0.2, 40],
  'tabularium-far': [-72, -34, 0.6, 0.35, 110],
  'tabularium-forum': [-34, -26, 0.95, 0.12, 24],
  'tabularium-forum-wide': [-20, -30, 1.1, 0.3, 60],
  'tabularium-door': [-86, -42, 0.576, 0.05, 7],
  'tabularium-side': [-58, -71, 2, 0.25, 30],
  'tabularium-dusk': [-72, -28, 0.4, 0.2, 40, 'dusk'],
  'tabularium-night': [-84, -36, 0.5, 0.12, 20, 'night'],
  'fade-portunus': [-177, 156, 0.15, 0.3, 45],
  'portunus-back': [-177, 189, 0, 0.35, 34],
  'fade-round': [-184, 187, 0.1, 0.3, 40],
  'fade-tabularium': [-94, -76, 0.576, 0.35, 45],
  // The change-over: the full model and the distant one from the same lens, at about the distance where they change.
  'swap-boarium-full': [-150, 150, 2.3, 0.42, 72, 'day', 999],
  'swap-boarium-far': [-150, 150, 2.3, 0.42, 72, 'day', 0],
  'swap-tabularium-full': [-36, -26, 0.8, 0.4, 84, 'day', 999],
  'swap-tabularium-far': [-36, -26, 0.8, 0.4, 84, 'day', 0],
  forum: [0, 14, 0.4, 0.55, 60],
  capitol: [-70, -28, 0.4, 0.55, 60],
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
      document.querySelectorAll('#viaCard,#questCard,#callout,#labels').forEach((e) => (e.style.display = 'none'))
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
