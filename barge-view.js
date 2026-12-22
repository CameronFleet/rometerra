// M3 (W3): the barge at Rome's quay, the people of the two quays and of Ostia, and the film of the first ride
// (barge.js has its shots; the city renderer draws it through view.sweep, as the flyovers and cutscenes).
import * as T from 'three'
import { M, merge, figure } from './aerarium-view.js'
import { elevation } from './geography.js'
import { SHOTS, shotAt, staging, camera, caption } from './barge.js'
import { text } from './quests/text-ostia.js'

const B = (w, h, d) => new T.BoxGeometry(w, h, d),
  C = (a, b, h, n = 7) => new T.CylinderGeometry(a, b, h, n)
const WOOD = 0x8a5a34, DARK = 0x5a3822, PALE = 0xc79a63, RED = 0x9c3b26, SACK = 0xd8b981, ROPE = 0xc2a878
const material = () => new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide })

// A river barge, 17 m by 4.6, pointing down +z, its floor at the water: broad, flat, upturned at both ends, with a
// short mast for the tow rope, a steering oar, and grain sacks.
export function hull({ full = true, prow = RED } = {}) {
  const parts = []
  const slices = 17
  for (let i = 0; i < slices; i++) {
    const u = (i + 0.5) / slices * 2 - 1,
      z = u * 8.5,
      taper = Math.sqrt(1 - Math.abs(u) ** 5 * 0.82),
      w = 4.6 * taper,
      rise = Math.abs(u) ** 4 * 1.15
    parts.push([B(w, 0.3, 1.02), WOOD, M(0, 0.16 + rise * 0.75, z)])
    for (const side of [-1, 1]) {
      parts.push([B(0.16, 1.05, 1.04), i % 2 ? WOOD : 0x7f522f, M((side * w) / 2, 0.55 + rise, z)])
      parts.push([B(0.3, 0.14, 1.04), i < 2 || i > slices - 3 ? prow : PALE, M((side * w) / 2, 1.12 + rise, z)])
    }
  }
  for (const [z, c] of [[-8.35, DARK], [8.35, prow]]) parts.push([B(2.1, 1.5, 0.22), c, M(0, 1.2, z)])
  for (const z of [-6.2, 6]) parts.push([B(4.1, 0.14, 1.9), PALE, M(0, 0.98, z)])
  for (const z of [-3.4, 0.2, 3.4]) parts.push([B(4.3, 0.16, 0.3), DARK, M(0, 1.02, z)])
  // The tow mast, forward of the middle, and the steering oar.
  parts.push([C(0.08, 0.12, 3.1), DARK, M(0, 1.6, 4.6)], [C(0.15, 0.15, 0.14), ROPE, M(0, 3, 4.6)])
  parts.push([C(0.06, 0.06, 4.8), PALE, M(1.5, 1.5, -8.3, 1, 1, 1, 0.95, 0, 0)], [B(0.1, 1.3, 0.55), PALE, M(1.5, 0.4, -10, 1, 1, 1, 0.95, 0, 0)])
  if (full)
    for (let i = 0; i < 18; i++) {
      const row = i % 6, high = i >= 12
      const z = -2.4 + row * 0.98 + (high ? 0.4 : 0), x = high ? 0 : i < 6 ? -0.86 : 0.86
      parts.push([new T.IcosahedronGeometry(0.62, 0), i % 5 === 0 ? 0xc9a56c : SACK, M(x, high ? 1.35 : 0.72, z, 1.08, 0.66, 0.82, 0, i, 0)])
    }
  for (const [x, z] of [[-1.5, -5], [-0.9, -5.2], [1.4, 5.4]]) parts.push([C(0.24, 0.16, 0.8), 0xb8683c, M(x, 1.4, z)], [C(0.1, 0.12, 0.3), 0xb8683c, M(x, 1.9, z)])
  return parts
}
// An ox, 2.4 m long, walking up +z; its legs are drawn apart so that they can step.
function ox() {
  const hide = 0xd9c7a3, dark = 0x8c6f4c
  return [
    [new T.IcosahedronGeometry(1, 1), hide, M(0, 1.12, 0, 0.46, 0.5, 1.02)],
    [new T.IcosahedronGeometry(1, 0), hide, M(0, 1.36, 0.72, 0.36, 0.42, 0.46)],
    [B(0.3, 0.42, 0.62), hide, M(0, 1.36, 1.22, 1, 1, 1, 0.3, 0, 0)],
    [B(0.22, 0.24, 0.2), dark, M(0, 1.24, 1.58, 1, 1, 1, 0.3, 0, 0)],
    ...[-1, 1].flatMap((q) => [
      [new T.ConeGeometry(0.05, 0.46, 5), 0xf2ead2, M(q * 0.3, 1.72, 1.16, 1, 1, 1, 0, 0, -q * 0.75)],
      [B(0.24, 0.05, 0.12), dark, M(q * 0.27, 1.52, 1.02, 1, 1, 1, 0, 0, q * 0.3)],
    ]),
    [C(0.03, 0.02, 0.8, 5), dark, M(0, 0.95, -1.04, 1, 1, 1, 0.12, 0, 0)],
  ]
}
const pair = () => [
  ...[-0.62, 0.62].flatMap((x) => ox().map(([g, c, m]) => [g, c, M(x, 0, 0).multiply(m)])),
  [B(1.9, 0.12, 0.16), DARK, M(0, 1.84, 0.75)], // the yoke
]
const leg = () => [[C(0.11, 0.07, 0.86, 5), 0xc9b48d, M(0, -0.4, 0)], [B(0.15, 0.1, 0.17), 0x4a3726, M(0, -0.8, 0.02)]]

export const nonius = () => figure('porter', { paint: [[0xb1976d, 0x4f6f7a], [0x7f573c, 0xc9a24b]] })
const looks = { nonius }
const shapes = new Map() // look -> geometry, made once
export function folk(look) {
  if (!shapes.has(look)) shapes.set(look, merge((looks[look] || (() => figure(look)))()))
  const m = new T.Mesh(shapes.get(look), material())
  m.name = 'folk ' + look
  return m
}
let hullShape = null
// The barge that lies at Rome's quay while he is in the city.
export function moored({ x, z, yaw }) {
  const m = new T.Mesh((hullShape ??= merge(hull())), material())
  m.name = 'ostia barge'
  m.position.set(x, -0.1, z)
  m.rotation.y = yaw
  return m
}

export function bargeFilm({ s, view, sound }) {
  let set = null, // the film's own barges, oxen and rope
    now = null // { list, t, last, shot, done }
  const el = document.createElement('div')
  el.id = 'bargeFilm'
  el.hidden = true
  el.setAttribute('role', 'dialog')
  el.innerHTML = '<button type="button">' + text.skip + ' ›</button><footer><b></b><p aria-live="polite"></p></footer>'
  document.body.append(el)
  const skip = el.querySelector('button'),
    who = el.querySelector('b'),
    line = el.querySelector('p')
  skip.onclick = (e) => {
    e.stopPropagation()
    end('skip')
  }
  for (const type of ['pointerdown', 'pointerup', 'click']) el.addEventListener(type, (e) => e.stopPropagation())
  window.addEventListener(
    'keydown',
    (e) => {
      if (!now) return
      e.stopImmediatePropagation()
      if (e.key === 'Escape' || (e.key === 'Enter' && !e.repeat)) e.preventDefault(), end('skip')
    },
    true,
  )
  function build() {
    const group = new T.Group(),
      mat = material()
    group.name = 'barge-film'
    const mesh = (parts) => {
      const m = new T.Mesh(merge(parts), mat)
      m.frustumCulled = false
      group.add(m)
      return m
    }
    const man = (parts, x, y, z, yaw) => parts.map(([g, c, m]) => [g, c, M(x, y, z, 1, 1, 1, 0, yaw).multiply(m)])
    const lucius = () => figure('hero', { kit: s.kit, cloak: s.gear.includes('cloak') })
    const rod = [[C(0.02, 0.035, 3.6, 5), 0x7a5a35, M(-2.5, 1.9, 1.9, 1, 1, 1, 0, 0, 1.05)], [B(0.012, 1.6, 0.012), 0xe8e2cf, M(-4.05, 1.95, 1.9)]]
    const crew = (own) => [
      ...hull({ full: true, prow: own ? RED : 0x356a72 }),
      ...man(own ? nonius() : figure('porter'), 0.9, 1.02, -6.3, 0),
      ...(own ? man(lucius(), -1.2, 0.98, 1.9, 0) : []),
    ]
    const own = mesh([...crew(true)]),
      other = mesh(crew(false)),
      fishing = mesh(rod)
    const team = new T.Group()
    const body = new T.Mesh(merge([...pair(), ...man(figure('veteran'), 1.9, 0, -0.4, 0)]), mat)
    const legs = new T.InstancedMesh(merge(leg()), mat, 8)
    for (const m of [body, legs]) (m.frustumCulled = false), team.add(m)
    const rope = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 1, 5), new T.MeshStandardMaterial({ color: ROPE, roughness: 1 }))
    rope.frustumCulled = false
    group.add(team, rope)
    view.add(group, { x: 0, z: 0 })
    return { group, own, other, fishing, team, legs, rope }
  }
  const mx = new T.Matrix4(),
    q = new T.Quaternion(),
    a = new T.Vector3(),
    b = new T.Vector3(),
    side = new T.Vector3(1, 0, 0),
    up = new T.Vector3(0, 1, 0),
    one = new T.Vector3(1, 1, 1)
  function place(id, local) {
    const st = staging(id, local)
    set.own.visible = set.other.visible = set.fishing.visible = false
    for (const o of st.barges) {
      const m = o.lucius ? set.own : set.other
      m.visible = true
      m.position.set(o.x, -0.12 + 0.03 * Math.sin(local * 1.3), o.z)
      m.rotation.set(0, o.yaw, 0.012 * Math.sin(local * 0.9))
      if (!o.fishing) continue
      set.fishing.visible = true
      set.fishing.position.copy(m.position)
      set.fishing.rotation.copy(m.rotation)
    }
    const t = st.teams[0],
      r = st.ropes[0]
    set.team.visible = !!t
    set.rope.visible = !!r
    if (t) {
      set.team.position.set(t.x, elevation(t.x, t.z) + 0.05, t.z)
      set.team.rotation.y = t.yaw
      for (let i = 0; i < 8; i++) {
        const x = (i < 4 ? -0.62 : 0.62) + (i % 2 ? 0.24 : -0.24),
          z = i % 4 < 2 ? 0.62 : -0.66
        const swing = 0.34 * Math.sin(t.walked * 3.1 + ((i % 4 === 0 || i % 4 === 3) ? 0 : Math.PI) + (i < 4 ? 0 : 0.7))
        set.legs.setMatrixAt(i, mx.compose(a.set(x, 0.88, z), q.setFromAxisAngle(side, swing), one))
      }
      set.legs.instanceMatrix.needsUpdate = true
    }
    if (r) {
      a.fromArray(r.from)
      b.fromArray(r.to)
      const long = a.distanceTo(b)
      set.rope.position.copy(a).add(b).multiplyScalar(0.5)
      set.rope.quaternion.setFromUnitVectors(up, b.sub(a).normalize())
      set.rope.scale.y = long
    }
  }
  function end(why) {
    if (!now) return
    const { done } = now
    now = null
    el.hidden = true
    document.body.classList.remove('flying', 'bargeFilm')
    if (set) {
      set.group.removeFromParent()
      set.group.traverse((o) => (o.geometry?.dispose(), o.isInstancedMesh && o.dispose()))
      set.own.material.dispose()
      set.rope.material.dispose()
      set = null
    }
    done(why)
  }
  return {
    // Plays the shots and resolves with 'end', 'skip' or whatever stop() was given.
    play(list, title = '') {
      end('stop')
      return new Promise((done) => {
        now = { list, t: 0, last: performance.now(), shot: '', done }
        el.setAttribute('aria-label', title)
        el.hidden = false
        who.textContent = line.textContent = ''
        document.body.classList.add('flying', 'bargeFilm')
      })
    },
    stop: end,
    get on() {
      return !!now
    },
    get shot() {
      return now?.shot || ''
    },
    // The camera for this frame, or null once it is over (main.js then draws the street as usual).
    sample() {
      if (!now) return null
      const t = performance.now()
      now.t += Math.min(0.1, Math.max(0, (t - now.last) / 1000))
      now.last = t
      const sh = shotAt(now.list, now.t)
      if (!sh) return end('end'), null
      if (sh.world === 'rome') set ??= build()
      if (sh.id !== now.shot) {
        now.shot = el.dataset.shot = sh.id
        ;[who.textContent, line.textContent] = caption(sh.id)
        sound(sh.id === 'cast' || sh.id === 'hitch' ? [196, 294] : [147, 220])
      }
      // Reduced motion: each shot is a still.
      const still = document.body.classList.contains('still')
      const local = still ? sh.dur / 2 : sh.local
      if (set) {
        set.group.visible = sh.world === 'rome'
        if (set.group.visible) place(sh.id, local)
      }
      return { ...camera(sh.id, still ? 0.5 : sh.k, local), pov: sh.world === 'rome', own: true }
    },
    // Tests and shots: jump to a moment.
    seek(t) {
      if (now) now.t = t
    },
  }
}
export { SHOTS }
