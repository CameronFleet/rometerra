// The memory work in a real browser (WebKit, iPhone size), with a clock of our own so that a picture can be taken twice:
//   redraw    every shape's GPU copy thrown away and drawn again: not one pixel may differ
//   lost      the phone takes the graphics away and gives them back: the same picture, shadows too
//   ostia     the same there, where the sun has a shadow map of its own, and back in Rome after losing them in Ostia
//   lamps     they come on at dusk after either
//   walk      across the city and back: what he left behind leaves the GPU, and no frame sends too much on the way back
//   flyover   what a film drew far from him goes again afterwards
//   ONLY=walk,...   node tests/memory-check.js
import assert from 'node:assert/strict'

import { fresh, saveKey } from '../src/game/game.js'
import { guideOff } from './guide-off.js'
import { boot, sizes, benign } from './m1-helpers.js'
const only = process.env.ONLY?.split(','), run = (k) => !only || only.includes(k)
const env = await boot(), errors = []
const page = await env.browser.newPage({ ...env.devices['iPhone 13'], ...sizes.iphone })
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !benign.test(m.text()) && errors.push(m.text().slice(0, 200)))
const patch = (file, edit) => page.route('**/' + file, async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: edit(await a.text()) }) })
await patch('main.js', (t) => t + '\nwindow.__t={p,travel,cross,get view(){return view}}')
await patch('view.js', (t) => { const to = t.replace('    dress,\n', '    dress,\n    get keeper() { return keep },\n'); assert.notEqual(to, t); return to })
await page.addInitScript(guideOff)
await page.addInitScript(([k, d]) => localStorage.setItem(k, JSON.stringify(d)), [saveKey, { ...fresh(), track: 'orders', tips: 255, graduate: true, calendar: 7, x: 0, z: 12 }])
await page.addInitScript(() => {
  let now = 1000, queue = [], id = 0, seed = 5, sent = 0
  Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  performance.now = () => now
  Date.now = () => 1.8e12 + now
  window.requestAnimationFrame = (f) => (queue.push([++id, f]), id)
  window.cancelAnimationFrame = (i) => (queue = queue.filter((c) => c[0] !== i))
  const G = WebGL2RenderingContext.prototype
  for (const [n, i] of [['bufferData', 1], ['bufferSubData', 2]]) { const o = G[n]; G[n] = function (...a) { sent += a[i]?.byteLength || 0; return o.apply(this, a) } }
  // n frames of `ms` each. Returns the most bytes sent to the GPU in one of them.
  window.__step = (n, ms = 1000 / 60) => { let most = 0; for (let i = 0; i < n; i++) { now += ms; sent = 0; const list = queue; queue = []; for (const [, f] of list) f(now); most = Math.max(most, sent) } return most }
  // The same moment drawn once more, as pixels (read before the browser takes the frame away).
  window.__picture = () => {
    seed = 77
    __step(1, 0)
    const gl = __t.view.renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, out = new Uint8Array(w * h * 4)
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, out)
    return out
  }
  window.__differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++; return n }
  window.__colours = (a) => { const s = new Set(); for (let i = 0; i < a.length; i += 404) s.add((a[i] << 16) | (a[i + 1] << 8) | a[i + 2]); return s.size }
})
const E = (f, a) => page.evaluate(f, a), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const faults = [], check = (ok, line) => (console.log(ok ? 'ok     ' : 'FAILED ', line), ok || faults.push(line))
try {
  await page.goto(env.url + '/?hour=11')
  await page.waitForFunction(() => window.__t?.view, null, { polling: 200 })
  await E(() => (__step(3), document.querySelector('#begin').click(), __step(30)))
  await wait(6000) // (the houses' and landmarks' near versions arrive)
  await E(() => __step(60))
  const stand = (x, z) => E(([x, z]) => (Object.assign(__t.p, { x, z }), __step(150)), [x, z])
  const SPOTS = [[0, 12], [-90, -430], [205, 440], [300, -480], [150, -60], [270, 120]]
  if (run('redraw'))
    for (const [x, z] of SPOTS) {
      await stand(x, z)
      const r = await E(() => {
        const a = __picture(), still = __differ(a, __picture())
        const { list } = __t.view.keeper
        for (const q of list) q.g.dispose()
        return { still, differ: __differ(a, __picture()), colours: __colours(a), shapes: list.length }
      })
      check(!r.still && !r.differ && r.colours > 50 && r.shapes > 1000, `redraw at ${x}, ${z}: ${r.differ} pixels differ (${r.still} without), ${r.colours} colours, ${r.shapes} shapes thrown away`)
    }
  if (run('lost'))
    for (const [x, z] of [[0, 12], [150, -60]]) {
      await stand(x, z)
      await E(() => { window.__before = __picture(); window.__lose = __t.view.renderer.getContext().getExtension('WEBGL_lose_context'); __lose.loseContext() })
      await wait(500)
      await E(() => (__step(2, 0), __lose.restoreContext()))
      await wait(1500)
      const r = await E(() => (__picture(), { differ: __differ(__before, __picture()), all: __before.length / 4 }))
      check(r.differ < r.all / 2000, `lost at ${x}, ${z}: ${r.differ} of ${r.all} pixels differ once the graphics are back`)
    }
  const cross = async (to) => {
    await E(() => (window.__pump = setInterval(() => __step(1), 16)))
    const went = await E((to) => __t.cross(to), to)
    await wait(1500)
    await E(() => (clearInterval(__pump), __step(30)))
    return went
  }
  const lose = async () => {
    await E(() => { window.__lose = __t.view.renderer.getContext().getExtension('WEBGL_lose_context'); __lose.loseContext() })
    await wait(500)
    await E(() => (__step(2, 0), __lose.restoreContext()))
    await wait(1500)
  }
  if (run('ostia')) {
    // As it is; with the shadows drawn afresh; and with none.
    const shadows = () => E(() => {
      const { renderer, scene } = __t.view, suns = []
      __picture()
      const a = __picture()
      renderer.shadowMap.needsUpdate = true
      __picture()
      const fresh = __differ(a, __picture())
      scene.traverse((o) => o.isDirectionalLight && o.castShadow && suns.push(o))
      for (const o of suns) o.castShadow = false
      const none = __differ(a, __picture())
      for (const o of suns) o.castShadow = true
      return { fresh, none, all: a.length / 4 }
    })
    await stand(0, 12)
    check(await cross('ostia'), 'ostia: there')
    await E(() => (__picture(), (window.__before = __picture())) && 0)
    await lose()
    const r = await E(() => (__picture(), { differ: __differ(__before, __picture()), all: __before.length / 4 }))
    check(r.differ < r.all / 2000, `ostia: ${r.differ} of ${r.all} pixels differ once the graphics are back`)
    const o = await shadows()
    check(o.fresh < o.all / 2000 && o.none > o.all / 200, `ostia: ${o.fresh} pixels change when its shadows are drawn afresh, ${o.none} without them`)
    await lose()
    check(await cross('rome'), 'ostia: back, the graphics lost once more before leaving')
    for (const [x, z] of [[0, 12], [150, -60]]) {
      await stand(x, z)
      const q = await shadows()
      check(q.fresh < q.all / 2000 && q.none > q.all / 200, `ostia: in Rome again at ${x}, ${z}, ${q.fresh} pixels change when the shadows are drawn afresh, ${q.none} without them`)
    }
  }
  if (run('lamps')) {
    const light = (l) => E((l) => (__t.view.light(l), __step(150)), l)
    // Between the two temples by the river, whose lamps have a glow of their own (landmark-view.js).
    const lit = () => E(() => {
      __picture()
      const a = __picture(), glows = []
      __t.view.scene.traverseVisible((o) => o.isPoints && o.material.blending === 2 && glows.push(o))
      for (const o of glows) o.visible = false
      const without = __differ(a, __picture())
      for (const o of glows) o.visible = true
      return { glows: glows.length, without, all: a.length / 4 }
    })
    const good = (r) => r.glows > 0 && r.without > 300
    await stand(-180, 187)
    await wait(3000)
    await light('day')
    await lose()
    await light('dusk')
    const r = await lit()
    check(good(r), `lamps: lit at dusk after the graphics were lost by day (${r.glows} glows, ${r.without} pixels)`)
    await E(() => (__picture(), (window.__before = __picture())) && 0)
    await lose()
    const q = await E(() => (__picture(), { differ: __differ(__before, __picture()), all: __before.length / 4 }))
    check(q.differ < q.all / 2000, `lamps: ${q.differ} of ${q.all} pixels differ when they are lost at dusk`)
    await light('day')
    check((await lit()).glows === 0, 'lamps: out by day')
    check((await cross('ostia')) && (await cross('rome')), 'lamps: to Ostia and back')
    await stand(-180, 187)
    await light('dusk')
    const o = await lit()
    check(good(o), `lamps: lit at dusk after coming back from Ostia (${o.glows} glows, ${o.without} pixels)`)
    await light('day')
  }
  const gpu = () => E(() => __t.view.renderer.info.memory.geometries)
  if (run('walk')) {
    const line = await E(async (stops) => {
      const { route, nearest } = await import('/world.js'), out = []
      for (let i = 0; i + 1 < stops.length; i++) { const at = (q) => nearest({ x: q[0], z: q[1] }); out.push(...route(at(stops[i]), at(stops[i + 1])).map((q) => [q.x, q.z])) }
      return out
    }, [[900, -100], [560, -120], [270, 120], [0, 12], [-90, -430]])
    // A metre a frame: 60 m a second, eight times his run.
    const go = (list) => E((list) => { let most = 0, at = null; for (const [x, z] of list) { Object.assign(__t.p, { x, z }); const n = __step(1); if (n > most) (most = n), (at = [x, z]) } return { most: most / 1048576, at } }, list)
    await stand(...line[0])
    await go(line)
    const there = await gpu(), back = await go(line.slice().reverse()), here = await gpu(), again = await go(line)
    check(there < 1300 && here < 1300, `walk: ${there} and ${here} shapes on the GPU after each way (over 2,500 when nothing is let go)`)
    check(Math.max(back.most, again.most) < 6, `walk: the most sent in one frame is ${back.most.toFixed(2)} MB on the way back (at ${back.at}) and ${again.most.toFixed(2)} on the third (at ${again.at})`)
  }
  if (run('flyover')) {
    await stand(-90, -430)
    await E(() => __step(300))
    const before = await gpu()
    await E(() => { for (const [eye, aim] of [[[40, 60, 80], [0, 5, 0]], [[330, 70, 420], [250, 5, 330]], [[-330, 60, 300], [-400, 5, 200]], [[560, 60, 0], [500, 5, -100]], [[300, 60, 760], [290, 5, 690]], [[480, 60, -520], [460, 5, -610]], [[250, 60, 200], [280, 5, 100]]]) __t.view.sweep({ eye, aim }) })
    const flying = await gpu()
    await E(() => __step(400))
    const after = await gpu()
    check(flying > before + 200 && after < before + (flying - before) / 3, `flyover: ${before} shapes on the GPU, ${flying} with the film's, ${after} a few seconds later`)
  }
  const real = errors.filter((e) => !/object does not belong to this context|too many errors|Context Lost/i.test(e))
  check(!real.length, 'no errors' + (real.length ? ': ' + real.slice(0, 3).join(' | ') : ''))
} finally {
  await env.close()
}
console.log(faults.length ? faults.length + ' failed' : 'PASS')
process.exit(faults.length ? 1 : 0)
