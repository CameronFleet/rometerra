// M1 model review renders (WebKit, iPhone 393x659 @2x and desktop 1280x800): every 3D thing M1 added, framed in
// close-up on a plain stage (a harness page served by page.route that imports the game's own builders) and in
// context in the real game (seeded saves; the Lemures fight with the scripted bot of tests/lemures-solo.js).
// OUT=dir (default .playtest/m1-models). ONLY=close|city|lemures runs one group. Reports draw calls and
// triangles of the Lemures close-up stage and of the fight.
import { mkdir, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || '.playtest/m1-models'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const only = process.env.ONLY
const sizes = {
  iphone: { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 },
  desktop: { viewport: { width: 1280, height: 800 } },
}
const report = {}
const errors = []

// ---- the close-up stage ----------------------------------------------------------------------------
const harness = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<script type="importmap">{ "imports": { "three": "./node_modules/three/build/three.module.js" } }</script>
<style>html,body{margin:0;background:#cfc6b4;overflow:hidden}canvas{display:block}#cap{position:fixed;left:8px;top:6px;font:600 13px system-ui;color:#2a2018}</style>
</head><body><div id="cap"></div><script type="module">
import * as T from 'three'
import { person, foundObject } from './art.js'
import { hearthStage } from './hearth-view.js'
import * as LV from './lemures-view.js'
import { relief } from './landscape.js'
import { elevation } from './geography.js'
relief() // the city's terrain lift, so everything stands on the ground as in the game
const renderer = new T.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(devicePixelRatio)
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)
const cam = new T.PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 400)
const day = (cx = 0, cz = 0) => {
  const s = new T.Scene()
  s.background = new T.Color(0xcfc6b4)
  const sun = new T.DirectionalLight(0xffedce, 2.47)
  sun.position.set(-4, 7, 5)
  s.add(sun, new T.HemisphereLight(0xe1ebff, 0xffccd6, 1.58))
  const floor = new T.Mesh(new T.PlaneGeometry(80, 80, 80, 80).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: 0xb9ab90 }))
  floor.position.set(cx, -0.01, cz)
  s.add(floor)
  return s
}
// Camera and target y are above the ground at the target.
const look = (p, t) => {
  const g = elevation(t[0], t[2])
  cam.position.set(p[0], p[1] + g, p[2])
  cam.lookAt(t[0], t[1] + g, t[2])
  cam.updateProjectionMatrix()
}
const cap = (t) => (document.getElementById('cap').textContent = t)
let hearth = null
const H = () => {
  if (hearth) return hearth
  const scene = new T.Scene()
  scene.background = new T.Color(0xcfc6b4)
  const sun = new T.DirectionalLight(0xffedce, 2.47)
  sun.position.set(-4, 7, 5)
  scene.add(sun, new T.HemisphereLight(0xe1ebff, 0xffccd6, 1.58))
  for (const [x, z] of [[-128, -63], [-88, -44], [-30, -15], [595, -230], [628, -218]]) {
    const f = new T.Mesh(new T.PlaneGeometry(40, 40, 40, 40).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: 0xb9ab90 }))
    f.position.set(x, -0.01, z)
    scene.add(f)
  }
  const stage = hearthStage({}, { scene }, { p: { x: 0, z: 0 }, m1: { frame() {}, followed: () => null } })
  for (const m of stage.meshes) m.frustumCulled = false
  return (hearth = scene)
}
// A row of people (ids or [label, id, kit]) facing the camera at angle yaw.
function lineup(list, yaw = 0, wide = 1.5) {
  const scene = day()
  list.forEach((e, i) => {
    const [label, id, kit] = typeof e === 'string' ? [e, e, {}] : e
    const a = id === 'icon' ? { g: foundObject(kit) } : person(id, false, kit)
    a.g.position.x = (i - (list.length - 1) / 2) * wide
    a.g.rotation.y = yaw
    scene.add(a.g)
  })
  return scene
}
window.shots = {
  // The new NPCs (art.js person colours): front, then from behind three-quarters.
  'npcs-house': () => [lineup(['hilarus', 'rex', 'aquila', 'murrius']), [0, 1.6, 9.5], [0, 1.1, 0], 'Hilarus, Rex, Aquila, Murrius'],
  'npcs-road': () => [lineup(['mettius', 'septimus', 'levy', 'levy-gate']), [0, 1.6, 9.5], [0, 1.1, 0], 'Mettius, Septimus, levy (Forum), levy (gate)'],
  'npcs-mood': () => [lineup(['gellia', 'looter', 'knot']), [0, 1.6, 7.5], [0, 1.1, 0], 'Gellia, looter, knot (crowd)'],
  'npcs-house-back': () => [lineup(['hilarus', 'rex', 'aquila', 'murrius'], 2.4), [0, 1.6, 9.5], [0, 1.1, 0], 'from behind'],
  // Gear on Lucius (the Equipment doll is person('hero', cloak, kit)).
  'gear-montefortino': () => [lineup([['front', 'hero', { head: 'montefortino', armour: 'hide' }]], -0.7), [0, 2.4, 4.6], [0, 1.7, 0], 'Montefortino helmet'],
  'gear-pectorale': () => [lineup([['a', 'hero', { armour: 'pectorale', head: 'leathercap' }], ['b', 'hero', { armour: 'pectorale' }]], 0), [0, 1.8, 6], [0, 1.2, 0], 'Bronze pectorale (+ leather cap)'],
  'gear-leathercap': () => [lineup([['a', 'hero', { head: 'leathercap', armour: 'hide' }]], -0.5), [0, 2.1, 3.6], [0, 1.7, 0], 'Leather cap'],
  'gear-lemures': () => [lineup([['a', 'hero', { head: 'lemhood', cape: 'lemshroud', ring: 'lemring', armour: 'hide' }], ['b', 'hero', { head: 'lemhood', cape: 'lemshroud', ring: 'lemring', armour: 'hide' }]], 0), [0, 1.8, 6], [0, 1.2, 0], 'Shroud of the Lemures (hood, shroud, ring)'],
  'gear-lemures-back': () => [lineup([['a', 'hero', { head: 'lemhood', cape: 'lemshroud', ring: 'lemring', armour: 'hide' }]], 2.6), [0, 1.8, 4.5], [0, 1.2, 0], 'Shroud of the Lemures, back'],
  'gear-icons': () => [lineup(['montefortino', 'pectorale', 'leathercap', 'lemhood', 'lemshroud', 'lemring'].map((k) => [k, 'icon', k]), 0, 1.3), [0, 3.2, 6.5], [0, 0.2, 0], 'item icons: montefortino, pectorale, leathercap, lemhood, lemshroud, lemring'],
  // The Hearth clusters (hearth-view.js), in place (world coordinates, unlifted).
  'augur': () => [H(), [-130.4 + 4, 2.6, -67.8 + 5], [-130.2, 1.2, -67.6], 'The augur (lituus, trabea) and the tabernaculum'],
  'auguraculum': () => [H(), [-130 + 12, 9, -67 + 13], [-130, 0.6, -67], 'The auguraculum (templum, tent, seat)'],
  'coops': () => [H(), [-124 + 3.2, 3.2, -59 + 4.5], [-124, 0.5, -61.2], 'Coops, sacred chickens, Zoilus basket'],
  'coop-people': () => [H(), [-124 + 1, 3.5, -59 + 9.5], [-124.5, 1, -59], 'Pullarius, Pudens, Zoilus, Corax'],
  'stall': () => [H(), [-88 + 5, 2.8, -44 + 4], [-88, 1, -43.6], "Cominia's stall"],
  'treasury': () => [H(), [-31.2 + 3, 2.2, -15.8 + 3.4], [-31.2, 1.1, -15.8], 'Aquila on the treasury steps'],
  'fuller': () => [H(), [593 + 8, 4, -232 + 7], [593 - 3, 1.2, -232], 'Minucius the fuller and his house'],
  'shrine': () => [H(), [628 + 1.3 + 4.5, 3, -218 - 1.3 + 4.5], [628 + 1.3, 1, -218 - 1.3], 'Shrine at the pits'],
  // The Lemures night stage (lemures-view.js build), posed: shades at rest and reaching, the chief.
  lemures: (o = {}) => {
    const b = LV.buildLemuresScene({ gear: [], kit: { armour: 'hide', head: 'cap', weapon: 'gloves', shield: 'parma' } })
    const ax = 636, az = -210
    b.lamp.position.y = elevation(ax - 3.2, az + 1.5) + 2.6
    // Lucius at the centre facing north; shades round him (one reaching), the chief climbing out of his pit.
    const pose = [[-2, -2.4, 0.05], [2.2, -1.8, 1], [0.6, -4.4, 0.5]]
    pose.forEach(([x, z, k], i) => {
      const m = b.shades[i].m
      m.visible = true
      m.position.set(ax + x, 0.15, az + z)
      m.rotation.y = Math.atan2(-x, -z)
      m.morphTargetInfluences[0] = k
      m.material.opacity = 0.42 + k * 0.3
    })
    b.hero.g.position.set(ax, 0.07, az)
    b.hero.g.rotation.y = Math.PI
    b.chief.g.visible = true
    b.chief.g.position.set(ax, 0.07, az - 7.6)
    b.chief.g.rotation.y = 0
    b.carried.intensity = 14
    b.carried.position.set(ax + 0.4, elevation(ax, az - 7.6) + 1.4, az - 7.6)
    const Y = 0.5
    const views = {
      wide: [[ax + Math.sin(Y) * 15, 12.5, az - 1.5 + Math.cos(Y) * 15], [ax, 0.6, az - 1.5], 'Lemures stage (game camera, portrait)'],
      close: [[ax + 4.2, 2.6, az + 0.4], [ax + 0.8, 1.3, az - 2.4], 'Shades, close (one at rest, one reaching)'],
      chief: [[ax + 1.4, 2.4, az - 4.2], [ax, 1.3, az - 7.6], 'The robbers chief (mask, lamp)'],
    }
    const [p, t, label] = views[o.view || 'wide']
    return [b.scene, p, t, label]
  },
  'lemures-close': () => window.shots.lemures({ view: 'close' }),
  'lemures-chief': () => window.shots.lemures({ view: 'chief' }),
}
window.show = (name) => {
  const [scene, p, t, label] = window.shots[name]()
  cap(name + ': ' + label)
  look(p, t)
  renderer.info.reset()
  renderer.render(scene, cam)
  return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }
}
window.ready = true
</script></body></html>`

async function close(browser, size) {
  const page = await browser.newPage(sizes[size])
  page.on('pageerror', (e) => errors.push('close ' + size + ': ' + e.message))
  await page.route(url + '/models.html', (r) => r.fulfill({ contentType: 'text/html', body: harness }))
  await page.goto(url + '/models.html')
  await page.waitForFunction(() => window.ready, null, { timeout: 20000 })
  const names = await page.evaluate(() => Object.keys(window.shots))
  for (const n of names) {
    const info = await page.evaluate((n) => window.show(n), n)
    if (n.startsWith('lemures')) report['close-' + n + '-' + size] = info
    await page.screenshot({ path: out + '/close-' + n + '-' + size + '.png' })
  }
  await page.close()
}

// ---- in context: the real game ----------------------------------------------------------------------
const base = () => {
  const s = fresh()
  delete s.intro
  Object.assign(s, { graduate: true, issued: true })
  s.flags = { ...(s.flags || {}), 'rubicon-news': true } // the city in flight: extras out, shops shuttered
  return s
}
// [name, target x, z, camera offset dx, dy, dz]: Lucius stands near the target; the shot is taken from the city's
// own renderer and scene with a framing camera (the HUD stays on top, as in play).
const places = [
  ['city-aquila-door', -47, -91, 7, 5, 8],
  ['city-treasury', -31, -15.5, 6, 4, 7],
  ['city-forum-levy-mettius', -12, -11, 7, 5, 9],
  ['city-gellia', -20, -2, 5, 3.5, 6],
  ['city-murrius-looter', 116, -88, 8, 5, 9],
  ['city-septimus-gate', -76, -138, 7, 5, 8],
  ['city-auguraculum', -128, -64, 12, 9, 13],
  ['city-coops', -124, -60, 5, 4, 7],
  ['city-stall', -88, -43.5, 5, 3.5, 6],
  ['city-fuller', 591, -231, 9, 6, 9],
  ['city-shrine', 629, -219, 5, 4, 6],
  ['city-shutters', null, null, 2, 6, 11],
]
async function city2(browser, size) {
  for (const [name, tx, tz, dx, dy, dz] of places.filter((q) => !process.env.PLACE || q[0].includes(process.env.PLACE))) {
    const page = await browser.newPage(sizes[size])
    page.on('pageerror', (e) => errors.push('city ' + size + ': ' + e.message))
    let x = tx, z = tz
    if (x == null) {
      // A shuttered shop near the Forum.
      ;[x, z] = await (async () => {
        const { shops } = await import('../src/city/world.js')
        const { cityMood, stallOpen } = await import('../src/city/city-mood.js')
        const m = cityMood(base())
        const shut = shops.map((q, i) => ({ q, i })).filter(({ q, i }) => q.item && !stallOpen(m, i))
        shut.sort((a, b) => Math.hypot(a.q.x, a.q.z) - Math.hypot(b.q.x, b.q.z))
        const q = shut[1].q
        return [q.x, q.z + q.d / 2]
      })()
    }
    const s = base()
    Object.assign(s, { x: x + 2.5, z: z + 2.5 })
    await page.addInitScript(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [saveKey, s])
    await page.goto(url + '/')
    await page.click('#begin')
    await page.waitForFunction(() => !!globalThis.__hearth?.view, null, { timeout: 20000 })
    await page.waitForTimeout(3500)
    await page.evaluate(
      async ([x, z, dx, dy, dz]) => {
        const T = await import('three')
        const { elevation } = await import('./geography.js')
        const v = globalThis.__hearth.view
        const R = v.renderer
        const size = R.getSize(new T.Vector2())
        const cam = new T.PerspectiveCamera(size.x < size.y ? 50 : 38, size.x / size.y, 0.3, 600)
        const g = elevation(x, z)
        cam.position.set(x + dx, g + dy, z + dz)
        cam.lookAt(x, g + 1.1, z)
        // The city in flight, drawn directly (the seeded flag does not survive the new-game opening): shutters
        // and the mood extras on, and the extras kept on (ink-view.js re-applies duty every frame).
        const { moods } = await import('./city-mood.js')
        v.mood(moods.flight)
        for (const id of ['gellia', 'levy', 'levy-gate', 'looter', 'knot', 'mettius']) v.showActor(id, true)
        v.showActor = () => {}
        const render = R.render.bind(R)
        R.render = (sc, c) => render(sc, sc === v.scene ? cam : c)
      },
      [x, z, dx, dy, dz],
    )
    await page.addStyleTag({ content: '#viaCard,#questCard{display:none!important}' })
    await page.waitForTimeout(800)
    await page.screenshot({ path: out + '/' + name + '-' + size + '.png' })
    await page.close()
  }
}

// ---- the Lemures fight (scripted, as tests/lemures-solo.js) --------------------------------------------
function bot() {
  const api = window.__lemures
  const root = document.querySelector('#lemures')
  const pad = root.querySelector('.lm-pad')
  const btn = (a) => root.querySelector('[data-rite="' + a + '"]')
  const fire = (el, type, x, y, id = 1) =>
    el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', clientX: x, clientY: y, isPrimary: true }))
  const centre = (el) => {
    const r = el.getBoundingClientRect()
    return [r.left + r.width / 2, r.top + r.height / 2]
  }
  let aim = null, release = null, stickOn = false, engaged = false
  const react = new Map()
  const sx = 90, sy = innerHeight - 150
  function stick(dx, dz) {
    if (!stickOn) {
      fire(pad, 'pointerdown', sx, sy, 7)
      stickOn = true
    }
    const g = api.stage.yaw
    ;[dx, dz] = [dx * Math.cos(g) - dz * Math.sin(g), dx * Math.sin(g) + dz * Math.cos(g)]
    const d = Math.hypot(dx, dz) || 1
    fire(pad, 'pointermove', sx + (dx / d) * 44, sy + (dz / d) * 44, 7)
  }
  function unstick() {
    if (!stickOn) return
    fire(pad, 'pointerup', sx + 40, sy, 7)
    stickOn = false
  }
  const id = setInterval(() => {
    const st = api.state
    if (!st || st.over) {
      unstick()
      if (st?.over) clearInterval(id)
      return
    }
    const t = api.clock()
    const me = api.stage.me
    let away = null
    for (const tl of st.teles) {
      if (!react.has(tl.id)) react.set(tl.id, t + 700)
      if (t < react.get(tl.id) || Math.hypot(me.x - tl.x, me.z - tl.z) > tl.r + 0.4) continue
      let ax = me.x - tl.x, az = me.z - tl.z
      if (Math.hypot(ax, az) < 0.2) [ax, az] = [-me.x || 1, -me.z]
      if (Math.hypot(me.x + ax, me.z + az) > 10) [ax, az] = [-tl.x, -tl.z]
      away = [ax, az]
    }
    if (away) stick(away[0], away[1])
    else unstick()
    if (st.chief?.hp && t >= st.chief.from + 300 && !engaged && !stickOn) {
      const [u, v] = api.stage.screen(st.chief.x, 1.1, st.chief.z)
      fire(pad, 'pointerdown', u, v, 9)
      fire(pad, 'pointerup', u, v, 9)
      engaged = api.stage.state().you.fight
    }
    if (st.chief?.hp && !st.you.fight) engaged = false
    if (st.banished >= 9) return
    if (aim === null) aim = st.rite.beatAt(Math.max(t, st.beat0)).at
    if (release !== null && t >= release) {
      const [x, y] = centre(btn('words'))
      fire(btn('words'), 'pointerup', x, y, 3)
      release = null
      aim = st.rite.beatAt(t + 50).next
      return
    }
    if (release === null && t >= aim - 15) {
      const a = st.rite.want
      const [x, y] = centre(btn(a))
      fire(btn(a), 'pointerdown', x, y, 3)
      if (a === 'words') release = t + st.rite.holdMs + 150
      else fire(btn(a), 'pointerup', x, y, 3)
      aim += st.rite.beatMs
    }
  }, 16)
}
async function lemures(browser, size) {
  const page = await browser.newPage(sizes[size])
  page.on('pageerror', (e) => errors.push('lemures ' + size + ': ' + e.message))
  const s = fresh()
  Object.assign(s, { x: 601, z: -222, tips: 31 })
  s.xp.Brawling = 1620
  s.kit.owned.push('hide', 'cap', 'parma', 'gloves')
  Object.assign(s.kit, { weapon: 'gloves', armour: 'hide', head: 'cap', shield: 'parma' })
  await page.addInitScript(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [saveKey, s])
  await page.goto(url + '/')
  await page.click('#begin')
  await page.waitForFunction(() => !!window.__lemures, null, { timeout: 20000 })
  await page.waitForTimeout(2000)
  await page.evaluate(() => window.__lemures.start())
  await page.waitForTimeout(1500)
  await page.evaluate(bot)
  const taken = new Set()
  let peak = { calls: 0, triangles: 0 }
  const t0 = Date.now()
  while (Date.now() - t0 < 150000) {
    const st = await page.evaluate(() => {
      const a = window.__lemures, s = a.state
      if (!s) return null
      return { over: s.over, shades: s.shades.filter((x) => !x.gone && a.clock() >= x.from).length, teles: s.teles.length, chief: !!s.chief?.hp, calls: a.calls, triangles: a.triangles }
    })
    if (!st) break
    if (st.calls > peak.calls) peak = { calls: st.calls, triangles: st.triangles }
    const want = st.over ? 'fight-end' : st.chief ? 'fight-chief' : st.teles ? 'fight-grab' : st.shades >= 2 ? 'fight-shades' : null
    if (want && !taken.has(want)) {
      taken.add(want)
      await page.screenshot({ path: out + '/' + want + '-' + size + '.png' })
    }
    if (st.over) break
    await page.waitForTimeout(200)
  }
  report['fight-peak-' + size] = peak
  await page.close()
}

const browser = await webkit.launch()
try {
  for (const size of Object.keys(sizes)) {
    if (!only || only === 'close') await close(browser, size)
    if (!only || only === 'city') await city2(browser, size)
    if (!only || only === 'lemures') await lemures(browser, size)
  }
} finally {
  await browser.close()
  server.close()
}
await writeFile(out + '/report.json', JSON.stringify({ report, errors }, null, 2))
console.log(JSON.stringify({ report, errors }, null, 2))
if (errors.length) process.exitCode = 1
