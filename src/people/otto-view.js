// Easter egg: draws Otto (otto.js), his name tag, the hearts when he is petted and his stick.
// One dog, so plain meshes that swap their baked pose geometry: four draw calls at most
// (body, tail, stick in the mouth, stick on the ground), none while he is away.
import * as T from 'three'
import { kit } from '../../art.js'
import { dogPose, tailWag } from '../graphics/animation.js'
import { elevation } from '../map/geography.js'
import { lift } from '../map/viae.js'
import { walkable, shopAt, sites } from '../city/world.js'
import { places } from '../game/registry.js'
import '../../quests/index.js'
import { arena } from '../arena/boss-data.js'
import { avoidList } from './berners.js'
import { otto, ottoPose, OTTO } from './otto.js'
import { ottoPoses, ottoTail, ottoTailMount, ottoMouth, stick } from './otto-model.js'

const BIG = 1.12 // as the Berners (traffic-view.js)
const css = `
.ottoTag{position:fixed;left:0;top:0;z-index:4;pointer-events:none;transform:translate(-50%,-100%);
  font:600 12px/1.2 Georgia,serif;color:#fff6e2;background:#2b1c16d9;border:1px solid #d9a441;
  border-radius:9px;padding:3px 8px;white-space:nowrap;letter-spacing:.02em}
.ottoTag[hidden]{display:none}
.ottoHeart{position:fixed;z-index:4;pointer-events:none;color:#e0455f;font-size:30px;
  text-shadow:0 1px 2px #0006;animation:ottoHeart 1.3s ease-out forwards}
@keyframes ottoHeart{from{opacity:1;transform:translate(-50%,-50%) scale(.6)}
  to{opacity:0;transform:translate(calc(-50% + var(--dx)),-260%) scale(1.25)}}`

export function ottoView(scene, camera, { doc = globalThis.document } = {}) {
  const open = (x, z) =>
    walkable(Math.round(x), Math.round(z)) && !shopAt({ x, z }) && Math.hypot(x - arena.x, z - arena.z) > 34
  const sim = otto({ open, avoid: avoidList(sites, places) })
  const { o } = sim
  const poses = ottoPoses()
  const mesh = (g) => {
    const m = new T.Mesh(g, kit.rigid)
    m.castShadow = false
    m.receiveShadow = true
    m.frustumCulled = false
    m.visible = false
    return m
  }
  const root = new T.Group()
  const body = mesh(poses.stand),
    tail = mesh(ottoTail()),
    held = mesh(stick())
  root.add(body, tail, held)
  root.scale.setScalar(BIG)
  scene.add(root)
  const ground = mesh(stick())
  ground.scale.setScalar(BIG)
  scene.add(ground)
  const shade = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: kit.shade, transparent: true, depthWrite: false }))
  shade.scale.set(1.1, 1, 1.8)
  shade.visible = false
  scene.add(shade)
  for (const m of [root, ground, shade]) m.userData.travels = true // M3: he comes to Ostia too
  let tag = null, bars = [], asked = 0 // bars: the menu and the lines above it, whose places are asked for now and then; his name never lies over them
  if (doc?.body) {
    const style = doc.createElement('style')
    style.textContent = css
    doc.head.append(style)
    tag = doc.createElement('div')
    tag.id = 'ottoTag'
    tag.className = 'ottoTag'
    tag.textContent = OTTO.name
    tag.hidden = true
    doc.body.append(tag)
  }
  const v = new T.Vector3()
  // Screen position of a point h metres above Otto's paws.
  function screen(h) {
    v.set(o.x, elevation(o.x, o.z) + lift(o.x, o.z) + h, o.z).project(camera)
    return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight, v.z]
  }
  // His name must not hang over Lucius's head as if it were Lucius's: where the two would meet, it goes under their feet.
  // x, y: the middle of its lower edge, as it would be above Otto -> where it goes, whole on the screen.
  let half = 0 // half its width, px
  function clear(x, y) {
    half ||= tag.offsetWidth / 2
    const at = (h) => {
      v.set(lucius.x, elevation(lucius.x, lucius.z) + lift(lucius.x, lucius.z) + h, lucius.z).project(camera)
      return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight, v.z]
    }
    const [lx, feet, z] = at(0),
      [, head] = at(2.5)
    // (He is about half as wide as he is tall.)
    if (z < 1 && y > head - 4 && y - 22 < feet && Math.abs(x - lx) < half + (feet - head) * 0.24 + 6) y = Math.max(feet, screen(0)[1]) + 32
    return [Math.max(half + 6, Math.min(innerWidth - half - 6, x)), y]
  }
  let lucius = { x: 0, z: 0 },
    seen = false
  function hearts() {
    if (!doc?.body) return
    const [x, y] = screen(1.05)
    for (let i = 0; i < 3; i++) {
      const h = doc.createElement('span')
      h.className = 'ottoHeart'
      h.textContent = '♥'
      h.style.left = x + (i - 1) * 16 + 'px'
      h.style.top = y + 'px'
      h.style.setProperty('--dx', (i - 1) * 14 + 'px')
      h.style.animationDelay = i * 0.12 + 's'
      doc.body.append(h)
      setTimeout(() => h.remove(), 1700)
    }
  }
  // p = Lucius; away = a fight or patrol target; indoor = the baths or a room;
  // flight = the city mood; intercept = the view's camera-line check.
  function update(p, t, dt, { away = false, indoor = false, flight = false, intercept = () => false } = {}) {
    lucius = p
    const busy =
      away ||
      indoor ||
      !!globalThis.__lemures?.active ||
      !!doc?.querySelector?.('.mgCanvas') ||
      Math.hypot(p.x - arena.x, p.z - arena.z) < 40
    sim.step(dt, p, { away: busy, flight })
    const d = Math.hypot(p.x - o.x, p.z - o.z)
    seen = o.visible && d < 72 && !intercept(o.x, o.z, 0.8)
    body.visible = tail.visible = seen
    held.visible = seen && o.holding
    shade.visible = seen && d < 40
    if (seen) {
      root.position.set(o.x, elevation(o.x, o.z) + lift(o.x, o.z) + 0.067, o.z)
      root.rotation.y = o.yaw
      const { pose, wag } = ottoPose(o)
      body.geometry = d >= 40 ? poses.far : pose === 'walk' ? poses.walk[dogPose(o.walked / BIG, true)] : poses[pose]
      const m = ottoTailMount[pose]
      tail.visible = d < 40
      tail.position.set(m.x, m.y, m.z)
      tail.rotation.set(0, 0, 0)
      tail.rotateY(tailWag(t, wag))
      tail.rotateX(m.lift || 0)
      const mouth = ottoMouth[pose]
      held.position.set(mouth.x, mouth.y, mouth.z)
      shade.position.set(o.x, lift(o.x, o.z) + 0.072, o.z)
      shade.rotation.y = o.yaw
    }
    ground.visible = !!o.stick && o.visible && Math.hypot(p.x - o.stick.x, p.z - o.stick.z) < 60
    if (ground.visible) {
      ground.position.set(o.stick.x, elevation(o.stick.x, o.stick.z) + lift(o.stick.x, o.stick.z) + 0.1, o.stick.z)
      ground.rotation.set(0, o.stick.yaw, 0)
    }
    if (tag) {
      const show = seen && d < OTTO.tag
      if (show) {
        const [sx, sy, z] = screen(1.35)
        if (asked++ % 60 === 0) bars = [...doc.querySelectorAll('nav,#tip,#trail,#lendLabel')].map((e) => e.getBoundingClientRect()).filter((b) => b.width)
        const [x, y] = clear(sx, sy)
        tag.hidden = !(z > 0 && z < 1) || bars.some((b) => y > b.top - 2 && y < b.bottom + 24 && x > b.left - half && x < b.right + half)
        tag.style.left = x.toFixed(1) + 'px'
        tag.style.top = y.toFixed(1) + 'px'
      } else tag.hidden = true
    }
  }
  return {
    sim,
    update,
    get seen() {
      return seen
    },
    // A tap on Otto pets him. Returns true if it did (the caller barks).
    tap(x, y) {
      if (!seen) return false
      const [cx, cy, cz] = screen(0.55)
      if (!(cz > 0 && cz < 1)) return false
      const [, ty] = screen(1.1)
      const r = Math.max(26, Math.abs(cy - ty) * 1.4)
      if (Math.hypot(x - cx, y - cy) > r) return false
      if (!sim.pet(lucius)) return false
      hearts()
      return true
    },
    // Where he is on screen (tests).
    where: () => (seen ? screen(0.55) : null),
  }
}
