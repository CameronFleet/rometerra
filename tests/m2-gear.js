// M2-W4 WebKit playtest (iPhone 393x659 @2x and desktop 1280x800): the tier-3 kit on Lucius
// (close-up stage built from art.js), the Velabrum forge in the city, forging a pugio at the
// forge, Titus's tier rule (greyed rows), buying and wearing tier-3 pieces with the level
// warning, and the Equipment doll showing them. Screenshots to OUT (default
// ~/tiro/assets/rome-game/m2/gear). Fails on page errors or a broken flow.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { homedir } from 'node:os'
import { fresh, saveKey } from '../src/game/game.js'
import { xpFor } from '../src/player/xp.js'
import { boot, sizes, wait } from './m1-helpers.js'

const out = process.env.OUT || homedir() + '/tiro/assets/rome-game/m2/gear'
await mkdir(out, { recursive: true })
const env = await boot()
const { browser, url, devices } = env
const errors = []
const report = {}
const ctx = (size) => (size === 'iphone' ? { ...devices['iPhone 13'], ...sizes.iphone } : sizes.desktop)

// ---- close-up stage ---------------------------------------------------------------------------
const harness = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<script type="importmap">{ "imports": { "three": "./node_modules/three/build/three.module.js" } }</script>
<style>html,body{margin:0;background:#cfc6b4;overflow:hidden}canvas{display:block}#cap{position:fixed;left:8px;top:6px;font:600 13px system-ui;color:#2a2018}</style>
</head><body><div id="cap"></div><script type="module">
import * as T from 'three'
import { person, foundObject } from './art.js'
const renderer = new T.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(devicePixelRatio)
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)
const cam = new T.PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 400)
function lineup(list, yaw = 0, wide = 1.5) {
  const s = new T.Scene()
  s.background = new T.Color(0xcfc6b4)
  const sun = new T.DirectionalLight(0xffedce, 2.47)
  sun.position.set(-4, 7, 5)
  s.add(sun, new T.HemisphereLight(0xe1ebff, 0xffccd6, 1.58))
  const floor = new T.Mesh(new T.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: 0xb9ab90 }))
  s.add(floor)
  list.forEach((e, i) => {
    const [id, kit] = e
    const a = id === 'icon' ? { g: foundObject(kit) } : person(id, false, kit)
    a.g.position.x = (i - (list.length - 1) / 2) * wide
    a.g.rotation.y = Array.isArray(yaw) ? yaw[i] : yaw
    s.add(a.g)
  })
  return s
}
const iron = { head: 'coolus', armour: 'mail', weapon: 'gladius', shield: 'scutum', legs: 'greaves', feet: 'boots' }
window.shots = {
  'tier3-set': () => [lineup([['hero', iron], ['hero', iron]], [-0.5, 2.6], 1.6), [0, 1.9, 7], [0, 1.2, 0], 'Tier 3: Coolus, lorica hamata, gladius hispaniensis, oval scutum (front, back)'],
  'tier3-back': () => [lineup([['hero', { head: 'coolus', armour: 'mail' }], ['hero', { shield: 'scutum' }], ['hero', iron]], Math.PI, 1.6), [0, 1.9, 7], [0, 1.2, 0], 'From behind: Coolus neck guard and hamata; the inner face of the scutum'],
  'tier3-coolus': () => [lineup([['hero', { head: 'coolus', armour: 'mail' }], ['hero', { head: 'coolus', armour: 'mail' }]], [-0.9, 2.2], 1.1), [0, 2.3, 4.2], [0, 1.75, 0], 'Coolus helmet: low bowl, knob, brow band, flat neck guard'],
  'tier3-hamata': () => [lineup([['hero', { armour: 'mail' }]], -0.35), [0, 1.9, 4], [0, 1.2, 0], 'Lorica hamata with shoulder doubling and hook plate'],
  'tier3-weapons': () => [lineup([['hero', { weapon: 'gladius', armour: 'mail' }], ['hero', { weapon: 'pugio', armour: 'mail' }], ['hero', { weapon: 'pilum', armour: 'mail' }]], 0.9, 1.5), [0, 1.8, 6.5], [0, 1.1, 0], 'gladius hispaniensis, pugio, pilum'],
  'tier-ladder': () => [lineup([['hero', { armour: 'vest', weapon: 'linen', head: 'cap' }], ['hero', { armour: 'hide', weapon: 'indigo', head: 'leathercap', shield: 'parma' }], ['hero', { armour: 'pectorale', head: 'montefortino', legs: 'greaves', weapon: 'hasta', shield: 'parma' }], ['hero', iron]], -0.3, 1.6), [0, 1.9, 8.5], [0, 1.1, 0], 'Tiers 0, 1, 2, 3'],
  'loot-forge': () => [lineup(['copper', 'tin', 'charcoal', 'bloom', 'bronzebar', 'ironbar', 'fittings', 'coolus'].map((k) => ['icon', k]), 0, 1.25), [0, 3.4, 7.5], [0, 0.2, 0], 'copper, tin, charcoal, iron bloom, bronze bar, iron bar, fittings, Coolus'],
  'loot-goods': () => [lineup(['felt', 'redcloth', 'subarmalis', 'padded', 'antidote', 'case', 'puls', 'patina', 'savillum', 'amphora', 'lantern', 'antefix'].map((k) => ['icon', k]), 0, 1.05), [0, 5.5, 13.5], [0, 0.2, 0], 'felt, madder cloth, subarmales, antidote, physicians case, puls, patina, savillum, amphora, lantern, antefix'],
}
window.show = (name) => {
  const [scene, p, t, label] = window.shots[name]()
  document.getElementById('cap').textContent = name + ': ' + label
  // Portrait screens see less across: step back so the lineup fits.
  const k = innerWidth < innerHeight ? 1.9 : 1
  cam.position.set(...p.map((v, i) => t[i] + (v - t[i]) * k))
  cam.lookAt(...t)
  cam.updateProjectionMatrix()
  renderer.info.reset()
  renderer.render(scene, cam)
  return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }
}
// Cost of one Lucius in the full tier-3 kit (merged geometry: a few meshes per figure).
window.cost = (kit = iron) => {
  const g = person('hero', false, kit).g
  let meshes = 0, tris = 0
  g.traverse((m) => { if (m.isMesh) { meshes++; tris += m.geometry.attributes.position.count / 3 } })
  return { meshes, tris }
}
window.ready = true
</script></body></html>`

async function closeups(size) {
  const page = await browser.newPage(ctx(size))
  page.on('pageerror', (e) => errors.push('close ' + size + ': ' + e.message))
  await page.route(url + '/gear.html', (r) => r.fulfill({ contentType: 'text/html', body: harness }))
  await page.goto(url + '/gear.html')
  await page.waitForFunction(() => window.ready, null, { timeout: 20000 })
  for (const n of await page.evaluate(() => Object.keys(window.shots))) {
    report['close-' + n + '-' + size] = await page.evaluate((n) => window.show(n), n)
    await page.screenshot({ path: out + '/close-' + n + '-' + size + '.png' })
  }
  report.heroCost = await page.evaluate(() => window.cost())
  // Yardstick: the same pieces with the M1 crested galea (meshes are per limb, not per piece).
  report.heroCostM1 = await page.evaluate(() => window.cost({ head: 'galea', armour: 'mail', weapon: 'gladius', shield: 'scutum', legs: 'greaves', feet: 'boots' }))
  await page.close()
}

// ---- in the game ---------------------------------------------------------------------------------
function save(brawling) {
  const s = fresh()
  delete s.intro
  Object.assign(s, { graduate: true, issued: true, tips: 31, motion: 'off', gold: 2000, x: -78, z: 40 })
  s.xp.Metalwork = xpFor(20)
  s.xp.Brawling = xpFor(brawling)
  s.bag = { ironbar: 3, fittings: 1, copper: 1, tin: 1, charcoal: 2 }
  return s
}
async function game(size) {
  const phone = size === 'iphone'
  const page = await browser.newPage(ctx(size))
  page.on('pageerror', (e) => errors.push('game ' + size + ': ' + e.message))
  page.setDefaultTimeout(30000)
  const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  const act = (k) =>
    page.evaluate((k) => {
      const b = document.createElement('button')
      b.dataset.act = k
      b.hidden = true
      document.body.append(b)
      b.click()
      b.remove()
    }, k)
  const press = async (sel) => {
    const el = page.locator(sel).first()
    await el.waitFor({ state: 'visible' })
    await el.scrollIntoViewIfNeeded()
    phone ? await el.tap() : await el.click()
  }
  const shot = (name) => page.screenshot({ path: out + '/' + name + '-' + size + '.png' })
  const start = async (s) => {
    await page.addInitScript(([k, s]) => localStorage.getItem(k + '-m2') || (localStorage.setItem(k, JSON.stringify(s)), localStorage.setItem(k + '-m2', '1')), [saveKey, s])
    await page.goto(url + '/')
    await press('#seasoned, body:not(:has(#seasoned)) #begin')
    await wait(2500)
  }
  await start(save(5))
  // The forge in the city, from the city's own renderer with a framing camera.
  await page.waitForFunction(() => !!globalThis.__hearth?.view, null, { timeout: 20000 })
  await page.evaluate(async () => {
    const T = await import('three')
    const { elevation } = await import('./geography.js')
    const v = globalThis.__hearth.view
    const R = v.renderer
    const sz = R.getSize(new T.Vector2())
    const cam = new T.PerspectiveCamera(sz.x < sz.y ? 50 : 38, sz.x / sz.y, 0.3, 600)
    const g = elevation(-80, 35)
    cam.position.set(-80 + 5.5, g + 4.2, 35 + 7)
    document.querySelector('#viaCard')?.remove()
    cam.lookAt(-80, g + 1, 35)
    const render = R.render.bind(R)
    R.render = (sc, c) => render(sc, sc === v.scene ? cam : c)
    globalThis.__unframe = () => (R.render = render)
  })
  await wait(1200)
  await shot('01-forge-city')
  await page.evaluate(() => globalThis.__unframe())
  // Walk to the forge and open the ladder.
  await act('go forge')
  await page.waitForSelector('[data-act="craft pugio"]', { timeout: 40000 })
  await wait(400)
  await shot('02-forge-ladder')
  const metal = await page.locator('section[role=dialog]').innerText()
  assert.match(metal, /Mending/i)
  assert.match(metal, /Iron pugio/)
  await press('[data-act="craft pugio"]')
  await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).kit.owned.includes('pugio'), saveKey, { timeout: 15000 })
  const forged = await state()
  assert.equal(forged.bag.ironbar, 1)
  assert.equal(forged.xp.Metalwork, xpFor(20) + 400, 'the first pugio pays its lesson')
  await wait(300)
  await shot('03-forged-pugio')
  // Titus at Brawling 5: tier 2 on sale, tier 3 greyed with its level.
  await act('go titus')
  await page.waitForSelector('[data-act="provision bloom"]', { timeout: 60000 })
  await page.locator('h2', { hasText: 'Outfitter' }).scrollIntoViewIfNeeded()
  await wait(300)
  await shot('04-titus-tiers')
  const shop = await page.locator('section[role=dialog]').innerText()
  assert.match(shop, /Imports from Ostia/)
  assert.match(shop, /Suits Brawling 20/)
  assert.equal(await page.locator('[data-act="buyKit coolus"]').isDisabled(), true)
  // Brawling 10: tier 3 is on sale. Buy the Coolus, the hamata and the scutum; wear them.
  // The test skill editor (Settings → levels), as a tester would: Brawling 5 → 10.
  await act('levels')
  await act('adjust Brawling 5')
  assert.equal((await state()).xp.Brawling, xpFor(10))
  await act('go titus')
  await page.waitForSelector('[data-act="buyKit coolus"]:not([disabled])', { timeout: 60000 })
  for (const k of ['coolus', 'mail', 'scutum']) {
    await act('buyKit ' + k)
    await wait(200)
  }
  const bought = await state()
  for (const k of ['coolus', 'mail', 'scutum']) assert.ok(bought.kit.owned.includes(k), 'bought ' + k)
  await act('close')
  for (const k of ['coolus', 'mail', 'scutum', 'pugio']) await act('equip ' + k)
  await act('close')
  await act('doll') // on desktop the Equipment page may open in the dock
  await page.waitForSelector('.portrait canvas')
  await wait(1200)
  const doll = await page.locator('.gearWarn').allInnerTexts().then((t) => t.join(' '))
  assert.match(doll, /Coolus helmet suits Brawling 20/)
  assert.match(doll, /Coolus helmet/)
  const worn = await state()
  assert.deepEqual([worn.kit.head, worn.kit.armour, worn.kit.shield, worn.kit.weapon], ['coolus', 'mail', 'scutum', 'pugio'])
  await shot('05-doll-tier3-warning')
  await act('slot head')
  await wait(300)
  await shot('06-head-slot')
  await page.close()
}

try {
  for (const size of ['iphone', 'desktop']) {
    await closeups(size)
    if (process.env.ONLY !== 'close') await game(size)
  }
  console.log(JSON.stringify(report, null, 1))
  assert.deepEqual(errors, [])
  // Merged geometry: no extra meshes over the M1 look, and a small triangle budget.
  assert.equal(report.heroCost.meshes, report.heroCostM1.meshes, 'no extra meshes for the tier-3 kit')
  assert.ok(report.heroCost.tris < report.heroCostM1.tris * 1.25 && report.heroCost.tris < 5000, 'tier-3 kit stays cheap')
  console.log('m2-gear: ok · screenshots in ' + out)
} finally {
  await env.close()
}
