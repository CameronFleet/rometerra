import * as T from 'three'
import { plan } from '../../src/landmarks/aerarium.js'
import { actor, batches, free, group } from './props.js'
import { stock, capacity, count, expected, marked, reported, restoreCount, instruction, racks } from './rules.js'

const height = i => 6.35 - i
const barX = (i, row) => i < 5 ? -2.01 + i * 0.435 : row === 4 ? 0.49 + (i - 5) * 0.7 : 0.27 + (i - 5) * 0.435
const pegX = i => (i - 2) * 0.91
const bronze = 0xba7846, oak = 0x743c23, dark = 0x321f22, brass = 0xe7ae55
const box = add => (...args) => add('block', ...args)
function stonework(root) {
  const { add, build } = batches(root), b = box(add)
  const stone = [0x75554b, 0x815f4f, 0x987059, 0x73564f, 0x785748]
  // Its own walls and floor, in the vault too: the vault's stone has no roof, and on a wide screen its pale walls and
  // partitions stood beside the racks (25 Dec).
  const back = -0.96
  b(0x30232a, 0, 5, back-0.39, 160, 160, 0.5)
  for (let j = 0; j < 20; j++) for (let i = -7; i <= 7; i++)
    b(stone[(i + 7 + 3*j) % 5], 1.55*i + (j%2)*0.77, 0.66*j, back, 1.53, 0.64, 0.45)
  for (let j = 0; j < 11; j++) for (let i = -7; i <= 7; i++)
    b(stone[(i+7+j)%5], 1.63*i+(j%2)*0.82, -0.12, j*1.22, 1.61, 0.22, 1.2)
  for (const s of [-1, 1]) {
    b(0x624035, s*3.47, 3.5, -0.49, 0.88, 7, 1)
    for (let j = 0; j < 10; j++) b(stone[j%5], s*3.49, 0.69*j + 0.35, -0.22, 0.85, 0.67, 0.97)
    for (const y of [0.4, 6.94, 7.14]) b(0xbc8860, s*3.48, y, -0.16, 1.17, 0.18, 1.18)
  }
  for (let i = -9; i <= 9; i++) {
    const a = i*Math.PI/19
    b(i === 0 ? 0xe4b579 : stone[(i+11)%5], Math.sin(a)*3.48, 7.27+Math.cos(a)*3.48, -0.25, 0.55, i ? 0.9 : 1.15, 0.97, -a)
  }
  // Bronze emblem and the number of the mixed bay.
  add('seal', dark, 0, 8.35, -0.62, 1.29, 0.16, 1.29, 0, Math.PI/2)
  add('wire', brass, 0, 8.35, -0.49, 1.31, 1.31, 0.78)
  for (const i of [-1, 0, 1]) b(brass, i*0.21, 8.35, -0.5, 0.08, 0.55, 0.1)
  for (const y of [8.08, 8.62]) b(brass, 0, y, -0.5, 0.68, 0.06, 0.11)
  for (const s of [-1, 1]) {
    const x = s*2.48
    b(0x51312b, x, 7.47, -0.3, 0.22, 0.91, 0.6)
    add('cone', bronze, x, 7.65, 0.02, 0.6, 0.29, 0.6, Math.PI)
    add('pot', 0xff9936, x, 7.99, 0.02, 0.24, 0.52, 0.24, s*0.14, 0, 0, 'lit')
    add('pot', 0xffef9d, x, 7.93, 0.12, 0.13, 0.29, 0.13, 0, 0, 0, 'lit')
    const flame = new T.PointLight(0xffa139, 4, 3.6)
    flame.position.set(x, 8.06, 0.6)
    root.add(flame)
  }
  b(0x271d23, 0, 3.84, -0.58, 5.61, 6.69, 0.26)
  for (let i = 0; i < 16; i++) b(i%2 ? 0x49302c : 0x3d2928, (i-7.5)*0.34, 3.82, -0.42, 0.33, 6.36, 0.1)
  for (const s of [-1, 1]) {
    const x = s*2.68
    b(oak, x, 3.56, 0, 0.46, 7.12, 0.88)
    b(0x975934, x, 3.54, 0.44, 0.39, 7, 0.055)
    for (const y of [0.39, 6.94]) b(bronze, x, y, 0, 0.55, 0.23, 1.02)
  }
  for (const y of [0.59, 7.06]) b(oak, 0, y, 0, 5.95, 0.22, 1)
  for (let j = 0; j < 5; j++) {
    const y = height(j)
    for (const s of [-1, 1]) {
      b(0x533326, s*2.68, y, 0.51, 0.62, 0.62, 0.13)
      b(0x21545a, s*2.68, y, 0.59, 0.52, 0.52, 0.06)
      for (const v of [-1, 1]) b(brass, s*2.68, y+v*0.24, 0.64, 0.51, 0.035, 0.04)
      add('seal', brass, s*2.68, y, 0.64, 0.12, 0.04, 0.12, 0, Math.PI/2)
    }
  }
  build()
}

function rack(root, kind) {
  const { add, build } = batches(root), b = box(add)
  for (const [j, n] of stock[kind].entries()) {
    const y = height(j)
    if (kind === 'bars') {
      b(oak, 0, y-0.31, 0.1, 5.14, 0.2, 0.89)
      b(0xba7445, 0, y-0.235, 0.55, 5.09, 0.049, 0.046)
      for (let i = 0; i < capacity.bars[j]; i++) {
        const x = barX(i, j)
        b(dark, x, y-0.18, 0.1, 0.4, 0.08, 0.74)
        if (i >= n) {
          for (const s of [-1,1]) b(0xd69c62, x+s*0.22, y-0.12, 0.11, 0.066, 0.18, 0.69)
          continue
        }
        add('ingot', i%2 ? 0xffc349 : 0xffb536, x, y+0.073, 0.1, 0.404, 0.45, 0.72, 0, 0, 0, 'gold')
        add('seal', 0x8d481c, x, y+0.08, 0.47, 0.188, 0.02, 0.188, 0, Math.PI/2)
        b(0xffda64, x, y+0.08, 0.49, 0.081, 0.081, 0.02, Math.PI/4)
      }
    } else {
      b(oak, 0, y+0.25, -0.18, 4.99, 0.32, 0.31)
      for (let i = 0; i < 5; i++) {
        const x = pegX(i)
        add('post', brass, x, y+0.28, 0.22, 0.13, 0.63, 0.13, 0, Math.PI/2)
        add('pot', bronze, x, y+0.35, 0.51, 0.16, 0.26, 0.15)
        if (i >= n) continue
        add('wire', 0xe3bc75, x, y+0.21, 0.21, 0.29, 0.32, 0.28)
        add('pot', i%2 ? 0xddac68 : 0xeabe79, x, y-0.12, 0.25, 0.64, 0.61, 0.54)
        add('cone', 0xd39c60, x, y+0.013, 0.25, 0.54, 0.33, 0.43)
        add('cone', 0xf0cb83, x, y+0.185, 0.25, 0.31, 0.18, 0.29, Math.PI)
        add('post', 0x673224, x, y+0.136, 0.25, 0.35, 0.061, 0.32)
        add('seal', 0xb73521, x, y+0.013, 0.505, 0.205, 0.083, 0.205, 0, Math.PI/2)
        b(brass, x, y+0.013, 0.559, 0.066, 0.066, 0.02, Math.PI/4)
      }
    }
  }
  if (kind === 'bars') {
    b(0x375150, 0, 1, 0.1, 4.95, 0.19, 0.91)
    for (let i = 0; i < stock.plain[0]; i++)
      add('ingot', 0xc1975a, (i-5.5)*0.383, 1.29, 0.05, 0.346, 0.39, 0.68)
  }
  build()
}

const deskX = 0.39
function writingDesk(root) {
  const clerk = actor(root, 'aquila', 1.59, 5.31, {}, true)
  clerk.g.rotation.y = -2.33
  clerk.head.rotation.x = 0.34
  clerk.limbs[2].rotation.x = -0.9
  clerk.joints[2].rotation.x = -0.9
  const pen = batches(clerk.joints[2])
  pen.add('post', 0xf2bd6a, 0, -0.31, 0.02, 0.046, 0.87, 0.046, 0.17, 0.86)
  pen.build()
  const desk = group(root, deskX, 1.09, 4.61)
  desk.rotation.x = 0.6
  const d = batches(desk)
  d.add('block', 0x985331, 0, 0, 0, 1.53, 0.2, 0.98)
  d.add('block', 0xf5d393, 0, 0.12, 0, 1.4, 0.054, 0.87)
  d.build()
  const legs = batches(root)
  for (const x of [deskX-0.63, deskX+0.6]) legs.add('block', oak, x, 0.47, 4.68, 0.13, 1.02, 0.22)
  for (const x of [-1.94, 1.59]) legs.add('pot', dark, x, 0.005, x < 0 ? 5.9 : 5.31, 1.55, 0.018, 0.95)
  legs.build()
  const marks = racks.map((_, j) => {
    const line = group(desk, 0, 0.16, j*0.38-0.2)
    const t = batches(line)
    const numerals = j ? 'XXIV' : 'XLV'
    for (const [i, letter] of [...numerals].entries()) {
      const x = i*0.25-0.51
      const ink = (offset, angle, length = 0.24, z = 0) => t.add('block', dark, x+offset, 0, z, 0.037, 0.014, length, 0, 0, angle)
      if (letter === 'X') { ink(0, 0.61); ink(0, -0.61) }
      if (letter === 'I') ink(0, 0)
      if (letter === 'L') { ink(-0.06, 0); ink(0, Math.PI/2, 0.15, 0.105) }
      if (letter === 'V') { ink(-0.06, 0.49); ink(0.06, -0.49) }
    }
    t.build()
    return line
  })
  return { clerk, marks }
}

// Orthographic projection keeps row targets the same size at either end.
export function mount(ctx) {
  // The old quest supplies buildVaults' result. Its fittings and treasure
  // are merged across all three bays, so isolate this shot on its own layer.
  // Never change or dispose the owner's rig.
  const { vault, january = false } = ctx
  const scene = vault?.scene || ctx.scene
  const root = group(scene)
  const bay = plan.bays[2]
  root.name = bay.name
  const camera = new T.OrthographicCamera(-4, 4, 6, -6, 0.1, 80)
  const unit = vault ? 0.44 : 1
  let outcome, disposed = false
  if (vault) {
    root.position.set(bay.x0 + 0.65, 0.012, (bay.z0+bay.z1)/2)
    root.rotation.y = Math.PI/2
    root.scale.setScalar(unit)
    camera.layers.set(29)
    camera.near = 7*unit
    camera.far = 24*unit
  }
  function finish(status) {
    if (outcome) return
    outcome = status
    ctx.onEnd?.(status)
  }
  function dispose() {
    if (disposed) return
    disposed = true
    free(root)
    finish('left')
  }
  const film = january ? ctx.makeDust?.(root) : null
  let shot
  let reveal = 0
  let data = restoreCount(january ? ctx.data : ctx.rails)
  let kind = data.gaps===1 ? 'sacks' : 'bars'
  if (data.dust && film) reveal = ctx.replay ? 0.001 : film.seconds
  let width, heightPx, elapsed = 0, writing = 0, lit = data.dust ? 4 : 0, sweep = 2, direction = 1
  stonework(root)
  const walls = racks.map(k => {
    const wall = group(root)
    rack(wall, k)
    return wall
  })
  // An oblique sliver of the opposite wall. Once the shortage is
  // recorded its lit brass edge leads the eye away from the chalk.
  const edge=group(root,2.59,4.38,0.88)
  edge.rotation.y=-0.83
  const lip=batches(edge)
  lip.add('block',oak,0,0,0,0.87,4.82,0.16)
  for(let i=-2;i<=2;i++) {
    lip.add('block',brass,0,i,0.17,0.91,0.08,0.33)
    lip.add('pot',0xc99153,0,i+0.34,0.18,0.54,0.58,0.34)
  }
  lip.add('block',0xffd16c,-0.39,0,0.14,0.078,4.8,0.1,0,0,0,'lit')
  lip.build()
  const chalk = stock.bars.map((_, i) => {
    const mark = group(root, 0, height(i), 0.69)
    const c = batches(mark)
    for (const s of [-1, 1]) c.add('block', 0xffefbc, s*2.68, 0, 0, 0.079, 0.38, 0.026, -0.46, 0, 0, 'lit')
    c.build()
    return mark
  })
  const hero = actor(root, 'hero', -1.94, ctx.lens ? 4.12 : 5.9, { armour: 'tunic' }, true)
  hero.g.rotation.y = 2.78
  hero.limbs[0].rotation.x = -1.12
  const writingStand=group(root)
  const { clerk, marks } = writingDesk(writingStand)
  const lamp = group(root)
  const pole = new T.Mesh(new T.CylinderGeometry(0.027, 0.048, 1, 8), new T.MeshStandardMaterial({ color: bronze }))
  root.add(pole)
  const hand = new T.Vector3(-1.32, 1.32, 5.34), vertical = new T.Vector3(0, 1, 0)
  const l = batches(lamp)
  l.add('pot', 0xbb5927, 0, 0, 0, 0.52, 0.23, 0.39)
  l.add('wire', brass, -0.195, 0.12, 0, 0.19, 0.21, 0.21)
  l.add('pot', 0xffeb87, 0.15, 0.205, 0, 0.105, 0.235, 0.11, -0.13, 0, 0, 'lit')
  l.build()
  const light = new T.PointLight(0xffb34e, 6, 4.5)
  lamp.add(light)
  light.position.set(0.1, 0.25, 0.2)
  const sun = new T.DirectionalLight(0xffe6ba, 1.46)
  sun.position.set(-3, 7, 4)
  root.add(lamp, sun, new T.HemisphereLight(0xffeee4, 0xb8adcf, 1.27))
  const glow = new T.PointLight(0xffb955, 5, 3)
  root.add(glow, sun.target)
  if (vault) root.traverse(m => {
    m.layers.set(29)
    if (m.isPointLight) {
      m.intensity *= unit*unit
      m.distance *= unit
    }
  })
  root.updateWorldMatrix(true, true)
  const worldAt = (x,y,z) => root.localToWorld(new T.Vector3(x,y,z))
  function resize(w, h) {
    width = w
    heightPx = h
    // Leave Corax’s wax and both hands below the lowest rail in landscape.
    const wide = w >= 1.5*h
    const frame = Math.max(6.55*h/w, wide ? Math.max(8.4,Math.min(9.8,h/46)) : 9.8)
    const zoom = shot?.zoom || 0
    if(ctx.lens) writingStand.visible=zoom<0.1
    const span = zoom ? frame*(1-zoom)+zoom*Math.max(shot.span*h/w,shot.span*0.78) : frame
    // Cut past the clerk and his stand for the shelf insert.
    if (film) camera.near = zoom === 1 ? 16.65*unit : 0.1
    camera.top = span*unit/2
    camera.bottom = -camera.top
    camera.left = -camera.top*w/h
    camera.right = -camera.left
    const x = zoom ? shot.x*zoom : 0
    const y = (wide ? 3.12 : 3.87)*(1-zoom)+(zoom ? shot.y*zoom : 0)
    const z = 0.42*(1-zoom)+(zoom ? shot.z*zoom : 0)
    camera.position.copy(worldAt(x, y+5.1, z+18))
    camera.lookAt(worldAt(x, y, z))
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function refresh() {
    edge.visible=!!ctx.lens && data.gaps!==3 && reported(data,kind)
    walls.forEach((w, i) => { w.visible = kind === racks[i] })
    chalk.forEach((m, i) => { m.visible = marked(data, kind, i) })
    marks.forEach((m, i) => { m.visible = reported(data, racks[i]) })
  }
  const examining = () => january && data.gaps === 3 && !data.dust
  let stroke = 1
  function tick(dt) {
    if (disposed) return
    elapsed += dt
    if (examining()) {
      stroke = Math.min(1,stroke+dt/0.4)
      const next = film.inspect(data.trace,stroke,ctx.still,elapsed)
      if (next !== shot) {
        shot = next
        resize(width,heightPx)
      }
    }
    if (film && reveal && (!shot || reveal < film.seconds)) {
      reveal = Math.min(film.seconds,reveal+dt)
      shot = film.run(ctx,reveal)
      resize(width,heightPx)
    }
    sweep = ctx.still ? 2 : Math.min(2, sweep+dt*1.15)
    writing = Math.max(0, writing-dt)
    const x = direction*2.05*Math.cos(Math.PI*Math.min(1,sweep))
    const y = height(lit)
    glow.position.set(sweep === 2 ? 0 : x, y+0.28, 1.32)
    glow.intensity = (sweep < 1 ? 5.4 : 2.4)*unit*unit
    const lift = Math.min(1, sweep*6, (2-sweep)*3)
    lamp.position.set(-1.31+(x+1.31)*lift, 1.65+(y-2.1)*lift, 4.32-3.19*lift)
    // Pose the wrist before taking its world position, even on a long frame.
    if (!ctx.still) hero.limbs[0].rotation.x = -1.12-0.61*Math.sin(Math.min(1,sweep)*Math.PI)
    hero.g.updateWorldMatrix(true, true)
    hand.set(0, -0.31, 0).applyMatrix4(hero.joints[0].matrixWorld)
    root.worldToLocal(hand)
    const offset = lamp.position.clone().sub(hand)
    pole.position.copy(hand).addScaledVector(offset, 0.5)
    pole.scale.y = offset.length()
    pole.quaternion.setFromUnitVectors(vertical, offset.normalize())
    if (!ctx.still) {
      light.intensity = (3.1 + 0.16*Math.sin(13*elapsed))*unit*unit
      hero.head.rotation.y = 0.19*Math.sin(sweep*Math.PI)
      clerk.limbs[2].rotation.z = writing ? 0.23*Math.sin(22*writing) : 0
      clerk.head.rotation.x = writing ? 0.49 : 0.25
    }
  }
  function prompt() {
    if (outcome || january) return
    ctx.prompt?.(kind === 'bars' ? 'Sacks' : 'Bars', () => tap({ type: 'turn' }))
  }
  function tap(input) {
    if (disposed || !input) return
    if (input.type === 'skip' && data.dust) {
      if (film) {
        reveal = film.seconds
        shot = null
        tick(0)
      }
      return
    }
    if (outcome) return
    if (!input.type) input = pick(input.x, input.y)
    if (!input) return
    if (input.type === 'leave') return finish('left')
    if (examining() && (input.type !== 'touch' || stroke < 1)) return
    if (input.type === 'book') {
      const line = 'Stamped bars ' + expected('bars') + ' · Plain bars ' + expected('plain') + ' · Sealed sacks ' + expected('sacks')
      ctx.say?.('Mixed bay', line)
      return { book: line }
    }
    if (input.type === 'plain') {
      ctx.say?.('Corax', 'Plain bars stay apart.')
      return { plain: true, amount: expected('plain') }
    }
    if (input.type === 'skip') return
    if (input.type === 'turn') {
      kind = kind === 'bars' ? 'sacks' : 'bars'
      sweep = 2
      refresh()
      prompt()
      return { turned: true }
    }
    const evidence = { ...input, kind }
    const r = count(data, evidence)
    // A repeat just relights the wood. Commit the real gesture before
    // showing chalk, writing wax or requesting a film on this mount.
    if (january && r.ok && !r.repeat) {
      const ack = ctx.act?.(examining() ? 'dust' : 'rack', evidence)
      if (ack?.ok === false || disposed) return { ok:false, stale:!!ack?.stale }
    }
    if (r.light) {
      lit = r.light.row
      sweep = 0
      direction = input.x > 0 ? 1 : -1
    }
    if (r.miss) ctx.say?.('Corax', data.trace>=4 ? 'Easy. It’ll tear.' : 'Low down. Where the light falls.')
    if (r.wrong) ctx.say?.('Corax', kind === 'bars'
      ? 'That one’s stamped. Look along the wood.'
      : 'There’s a seal on that one. Try again.')
    if (r.ok) {
      data = r.data
      if ((january || ctx.rails) && !r.repeat) ctx.checkpoint?.({ ...data })
      if (r.write) {
        writing = 1.4
        ctx.say?.('Lucius', kind === 'bars' ? 'Three places together. Here.' : 'This hook’s bare.')
      }
      refresh()
      if (r.scene) {
        kind = 'bars'
        reveal = 0.001
        shot = null
        tick(0)
        sweep = 2
        writing = 1.4
        lit = 4
        refresh()
        finish('won')
      } else if (data.gaps === 3) {
        if (!january) finish('won')
        else {
          kind = 'bars'
          lit = 4
          sweep = 2
          stroke = data.trace ? 0 : 1
          refresh()
          tick(0)
        }
      }
    }
    return r
  }
  function pick(px, py) {
    const ray = new T.Raycaster()
    ray.setFromCamera(new T.Vector2(2*px/width-1, 1-2*py/heightPx), ctx.lens || camera)
    ray.ray.applyMatrix4(new T.Matrix4().copy(root.matrixWorld).invert())
    if (examining()) {
      const hit = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1), -0.61), new T.Vector3())
      return hit && { type:'touch',x:hit.x,y:hit.y }
    }
    const { x, y } = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1), -0.42), new T.Vector3())
    const row = Math.floor(height(0)-y+0.5)
    // The shoulder behind the lamp pole turns with the player.
    if (Math.abs(x+1.94)<0.54 && y > -1.53 && y < 0.4) return { type:'turn' }
    if (y < 0.52 && y > -0.56 && Math.abs(x-deskX) < 0.83) return { type: 'book' }
    if (Math.abs(x) > 3.24 || row < 0 || row > 5) return null
    if (row === 5) return kind === 'bars' ? { type: 'plain' } : null
    if (Math.abs(x) > 2.33 || data[kind] !== 31 || reported(data, kind)) return { type: 'mark', row, x }
    const centres = Array.from({ length: capacity[kind][row] }, (_, i) => kind === 'bars' ? barX(i, row) : pegX(i))
    const slot = centres.reduce((a, c, i) => Math.abs(c-x) < Math.abs(centres[a]-x) ? i : a, 0)
    return { type: 'point', row, slot, x }
  }
  resize(ctx.width || 390, ctx.height || 844)
  refresh()
  tick(0)
  prompt()
  return {
    scene, camera, film, resize, tick, tap, pick, dispose, leave: () => finish('left'),
    get settled() { return stroke >= 1 },
    get kind() { return kind },
    get data() { return { ...data } },
    get outcome() { return outcome },
    get goal() {
      if (!january && outcome === 'won') return 'Both shortages recorded.'
      if (january && data.gaps !== 3 && reported(data,kind))
        return kind === 'bars' ? 'Tap the sack wall on the right.' : 'Tap the bar wall on the right.'
      return instruction(data, kind)
    }
  }
}
