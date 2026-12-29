// Offline camera check for the local stage. No browser, network, user profile
// or persistent save. Run POST_SHOTS=1 ../../quick.sh post tests/story-post-film.test.js
// for 3x phone frames. This rasterises the actual Three meshes and camera.
// Film HTML carries the stage dialogue. Lighting approximates WebGL, no shadow map.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { crc32, deflateSync } from 'node:zlib'
import { theatre, stageHit } from '../stories/post/stage.js'
import { preview } from '../stories/post/stage.js'
import { stepOut } from '../src/arena/arena.js'
import { seeded } from '../src/arena/foes.js'

const out = new URL('../../shots/', import.meta.url)
const shots = Boolean(process.env.POST_SHOTS)
const W = 1170, H = 2532
function chunk(type, data) {
  const bytes = Buffer.alloc(12 + data.length)
  bytes.writeUInt32BE(data.length)
  bytes.write(type, 4)
  bytes.set(data, 8)
  bytes.writeUInt32BE(crc32(bytes.subarray(4, -4)), bytes.length - 4)
  return bytes
}
function png(file, width, height, pixels) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = 2
  const scan = Buffer.alloc((3 * width + 1) * height)
  for (let y = 0; y < height; y++) pixels.copy(scan, (width * 3 + 1) * y + 1, 3 * width * y, 3 * width * (y + 1))
  writeFileSync(new URL(file, out), Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', header), chunk('IDAT', deflateSync(scan)), chunk('IEND', Buffer.alloc(0))]))
}
function render({ scene, camera }) {
  const pixels = Buffer.alloc(W * H * 3)
  for (let i = 0; i < pixels.length; i += 3) {
    pixels[i] = 245
    pixels[i + 1] = 206
    pixels[i + 2] = 155
  }
  const buffer = new Float32Array(W * H).fill(2)
  scene.updateMatrixWorld()
  const view = new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  const a = new T.Vector3(), b = a.clone(), c = a.clone(), normal = a.clone(), d = a.clone()
  const sun = new T.Vector3(-7, 13, 6).normalize()
  const colour = new T.Color()
  const screen = v => {
    v.applyMatrix4(view)
    v.x = (v.x + 1) * W / 2
    v.y = (1 - v.y) * H / 2
  }
  const meshes = []
  scene.traverseVisible(o => { if (o.isMesh) meshes.push(o) })
  meshes.sort((x, y) => Number(x.material.transparent) - Number(y.material.transparent))
  for (const m of meshes) {
    const mat = m.material, alpha = mat.opacity
    const { attributes: { position, color }, index } = m.geometry
    const world = (v, i) => v.fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(m.matrixWorld)
    for (let i = 0; i < (index?.count ?? position.count); i += 3) {
      world(a, i)
      world(b, i + 1)
      world(c, i + 2)
      normal.subVectors(b, a).cross(d.subVectors(c, a)).normalize()
      screen(a)
      screen(b)
      screen(c)
      const left = Math.max(0, Math.ceil(Math.min(a.x, b.x, c.x)))
      const right = Math.min(W - 1, Math.floor(Math.max(a.x, b.x, c.x)))
      const top = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y)))
      const bottom = Math.min(H - 1, Math.floor(Math.max(a.y, b.y, c.y)))
      if (left > right || top > bottom) continue
      const bx = b.x - a.x, cx = c.x - a.x, by = b.y - a.y, cy = c.y - a.y
      const area = bx * cy - by * cx
      if (Math.abs(area) < .001 || (area > 0 && mat.side === T.FrontSide)) continue
      colour.copy(mat.color)
      if (mat.vertexColors && color) colour.fromBufferAttribute(color, index ? index.getX(i) : i)
      if (!mat.isMeshBasicMaterial) {
        const direct = Math.max(0, normal.dot(sun)) * .66
        colour.r *= .61 + direct
        colour.g *= .48 + .11 * normal.y + .83 * direct
        colour.b *= .39 + .13 * normal.y + .61 * direct
      }
      colour.convertLinearToSRGB()
      const red = Math.min(255, Math.round(colour.r * 255)), green = Math.min(255, Math.round(colour.g * 255)), blue = Math.min(255, Math.round(colour.b * 255))
      for (let y = top; y <= bottom; y++) {
        for (let x = left; x <= right; x++) {
          const u = ((x - a.x) * cy - (y - a.y) * cx) / area
          if (u < 0 || u > 1) continue
          const v = ((y - a.y) * bx - (x - a.x) * by) / area
          if (v < 0 || v + u > 1) continue
          const z = a.z + u * (b.z - a.z) + v * (c.z - a.z)
          const at = y * W + x
          if (z > buffer[at]) continue
          if (mat.depthWrite) buffer[at] = z
          const j = at * 3
          pixels[j] = pixels[j] * (1 - alpha) + red * alpha
          pixels[j + 1] = pixels[j + 1] * (1 - alpha) + green * alpha
          pixels[j + 2] = pixels[j + 2] * (1 - alpha) + blue * alpha
        }
      }
    }
  }
  return pixels
}
const frames = []
const tw = 260, th = Math.round(tw * H / W), cols = 4
function snap(ctx, hud, name) {
  if (!shots) return
  mkdirSync(out, { recursive: true })
  const pixels = render(ctx)
  png(name + '.png', W, H, pixels)
  const thumb = Buffer.alloc(tw * th * 3)
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    const j = 3 * (Math.floor(y * H / th) * W + Math.floor(x * W / tw))
    thumb.set(pixels.subarray(j, j + 3), (y * tw + x) * 3)
  }
  frames.push({ name, hud, thumb })
}
function film(name = 'post-strip') {
  if (!shots) return
  const width = (tw + 8) * cols, height = (th + 8) * Math.ceil(frames.length / cols)
  const sheet = Buffer.alloc(width * height * 3, 30)
  const styles = readFileSync(new URL('../stories/post/stage.html', import.meta.url), 'utf8').split('<style>')[1].split('</style>')[0]
  let html = '<!doctype html><meta charset="utf-8"><title>A Dead Man’s Post · Phone frames</title><style>' + styles.replace('../../cinzel', '../game/cinzel') +
    'body{overflow:auto;display:flex;gap:12px;flex-wrap:wrap;padding:10px}main{width:390px;height:844px;margin:0}img{width:100%}button{pointer-events:none}h1{width:100%;font:600 19px system-ui}</style><h1>A Dead Man’s Post · Offline stage frames · 390 × 844 at 3×</h1>'
  frames.forEach(({ name, hud, thumb }, i) => {
    for (let y = 0; y < th; y++) {
      const offset = ((Math.floor(i / cols) * (th + 8) + y) * width + (i % cols) * (tw + 8)) * 3
      thumb.copy(sheet, offset, y * tw * 3, (y + 1) * tw * 3)
    }
    const bars = (hud.hp || []).map((v, i) => '<div>' + (i ? hud.name : 'Lucius') + '<meter value="' + v + '"></meter></div>').join('')
    const who = hud.who ? '<strong>' + hud.who + '</strong>' : ''
    const buttons = (hud.actions || []).map(([label]) => '<button>' + label + '</button>').join('')
    html += '<main><img src="' + name + '.png" alt="' + name + '"><div id="head"><div id="hp">' + bars + '</div><div id="goal">' + (hud.goal || '') + '</div></div><div id="foot"><div id="line">' + who + (hud.line || '') + '</div><div id="buttons">' + buttons + '</div></div></main>'
  })
  png(name + '.png', width, height, sheet)
  writeFileSync(new URL(name + '.html', out), html)
  frames.length = 0
}
test('film to runner, walk, talk, eat, tag, directions, gather, bake and share on the same phone stage', () => {
  let hud
  const ctx = theatre(390, 844, h => { hud = h })
  const a = preview(ctx)
  const step = n => { for (let i = 0; i < n; i++) a.tick(.05) }
  function capture(name) { snap(ctx, hud, name) }
  step(36)
  capture('01-rent')
  step(60)
  capture('02-door')
  step(61)
  capture('03-post')
  step(19)
  capture('04-snatch')
  step(6)
  const b = a.combat
  b.q.random = seeded(8)
  a.tap({ target: 'foe' })
  step(30)
  capture('05-throw')
  a.tap({ point: stepOut(b.foe.tele, b.me, b.foe) })
  step(17)
  capture('06-clear')
  let seen, runner = false
  for (let i = 0; i < 2300 && !b.outcome; i++) {
    const t = b.foe.tele
    if (b.phase && !runner) {
      capture('07-runner')
      b.q.random = seeded(41)
      runner = true
    }
    if (!t && b.q.you.fight === -1) a.tap({ target: 'foe' })
    if (t && t !== seen && b.q.t - t.start > 900) {
      seen = t
      const to = stepOut(t, b.me, b.foe)
      if (to) a.tap({ point: to })
    }
    step(1)
  }
  assert.equal(b.outcome, 'won')
  step(1)
  capture('08-walk')
  a.tap({ point: { x: 1, z: -.7 } })
  step(51)
  assert.equal(ctx.data.at, 30)
  const play = controls(ctx, a, () => hud)
  for (const [at, image] of [[30, '09-letter'], [40], [50], [60, '10-tag'], [70], [80, '11-basilica'],
    [90, '12-water'], [100], [110, '13-wheat'], [120, '14-oven'], [130, '16-share']]) {
    if (at === 40 && ctx.data.at !== 40) continue
    assert.equal(ctx.data.at, at)
    if (image) capture(image)
    play.finish()
  }
  assert.equal(ctx.data.at, 140)
  assert.equal(ctx.s.kit.shield, 'parma')
  assert.equal(ctx.s.xp.Harvest, 4)
  assert.equal(ctx.s.xp.Cooking, 2)
  assert.equal(ctx.data.flags.advance, 5)
  assert.equal(ctx.s.bag.bread, ctx.data.flags.ate ? 1 : 2)
  a.dispose()
  assert.equal(ctx.scene.children.length, 2)
  film()
})

test('twenty mounts, scene skips and disposals including reduced motion', () => {
  let hud
  const ctx = theatre(390, 844, h => { hud = h }, true)
  const count = ctx.scene.children.length
  for (let i = 0; i < 20; i++) {
    const a = preview(ctx)
    const skip = hud.actions[0][1]
    if (i % 2) a.tick(9)
    else skip()
    assert.equal(ctx.data.at, 10)
    assert.equal(hud.goal, 'Tap the thief')
    assert.equal(a.combat.begun, false)
    const geometry = new Set(), freed = new Set()
    ctx.scene.traverse(o => {
      if (!o.geometry) return
      geometry.add(o.geometry)
      o.geometry.addEventListener('dispose', ev => freed.add(ev.target))
    })
    a.dispose()
    a.dispose()
    skip()
    assert.equal(freed.size, geometry.size)
    assert.equal(ctx.scene.children.length, count)
  }
})

test('phone touch projection reaches thief, safe ground and the next phase', async () => {
  const { stageHit } = await import('../stories/post/stage.js')
  for (const [width, height] of [[390, 844], [393, 659], [700, 600]]) {
    const ctx = theatre(width, height, () => {})
    const a = preview(ctx, 'fight')
    const b = a.combat
    const poke = (x, y, z, foe) => {
      const p = new T.Vector3(x, y, z).project(ctx.camera)
      assert.ok(Math.abs(p.x) < 1 && Math.abs(p.y) < .95)
      const hit = stageHit(ctx.camera, a.actor(), width, height, (p.x + 1) / 2, (1 - p.y) / 2)
      if (foe) assert.equal(hit.target, 'foe')
      else assert.ok(Math.hypot(hit.point.x - x, hit.point.z - z) < .001)
      a.tap(hit)
    }
    b.q.random = seeded(3)
    let seen
    for (let i = 0; i < 1800 && !b.phase && !b.outcome; i++) {
      const t = b.foe.tele
      if (!t && b.q.you.fight < 0) poke(b.foe.x, 1.1, b.foe.z, true)
      if (t && seen !== t && b.q.t - t.start > 800) {
        const p = stepOut(t, b.me, b.foe)
        seen = t
        if (p) poke(p.x, 0, p.z, false)
      }
      a.tick(.05)
    }
    assert.equal(b.phase, 1)
    assert.equal(b.dodged, true)
    a.dispose()
  }
})

test('loss parks the same encounter and stale retry callbacks do nothing', () => {
  let hud
  const ctx = theatre(390, 844, v => { hud = v })
  const a = preview(ctx, 'fight')
  a.combat.q.random = seeded(7)
  a.tap({ target: 'foe' })
  for (let i = 0; i < 2000 && !a.combat.outcome; i++) a.tick(.05)
  assert.equal(a.combat.outcome, 'lost')
  const retry = hud.actions[0][1]
  hud.actions[1][1]()
  assert.equal(ctx.data.retry.losses, 1)
  retry()
  assert.ok(!ctx.scene.getObjectByName('post:forum'))
  hud.actions[0][1]()
  const q = a.combat.q
  assert.equal(q.you.hp, 23)
  assert.equal(a.combat.phase, 0)
  retry()
  assert.equal(q, a.combat.q)
  assert.equal(ctx.s.xp.Brawling, 0)
  a.dispose()
})
test('the sandbox applies exit grants exactly once without spending supplies', () => {
  const ctx = theatre(390, 844, () => {})
  const a = preview(ctx)
  const initial = ctx.s.gold
  ctx.s.bag.grain = 2
  ctx.s.bag.water = 1
  ctx.act('skip')
  const once = structuredClone(ctx.s)
  ctx.act('skip')
  assert.deepEqual(ctx.s, once)
  assert.equal(ctx.s.gold, initial + 10)
  assert.equal(ctx.s.xp.Streetwise, 150)
  assert.deepEqual(ctx.s.bag, { grain: 2, water: 1, bread: 2 })
  assert.equal(ctx.s.kit.owned.filter(k => k === 'parma').length, 1)
  assert.equal(ctx.s.unlocks.filter(k => k.startsWith('story:')).length, 11)
  a.dispose()
})

function controls(ctx, a, hud, alternate = false) {
  const tick = n => { for (let i = 0; i < n; i++) a.tick(.05) }
  const spots = () => {
    const all = []
    ctx.scene.traverseVisible(m => { if (m.name.startsWith('touch:')) all.push(m) })
    return all
  }
  function poke(name) {
    const m = name ? spots().find(m => m.name === 'touch:' + name) : spots()[0]
    assert.ok(m, String([name, ctx.data.at, hud().goal]))
    const p = m.getWorldPosition(new T.Vector3()).project(ctx.camera)
    assert.ok(Math.abs(p.x) < 1 && Math.abs(p.y) < .93, m.name + p.toArray())
    const hit = stageHit(ctx.camera, null, 390, 844, Math.round((1 + p.x) * 195) / 390, Math.round((1 - p.y) * 422) / 844, ctx.scene)
    assert.equal(hit.object?.name, m.name)
    a.tap(hit)
  }
  function finish() {
    const at = ctx.data.at
    let last = ''
    for (let i = 0; i < 600 && at === ctx.data.at && !ctx.data.done; i++) {
      const action = hud().actions?.[0]
      if (action) {
        assert.ok(['Continue', 'Skip scene'].includes(action[0]))
        action[1]()
      } else if (spots().length) {
        const name = { 170: 'Eel', 180: alternate ? 'Keeper' : 'Prima', 270: alternate ? 'Boys' : 'Lamp',
          280: 'Blue tail', 300: alternate ? 'Seal' : 'Nysa' }[at]
        if (spots()[0].name.includes('Lift the golden')) tick(44)
        if (spots().length > 1 && name) poke(name)
        else poke()
        last = hud().goal
      }
      tick(1)
    }
    if ([180, 270, 300].includes(at)) while (hud().actions?.[0]?.[0] === 'Continue') hud().actions[0][1]()
    assert.ok(ctx.data.at !== at || ctx.data.done, at + ' ' + last)
  }
  return { tick, poke, spots, finish }
}
for (const alternate of [false, true]) test('all later jobs by projected taps, park and return · ' + (alternate ? 'keeper' : 'Prima'), () => {
  let hud
  const ctx = theatre(390, 844, view => { hud = view }, alternate)
  const a = preview(ctx, 'baths')
  const { tick, poke, finish, spots } = controls(ctx, a, () => hud, alternate)
  const restore = () => {
    const before = structuredClone(ctx.data)
    const snapshot = a.park()
    assert.equal(ctx.scene.children.length, 2)
    assert.deepEqual(snapshot.data, before)
    a.restore(snapshot)
  }
  for (let at = 140; at <= 320; at += 10) {
    assert.equal(ctx.data.at, at)
    if (alternate) restore()
    if (at === 170 || at === 280) {
      for (const name of at === 170 ? ['Sun', 'Cross'] : ['Green tie', 'Red tie']) {
        poke(name)
        tick(44)
        assert.ok(hud.who)
        assert.equal(ctx.data.at, at)
      }
    }
    if (at === 240) {
      const group = () => ['hero', 'tenant', 'felix', 'witness'].map(name => ctx.scene.getObjectByName(name).position.toArray())
      const climb = () => {
        for (let i = 0; i < 3; i++) { poke(); tick(17) }
        const positions = group()
        assert.equal(positions[0][1], 1.155)
        assert.equal(positions[1][1], positions[0][1])
        assert.equal(spots().length, 0)
        tick(120)
        assert.deepEqual(group(), positions)
        return positions
      }
      const first = climb()
      poke()
      tick(5)
      restore()
      assert.deepEqual(climb(), first)
    }
    if (at === 310) {
      for (const n of [44, 84, 80, 101]) {
        tick(n)
        if (!alternate) snap(ctx, hud, 'film-' + n)
      }
    }
    if (!alternate && at !== 310) snap(ctx, hud, 'work-' + at)
    finish()
  }
  assert.ok(ctx.data.done)
  assert.equal(ctx.data.flags.witness, alternate ? 'keeper' : 'heir')
  assert.equal(ctx.data.flags.method, alternate ? 'show' : 'speak')
  assert.equal(ctx.s.xp.Pietas, alternate ? 0 : 2)
  assert.ok(ctx.s.unlocks.includes('grain'))
  hud.actions[Number(alternate)][1]()
  assert.equal(ctx.pinned, alternate ? undefined : 'nonius')
  a.dispose()
  assert.equal(ctx.scene.children.length, 2)
  if (!alternate) film('post-later')
})
test('a rescued tenant rejoins at street level without a second fire', () => {
  let hud
  const ctx = theatre(390, 844, view => { hud = view })
  const a = preview(ctx, 'stairs')
  const saved = a.park()
  saved.data.flags.rescued = true
  a.restore(saved)
  const tenant = () => ctx.scene.getObjectByName('tenant')
  assert.equal(tenant().position.y, 0)
  const play = controls(ctx, a, () => hud)
  play.finish()
  assert.equal(ctx.data.at, 250)
  assert.equal(tenant().position.y, 0)
  play.finish()
  assert.equal(ctx.data.at, 260)
  assert.equal(tenant().visible, true)
  assert.ok(ctx.scene.getObjectByName('felix').visible)
  a.dispose()
})
test('long strides spill water, early bread stays in and burning costs no supplies', () => {
  let hud
  const ctx = theatre(390, 844, view => { hud = view })
  const a = preview(ctx, 'round')
  const { tick, poke, finish, spots } = controls(ctx, a, () => hud)
  const saved = a.park()
  saved.data.at = 90
  a.restore(saved)
  for (let i = 0; i < 2; i++) { poke(); tick(11) }
  poke('Paving 1.7')
  assert.match(hud.line, /Wet feet/)
  assert.equal(ctx.data.at, 90)
  while (ctx.data.at < 120) finish()
  for (let i = 0; i < 4; i++) { poke(); tick(14) }
  poke()
  assert.match(hud.line, /pale/)
  tick(200)
  assert.equal(ctx.data.at, 120)
  assert.equal(ctx.data.flags.grain, 2)
  assert.match(spots()[0].name, /Fold/)
  finish()
  assert.equal(ctx.data.at, 130)
  a.dispose()
})

test('timed doorway cues, carried jar, measuring landlord and green sleeve before the grab', async () => {
  const { door, doorway } = await import('../stories/post/scenes/door.js')
  const ctx = theatre(390, 844, () => {})
  const set = doorway(ctx)
  assert.deepEqual(door.lines.map(l => [l.at, l.until]), [[0, 3], [3, 6], [6, 9]])
  const position = name => set.root.getObjectByName(name).position.clone()
  const jar = position('carried jar'), owner = position('murrius')
  assert.ok(Math.abs(position('green sleeve').project(ctx.camera).x) < 1)
  for (let t = 0; t < 9; t += 1.5) {
    set.pose(t)
    const from = position('green sleeve')
    set.pose(t + 1.5)
    assert.ok(position('green sleeve').distanceTo(from) > .08)
  }
  for (let i = 0; i <= 90; i++) {
    set.pose(i / 10)
    const cast = set.root.children.filter(o => o.userData.postActor && o.visible)
    if (i < 57) {
      const hand = cast.find(o => o.userData.postActor === 'flavia').position
      const bag = position('satchel')
      assert.ok(Math.hypot(bag.x - hand.x, bag.z - hand.z) < .8)
    }
    const who = cast.find(o => i < 60 ? o.name === 'murrius' : o.userData.postActor === 'flavia')
    assert.ok(cast.filter(o => o.position.distanceTo(who.position) <= 3).length <= 3, 'door crowd at ' + i / 10)
  }
  assert.ok(jar.distanceTo(position('carried jar')) > 2)
  assert.ok(owner.distanceTo(position('murrius')) > 1)
})
