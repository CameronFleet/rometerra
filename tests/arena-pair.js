// The arena of the old map and the Colosseum of the bigger one, from the same places at iPhone size: from the sand, and
// from the seats, by day and at dusk; what each costs to draw, the building and its crowd apart; and how bright the sand
// and he are in the sun and in the awning's shade.   node tests/arena-pair.js <outdir>
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const out = resolve(process.argv[2])
const { fresh } = await import('../src/game/game.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
await mkdir(out, { recursive: true })
const browser = await webkit.launch()
const yaw = -0.2793, c = Math.cos(yaw), s = Math.sin(yaw)
// Each arena: its middle, and an eye and an aim in the seats, in its own metres [across, up, front to back].
const HALLS = {
  old: { q: '', key: 'via-sacra-1', x: 276, z: 99, seat: [[22, 14.5, 23], [-6, 5, -8]], start: { x: 276, z: 104 } },
  new: { q: '&map=2', key: 'via-sacra-1:trial-map2', x: 345, z: 123.75, seat: [[25, 14.5, 27.5], [-6, 5, -8]], start: { x: 276, z: 104 } },
} // (ONLY=new leaves the old one out)
let bad = 0
for (const [name, o] of Object.entries(HALLS)) {
  if (process.env.ONLY && process.env.ONLY !== name) continue
  const at = ([u, y, v]) => [o.x + u * c + v * s, y, o.z + v * c - u * s]
  const context = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  const page = await context.newPage()
  page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message)))
  await page.route('**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get view(){return view}}' })
  })
  const save = Object.assign(fresh(), { tips: 31, graduate: true, calendar: 7, denarii: 500, ...o.start })
  delete save.intro
  await page.addInitScript(([k, s]) => (localStorage.setItem(k, JSON.stringify(s)), localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))), [o.key, save])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11' + o.q)
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  await page.click('#begin')
  await page.waitForTimeout(4000)
  await page.addStyleTag({ content: '#viaCard,#questCard,#callout,#labels,#film,body>*:not(canvas):not(main):not(script){display:none!important}' })
  const [x, , z] = at([1.6, 0, 5])
  await page.evaluate((q) => (window.__t.travel(null), Object.assign(window.__t.p, q)), { x: Math.round(x), z: Math.round(z) })
  await page.waitForTimeout(6000)
  // Triangles and draws of one frame: all of it, the crowd's share, the building's.
  const cost = (where) => page.evaluate(([where, id]) => {
    const { renderer, scene } = window.__t.view, r = renderer.render, crowd = [], hall = []
    scene.traverse((q) => { if (q.name === id && q.isGroup) hall.push(q), q.children.forEach((c) => c.isGroup && c.userData.depthTwin && crowd.push(c)) })
    return new Promise((done) => {
      renderer.render = function (a, lens) {
        const count = () => (r.call(this, a, lens), [renderer.info.render.triangles, renderer.info.render.calls])
        const less = (list) => { const was = list.map((q) => q.visible); list.forEach((q) => (q.visible = false)); const n = count(); list.forEach((q, i) => (q.visible = was[i])); return n }
        renderer.render = r
        const people = less(crowd), none = less(hall), whole = count()
        done(where.padEnd(22) + JSON.stringify({ frame: whole, crowd: whole.map((n, i) => n - people[i]), building: people.map((n, i) => n - none[i]) }) + ' [triangles, draws]')
      }
    })
  }, [where, 'colosseum'])
  const light = async (l) => (await page.evaluate((l) => window.__t.view.light(l), l), page.waitForTimeout(2500))
  const shot = (name) => page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 88 })
  const looking = (y, pitch, zoom) => page.evaluate((q) => globalThis.__cam(...q), [y, pitch, zoom])
  const stand = async (u, v) => { const [x, , z] = at([u, 0, v]); await page.evaluate((q) => Object.assign(window.__t.p, q), { x: Math.round(x), z: Math.round(z) }); await page.waitForTimeout(1200) }
  for (const l of ['day', 'dusk']) {
    await light(l)
    await looking(yaw + 0.24, 0.45, 23)
    await page.waitForTimeout(2500)
    await shot(`sand-${name}${l === 'day' ? '' : '-dusk'}`)
    if (l === 'day') console.log(name, await cost('from the sand'))
  }
  if (name === 'new') {
    // The sand from straight above, by day: where the awning's shade lies. Then he himself in the sun and in the shade.
    await light('day')
    for (const [k, u, v] of [['middle', 1.6, 5], ['west', -26, 0], ['east', 26, 0], ['south', 0, 18], ['north', 0, -18]]) {
      await stand(u, v)
      await looking(yaw + 0.24, 0.45, 23)
      await page.waitForTimeout(1500)
      await shot('fight-' + k)
    }
    await stand(1.6, 5)
  }
  await page.evaluate(([eye, aim]) => { const v = window.__t.view; window.__own = v.render; v.render = () => v.sweep({ eye, aim }) }, o.seat.map(at))
  for (const l of ['day', 'dusk']) {
    await light(l)
    await shot(`seats-${name}${l === 'day' ? '' : '-dusk'}`)
    if (l === 'day') console.log(name, await cost('from the seats'))
  }
  if (name === 'new') {
    await light('day')
    await page.evaluate(([eye, aim]) => { const v = window.__t.view; v.render = () => v.sweep({ eye, aim }) }, [[0, 34, 24], [0, 0, 0]].map(at))
    await page.waitForTimeout(1500)
    await shot('shade')
    await page.evaluate(() => (window.__t.view.render = window.__own))
    for (const [k, u, v] of [['front', 6, 68], ['street', 10, 150]]) {
      await stand(u, v)
      await page.waitForTimeout(5000)
      await looking(yaw + 0.12, 0.12, k === 'front' ? 18 : 40)
      await page.waitForTimeout(1500)
      console.log(name, await cost('outside, ' + k))
      await shot('outside-' + k)
    }
  }
  await context.close()
}
await browser.close()
server.close()
console.log('done, faults', bad)
process.exit(bad ? 1 : 0)
