import { sourcePath } from '../tools/source.js'
// The houses of the streets (street-view.js), from the same cameras in any checkout, at iPhone size in WebKit, with what
// each view costs (draws, triangles, median frame time) and what the city's arrays hold.
//   ROOT=/path/to/another/checkout node tests/street-shots.js <outdir> [name ...]
//   SCAN=1: no pictures; the costliest views of the streets instead (draws and triangles, eight ways at each spot)
import { mkdir, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
import { sceneBytes } from './m3-meter.js'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const root = resolve(process.env.ROOT || '.'),
  out = resolve(process.argv[2])
process.chdir(root)
process.env.PORT = '0'
const { fresh, saveKey } = await import(root + '/' + sourcePath('game.js', root))
const { webkit, devices } = await import(root + '/node_modules/playwright/index.mjs')
const server = (await import(root + '/server.js')).default
if (!server.listening) await once(server, 'listening')
// name: [x, z, yaw, pitch, zoom, light]   (the lens stands off from Lucius towards yaw); 'shop:n' stands before shop n
import { SPOTS } from './street-spots.js'
const names = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(SPOTS)
await mkdir(out, { recursive: true })
const browser = await webkit.launch()
const rows = {}
let bad = 0
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message)))
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/Failed to load|WebSocket/.test(m.text()) && (bad++, console.log('console', m.text().slice(0, 600))))
  const s = fresh()
  Object.assign(s, { x: 135, z: -80, tips: 31, graduate: true, calendar: 7, denarii: 500 })
  delete s.intro
  await page.route('**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get view(){return view}}' })
  })
  await page.addInitScript(([k, s]) => {
    localStorage.setItem(k, JSON.stringify(s))
    localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
  }, [saveKey, s])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11')
  await page.waitForFunction(() => window.__t?.view)
  const loaded = await page.evaluate(() => Math.round(performance.now()))
  await page.click('#begin')
  await page.waitForTimeout(5000)
  const arraysMB = await page.evaluate('(' + sceneBytes + ')(__t.view)')
  rows.city = { loaded, arraysMB }
  console.log('city ready after', loaded, 'ms; arrays', arraysMB, 'MB')
  await page.addStyleTag({ content: '#viaCard,#questCard,#callout,#labels,#film' + (process.env.HUD ? '' : ',body>*:not(canvas):not(main):not(script)') + '{display:none!important}' })
  const stand = (x, z, light) =>
    page.evaluate(([x, z, light]) => {
      const { p, view, travel } = window.__t
      travel(null)
      Object.assign(p, { x, z })
      view.light(light)
    }, [x, z, light])
  if (process.env.SCAN) {
    const list = await page.evaluate(async () => {
      const { walkable, shopAt } = await import('/world.js'), { roadwayAt } = await import('/viae.js')
      const out = []
      for (let x = -110; x < 260; x += 24) for (let z = -230; z < 130; z += 24) for (const [a, b] of [[0, 0], [6, 0], [0, 6], [-6, 0], [0, -6], [9, 9], [-9, -9]]) if (walkable(x + a, z + b) && roadwayAt(x + a, z + b) && !shopAt({ x: x + a, z: z + b })) { out.push([x + a, z + b]); break }
      return out
    })
    const found = []
    for (const [x, z] of list) {
      await stand(x, z, 'day')
      for (let k = 0; k < 4; k++) {
        await page.evaluate((c) => globalThis.__cam(...c), [(k * Math.PI) / 2, 0.275, 25])
        await page.waitForTimeout(k ? 330 : 500)
        found.push(await page.evaluate(([x, z, k]) => { const r = window.__t.view.renderer.info.render; return { x, z, k, draws: r.calls, triangles: r.triangles } }, [x, z, k]))
      }
    }
    found.sort((a, b) => b.draws - a.draws)
    console.log('most draws', found.slice(0, 14).map((q) => JSON.stringify(q)).join('\n'))
    found.sort((a, b) => b.triangles - a.triangles)
    console.log('most triangles', found.slice(0, 8).map((q) => JSON.stringify(q)).join('\n'))
    await writeFile(out + '/scan.json', JSON.stringify(found))
  } else
    for (const name of names) {
      if (process.env.BATH) await page.evaluate((n) => (window.__t.s.bath.step = n), +process.env.BATH) // 4: the word chalked on the doors
      const [x, z, yaw, pitch, zoom, light = 'day', reach] = SPOTS[name]
      await page.evaluate(async (r) => (await import('/houses-view.js').catch(() => null))?.tuneHouses(...(r || [78, 130])), reach)
      await stand(x, z, light)
      await page.waitForTimeout(500)
      await page.evaluate((c) => globalThis.__cam(...c), [yaw, pitch, zoom])
      await page.waitForTimeout(light === (rows.last || 'day') ? 2200 : 4200)
      rows.last = light
      rows[name] = await page.evaluate(async () => {
        const t = []
        let last = performance.now()
        for (let i = 0; i < 120; i++) {
          const now = await new Promise(requestAnimationFrame)
          t.push(now - last)
          last = now
        }
        t.sort((a, b) => a - b)
        const v = window.__t.view, r = v.renderer.info.render
        return { draws: r.calls, triangles: r.triangles, ms: +t[60].toFixed(1), slow: +t[113].toFixed(1), houses: v.street?.(), faded: v.lens?.fadedKeys, unfaded: v.lens?.unfaded }
      })
      console.log(name, JSON.stringify(rows[name]))
      await page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 88 })
    }
} finally {
  await browser.close()
  server.close()
}
if (!process.env.SCAN) await writeFile(out + '/costs.json', JSON.stringify(rows, null, 1))
console.log('done', out, 'errors', bad)
process.exit(bad ? 1 : 0)
