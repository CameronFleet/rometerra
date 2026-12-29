import * as T from 'three'
import { newJourney } from '../../src/game/tutorial.js'
import { score } from '../../src/audio/audio.js'
import { sidestep } from './fights/first.js'
export { sidestep }
import { seeded } from '../../src/arena/foes.js'
import { places } from './places.js'
import { prop, box, rock, cyl, colours } from './props.js'
import { localWorld as mount } from './world.js'
import { convert } from './convert.js'
import { act, actions } from './rules.js'
import { ring } from './fights/view.js'
import { practise } from './practice.js'

// Sandbox only. No localStorage, game save or persistent payments.
export function preview(ctx, mode = '') {
  ctx.s = newJourney()
  ctx.data = convert()
  if (mode === 'fight') ctx.data.at = 10
  if (mode === 'round') {
    ctx.data.at = 20
    ctx.data.flags.hurt = true
    ctx.data.paid = ['starter', 'bout']
    ctx.s.bag.bread = 2
    ctx.s.kit.owned.push('parma')
  }
  ctx.reached?.()
  ctx.act = (id, evidence) => {
    const result = act(ctx.data, id, evidence)
    if (result.ok) {
      const s = ctx.s
      for (const grant of result.grants) {
        for (const [key, n] of Object.entries(grant.items || {})) s.bag[key] = (s.bag[key] || 0) + n
        for (const k of grant.kit || []) if (!s.kit.owned.includes(k)) s.kit.owned.push(k)
        for (const [key, n] of Object.entries(grant.xp || {})) s.xp[key] += n
        if (grant.denarii) s.gold += grant.denarii
        for (const k of grant.unlocks || []) if (!s.unlocks.includes(k)) s.unlocks.push(k)
      }
      if (!practise(s, id, evidence?.choice, result.state.flags)) return { ok: false }
      ctx.data = result.state
      ctx.reached?.()
    }
    return result
  }
  // Direct stage entrances are earned fixtures. Replay the pure actions so
  // the purse, meals and receipts agree with the chosen place.
  const at = { baths: 140, clay: 190, stairs: 220, hill: 250, quay: 290, film: 310 }[mode]
  if (at) for (const a of actions) {
    if (ctx.data.at >= at) break
    if (a.at === ctx.data.at) ctx.act(a.id, { choice: a.options?.[0], result: 'won', hurt: true, phase: 1, dodged: true })
  }
  ctx.checkpoint = patch => Object.assign(ctx.data, patch)
  ctx.fight = (_, opts) => ring(ctx, { random: ctx.fightRandom?.(), ...opts })
  ctx.play = (scene, { onEnd }) => {
    let t = 0, over = false
    const finish = () => {
      if (over) return
      over = true
      scene.run(ctx, scene.seconds)
      onEnd()
    }
    function tick(dt) {
      if (over) return
      t += dt
      if (t >= scene.seconds) return finish()
      scene.run(ctx, t)
      const row = scene.lines.filter(l => l.at <= t).at(-1)
      ctx.ui({ who: row.who, line: row.text, actions: [['Skip scene', finish]] })
    }
    tick(0)
    return { tick, dispose() { over = true } }
  }
  let active, disposed = false
  function reset() {
    if (disposed) return
    active?.dispose()
    ctx.s = newJourney()
    ctx.pinned = undefined
    ctx.data = convert()
    active = mount(ctx)
  }
  ctx.complete = () => {
    if (disposed) return
    const end = pin => {
      if (disposed) return
      if (pin) ctx.pin?.('nonius')
      ctx.ui({ goal: pin ? 'Meet Nonius below Salt Quay' : 'Rome', line: 'Campus · Ostia boat', actions: [['Begin', reset]] })
    }
    ctx.ui({ goal: 'Choose your next stop', line: '+10 denarii · +150 Streetwise XP',
      actions: [['Meet Nonius below Salt Quay', () => end(true)], ['Walk away', () => end(false)]] })
  }
  ctx.pin = id => { ctx.pinned = id }
  active = mount(ctx)
  return {
    tick: dt => active.tick(dt), tap: hit => active.tap(hit), actor: () => active.actor(),
    park() {
      active.leave()
      return structuredClone({ s: ctx.s, data: ctx.data })
    },
    restore(snapshot) {
      if (disposed) return
      active.dispose()
      const { s, data } = structuredClone(snapshot)
      ctx.s = s
      ctx.data = data
      active = mount(ctx)
    },
    dispose() { disposed = true; active.dispose() }, get combat() { return active.combat },
  }
}


// Each simulated journal skip retires its preview permanently. Never
// restore a disposed visit just to prepare the next independent fixture.
export function fixtureAt(ctx, at) {
  const active = preview(ctx)
  for (const a of actions) {
    if (ctx.data.at >= at) break
    if (a.at === ctx.data.at) ctx.act(a.id, { choice: a.options?.[0], result: 'won', hurt: true, phase: 1, dodged: true })
  }
  active.restore({ s: ctx.s, data: ctx.data })
  return active
}

const { wood, dark, brick, gold, ivory, trim } = colours
export function theatre(width, height, ui, still = false) {
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-5, 5, 10, -10, .1, 100)
  scene.background = new T.Color(0xf5ce9b)
  scene.fog = new T.Fog(0xf5ce9b, 25, 40)
  const sun = new T.DirectionalLight(0xffe7bd, 2.05)
  sun.position.set(-7, 13, 6)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 })
  sun.shadow.normalBias = .032
  scene.add(sun, new T.HemisphereLight(0xfff8ed, 0xffcea2, 1.91))
  function frame(x, y, z, span, tilt) {
    const w = Math.max(span, span * width / height * 1.23)
    const h = w * height / width
    Object.assign(camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 })
    camera.position.set(x, y + 21 * Math.sin(tilt), z + 21 * Math.cos(tilt))
    camera.lookAt(x, y, z)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  return { scene, camera, frame, ui, still, preview: true, places, dress, closeShutters, s: newJourney(), sound() {},
    resize(w, h) { width = w; height = h },
  }
}
const ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0, 1, 0))
export function stageHit(camera, hitActor, width, height, u, v, scene) {
  ray.setFromCamera({ x: 2 * u - 1, y: 1 - 2 * v }, camera)
  const point = ray.ray.intersectPlane(ground, new T.Vector3())
  if (!hitActor && scene) {
    scene.updateMatrixWorld()
    const hit = ray.intersectObject(scene).find(h => h.object.name.startsWith('touch:'))
    if (hit) return hit
  }
  if (hitActor && scene) {
    const meal = scene.getObjectByName('touch:Bread')
    if (meal) {
      const p = meal.getWorldPosition(new T.Vector3()).project(camera)
      if (Math.hypot(((p.x + 1) / 2 - u) * width, ((1 - p.y) / 2 - v) * height) < Math.max(24, width * .066))
        return { target: 'bread', object: meal, point }
    }
  }
  const hit = hitActor
  let target
  if (hit) {
    const pos = hit.g.position.clone()
    pos.y += 1.15
    pos.project(camera)
    if (Math.abs((pos.x + 1) / 2 - u) * width < Math.max(24, width * .064) &&
        Math.abs((1 - pos.y) / 2 - v) * height < Math.max(31, width * .091)) target = 'foe'
  }
  return { point, target }
}
function boot() {
  const byId = id => document.getElementById(id)
  const canvas = document.querySelector('canvas')
  const gl = new T.WebGLRenderer({ canvas, antialias: true })
  gl.setPixelRatio(Math.min(3, devicePixelRatio))
  gl.shadowMap.enabled = true
  gl.shadowMap.type = T.PCFSoftShadowMap
  let buttons = [], last = '', active, paused = false, journal = false, restoreView
  const ui = ({ goal = '', hp, name, who, line = '', actions = [] }) => {
    if (!journal) restoreView = { goal, hp, name, who, line, actions }
    byId('journal').hidden = journal || !!ctx.data?.done
    const key = JSON.stringify([goal, hp, name, who, line, actions.map(a => a[0])])
    buttons = actions
    if (last === key) return
    last = key
    byId('goal').textContent = goal
    byId('hp').replaceChildren()
    hp?.forEach((value, i) => {
      const row = document.createElement('div'), bar = document.createElement('meter')
      row.textContent = i ? name : 'Lucius'
      bar.value = value
      row.append(bar)
      byId('hp').append(row)
    })
    const el = byId('line')
    el.replaceChildren()
    if (who) {
      const speaker = document.createElement('strong')
      speaker.textContent = who
      el.append(speaker)
    }
    el.append(line)
    byId('buttons').replaceChildren(...actions.map(([label], i) => {
      const btn = document.createElement('button')
      btn.textContent = label
      btn.onclick = () => buttons[i]?.[1]()
      return btn
    }))
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  document.body.classList.toggle('still', still)
  const ctx = theatre(canvas.clientWidth, canvas.clientHeight, ui, still)
  const resize = () => {
    gl.setSize(canvas.clientWidth, canvas.clientHeight, false)
    ctx.resize(canvas.clientWidth, canvas.clientHeight)
  }
  resize()
  window.addEventListener('resize', resize)
  const sound = score(ctx.s)
  ctx.sound = name => sound.play(name === 'snap' ? 'tap' : name)
  const checking = new URLSearchParams(location.search).get('check') === '1'
  let rendered = false
  if (checking) {
    ctx.fightRandom = () => seeded(7)
    let shown
    ctx.onAction = at => { shown = at }
    const snapshots = new Map()
    ctx.reached = () => {
      if (!ctx.data.done && !snapshots.has(ctx.data.at))
        snapshots.set(ctx.data.at, structuredClone({ s: ctx.s, data: ctx.data }))
    }
    const project = (x, y, z) => {
      const p = new T.Vector3(x, y, z).project(ctx.camera)
      const r = canvas.getBoundingClientRect()
      return [r.left + (1 + p.x) * r.width / 2, r.top + (1 - p.y) * r.height / 2]
    }
    window.postCheck = {
      read() {
        const b = active.combat
        const t = b?.foe.tele
        const side = t && sidestep(b)
        const party = {}
        for (const name of ['hero', 'tenant', 'felix']) {
          const person = ctx.scene.getObjectByName(name)
          if (person?.visible) party[name] = person.position.toArray()
        }
        return { ...ctx.data, party, shown, ready: rendered, stops: [...snapshots.keys()],
          gold: ctx.s.gold, parma: ctx.s.kit.owned.filter(k => k === 'parma').length,
          open: ctx.s.unlocks.filter(k => k.startsWith('story:')).length, bread: ctx.s.bag.bread || 0,
          walk: project(.91, .5, -.42), phase: b?.phase, lost: b?.outcome === 'lost', loan: b?.loan,
          foe: b && project(b.foe.x, 1.15, b.foe.z), attacking: b && b.q.you.fight >= 0,
          cast: t && b.phase + '-' + t.start, safe: side && project(side.x, 0, side.z) }
      },
      // Replay the sandbox's pure transitions for independent skip tests.
      // This never changes the city tab or its protected save.
      fixture(at) {
        journal = false
        active.dispose()
        active = fixtureAt(ctx, at)
      },
      restore(at) {
        journal = false
        active.restore(snapshots.get(at))
      },
    }
  }
  active = preview(ctx, location.hash.slice(1))
  byId('journal').onclick = () => {
    journal = true
    const back = () => {
      journal = false
      ui(restoreView)
    }
    const confirm = () => ui({
      line: 'Skip these jobs? You’ll keep your kit and pay.',
      actions: [['Open Rome', () => {
        const r = ctx.act('skip')
        if (!r.ok) return back()
        active.dispose()
        ui({ goal: 'Rome', line: 'Meet Nonius below Salt Quay', actions: [['Begin', () => {
          journal = false
          active = preview(ctx)
        }]] })
      }], ['Stay', back]],
    })
    const park = () => {
      const snapshot = active.park()
      ui({ goal: 'A Dead Man’s Post', actions: [['Continue', () => {
        journal = false
        active.restore(snapshot)
      }]] })
    }
    ui({ goal: restoreView.goal || 'A Dead Man’s Post', actions: [['Back', back], ['Leave', park], ['Skip opening', confirm]] })
  }
  let lastStroke
  canvas.onpointermove = e => {
    if (e.buttons && [110, 120, 200].includes(ctx.data.at) && performance.now() - lastStroke > 50) {
      lastStroke = performance.now()
      touch(e)
    }
  }
  canvas.onpointerdown = () => { lastStroke = 0 }
  canvas.onpointerup = touch
  function touch(e) {
    if (paused || journal) return
    const r = canvas.getBoundingClientRect()
    const u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height
    active.tap(stageHit(ctx.camera, active.actor?.(), r.width, r.height, u, v, ctx.scene))
  }
  let lastTime = performance.now()
  const pause = () => {
    paused = document.hidden || !document.hasFocus()
    lastTime = performance.now()
  }
  window.addEventListener('blur', pause)
  window.addEventListener('focus', pause)
  document.addEventListener('visibilitychange', pause)
  gl.setAnimationLoop(now => {
    const dt = Math.min(checking ? .1 : .05, Math.max(0, (now - lastTime) / 1000))
    lastTime = now
    if (paused || journal) return
    // Only the manager's run advances several normal simulation slices
    // per render. Preserve all hit checks, warnings and motion substeps.
    if (checking) {
      const slices = Math.min(6, Math.max(1, Math.round(dt * 60)))
      for (let i = 0; i < slices; i++) active.tick(.05)
    } else active.tick(dt)
    gl.render(ctx.scene, ctx.camera)
    rendered = true
  })
  window.addEventListener('pagehide', () => {
    gl.setAnimationLoop(null)
    active.dispose()
    sunCleanup(ctx.scene)
    gl.dispose()
  }, { once: true })
}
function sunCleanup(scene) {
  scene.traverse(o => o.shadow?.dispose())
}


// Preview scenery. Each set is a disposable stand-in for a city station.
function tiles(radius = 13) {
  box(0, -.23, 0, radius * 2, .24, radius * 2, 0x9a7861)
  const tints = [0xe2c399, 0xeacda6, 0xd8b98f, 0xe2c29b, 0xd6ae84]
  for (let z = -radius; z <= radius; z++)
    for (let i = -Math.ceil(radius / 1.6); i <= Math.ceil(radius / 1.6); i++)
      box(i * 1.6 + (z % 2) * .8, -.062, z, 1.582, .12, .982, tints[Math.abs(i * 37 + z * 71 + i * z) % 5])
}
function facade(z, gap = 0) {
  for (const s of [-1, 1]) {
    const x = s * (4 + gap)
    box(x, 3.5, z, 8, 7, 1, s > 0 ? 0xe4b682 : 0xe7c79a)
    box(x, .57, z + .5, 8, 1.14, .12, brick)
    for (const h of [.2, 1.2, 3.65, 6.6]) box(x, h, z + .54, 8, .14, .25, h > 2 ? wood : ivory)
    for (let i = -1; i <= 1; i++) {
      const u = x + 2.5 * i
      box(u, 5.12, z + .55, 1.25, 1.86, .2, dark)
      for (const a of [-1, 1]) box(u + a * .52, 5.12, z + .68, .51, 1.82, .15, 0x41716c, 0, a * .45)
      box(u, 4.12, z + .66, 1.6, .15, .48, trim)
    }
  }
}
function market() {
  tiles()
  facade(-7)
  for (const s of [-1, 1]) {
    const x = s * 5.34
    for (let k = -1; k <= 1; k++) {
      const z = k * 4.35
      box(x, .52, z, 1.8, 1.04, 3.7, wood)
      box(x, 1.06, z, 2, .14, 3.99, 0xb8713c)
      for (const end of [-1, 1]) {
        box(x - s * .8, 1.48, z + end * 1.91, .115, 2.94, .115, dark)
        box(x + s * .8, 1.8, z + end * 1.91, .115, 3.6, .115, dark)
      }
      for (let j = -4; j <= 4; j++) {
        const hue = j % 2 ? ivory : s > 0 ? 0xb53723 : 0x237571
        box(x, 3.22, z + j * .46, 2.58, .088, .46, hue, s * .26)
        box(x - 1.21 * s, 2.76, z + j * .46, .08, .34, .46, hue)
        for (let n = 0; n < 3; n++) rock(x + (n - 1) * .47, 1.27, z + j * .41, .235, .21, .22, [0xb74622, gold, 0x8f9e37][k + 1])
      }
    }
  }
  for (let i = -1; i < 2; i++) {
    const x = 2.7 * i
    box(x, 1.52, -6.42, 2, 3.04, .29, dark)
    for (let j = -3; j <= 3; j++) box(x + .266 * j, 1.5, -6.2, .25, 2.95, .15, wood)
    for (const y of [.65, 2.4]) box(x, y, -6.09, 1.9, .11, .11, dark)
  }
}

function doorwaySet() {
    tiles()
    facade(-2.35)
    box(-.85, 1.62, -1.67, 2.62, 3.3, .33, dark)
    for (let i = -4; i <= 4; i++) box(-.85 + i * .259, 1.54, -1.46, .245, 3.04, .18, wood)
    for (const y of [.32, 2.75]) box(-.85, y, -1.33, 2.35, .13, .13, dark)
    for (const x of [-2.3, .6]) {
      box(x, 1.7, -1.55, .36, 3.4, .52, ivory)
      box(x, .15, -1.55, .58, .3, .67, 0xdfbb8d)
    }
    box(-.85, 3.37, -1.55, 3.72, .34, .75, ivory)
    for (let j = 0; j < 9; j++) {
      box(1.08 + .45 * j, 3.13, -.82, .45, .1, 2.26, j % 2 ? ivory : 0x287773, 0, 0, .22)
      box(1.08 + .45 * j, 2.76, .28, .45, .33, .08, j % 2 ? ivory : 0x287773)
    }
}

function columns() {
  for (const x of [-2.87, 2.87]) for (let i = -3; i <= 3; i++) {
    const z = i * 3.2
    cyl(x, 2.6, z, .43, 5.2, ivory, 14, .78)
    for (const y of [.21, 4.96]) {
      box(x, y, z, 1.32, .4, 1.32, 0xd7ae78)
      cyl(x, y < 1 ? .5 : 4.66, z, .59, .18, trim)
    }
    box(x, 5.34, z, 1.26, .42, 3.24, brick)
  }
  for (const x of [-2.1, 2.1]) {
    box(x, .006, 0, .27, .012, 22, 0x326866)
    for (let i = -10; i < 11; i++) box(x, .016, i, .2, .01, .2, gold, 0, Math.PI / 4)
  }
}
function fountain() {
  for (const [y, r, h, c] of [[.11, 1.7, .22, trim], [.39, 1.52, .44, ivory], [.62, 1.62, .13, trim], [.69, 1.42, .025, 0x3da6b9], [1.09, .35, 1, 0xdbb287], [1.57, .75, .16, ivory], [1.68, .64, .07, 0x54c9cd]]) cyl(0, y, 0, r, h, c, 14)
  for (let i = 0; i < 8; i++) {
    const x = Math.cos(i * .785), z = Math.sin(i * .785)
    cyl(x * .74, 1.14, z * .74, .052, .92, 0x8bdee4, 6)
    rock(x * .76, .72, z * .76, .2, .05, .2, 0xc8f6e6)
  }
}
function field() {
  for (let row = 0; row < 6; row++) {
    box(0, .041, -row * .61, 9, .08, .61, 0x95522e)
    for (let j = -13; j <= 13; j++) {
      const x = j * .32, z = -row * .61 + Math.sin(j * 12 + row) * .12
      const h = 1.17 + .19 * Math.cos(j * 23 + row)
      box(x, h * .46, z, .05, h, .047, 0xb0a339)
      for (const s of [-1, 1]) box(x + s * .1, .51, z, .074, .47, .08, 0x929132, s * -.5)
      rock(x, h, z, .094, .29, .116, j % 2 ? gold : 0xffda65, .18)
    }
  }
}
function oven() {
  box(0, .54, 0, 3.15, 1.08, 2.21, brick)
  rock(0, 1.05, 0, 1.54, 1.58, 1.19, 0xc4592f)
  cyl(0, 2.43, -.45, .35, 1.22, 0x91412a, 9)
  cyl(0, 2.99, -.45, .46, .16, brick, 9)
  box(0, 1.34, 1.06, 1.44, .85, .32, 0x4f251c)
  for (let i = -5; i <= 5; i++) {
    const a = i * .305
    box(.87 * Math.sin(a), 1.1 + .87 * Math.cos(a), 1.2, .248, .37, .38, i % 2 ? trim : ivory, -a)
  }
  for (let i = -3; i <= 3; i++) rock(.17 * i, 1.18, 1.23, .13, .15 + (i % 2 === 0 ? .15 : 0), .083, i % 2 ? gold : 0xff671b)
  box(0, .96, 1.52, 3.51, .22, 1.1, 0xe6bf8c)
  for (const x of [-1.16, 1.16]) box(x, .45, 1.54, .25, .88, .25, wood)
}

function roundSet(root, place) {
  prop(root, () => {
    if (place === 'forum') market()
    else {
      tiles()
      facade(-7)
      if (place === 'basilica') columns()
    }
  })
  // Give the garden, bakery and fountain their own skyline and foreground.
  if (!['forum', 'basilica'].includes(place)) prop(root, () => {
    for (const s of [-1, 1]) {
      const x = 2.87 * s
      for (let k = -1; k <= 1; k++) {
        const z = -4.43 + k * .97
        cyl(x, .61, z, .46, 1.2, 0xa74f33, 10, 1.42)
        cyl(x, 1.24, z, .7, .16, trim)
        for (let j = 0; j < 7; j++)
          rock(x + .38 * Math.cos(j), 1.7 + .08 * j, z + .36 * Math.sin(j), .64, .52, .56, [0x4a723a, 0x748f39, 0x9aa843][j % 3])
      }
      if (place === 'oven') {
        for (let j = 0; j < 3; j++) {
          rock(x + s * (j - 1) * .49, .58 + (j % 2) * .3, -1.51, .51, .73, .54, 0xd1a46e)
          cyl(x + s * (j - 1) * .49, 1.25 + (j % 2) * .3, -1.51, .23, .29, 0xa36b35, 8, 1.52)
        }
      }
      if (place === 'water') {
        cyl(x, 1.72, -2.5, .32, 3.44, ivory, 10)
        cyl(x, 3.49, -2.5, .55, .21, trim)
        box(x, 3.73, -2.5, 1.25, .31, 1.25, ivory)
      }
    }
    if (place === 'water') box(0, 4, -2.53, 7.55, .41, 1.44, brick)
    if (place === 'grain') {
      for (const s of [-1, 1]) box(s * 2.18, .26, -.24, 4.21, .33, .17, wood)
      for (let j = -3; j <= 3; j++) box(j * 1.22, .36, -.14, .13, .72, .14, dark)
    }
  })
  if (['water', 'grain', 'oven'].includes(place)) {
    const station = prop(root, { water: fountain, grain: field, oven }[place], 0, 0, place === 'grain' ? -.46 : -1.71)
    return { station }
  }
}

function dress(root, place) {
  if (place === 'door' || place === 'fight') {
    prop(root, place === 'door' ? doorwaySet : market)
    return
  }
  if (['forum', 'basilica', 'water', 'grain', 'oven'].includes(place)) return roundSet(root, place)
  if (place === 'titus') {
    prop(root, market)
    return
  }
  prop(root, () => {
    tiles()
    facade(place === 'quay' ? -5.22 : -5.82)
    if (place === 'baths') {
      for (let i = -4; i <= 4; i++) {
        box(.91 * i, 1.78, -2.71, .89, 3.56, .22, i % 2 ? 0x376d75 : 0x497f84)
        for (const h of [.3, 2.89, 3.11]) box(i * .91, h, -2.57, .91, .088, .049, ivory)
        for (let j = -2; j < 8; j++) box(i * .91, .008, j * .91, .88, .015, .88, (j + i) % 2 ? 0x94c7bf : 0xe2d8c4)
      }
      for (const x of [-3.28, 3.28]) cyl(x, 2, -2.19, .29, 4, ivory)
    }
    if (place === 'gaius' || place === 'kiln') {
      for (const side of [-1, 1]) {
        const x = 2.87 * side
        for (const h of [.47, 1.74, 3.01]) {
          box(x, h, -3.18, 2.7, .12, .78, wood)
          for (let j = -1; j <= 1; j++) {
            cyl(x + j * .8, h + .42, -3.18, .23, .71, j ? brick : trim, 10, 1.58)
            cyl(x + j * .8, h + .81, -3.18, .4, .11, dark)
          }
        }
        for (const j of [-1, 1]) box(x + j * 1.31, 1.82, -3.36, .11, 3.64, .12, dark)
      }
    }
    if (place === 'kiln') {
      box(0, 1.18, -2.44, 2.56, 2.36, 1.97, brick)
      cyl(0, 2.99, -2.44, 1.13, 1.26, 0xaa492b, 11, .52)
      cyl(0, 3.74, -2.44, .73, .19, dark)
      box(0, 1.55, -1.36, 1.65, 1.27, .32, 0x492423)
      box(0, 1, -.95, 2.62, .16, 1.26, trim)
      for (let i = -3; i <= 3; i++) rock(.21 * i, 1.25, -1.12, .135, i % 2 ? .23 : .47, .11, i % 2 ? gold : 0xfe561b)
    }
    if (place === 'loom') {
      for (let i = 0; i <= 11; i++) {
        const h = .21 * (11 - i)
        box(.89, h / 2, -2.08 + i * .399, 3.08, h + .001, .398, i % 2 ? 0xae7653 : 0xc99363)
        box(.89, h, -2.08 + i * .399, 3.24, .069, .41, trim)
      }
      box(1, 1.14, -3.1, 3.46, 2.31, 1.67, wood)
      box(-2.17, 2.36, -3.18, 2.89, .13, 2.24, 0x723729, 0, 0, .34)
      for (const s of [-1, 1]) box(-2.16 + s * .99, 1.15, -3.66, .14, 2.31, .16, wood)
      for (let i = -7; i <= 7; i++) box(-2.16 + i * .12, 1.16, -3.58, .088, 1.92, .053, i % 2 ? ivory : 0x2c7270)
    }
    if (place === 'capitol') {
      for (let i = -2; i <= 2; i++) {
        cyl(i * 2.6, 3.83, -4.22, .48, 7.66, ivory, 14, .75)
        cyl(i * 2.6, .28, -4.22, .71, .56, trim)
      }
      for (const s of [-1, 1]) {
        cyl(3.79 * s, 2.33, -2.58, .058, 4.66, dark)
        box(3.79 * s, 3.47, -2.58, .94, 1.68, .09, 0x992b22)
        box(3.79 * s, 3.47, -2.47, .46, .46, .08, gold, Math.PI / 4)
      }
    }
    if (place === 'quay') {
      for (const s of [-1, 1]) {
        box(s * 3.47, 2.16, -2.78, 4, 4.32, .73, 0xca7951)
        box(s * 1.58, 1.59, -2.38, .23, 3.18, .26, trim)
        box(s * 2.91, 3.03, -2.33, 1.27, 1.61, .11, dark)
      }
      box(0, 3.61, -2.78, 3.21, 1, .72, 0xca7951)
      box(0, 4.19, -2.49, 10.72, .26, 1.04, brick)
      box(0, 3.16, -2.39, 3.45, .23, .34, wood)
      box(0, .03, 16.11, 24, .05, 22.6, 0x367675)
      for (let j = -7; j < 8; j++) {
        for (let k = 0; k < 16; k++) box(j * 1.43 + Math.sin(k + j), .066, 5.21 + k * .54, .72, .012, .044, 0x549491)
      }
      box(2.97, .46, 7.24, 5.61, .69, 2.45, wood)
      for (const s of [-1, 1]) box(2.97, .91, 7.24 + s * 1.17, 5.68, .24, .17, dark)
      for (const x of [1.84, 2.78, 3.72]) cyl(x, 1.19, 7.22, .38, .82, brick, 11, .61)
      for (let i = -7; i <= 7; i++) box(i * .75, .058, 4.11, .73, .11, 1.69, wood)
      for (const s of [-1, 1]) cyl(3.1 * s, .52, 4.43, .18, 1.04, dark)
    }
  })
  if (place === 'quay') {
    const panels = []
    for (const s of [-1, 1]) for (const side of [-1, 1]) {
      const panel = prop(root, () => {
        for (let j = 0; j < 3; j++) box(side * (.103 + .21 * j), 0, 0, .2, 1.6, .11, 0x296565)
        for (const y of [-.59, .59]) box(side * .32, y, .06, .64, .097, .07, gold)
      }, s * 2.91 - side * .64, 3.03, -2.16)
      panels.push([panel, s, side])
    }
    root.userData.panels = panels
  }
}
function closeShutters(root, t) {
  for (const [panel, s, side] of root.userData.panels || []) {
    const u = Math.max(0, Math.min(1, t * 2 - (s > 0 ? .8 : 0)))
    panel.rotation.y = -side * 2.68 * (1 - u)
  }
}

if (typeof document !== 'undefined') boot()
