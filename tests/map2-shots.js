// The new city (?map=2) in WebKit at iPhone size, always with a fresh game: pictures and costs from a few places.
//   ROME_MAP=2 node tests/map2-shots.js <outdir> [name ...]
import { mkdir, writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const out = resolve(process.argv[2])
const { fresh, saveKey } = await import('../src/game/game.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
// name: [x, z, yaw, pitch, zoom]   (the lens stands off from Lucius towards yaw)
const SPOTS = {
  forum: [14, 12, 0.75, 0.42, 48],
  'forum-west': [10, 0, 1.5, 0.36, 44],
  subura: [300, -162, -1.1, 0.28, 25],
  argiletum: [185, -88, 0.45, 0.3, 25],
  capitoline: [-82, -14, -1.75, 0.5, 46],
  temple: [-129, 20, 0.56, 0.3, 62],
  stairs: [-172, 34, 0.6, 0.35, 26],
  portunus: [-222, 197, 2.85, 0.16, 30],
  round: [-212, 253, 1.35, 0.18, 32],
  tabularium: [-82, -52, 0.45, 0.16, 34],
  'tabularium-wide': [-62, -22, 0.7, 0.35, 85],
  esquiline: [560, -415, -0.65, 0.5, 45],
}
// SPOTS=file.json: other places, in the same form. EXTRA='&pool=0': more for the address.
if (process.env.SPOTS) {
  for (const k of Object.keys(SPOTS)) delete SPOTS[k]
  Object.assign(SPOTS, JSON.parse(readFileSync(process.env.SPOTS, 'utf8')))
}
const names = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(SPOTS)
await mkdir(out, { recursive: true })
const browser = await webkit.launch()
const rows = {}
let bad = 0
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message, (e.stack || '').split('\n').slice(0, 6).join(' < '))))
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/WebSocket/.test(m.text()) && (bad++, console.log('console', m.text().slice(0, 500))))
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
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=' + (process.env.HOUR || 11) + '&map=' + (process.env.ROME_MAP || 2) + (process.env.EXTRA || ''))
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  console.log('ready after', await page.evaluate(() => Math.round(performance.now())), 'ms')
  await page.click('#begin')
  await page.waitForTimeout(6000)
  await page.addStyleTag({ content: '#viaCard,#questCard,#callout,#labels,#film,body>*:not(canvas):not(main):not(script){display:none!important}' })
  for (const name of names) {
    const [x, z, ...cam] = SPOTS[name]
    // LIGHT=dusk or night: with the lamps lit.
    await page.evaluate(([x, z, light]) => {
      const { p, view, travel } = window.__t
      travel(null)
      Object.assign(p, { x, z })
      view.light(light)
    }, [x, z, process.env.LIGHT || 'day'])
    await page.waitForTimeout(600)
    await page.evaluate((c) => globalThis.__cam(...c), cam)
    await page.waitForTimeout(2500)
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
      return { draws: r.calls, triangles: r.triangles, ms: +t[45].toFixed(1), slow: +t[85].toFixed(1), houses: v.street?.() }
    })
    console.log(name, JSON.stringify(rows[name]))
    // GHOSTS=1: what has faded here, and how much of the picture each covers.
    if (process.env.GHOSTS) console.log(await page.evaluate(() => window.__t.view.faded?.().map((g) => '  ' + JSON.stringify(g)).join('\n')))
    await page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 86 })
  }
  // Then he walks, on his own feet, from the Forum up to the Subura.
  if (process.env.WALK) {
    const to = { x: 300, z: -162 }
    await page.evaluate((to) => {
      const { p, travel } = window.__t
      travel(null)
      Object.assign(p, { x: 4, z: 8 })
      travel(to)
    }, to)
    for (let i = 0; i < 24; i++) {
      await page.waitForTimeout(5000)
      const at = await page.evaluate(() => [window.__t.p.x, window.__t.p.z].map(Math.round))
      console.log('walking', at.join())
      if (Math.hypot(at[0] - to.x, at[1] - to.z) < 6) break
    }
  }
} finally {
  await browser.close()
  server.close()
}
await writeFile(out + '/costs.json', JSON.stringify(rows, null, 1))
console.log('done', out, 'errors', bad)
process.exit(bad ? 1 : 0)
