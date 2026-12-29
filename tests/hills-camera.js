// Does a hill ever hide Lucius? Random spots on the new city's slopes, eight directions each, at phone size.
//   ROME_MAP=2 node tests/hills-camera.js [spots]     exit code 1 if he is hidden anywhere
import { once } from 'node:events'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const { fresh, saveKey } = await import('../src/game/game.js')
const { webkit, devices } = await import('playwright')
const { walkable, streetLines } = await import('../src/city/world.js')
const { elevation, bounds } = await import('../src/map/geography.js')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
let seed = 7
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const wanted = +process.argv[2] || 200, spots = []
for (let tries = 0; spots.length < wanted && tries < 2e6; tries++) {
  const x = Math.round(bounds[0] + 60 + rand() * (bounds[1] - bounds[0] - 120)), z = Math.round(bounds[2] + 60 + rand() * (bounds[3] - bounds[2] - 120))
  if (!walkable(x, z)) continue
  const slope = Math.hypot(elevation(x + 4, z) - elevation(x - 4, z), elevation(x, z + 4) - elevation(x, z - 4)) / 8
  // Half of them on the ways up, half on the open slopes.
  if (slope > 0.12 && (spots.length % 2 || (streetLines.nearestPoint(x, z, 12)?.d ?? 9) < 0)) spots.push([x, z, slope])
}
const browser = await webkit.launch()
let hidden = 0
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 } })
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message))
  const s = fresh()
  Object.assign(s, { tips: 31, graduate: true, calendar: 7 })
  delete s.intro
  await page.route('**/main.js*', async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get view(){return view}}' }) })
  await page.addInitScript(([k, s]) => { localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true })) }, [saveKey, s])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11&map=2')
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  await page.click('#begin')
  await page.waitForTimeout(4000)
  // And every stair, up and down, a step at a time, the camera behind him.
  const { stairs, pointOn } = await import('../src/terrain/stairs.js')
  const looks = spots.flatMap(([x, z, slope]) => Array.from({ length: 8 }, (_, k) => [x, z, slope, (k * Math.PI) / 4, k]))
  for (const o of stairs) for (let s = 0.5; s < o.len; s += 1.5) { const q = pointOn(o, s); looks.push([+q.x.toFixed(2), +q.z.toFixed(2), 0, Math.atan2(-q.dx, -q.dz), o.key + ' up'], [+q.x.toFixed(2), +q.z.toFixed(2), 0, Math.atan2(q.dx, q.dz), o.key + ' down']) }
  // And the short paths from one stair to the next, up and down.
  const { viae } = await import('../src/map/viae.js'), tips = stairs.flatMap((o) => [pointOn(o, 0), pointOn(o, o.len)])
  const byStair = (x, z) => tips.some((q) => Math.hypot(q.x - x, q.z - z) < 5)
  for (const v of viae) {
    const a = v.segs[0], b = v.segs.at(-1), long = v.segs.reduce((n, q) => n + q.l, 0)
    if (v.stairs || long > 45 || !byStair(a.x, a.z) || !byStair(b.x + b.dx * b.l, b.z + b.dz * b.l)) continue
    for (const q of v.segs) for (let t = 0.5; t < q.l; t += 1.5) for (const [way, w] of [[1, ' on'], [-1, ' back']]) looks.push([+(q.x + q.dx * t).toFixed(2), +(q.z + q.dz * t).toFixed(2), 0, Math.atan2(-q.dx * way, -q.dz * way), v.key + w])
  }
  const out = await page.evaluate(async (looks) => {
    const T = await import('three'), solid = []
    window.__t.view.scene.updateMatrixWorld(true)
    window.__t.view.scene.traverse((o) => { if (o.isMesh && (o.name === 'hills' || o.name === 'terrace')) solid.push(o) })
    // (What has faded has left the batch: only what is still solid is met.)
    const kind = (h) => { if (h.batchId === undefined) return h.object.name; const g = h.object.getGeometryIdAt(h.batchId); return Object.entries(h.object.ids).find(([, i]) => g >= i && g < i + 3)?.[0] }
    const ray = new T.Raycaster()
    const { elevation } = await import('/geography.js'), { lift } = await import('/viae.js'), { p, travel, view } = window.__t
    const out = [], wrong = [], aside = []
    let n = 0, far = 0
    travel(null)
    for (const [x, z, slope, yaw, k] of looks) {
      {
        Object.assign(p, { x, z })
        globalThis.__cam(yaw, 0.3, 26)
        for (let i = 0; i < 3; i++) view.render(p, [], null, null, 1 + n * 0.1 + i, 0.6, null, null)
        const s = view.stood, should = elevation(x, z) + lift(x, z) + 0.07
        if (typeof k === 'string' && (Math.abs(s.feet - should) > 0.1 || Math.abs(s.ring - should) > 0.3)) wrong.push([k, x, z, (s.feet - should).toFixed(2), (s.ring - should).toFixed(2)].join(' '))
        if (Math.abs(s.x) > 0.4 || Math.abs(s.y) > 0.4) aside.push([k, x, z, s.x.toFixed(2), s.y.toFixed(2)].join(' '))
        const e = view.lens, y = elevation(x, z) + lift(x, z)
        const gone = []
        for (const [name, up] of [['feet', 0.25], ['middle', 0.9], ['head', 1.6]]) {
          let under = 0
          for (let t = 0.02; t < 0.995; t += 0.01) under = Math.max(under, elevation(x + (e.x - x) * t, z + (e.z - z) * t) - (y + up + (e.y - y - up) * t))
          // Plants, walls and cliffs that are not faded there.
          const to = new T.Vector3(x, y + up, z), from = new T.Vector3(e.x, e.y, e.z), way = to.clone().sub(from), l = way.length()
          ray.set(from, way.normalize())
          ray.far = l - 0.5
          const hit = ray.intersectObjects(solid, false)[0]
          if (under > 0) gone.push(name)
          else if (hit) gone.push(name + ' by ' + kind(hit))
        }
        n++
        far = Math.max(far, Math.hypot(e.x - x, e.y - y, e.z - z))
        if (gone.length || e.y < elevation(e.x, e.z) + 0.3) out.push([x, z, k, slope.toFixed(2), gone.join('+') || 'eye in the ground'])
      }
    }
    return { n, far, out, wrong, aside }
  }, looks)
  // On a stair nothing at all may hide him. Elsewhere on the slopes a tuft at his feet is let be.
  const onStairs = out.out.filter((q) => typeof q[2] === 'string'), off = out.out.filter((q) => typeof q[2] !== 'string'), much = off.filter((q) => /middle|head|eye/.test(q[4]))
  hidden = onStairs.length + much.length + out.wrong.length + out.aside.length
  console.log('feet or ring off the step (where, by how much):', out.wrong.length, out.wrong.slice(0, 12).join(' | '))
  console.log('not near the middle of the picture (where, across, up):', out.aside.length, out.aside.slice(0, 12).join(' | '))
  console.log(spots.length, 'spots and', stairs.length, 'stairs,', out.n, 'views; farthest the eye went', out.far.toFixed(0) + ' m')
  for (const [name, list] of [['on the stairs', onStairs], ['on the slopes, more than his feet', much]]) {
    console.log(name + ':', list.length ? list.length + ' views hide some of him, ' + list.filter((q) => q[4].includes('head')).length + ' his head' : 'he is never hidden')
    const by = {}
    for (const q of list) for (const k of new Set([...q[4].matchAll(/by (\w+)/g)].map((m) => m[1]).concat(/(feet|middle|head)(?! by)/.test(q[4]) ? ['the ground'] : []))) (by[k] ??= []).push(q)
    for (const [k, l] of Object.entries(by).sort((a, b) => b[1].length - a[1].length)) console.log('  ', k, l.length, '  ', l.map((q) => q.join(' ')).join(' | '))
  }
} finally {
  await browser.close()
  server.close()
}
process.exit(hidden ? 1 : 0)
