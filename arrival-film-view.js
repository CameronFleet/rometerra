// M2 (W6, Cameron 20:59): the arrival cutscene, "Caesar comes to Rome", drawn on the city renderer through
// view.sweep (the flyover camera), with its own instanced cast: the column of the Thirteenth (one draw call
// for all the legionaries), horsemen, standards and the eagle, the townspeople leaving, the carts, Caesar
// and his lictors. Plays once per player at the start of the arrival mood; Skip (or Escape) ends it at once.
// Staging, cameras and timings are pure, in arrival-film.js.
import * as T from 'three'
import { SHOTS, LENGTH, shotAt, staging, camera, voice, lines, wanted, markSeen, SWELL, drumBeats } from './arrival-film.js'
import { M, merge, figure, legionary, vexilla, vexillumTexture, lictor } from './aerarium-view.js'
import { horse, horseFrames, horsePhase, seat } from './horse-model.js'
import { text as text2 } from './quests/text-ink2.js'

export { horse, horseFrames }

const C = () => new T.CylinderGeometry(1, 1, 1, 6),
  B = () => new T.BoxGeometry()
// The tunic hem settles just below the seat. Keep the legionary's shield and spear.
export function seatedRider() {
  const place = M(0, seat - 0.5, -0.075, 0.92, 0.92, 0.92)
  return legionary(null, [], true).map(([g, c, m]) => [g, c, place.clone().multiply(m)])
}
// The eagle: gilded, wings up, on a short crossbar, on a pole held at the soldier's side.
const eagle = (x, z, h) => [
  [C(), 0x6b4a2e, M(x, h / 2, z, 0.045, h, 0.045)],
  [B(), 0xc89a48, M(x, h + 0.02, z, 0.36, 0.06, 0.08)],
  [B(), 0xf0c050, M(x, h + 0.24, z, 0.16, 0.3, 0.2)],
  [B(), 0xf0c050, M(x, h + 0.44, z + 0.07, 0.11, 0.12, 0.16)],
  [B(), 0xe0b048, M(x - 0.3, h + 0.52, z, 0.58, 0.06, 0.2, 0, 0, -0.6)], // wings raised, 1.15 across
  [B(), 0xe0b048, M(x + 0.3, h + 0.52, z, 0.58, 0.06, 0.2, 0, 0, 0.6)],
]
const pole = (x, z, h) => [
  [C(), 0x6b4a2e, M(x, h / 2, z, 0.045, h, 0.045)],
  [B(), 0xc89a48, M(x, h - 0.1, z, 0.8, 0.05, 0.05)],
  [new T.ConeGeometry(1, 1, 6), 0xd0d4da, M(x, h + 0.18, z, 0.06, 0.3, 0.06)],
  ...[0.4, 0.75, 1.1].map((d) => [new T.CylinderGeometry(1, 1, 1, 10), 0xe8b84a, M(x, h - 1.05 - d, z, 0.13, 0.05, 0.13)]), // phalerae discs
]
export function cart(parts = horse('dun', { cart: true })) {
  return [
    ...parts.map(([g, c, m]) => [g, c, M(0, 0, 2.3).multiply(m)]),
    [B(), 0x7a4a2a, M(0, 0.85, 0, 1.3, 0.25, 2.2)],
    [B(), 0x5e3a22, M(0, 1.15, 0, 1.3, 0.35, 0.08)],
    [B(), 0x8a5a2f, M(-0.25, 1.25, 0.3, 0.55, 0.45, 0.6)],
    [B(), 0x6c3f23, M(0.3, 1.2, -0.4, 0.5, 0.4, 0.7)],
    [B(), 0xc9c3b4, M(0, 1.5, -0.2, 0.7, 0.2, 0.5)],
    ...[-0.75, 0.75].map((x) => [new T.CylinderGeometry(1, 1, 1, 10), 0x4a2e1c, M(x, 0.55, 0, 0.55, 0.1, 0.55, 0, 0, Math.PI / 2)]),
    ...[-0.45, 0.45].map((x) => [B(), 0x4a2e1c, M(x, 0.9, 1.65, 0.07, 0.07, 1.64)]),
  ]
}

export function arrivalFilm({ s, view, save, audio, sound, onEnd }) {
  let built = null,
    on = false,
    t = 0,
    last = 0,
    shot = '',
    track = null,
    swell = 0,
    drum = 0
  const el = document.createElement('div')
  el.id = 'arrivalFilm'
  el.hidden = true
  el.innerHTML = '<button data-af="skip">' + text2.arrival.skip + ' ›</button><footer><b></b><p></p></footer>'
  const css = document.createElement('style')
  css.textContent = `
#arrivalFilm{position:fixed;inset:0;z-index:5000;touch-action:none;color:#fff;animation:fadeIn .28s;background:linear-gradient(#100f12 0 9%,transparent 9% 78%,#100f12cc 92%)}
#arrivalFilm[hidden]{display:none!important}
body.flying > #arrivalFilm:not([hidden]){display:block!important}
#arrivalFilm button{position:absolute;right:14px;top:max(12px,env(safe-area-inset-top));height:46px;padding:0 20px;border-radius:26px;border:1px solid #ffd48e77;color:#ffe1ab;font-weight:bold;background:#241915}
#arrivalFilm footer{position:absolute;bottom:max(4%,env(safe-area-inset-bottom));width:100%;padding:0 18px;text-align:center;text-shadow:0 2px 4px #000}
#arrivalFilm b{font:600 19px Cinzel;color:#ffdb88}
#arrivalFilm p{max-width:520px;min-height:64px;margin:8px auto 0;font:500 16px/1.4 system-ui}
`
  document.head.append(css)
  document.body.append(el)
  el.querySelector('button').onclick = () => stop()
  window.addEventListener(
    'keydown',
    (e) => {
      if (!on) return
      e.stopImmediatePropagation()
      if (e.key === 'Escape') stop()
    },
    true,
  )

  function build() {
    const group = new T.Group()
    group.name = 'arrival-film'
    const mat = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })
    const kinds = {}
    const add = (name, parts, max, extra, animated = false) => {
      const m = new T.InstancedMesh(merge(parts), mat, max)
      // Allocate weights at capacity before hiding unused instances.
      if (animated) m.setMorphAt(0, blend)
      m.frustumCulled = false
      m.count = 0
      group.add(m)
      kinds[name] = { m, extra }
      if (extra) {
        extra.frustumCulled = false
        extra.count = 0
        group.add(extra)
      }
      return m.geometry
    }
    const cloth = (x, z, h, max) => new T.InstancedMesh(vexilla([[x, z, 0, h]]), new T.MeshStandardMaterial({ map: vexillumTexture(), roughness: 1, side: T.DoubleSide }), max)
    add('legionary', legionary(), 160)
    add('signifer', [...legionary(), ...pole(0.46, 0.18, 3.5)], 4, cloth(0.46, 0.18, 3.5, 4))
    add('aquilifer', [...legionary(), ...eagle(0.46, 0.18, 3.3)], 1)
    // Interpolate to the next bake. The support stroke cancels the road travel
    // between samples without moving the rider or cart relative to the horse.
    const cycle = (name, frames, max) => {
      const poses = frames.map((parts, i) => add(name + i, parts, max, null, true))
      poses.forEach((g, i) => {
        g.morphAttributes.position = [poses[(i + 1) % poses.length].attributes.position]
      })
    }
    const rider = [[merge(seatedRider()), null, new T.Matrix4()]]
    add('halt', [...horse(), ...rider], 1)
    for (const far of [false, true]) {
      const lod = far ? 'far' : 'near'
      const trot = horseFrames('bay', { trot: true, far }).map((parts) => [...parts, ...rider])
      cycle('rider' + lod, trot, 6)
      cycle('cart' + lod, horseFrames('dun', { cart: true, far }).map(cart), 4)
    }
    add('citizen', figure('knot'), 50)
    add('senator', figure('rex'), 20)
    add('woman', figure('gellia'), 24)
    add('caesar', figure('caesar'), 1)
    add('lictor', lictor(), 12)
    add('guard', legionary(), 3)
    view.add(group, { x: 0, z: 0 }) // M3: Rome's
    return { group, kinds }
  }
  const blend = { morphTargetInfluences: [0] }
  const mx = new T.Matrix4(),
    q = new T.Quaternion(),
    v = new T.Vector3(),
    one = new T.Vector3(1, 1, 1),
    up = new T.Vector3(0, 1, 0)
  function place(id, local, eye) {
    const st = staging(id, local)
    st.rider.push(...st.courier)
    for (const name of ['rider', 'cart']) for (const entry of st[name]) {
      const [x, z, yaw, , travel] = entry
      // The second cart ends at 40.07 m. Avoid a detail change just before the cut.
      const lod = Math.hypot(x - eye[0], z - eye[2]) > 41 ? 'far' : 'near'
      const phase = horsePhase(travel ?? 0, name === 'rider')
      const key = travel == null ? 'halt' : name + lod + Math.floor(phase)
      st[key] ??= []
      // Only lift the whole mount during the airborne part of a diagonal change.
      const rise = name === 'rider' ? 0.04 * Math.max(0, 1 - Math.abs(phase % 4 - 3)) : 0
      st[key].push([x, z, yaw, rise, phase % 1])
    }
    for (const [name, k] of Object.entries(built.kinds)) {
      const list = st[name] || []
      k.m.visible = list.length > 0
      k.m.count = list.length
      if (k.extra) k.extra.count = list.length
      if (!list.length) continue
      list.forEach(([x, z, yaw, bob, fraction], i) => {
        if (k.m.morphTexture) {
          blend.morphTargetInfluences[0] = fraction
          k.m.setMorphAt(i, blend)
        }
        mx.compose(v.set(x, bob, z), q.setFromAxisAngle(up, yaw), one)
        k.m.setMatrixAt(i, mx)
        k.extra?.setMatrixAt(i, mx)
      })
      if (k.m.morphTexture) k.m.morphTexture.needsUpdate = true
      k.m.instanceMatrix.needsUpdate = true
      if (k.extra) k.extra.instanceMatrix.needsUpdate = true
    }
  }
  const caption = el.querySelector('p'),
    title = el.querySelector('b')
  function start() {
    built ??= build()
    on = true
    t = 0
    shot = ''
    swell = drum = 0
    last = performance.now()
    markSeen(s)
    save?.()
    el.hidden = false
    built.group.visible = true
    document.body.classList.add('flying', 'arrivalFilm')
    document.body.classList.remove('unseen') // (a film does not wait for the title's picture: style.css)
    title.textContent = text2.arrival.title
  }
  function stop() {
    if (!on) return
    on = false
    track?.stop?.()
    track = null
    el.hidden = true
    if (built) built.group.visible = false
    document.body.classList.remove('flying', 'arrivalFilm')
    view.showActor?.('caesar', true)
    onEnd?.()
  }
  // One frame of the film; false once it has ended (the caller then draws the city as usual).
  function frame() {
    const now = performance.now()
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    t += dt
    const sh = shotAt(t)
    if (!sh) {
      stop()
      return false
    }
    if (sh.id !== shot) {
      shot = sh.id
      track?.stop?.()
      track = audio?.narrate?.(voice(sh.id))
      caption.textContent = lines[sh.id] || ''
      el.dataset.shot = sh.id
    }
    // The music: the swell and the marching drum while the column comes in.
    if (sh.id === 'march' && sound) {
      while (swell < SWELL.length && SWELL[swell][0] <= sh.local) sound(SWELL[swell][1], SWELL[swell++][2])
      const beats = drumBeats(drum, sh.local)
      if (beats.length) sound('hit')
      drum = sh.local
    }
    const cam = api.cam || camera(sh.id, sh.k, sh.local)
    place(sh.id, sh.local, cam.eye)
    // Caesar in the city holds court by the treasury; while the film walks him there, that one is hidden.
    view.showActor?.('caesar', sh.id === 'treasury')
    built.kinds.caesar.m.visible = built.kinds.lictor.m.visible = built.kinds.guard.m.visible = sh.id !== 'treasury'
    view.sweep({ eye: cam.eye, aim: cam.aim })
    return true
  }
  const api = {
    cam: null,
    start,
    stop,
    frame,
    wanted: () => wanted(s),
    get on() {
      return on
    },
    get t() {
      return t
    },
    get shot() {
      return shot
    },
    seek(at) {
      t = at
    },
    get calls() {
      return view.renderer.info.render.calls
    },
    SHOTS,
    LENGTH,
  }
  return api
}
