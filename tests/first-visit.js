// What a first visit costs, in WebKit at iPhone size. A phone builds each shader the first time something is drawn with
// it, and that can stop a frame for a tenth of a second or more. This Mac keeps the shaders it has built before, so every
// other test here misses it: this one shifts each shader by next to nothing, another shift every run, so none is known.
// It lists every slow frame from the start on, with the shaders built in it and what they paint: a walk across the city,
// a fight's ground, a shop, a room, dusk and night, Ostia and back.
// It fails if a surface is drawn that ready.js had not made ready by then: add it there (or to landmarkKinds, houseKinds).
//   [ROME_MAP=2] node tests/first-visit.js [known] [hasty] [stream] [aventine]     known: with the shaders the Mac may have kept; hasty: he walks off at once;
//   stream: loading by area (stream.js); aventine: instead of the tour, one way on foot from the Forum by the Velabrum and
//   the river to the Aventine and back, at 20 m/s, which is how the stop at (-250, 174) was found
import { once } from 'node:events'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const known = process.argv.includes('known'), hasty = process.argv.includes('hasty')
const { fresh, saveKey } = await import('../src/game/game.js')
const { sites, shops } = await import('../src/city/world.js')
const { great, without } = await import('../src/landmarks/great.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const browser = await webkit.launch()
let bad = 0
try {
  const page = await (await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })).newPage()
  page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message)))
  await page.route('**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,travel,cross,get view(){return view}}' })
  })
  const s = fresh()
  Object.assign(s, { tips: 255, graduate: true, calendar: 7, denarii: 500, x: 0, z: 12 })
  delete s.intro
  await page.addInitScript(([k, s, n]) => {
    localStorage.setItem(k, JSON.stringify(s))
    localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
    if (n) {
      const own = WebGL2RenderingContext.prototype.shaderSource
      WebGL2RenderingContext.prototype.shaderSource = function (sh, text) {
        const i = text.lastIndexOf('}')
        return own.call(this, sh, text.slice(0, i) + (/pc_fragColor/.test(text) ? ' pc_fragColor.r += ' + n + 'e-9;' : /gl_Position/.test(text) ? ' gl_Position.x += ' + n + 'e-12;' : '') + '\n}')
      }
    }
    Object.assign(window, { __log: [], __phase: 'start', __scenes: new Set() })
    const seen = new Set(), about = (r, made) => {
      const who = new Map()
      for (const scene of window.__scenes) scene.traverse((o) => {
        for (const m of [o.material].flat()) {
          const p = m && r.properties?.get(m).currentProgram
          if (!p || !made.includes(p) || who.has(p)) continue
          const names = []
          for (let q = o; q && names.length < 3; q = q.parent) if (q.name) names.push(q.name)
          who.set(p, `${o.userData.ready ? 'ready: ' : ''}${o.type} ${m.type.replace('Mesh', '').replace('Material', '')}${m.transparent ? ' see-through' : ''} ${Object.keys(m.defines || {}).filter((k) => k !== 'STANDARD').join('+')} ${names.join(' in ')} ${o.geometry?.attributes.position?.count ?? ''} at ${[12, 14].map((i) => Math.round(o.matrixWorld.elements[i]))} box ${o.geometry?.boundingSphere ? [o.geometry.boundingSphere.center.x, o.geometry.boundingSphere.center.z, o.geometry.boundingSphere.radius].map(Math.round) : ''}`.replace(/ +/g, ' '))
        }
      })
      // What sets it apart from the most similar shader there was already.
      const apart = (p) => {
        const mine = p.cacheKey.split(',')
        let best = null
        for (const q of r.info.programs) {
          if (made.includes(q)) continue
          const k = q.cacheKey.split(','), d = k.length === mine.length ? mine.flatMap((v, i) => (v === k[i] ? [] : [i + ': ' + k[i].slice(0, 40) + ' to ' + v.slice(0, 40)])) : null
          if (d && (!best || d.length < best.length)) best = d
        }
        return best?.slice(0, 5).join('; ') || 'of a new sort'
      }
      return made.map((p) => (who.get(p) || p.name) + ' [' + apart(p) + ']')
    }
    let last = performance.now(), hooked = false
    const tick = (t) => {
      const ms = t - last, view = window.__t?.view, r = view?.renderer
      last = t
      if (r && !hooked) {
        hooked = true
        window.__title = performance.now()
        const draw = r.render
        r.render = function (scene, camera) { window.__scenes.add(scene); return draw.apply(this, arguments) }
      }
      if (view && !window.__ready && !(view.shadersLeft > 0) && window.__frames > 8) window.__ready = performance.now()
      if (r) window.__frames = (window.__frames || 0) + 1
      const made = (r?.info.programs || []).filter((p) => !seen.has(p) && seen.add(p))
      if (ms > 45 || made.length) window.__log.push({ phase: window.__phase, at: Math.round(t), ms: Math.round(ms), x: Math.round(window.__t?.p.x), z: Math.round(window.__t?.p.z), left: view?.shadersLeft ?? null, made: made.length ? about(r, made) : [] })
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [saveKey, s, known ? null : (1 + Math.random() * 8).toFixed(6)])
  const go = (f, a) => page.evaluate(f, a), wait = (ms) => page.waitForTimeout(ms)
  const phase = async (name, f) => { await go((n) => (window.__phase = n), name); await f() }
  await page.goto('http://127.0.0.1:' + server.address().port + '/?hour=11' + (process.env.ROME_MAP === '2' ? '&map=2' : '') + (process.argv.includes('stream') ? '&stream=1' : ''))
  await page.waitForFunction(() => window.__t?.view && document.querySelector('#begin'), null, { timeout: 90000 })
  if (!hasty) await phase('title', async () => { await page.waitForFunction(() => window.__ready, null, { timeout: 60000 }); await wait(500) })
  await phase(hasty ? 'off at once' : 'first steps', async () => {
    await page.click('#begin')
    const t0 = await go(() => performance.now())
    await go((to) => { const p0 = { ...window.__t.p }; window.__t.travel(to); const see = () => (Math.hypot(window.__t.p.x - p0.x, window.__t.p.z - p0.z) > 0.5 ? (window.__stepped = performance.now()) : requestAnimationFrame(see)); see() }, { x: sites.circus?.x ?? 200, z: sites.circus?.z ?? 200 })
    await page.waitForFunction(() => window.__stepped, null, { timeout: 30000 })
    console.log(await go((t0) => `title after ${Math.round(window.__title)} ms, first step ${Math.round(window.__stepped - t0)} ms after the tap, all ready ${window.__ready ? 'after ' + Math.round(window.__ready) + ' ms' : 'not yet'}`, t0))
    await wait(12000)
  })
  if (process.argv.includes('aventine')) {
    const stops = [[0, 12], [-220, 43], [-250, 174], [-320, 848]]
    for (const [name, way] of [['to the Aventine', stops], ['and back', [...stops].reverse()]]) await phase(name, () => go(async (stops) => {
      const { route, nearest } = await import('/world.js'), line = [], { p } = window.__t
      window.__t.travel(null)
      for (let i = 0; i + 1 < stops.length; i++) line.push(...route(...[stops[i], stops[i + 1]].map(([x, z]) => nearest({ x, z }))))
      await new Promise((done) => {
        let i = 0, was = performance.now()
        const step = (t) => {
          let far = Math.min(0.1, (t - was) / 1000) * 20
          was = t
          for (; i < line.length && far > 0; ) {
            const x = line[i].x - p.x, z = line[i].z - p.z, d = Math.hypot(x, z), k = Math.min(1, far / (d || 1))
            p.x += x * k; p.z += z * k; far -= d
            if (k === 1) i++
          }
          i < line.length ? requestAnimationFrame(step) : done()
        }
        requestAnimationFrame(step)
      })
    }, way))
    for (const l of ['dusk', 'day']) await phase(l, async () => { await go((l) => window.__t.view.light(l), l); await wait(3000) })
  } else {
  for (const k of ['arena', 'thermae', 'pantheon'].filter((k) => sites[k])) await phase('walk to ' + k, async () => { await go((to) => window.__t.travel(to), { x: sites[k].x, z: sites[k].z }); await wait(12000) })
  const stand = (name, x, z) => phase(name, async () => { await go(([x, z]) => (window.__t.travel(null), Object.assign(window.__t.p, { x, z })), [Math.round(x), Math.round(z)]); await wait(4000) })
  for (const [name, x, z] of [['river temples', -180, 187], ['north', -90, -430], ['south', 205, 440], ['east', 560, -120], ['hills', 300, -480], ['arena', 276, 104], ['shop', shops[0].x, shops[0].z]]) await stand('at the ' + name, x, z)
  // The great buildings of the bigger city: the crowd, painted words, and sunlight through a roof.
  for (const k of ['colosseum', 'forumtrajan', 'pantheon'].filter((k) => great[k])) { const q = without(great[k], ...great[k].venue); await stand('in ' + great[k].name, q.x, q.z) }
  for (const l of ['dusk', 'night', 'day']) await phase(l, async () => { await go((l) => window.__t.view.light(l), l); await wait(3000) })
  await stand('back in the Forum', 0, 12)
  if (await go(() => !!window.__t.cross)) for (const to of ['ostia', 'rome']) await phase('to ' + to, async () => { console.log('to', to, await go((to) => window.__t.cross(to), to)); await wait(9000) })
  }
  const log = await go(() => window.__log)
  // Built by the game itself, once play had begun and ready.js had nothing left to do.
  const late = log.filter((q) => !['start', 'title', 'to ostia'].includes(q.phase) && q.left === 0).filter((q) => q.made.some((k) => !k.startsWith('ready: ')))
  for (const q of log) console.log(`${q.phase.padEnd(20)} ${String(q.ms).padStart(5)} ms (${q.x}, ${q.z}) ${q.made.map((k) => (late.includes(q) ? k : k.replace(/ \[.*/, ''))).join(' | ')}`)
  const stops = log.filter((q) => q.phase !== 'start' && q.ms > 80)
  console.log(`${late.length} frames built a shader that was not ready; ${stops.length} stops of more than 80 ms after the start (${stops.map((q) => q.phase + ' ' + q.ms).join(', ')})`)
  if (await go(() => window.__t.view.shadersLeft !== undefined)) bad += late.length
} finally {
  await browser.close()
  server.close()
}
console.log(bad ? 'FAILED' : 'PASS')
process.exit(bad ? 1 : 0)
