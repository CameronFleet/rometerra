// The lens inside a great building, at iPhone size in WebKit: random spots and directions, and how many of them have
// something solid right in front of the lens or between it and Lucius. Also what the change to dusk costs, near and far.
//   ROME_MAP=2 node tests/great-lens.js <outdir> [building] [spots] [light]      ... or: dusk (the change of light alone)
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const out = resolve(process.argv[2]), id = process.argv[3] || 'pantheon', many = +(process.argv[4] || 250), light = process.argv[5] || 'day'
const { fresh, saveKey } = await import('../src/game/game.js')
const { great, without, within } = await import('../src/landmarks/great.js')
const { walkable } = await import('../src/city/world.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
await mkdir(out, { recursive: true })
let n = 7
const rand = () => ((n = (n * 1103515245 + 12345) % 2147483648), n / 2147483648) // the same spots every time
const o = great[id], browser = await webkit.launch()
const first = o && without(o, ...o.venue)
try {
  const page = await (await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })).newPage()
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message))
  await page.route('**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,travel,get view(){return view}}' })
  })
  const s = fresh()
  Object.assign(s, { tips: 31, graduate: true, calendar: 7, denarii: 500 }, o ? { x: Math.round(first.x), z: Math.round(first.z) } : {})
  delete s.intro
  await page.addInitScript(([k, s]) => {
    localStorage.setItem(k, JSON.stringify(s))
    localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
  }, [saveKey, process.env.ROME_MAP === '2' ? saveFile(s) : s])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11' + (process.env.ROME_MAP === '2' ? '&map=2' : ''))
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  await page.click('#begin')
  await page.waitForTimeout(6000)
  await page.addStyleTag({ content: '#viaCard,#questCard,#callout,#labels,#film,body>*:not(canvas):not(main):not(script){display:none!important}' })
  await page.evaluate(() => {
    const r = window.__t.view.renderer, draw = r.render
    r.render = function (scene, camera) { if (camera.isPerspectiveCamera && !this.getRenderTarget()) window.__seen = { scene, camera }; return draw.apply(this, arguments) }
    window.__long = []
    let last = performance.now()
    const tick = (t) => { if (t - last > 35) window.__long.push(Math.round(t - last)); last = t; requestAnimationFrame(tick) }
    requestAnimationFrame(tick)
  })
  if (!o) {
    // Twice round the lights: what is only slow the first time is something being made ready.
    for (const l of ['day', 'dusk', 'night', 'day', 'dusk', 'night']) {
      const r = await page.evaluate(async (l) => {
        const v = window.__t.view, names = () => (v.renderer.info.programs || []).map((p) => p.cacheKey), before = new Set(names()), was = { ...v.renderer.info.memory }
        window.__long.length = 0
        v.light(l)
        await new Promise((d) => setTimeout(d, 3000))
        return { long: window.__long.splice(0), programs: before.size, made: names().filter((k) => !before.has(k)).map((k) => k.slice(0, 90)), was, now: { ...v.renderer.info.memory } }
      }, l)
      console.log(l, JSON.stringify(r))
    }
  } else {
    await page.evaluate((l) => window.__t.view.light(l), light)
    await page.waitForTimeout(1500)
    const cells = []
    for (let x = Math.floor(o.x - o.reach); x < o.x + o.reach; x++) for (let z = Math.floor(o.z - o.reach); z < o.z + o.reach; z++) { const [u, v] = within(o, x, z); if (walkable(x, z) && o.height(u, v) !== null && Math.abs(u) < o.plot[0] && Math.abs(v) < o.plot[1]) cells.push([x, z, u, v]) }
    const faults = [], near = [], seen = []
    for (let i = 0; i < many; i++) {
      const [x, z, u, v] = cells[Math.floor(rand() * cells.length)], yaw = rand() * 6.283, pitch = 0.1 + rand() * 0.45, zoom = 16 + rand() * 10
      await page.evaluate(([x, z, ...c]) => (window.__t.travel(null), Object.assign(window.__t.p, { x, z }), globalThis.__cam(...c)), [x, z, yaw, pitch, zoom])
      await page.waitForTimeout(550)
      const r = await page.evaluate(async ([x, z]) => {
        const T = await import('three'), { scene, camera } = window.__seen, ray = new T.Raycaster()
        const eye = camera.getWorldPosition(new T.Vector3()), list = []
        scene.traverseVisible((m) => {
          if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || Array.isArray(m.material) || m.material.transparent || m.geometry.index === null && !m.geometry.attributes.position) return
          for (let q = m; q; q = q.parent) if (q.userData.person) return
          m.geometry.boundingSphere || m.geometry.computeBoundingSphere()
          const b = m.geometry.boundingSphere.clone().applyMatrix4(m.matrixWorld)
          if (b.distanceToPoint(eye) < 1) list.push(m)
        })
        const sides = list.map((m) => m.material.side)
        for (const m of list) m.material.side = 2 // inside a statue only the backs of its faces are there to hit
        const hit = (at, far) => { ray.setFromCamera(new T.Vector2(...at), camera); ray.near = 0; ray.far = far; return ray.intersectObjects(list, false)[0]?.distance ?? 99 }
        const him = Math.hypot(eye.x - x, eye.z - z)
        const d = [[0, 0], [-0.8, 0], [0.8, 0], [0, 0.8], [0, -0.8], [-0.8, 0.8], [0.8, 0.8]].map((a) => +hit(a, Math.max(0.3, Math.min(1.2, him - 0.5))).toFixed(2))
        // Proof that the rays see the building at all: how far the middle of the picture is, him apart.
        const middle = hit([0, 0.5], 80)
        list.forEach((m, i) => (m.material.side = sides[i]))
        return { middle, d, him: +him.toFixed(1) }
      }, [x, z])
      seen.push(r.middle)
      const solid = r.d.filter((q) => q < 0.8).length
      if (solid >= 2 || r.him < 1.3) {
        const row = { at: [+u.toFixed(1), +v.toFixed(1)], yaw: +(yaw - o.yaw).toFixed(2), pitch: +pitch.toFixed(2), zoom: +zoom.toFixed(0), him: r.him, d: r.d }
        ;(solid >= 2 ? faults : near).push(row)
        console.log(solid >= 2 ? 'SOLID' : 'close', i, JSON.stringify(row))
        if (faults.length + near.length <= 24) await page.screenshot({ path: `${out}/${solid >= 2 ? 'solid' : 'close'}-${i}.jpg`, type: 'jpeg', quality: 70 })
      }
    }
    seen.sort((a, b) => a - b)
    console.log('the rays meet something in', seen.filter((q) => q < 99).length, 'views; middle distance', seen[many >> 1].toFixed(1))
    console.log(id, many, 'views;', faults.length, 'with something solid before the lens;', near.length, 'with him under 1.3 m away')
  }
} finally {
  await browser.close()
  server.close()
}
process.exit(0)
