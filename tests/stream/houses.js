// 6,319 far houses at the approved plan's plots (plots.json): what choosing, culling and drawing them costs, from the
// street and from a hilltop, four ways. A bare page: today's far models and town-batch.js's own classes, no city.
import { readFileSync } from 'node:fs'
import { base, wait, done, pct } from './lib.js'
import { webkit, devices } from 'playwright'
import { before, started, processes } from '../m3-meter.js'
const plots = JSON.parse(readFileSync(process.env.PLOTS || '/Users/cameronfleet/rome-models/plan/v1.1/plots.json')).map((p) => [p.x, p.z, p.w, p.d, p.yaw, p.model.split('/')[0]])
const out = process.env.OUT
for (const mode of (process.env.MODES || 'merged,simple').split(',')) {
  const b = await webkit.launch(), old = before()
  const page = await (await b.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })).newPage()
  page.on('pageerror', (e) => console.log('ERR', e.message)); page.on('console', (m) => m.type() === 'error' && !/Failed to load/.test(m.text()) && console.log(m.text().slice(0, 200)))
  await page.route('**/probe.html', (r) => r.fulfill({ contentType: 'text/html', body: '<meta name=viewport content="width=device-width"><script type="importmap">{ "imports": { "three": "./node_modules/three/build/three.module.js" } }</script><body style="margin:0"><canvas id=c style="width:100vw;height:100vh"></canvas>' }))
  await page.goto(base + '/probe.html')
  const own = started(old)
  const t = await page.evaluate(async ([plots, mode]) => {
    const T = await import('three'), { Town } = await import('./town-batch.js'), { room } = await import('./town-mesh.js'), { plan, take } = await import('./models/houses-far.js'), L = await import('./landscape.js')
    L.relief()
    const t0 = performance.now()
    const r = new T.WebGLRenderer({ canvas: c, antialias: true }); r.setPixelRatio(1.45); r.setSize(innerWidth, innerHeight, false)
    const scene = new T.Scene(); scene.background = new T.Color(0xf6d8ba); scene.fog = new T.Fog(0xf6d8ba, 51, 290)
    const sun = new T.DirectionalLight(0xffedce, 2.5); sun.position.set(-172, 285, 130); scene.add(sun, new T.HemisphereLight(0xe1ebff, 0xffccd6, 1.6))
    const floor = new T.Mesh(new T.PlaneGeometry(3500, 2800), new T.MeshLambertMaterial({ color: 0xc6a67c })); floor.rotation.x = -Math.PI / 2; scene.add(floor)
    const kit = room(plan), first = take(); kit.fill('far', first.far); kit.fill('mid', first.mid)
    const MAP = { insula: ['tower', 'towerLow', 'balcony', 'balconyLow'], domus: ['cottage', 'upright'], thermopolium: ['balconyAwning', 'leaning'], horreum: ['upright'], bakery: ['leaning'], fullonica: ['balconyLow'] }
    const things = plots.map(([x, z, w, d, yaw, k], i) => { let id = MAP[k][i % MAP[k].length]; if (id.endsWith('Awning')) id = 'balconyLow'; return { x, z, y: 5, r: 12, tint: [0xf0dcc0, 0xc66a44, 0xb63a2e], parts: [{ k: id, x, z, yaw, sx: 1, sy: 1, sz: 1 }] } })
    const camera = new T.PerspectiveCamera(34, innerWidth / innerHeight, 0.5, 400)
    const S = 128, cells = new Map(), key = (o) => Math.floor(o.x / S) + ',' + Math.floor(o.z / S)
    for (const o of things) { const k = key(o); cells.has(k) ? cells.get(k).push(o) : cells.set(k, [o]) }
    const blocks = [...cells].map(([k, list]) => { const [i, j] = k.split(',').map(Number); return { list, x: (i + 0.5) * S, z: (j + 0.5) * S, ball: new T.Sphere(new T.Vector3((i + 0.5) * S, 8, (j + 0.5) * S), S * 0.85 + 8), on: false } })
    const frustum = new T.Frustum(), m4 = new T.Matrix4()
    const sight = () => { frustum.setFromProjectionMatrix(m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)) }
    let update = () => {}, bytes = 0
    const town = new Town({ root: scene, kit, things, near: { most: 0, reach: 0 }, mid: { reach: 0 }, name: 'far' })
    if (mode === 'town') update = () => town.update(camera, 0, 0.016)
    else if (mode === 'blocks') {
      // The same instances, but a whole block is looked at, not each house.
      for (const o of things) for (const p of o.parts) town.batch.setVisibleAt(p.id, false)
      update = () => { sight(); for (const q of blocks) { const on = frustum.intersectsSphere(q.ball) && Math.hypot(q.x - camera.position.x, q.z - camera.position.z) < 400 + S; if (on === q.on) continue; q.on = on; for (const o of q.list) for (const p of o.parts) town.batch.setVisibleAt(p.id, on) } }
    } else {
      scene.remove(town.batch)
      const mat = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide })
      const v = new T.Vector3(), v2 = new T.Vector3()
      const simple = () => { const g = new T.BoxGeometry(1, 1, 1), roof = new T.ConeGeometry(0.78, 1, 4, 1, true); roof.rotateY(Math.PI / 4); return [g, roof] }
      const [bx, rf] = simple()
      for (const q of blocks) {
        const pos = [], col = [], idx = []
        for (const o of q.list) {
          const p = o.parts[0]
          if (mode === 'merged') {
            const [s, n] = kit.models[p.k].far, map = new Map()
            for (let i = s; i < s + n; i++) { const a = kit.index[i]; if (!map.has(a)) { map.set(a, pos.length / 3); v.fromArray(kit.pos, a * 4).applyMatrix4(p.matrix); pos.push(v.x, v.y, v.z); col.push(kit.tint[a * 4], kit.tint[a * 4 + 1], kit.tint[a * 4 + 2], 255) } idx.push(map.get(a)) }
          } else {
            const { box, u } = kit.models[p.k], W = box[3] - box[0], H = box[4] - box[1], D = box[5] - box[2], cs = Math.cos(p.yaw), sn = Math.sin(p.yaw)
            for (const [g, h0, h1, w, d, tint] of [[bx, 0, H * 0.78, W * 0.86, D * 0.86, [226, 200, 170]], [rf, H * 0.76, H, W, D, [190, 96, 62]]]) {
              const at = pos.length / 3, P = g.attributes.position
              for (let i = 0; i < P.count; i++) { const a = P.getX(i) * w, c2 = P.getZ(i) * d; pos.push(p.x + a * cs + c2 * sn, h0 + (P.getY(i) + 0.5) * (h1 - h0), p.z - a * sn + c2 * cs); col.push(...tint, 255) }
              for (let i = 0; i < g.index.count; i++) idx.push(at + g.index.getX(i))
            }
          }
        }
        const g = new T.BufferGeometry(), n = pos.length / 3
        g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
        g.setAttribute('color', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(Uint8Array.from(col), 4), 3, 0, true))
        g.setAttribute('normal', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(n * 4).fill(64), 4), 3, 0, true))
        g.setIndex(n > 65535 ? new T.Uint32BufferAttribute(idx, 1) : new T.Uint16BufferAttribute(idx, 1))
        g.boundingSphere = q.ball
        bytes += n * 16 + idx.length * 2 // (as stream.js packs positions)
        const m = new T.Mesh(g, mat); scene.add(m)
      }
    }
    window.run = async (x, y, z, ax, ay, az, far, fog) => {
      camera.far = far; camera.updateProjectionMatrix(); scene.fog.far = fog; scene.fog.near = fog - 240
      const iv = [], js = [], up = []; let last = 0
      for (let f = 0; f < 150; f++) await new Promise((ok) => requestAnimationFrame(() => {
        const a = performance.now(); if (last) iv.push(a - last); last = a
        const turn = f * 0.012, dx = ax - x, dz = az - z
        camera.position.set(x, y, z); camera.lookAt(x + dx * Math.cos(turn) - dz * Math.sin(turn), ay, z + dx * Math.sin(turn) + dz * Math.cos(turn)); camera.updateMatrixWorld()
        update(); up.push(performance.now() - a); r.render(scene, camera); js.push(performance.now() - a); ok()
      }))
      return { iv, js, up, calls: r.info.render.calls, tris: r.info.render.triangles, ranges: town.batch._multiDrawCount }
    }
    return { ms: performance.now() - t0, blocks: blocks.length, bytes }
  }, [plots, mode])
  await wait(1500)
  console.log(mode, 'build ms', Math.round(t.ms), 'blocks', t.blocks, 'merged MB', (t.bytes / 1048576).toFixed(1), 'mem', JSON.stringify(processes(own)))
  // The street in the densest part, zoomed out over it, and a hilltop with everything in view (no fog at 900 m: the worst case).
  const [cx, cz] = plots.map((p) => [p, plots.filter((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 150).length]).sort((a, b) => b[1] - a[1])[0][0]
  for (const [n, a] of [['street', [cx, 9, cz + 25, cx, 2, cz, 382, 290]], ['zoomed out', [cx, 110, cz + 140, cx, 0, cz, 382, 409]], ['hilltop, 900 m clear', [cx, 55, cz, cx + 300, 0, cz - 100, 900, 900]]]) {
    const f = await page.evaluate((a) => run(...a), a), m = (l, q) => pct(l, q).toFixed(1)
    console.log('  ', n.padEnd(22), 'frame', m(f.iv, 0.5), m(f.iv, 0.95), 'js', m(f.js, 0.5), m(f.js, 0.95), 'choosing', m(f.up, 0.5), m(f.up, 0.95), 'draw calls', f.calls, 'ranges', f.ranges, 'ktris', Math.round(f.tris / 1000))
    if (out) await page.screenshot({ path: out + '/houses-' + mode + '-' + n.split(' ')[0].replace(',', '') + '.png' })
  }
  await b.close()
}
done()
