// M2-W9 (Astra review) renders: the horses and the new M2 models, in close-up on a plain stage (a harness
// page served by page.route that imports the game's own builders) and in context in the real game.
//   node tests/m2-astra.js            OUT=folder (default .playtest/m2-astra)
//   ONLY=close|city   SHOT=substring (close-ups)   PLACE=substring (city)   SIZE=iphone|desktop
// Reports draw calls and triangles for each close-up.
import { mkdir, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || '.playtest/m2-astra'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const only = process.env.ONLY
const sizes = {
  iphone: { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 },
  desktop: { viewport: { width: 1280, height: 800 } },
}
const report = {}
const errors = []

const harness = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<script type="importmap">{ "imports": { "three": "./node_modules/three/build/three.module.js" } }</script>
<style>html,body{margin:0;background:#cfc6b4;overflow:hidden}canvas{display:block}#cap{position:fixed;left:8px;top:6px;font:600 13px system-ui;color:#2a2018}</style>
</head><body><div id="cap"></div><script type="module">
import * as T from 'three'
import { person } from './art.js'
import * as AF from './arrival-film-view.js'
import * as AV from './aerarium-view.js'
const renderer = new T.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(devicePixelRatio)
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)
const cam = new T.PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 400)
const mat = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })
const day = () => {
  const s = new T.Scene()
  s.background = new T.Color(0xcfc6b4)
  const sun = new T.DirectionalLight(0xffedce, 2.47)
  sun.position.set(-4, 7, 5)
  s.add(sun, new T.HemisphereLight(0xe1ebff, 0xffccd6, 1.58))
  const floor = new T.Mesh(new T.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: 0xb9ab90 }))
  floor.position.y = -0.01
  s.add(floor)
  return s
}
const cap = (t) => (document.getElementById('cap').textContent = t)
// parts lists ([geometry, colour, matrix]) placed at x along a line, turned by yaw.
function row(list, yaw = 0, wide = 3) {
  const s = day()
  list.forEach((parts, i) => {
    const m = new T.Mesh(AV.merge(parts), mat)
    m.position.x = (i - (list.length - 1) / 2) * wide
    m.rotation.y = yaw
    s.add(m)
  })
  return s
}
const people = (list, yaw = 0, wide = 1.4) => row(list.map((e) => (typeof e === 'string' ? AV.figure(e) : AV.figure(...e))), yaw, wide)
const rider = (h) => [...h, ...AF.seatedRider()]
const R = Math.PI / 2
// Two across keeps the outer horses in frame on a phone.
function horseSheet(list, yaw, wide, high) {
  const s = row(list, yaw)
  const [floor, ...horses] = s.children.filter((m) => m.isMesh)
  floor.visible = false
  horses.forEach((m, i) => m.position.set((i % 2 - 0.5) * wide, (list.length / 4 - 0.5 - Math.floor(i / 2)) * high, 0))
  return s
}
window.shots = {
  'horse-side': () => [row([AF.horse()], R), [0, 1.6, 10], [0, 1.3, 0], 'Horse, side'],
  'horse-34': () => [row([AF.horse()], 0.7), [0, 2.4, 9], [0, 1.2, 0], 'Horse, three-quarter'],
  'horse-front': () => [row([AF.horse()], 0), [0, 1.9, 9], [0, 1.3, 0], 'Horse, front'],
  'horse-rider': () => [row([rider(AF.horse())], 0.9), [0, 2.6, 10], [0, 1.6, 0], 'Cavalryman of the Thirteenth'],
  'horse-gait': () => [horseSheet(AF.horseFrames(), R, 3.03, 2.63), [0, 1.1, 19.2], [0, 1.1, 0], 'Walk cycle'],
  'horse-trot': () => [horseSheet(AF.horseFrames('bay', { trot: true }), R, 3.03, 2.63), [0, 1.1, 19.2], [0, 1.1, 0], 'Trot cycle'],
  'horse-cart': () => [row([AF.cart(AF.horse('dun', { cart: true, frame: 2 }))], 1.19), [1.21, 2.7, 16.4], [1.21, 1.15, 0.58], 'Cart and traces'],
  'horse-column': () => [horseSheet(AF.horseFrames('bay', { trot: true }).filter((_, i) => i % 2 === 0).map(rider), 0.5, 2.45, 4), [-2, 2.3, 18], [0, 1.5, 0], 'Column head'],
  'tier3-front': () => [people([['hero', { kit: { head: 'coolus', armour: 'mail', weapon: 'gladius', shield: 'scutum', legs: 'greaves' } }], ['hero', { kit: { head: 'coolus', armour: 'mail', weapon: 'pilum' } }]], 0, 1.6), [0, 2.0, 9.5], [0, 1.1, 0], 'Tier 3: Coolus, hamata, gladius, scutum / pilum'],
  'tier3-back': () => [people([['hero', { kit: { head: 'coolus', armour: 'mail', weapon: 'gladius', shield: 'scutum' } }]], 2.5), [0, 2.0, 5.5], [0, 1.1, 0], 'Tier 3, back'],
  'coolus-close': () => [people([['hero', { kit: { head: 'coolus', armour: 'mail' } }]], -0.6), [0, 2.1, 3.2], [0, 1.8, 0], 'Coolus helmet'],
  'caesar-lictors': () => [row([AV.figure('caesar'), AV.lictor(), AV.lictor()], 0.25, 1.3), [0, 1.8, 10.5], [0, 1.1, 0], 'Caesar and two lictors'],
  'lictor-close': () => [row([AV.lictor()], -0.4), [0, 1.7, 4.2], [0, 1.2, 0], 'Lictor with the fasces'],
  'pickets': () => {
    const s = row([AV.legionary(), AV.figure('picket'), AV.standardParts(0, 0, 0)], 0.3, 1.6)
    const c = new T.Mesh(AV.vexilla([[1.6, 0, 0.3, 3.4]]), new T.MeshStandardMaterial({ map: AV.vexillumTexture(), side: T.DoubleSide }))
    s.add(c)
    return [s, [0, 2.4, 12.5], [0, 1.5, 0], 'Legio XIII picket, the levy picket and the standard']
  },
  'npcs-m2': () => [people([['porter', { paint: [[0x7f573c, 0x8b5a2b]] }], ['eques', { paint: [[0x6d2752, 0x4b5f3a]] }], ['vestal', { paint: [[0xfff1ce, 0x9e4f6a]] }], ['vendor', { paint: [[0xf1b946, 0x9c2f24]] }], 'veteran', 'fuller', 'vestal', 'priest']), [0, 2.0, 24], [0, 1.0, 0], 'NPCs of 1.4–1.8 and 3.1–3.2'],
}
// A turntable of the cavalry horse with its rider (eight headings).
for (let i = 0; i < 8; i++) window.shots['turn-' + i] = () => [row([rider(AF.horse())], (i * Math.PI) / 4), [0, 2.4, 9], [0, 1.4, 0], 'Turntable ' + i * 45 + '°']
// The Aerarium vaults: the game's own interior scene and its camera at a few places.
let V = null
const vaults = (p, t, label) => () => {
  V ??= AV.buildVaults({ quests: {}, flags: {} })
  V.camera.fov = 60
  return [V.scene, p, t, label]
}
Object.assign(window.shots, {
  'vaults-tour': vaults([0.8, 2.3, -1.2], [-1, 1, -12], 'Vaults: the corridor (the tour shot)'),
  'vaults-centurion': vaults([2.3, 1.8, -5.5], [0.6, 1.35, -8.8], 'Vaults: the centurion shot'),
  'vaults-found': vaults([0, 2.2, -9], [0, 0.8, -14], 'Vaults: the far bays'),
  'vaults-drain': vaults([-7.7, 2.5, -12.9], [-4, 0.5, -15.4], 'Vaults: the drain in the third bay'),
})
window.show = (name) => {
  const [scene, p, t, label] = window.shots[name]()
  cap(name + ': ' + label)
  cam.fov = name.startsWith('vaults') ? 62 : 32
  cam.position.set(...p)
  cam.lookAt(...t)
  cam.updateProjectionMatrix()
  renderer.info.reset()
  renderer.render(scene, cam)
  return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }
}
window.ready = true
</script></body></html>`

async function close(browser, size) {
  const page = await browser.newPage(sizes[size])
  page.on('pageerror', (e) => errors.push('close ' + size + ': ' + e.message))
  await page.route(url + '/astra.html', (r) => r.fulfill({ contentType: 'text/html', body: harness }))
  await page.goto(url + '/astra.html')
  await page.waitForFunction(() => window.ready, null, { timeout: 30000 })
  const names = (await page.evaluate(() => Object.keys(window.shots))).filter((n) => !process.env.SHOT || n.includes(process.env.SHOT))
  for (const n of names) {
    try {
      report['close-' + n + '-' + size] = await page.evaluate((n) => window.show(n), n)
      await page.screenshot({ path: out + '/close-' + n + '-' + size + '.png' })
    } catch (e) {
      errors.push(n + ': ' + e.message)
    }
  }
  await page.close()
}

// In the game: [name, x, z, dx, dy, dz] (camera offset from the target, metres).
const places = [
  ['forge', 'forge', 0, 0, 7, 5, 7],
  ['stables-appia', 263, 501, 2, 6, 10],
  ['litter-rank', 40, 110, -2, 5, 8],
  ['auction-spear', 6, -25, 6, 4, 6],
  ['praetor-table', -14, -28, 5, 3.5, 5],
  ['clerks-table', -44, -4, 5, 3.5, 5],
  ['eros-desk', -55, -121, 5, 3.5, 5],
  ['sublician-bank', -205, 230, 6, 4, 6],
  ['vestals-house', 52, 44, 5, 3.5, 6],
  ['camenae-spring', 170, 470, 6, 4, 6],
  ['apollo-medicus', -211, 4, 6, 4, 6],
  ['shortcut-velabrum', -71, 53, 6, 5, 8],
  ['shortcut-basilica', -21, 33, 7, 6, 8],
  ['shortcut-tarpeian', -145, -28, 7, 6, 8],
]
const base = () => {
  const s = fresh()
  delete s.intro
  Object.assign(s, { graduate: true, issued: true })
  return s
}
async function city(browser, size) {
  for (const [name, tx, tz, dx, dy, dz] of places.filter((q) => !process.env.PLACE || q[0].includes(process.env.PLACE))) {
    const page = await browser.newPage(sizes[size])
    page.on('pageerror', (e) => errors.push('city ' + size + ': ' + e.message))
    let x = tx,
      z = tz
    if (typeof x === 'string') {
      const { sites } = await import('../src/city/world.js')
      ;({ x, z } = sites[x])
    }
    const s = base()
    Object.assign(s, { x: x + 2.5, z: z + 2.5 })
    await page.addInitScript(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [saveKey, s])
    await page.route('**/main.js', async (r) => {
      const response = await r.fetch()
      await r.fulfill({ response, body: (await response.text()) + '\nwindow.__t={p,s,get view(){return view}}' })
    })
    await page.goto(url + '/')
    await page.click('#begin')
    await page.waitForFunction(() => !!globalThis.__hearth?.view, null, { timeout: 30000 })
    await page.evaluate(([x, z]) => Object.assign(window.__t.p, { x, z }), name.startsWith('stables') ? [x + 2.5, z + 2.5] : [x - 14, z - 14]) // near enough to load the lot, out of the shot (the stables only draw up close)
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
        const render = R.render.bind(R)
        R.render = (sc, c) => render(sc, sc === v.scene ? cam : c)
      },
      [x, z, dx, dy, dz],
    )
    await page.addStyleTag({ content: '#viaCard,#questCard{display:none!important}' })
    await page.waitForTimeout(900)
    await page.screenshot({ path: out + '/city-' + name + '-' + size + '.png' })
    await page.close()
  }
}

const browser = await webkit.launch()
try {
  for (const size of process.env.SIZE ? [process.env.SIZE] : ['iphone', 'desktop']) {
    if (!only || only === 'close') await close(browser, size)
    if (!only || only === 'city') await city(browser, size)
  }
  await writeFile(out + '/report.json', JSON.stringify({ report, errors }, null, 1))
  console.log(JSON.stringify(report, null, 1))
  if (errors.length) console.log('errors:', errors)
} finally {
  await browser.close()
  server.close()
}
