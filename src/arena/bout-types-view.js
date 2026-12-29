// What the types of gladiator (rules: bout-types.js, figures: gladiator-kit.js) look like on the way in and on the sand:
//   typeBoard   the six, turning, along the foot of the screen while Lucius walks in. A tap changes him and he stops till "Go in"; nobody else waits.
//   braceRing   the murmillo's moment: a gold ring closes on him as the red fills, and burns while the shield would hold.
//   dressed     a figure of person() in a type's kit, for Lucius, his man and the other players.
import * as T from 'three'
import { person } from '../../art.js'
import { animate } from '../graphics/animation.js'
import { baseKit, dressAs, typeOf } from './gladiator-kit.js'
import { over } from './bout-types.js'
import { netInHand } from './bout-net-view.js'

export const isType = (k) => !!typeOf(k)
export function dressed(id, type, opts) {
  const rig = dressAs(person(id, false, baseKit(type), true), type, opts)
  rig.g.traverse((m) => (m.frustumCulled = false))
  return rig
}
const css = `
#sandTypes{position:fixed;z-index:5;left:50%;bottom:max(10px,env(safe-area-inset-bottom));translate:-50%;width:min(calc(100vw - 16px),560px);box-sizing:border-box;color:#fff3dc;font:500 14px/1.32 system-ui;touch-action:manipulation}
#sandTypes[hidden]{display:none}
#sandTypes h2{margin:0 auto 6px;width:max-content;padding:5px 16px;border-radius:12px;background:#2b1a12e8;font:700 19px/1.15 Cinzel,serif;color:#f6d592}
#sandTypes .six{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}
#sandTypes .six button{position:relative;display:flex;align-items:flex-end;height:122px;min-width:44px;padding:0;border:2px solid #7a5230;border-radius:10px;background:none;color:inherit;overflow:hidden}
#sandTypes .six button b{width:100%;padding:3px 0 4px;background:#2b1a12;font:700 min(11.5px,2.75vw)/1.1 system-ui;text-align:center}
#sandTypes .six button[aria-pressed=true]{border-color:#ffd062;box-shadow:0 0 0 2px #ffd06288}
#sandTypes .six button[aria-pressed=true] b{background:#8f2a1c;color:#fff6dc}
#sandTypes .go{display:block;width:100%;min-height:48px;margin-top:6px;border:1px solid #d99a55;border-radius:12px;background:#b8461b;color:#fff3dc;font:700 17px/1.1 system-ui}
#sandTypes.gone :is(h2,.go){display:none}
#sandTypes .six u{position:absolute;left:3px;top:3px;padding:2px 5px 3px;border-radius:7px;font:700 11px/1 system-ui;text-decoration:none;color:#fff;background:#a4200f}
#sandTypes .six u.good{background:#2c6b3a}
#sandTypes .about{margin-top:6px;padding:9px 13px 10px;border-radius:12px;background:#2b1a12f0;text-align:center}
#sandTypes .about p{margin:0}
#sandTypes .about .who{color:#f0c987;font-size:13px}#sandTypes .about .who b{font:700 17px/1.2 Cinzel,serif;color:#ffe7a9}
#sandTypes .about .how{font-weight:700;font-size:15.5px}
#sandTypes .about .cost,#sandTypes .about .match{font-size:13px;color:#e8dcc0}
#sandTypes .about .joke{font-size:13px;font-style:italic;color:#ffd98a}
#sandTypes .about .live{font-weight:700;font-size:14px;color:#ffe7a9}#sandTypes .about .live.bad{color:#ffab94}#sandTypes .about .live.good{color:#b9e6a6}
@media (orientation:portrait) and (min-height:560px){#sandTypes.first .six{grid-template-columns:repeat(3,1fr);gap:6px}#sandTypes.first .six button{height:min(112px,15.4vh)}#sandTypes.first .six button b{font-size:13.5px;padding:3px 0 4px}}
@media (max-height:480px){#sandTypes{width:min(calc(100vw - 24px - env(safe-area-inset-left) - env(safe-area-inset-right)),700px)}#sandTypes h2{font-size:16px;padding:3px 14px;margin-bottom:4px}#sandTypes .six button{height:118px}#sandTypes.first .six button{height:104px}#sandTypes .go{position:absolute;right:0;top:-50px;width:auto;min-height:44px;margin:0;padding:0 26px}#sandTypes .about{padding:5px 12px 6px;margin-top:4px}#sandTypes .about .how{font-size:14.5px}#sandTypes .about p{display:inline}#sandTypes .about p:not(:last-child):after{content:' '}#sandTypes .about .joke{display:none}}
`
// text: quests/text-sand.js; pick(type): he has tapped one; go: the button of the very first time.
export function typeBoard({ view, text, cast, still, pick, go }) {
  const W = text.types, el = document.createElement('div')
  el.id = 'sandTypes'
  el.hidden = true
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  document.body.append(el)
  let set = null // { scene, camera, rigs, cells }
  const about = (k, foe, joke) => {
    const t = W[k], name = (id) => W[id].name
    const fit = set.suits?.(k) || 'even'
    return '<p class="who"><b>' + t.name + '</b>' + (t.means ? ' · ' + t.means : t.older ? ' · ' + W.older : '') + '</p><p class="how">' + t.how + '</p>' + (t.cost ? '<p class="cost">' + t.cost + '</p>' : '') +
      (set.against ? '<p class="live ' + fit + '">' + set.against(k) + '.</p>' : '') +
      // (his first time as one, somebody has something to say; after that, whom he is good against)
      (joke ? '<p class="joke">“' + t.joke[1] + '”' + ' ' + (t.joke[0] === 'crowd' ? 'From the stands' : cast[t.joke[0]]?.name || '') + '</p>' : '<p class="match">' + W.match.replace('{beats}', name(t.beats)).replace('{fears}', name(t.fears)) + '</p>')
  }
  function show(k, joke = false) {
    set.on = k
    for (const b of el.querySelectorAll('.six button')) b.setAttribute('aria-pressed', b.dataset.type === k)
    el.querySelector('.about').innerHTML = about(k, set.foe, joke)
    set.cells = null // (the words may have moved them)
  }
  // The words stand in a box as high as the longest of them, so nothing jumps as he looks from one to the next.
  function level() {
    const box = el.querySelector('.about')
    box.style.minHeight = ''
    let high = 0
    for (const k of W.now) for (const joke of [false, true]) (box.innerHTML = about(k, set.foe, joke)), (high = Math.max(high, box.offsetHeight))
    box.style.minHeight = high + 'px'
    set.wide = innerWidth
  }
  el.addEventListener('pointerdown', (e) => e.stopPropagation())
  el.addEventListener('click', (e) => {
    e.stopPropagation()
    if (e.target.closest('.go')) return go()
    const k = e.target.closest('button')?.dataset.type
    if (k && set) show(k, pick(k))
  })
  const sun = () => { const l = new T.DirectionalLight(0xffefcd, 2.6); l.position.set(-4, 7, 6); return l }
  return {
    el,
    // first: he has never chosen, so they are bigger, with a question over them and a button under them, and nobody goes in till he says so.
    // suits(type): 'good', 'even' or 'bad' against the man he is about to meet; against(type): the same in words.
    open(on, { first = false, suits = null, against = null } = {}) {
      if (set) this.close()
      const scene = new T.Scene(), camera = new T.PerspectiveCamera(24, 1, 0.5, 30)
      scene.add(sun(), new T.HemisphereLight(0xe5f5ff, 0xffd2bf, 1.84))
      set = { scene, camera, on, suits, against, t: 0, rigs: W.now.map((k, i) => { const rig = dressed('arena', k); rig.g.position.x = i * 9; scene.add(rig.g); return rig }) }
      el.className = first ? 'first' : ''
      el.innerHTML = (first ? '<h2>' + W.title + '</h2>' : '') + '<div class="six">' + W.now.map((k) => '<button data-type="' + k + '"><b>' + W[k].name + '</b>' + (W.mark[suits?.(k)] ? '<u class="' + suits(k) + '">' + W.mark[suits(k)] + '</u>' : '') + '</button>').join('') + '</div><div class="about" aria-live="polite"></div>' + (first ? '<button class="go">' + text.bill.go + '</button>' : '')
      el.hidden = false
      const net = W.now.indexOf('retiarius')
      if (net >= 0) set.net = netInHand(set.rigs[net])
      set.fit = set.rigs.map(reach)
      level()
      show(on)
    },
    choose: (k) => set && show(k, pick(k)),
    // He has stopped to look: now it is his button that sends him in.
    ask() {
      if (!set) return
      el.classList.remove('gone')
      if (!el.querySelector('.go')) el.insertAdjacentHTML('beforeend', '<button class="go">' + text.bill.go + '</button>')
      set.cells = null
    },
    // He is on his way: no question any more, and no button.
    going: () => (el.classList.add('gone'), set && (set.cells = null)),
    get shown() { return !!set },
    // Their own small pictures, over the city's: one for each window of the board. After the city is drawn.
    draw(dt) {
      if (!set) return
      if (set.wide !== innerWidth) level(), show(set.on) // (the phone turned round)
      const r = view.renderer, size = r.getSize(new T.Vector2()), k = size.x / innerWidth
      set.t += dt
      set.cells ||= [...el.querySelectorAll('.six button')].map((b) => { const q = b.getBoundingClientRect(), foot = b.firstChild.getBoundingClientRect().height; return [q.left + 2, q.top + 2, q.width - 4, q.height - 4 - foot] })
      if ((set.look = (set.look || 0) + 1) % 20 === 0) set.cells = set.cells.some((c, i) => Math.abs(c[1] - 2 - el.querySelectorAll('.six button')[i].getBoundingClientRect().top) > 1) ? null : set.cells
      if (!set.cells) return
      const auto = r.autoClear, tint = r.getClearColor(new T.Color()), alpha = r.getClearAlpha()
      r.autoClear = false
      r.setScissorTest(true)
      set.cells.forEach(([x, y, w, h], i) => {
        const rig = set.rigs[i], on = W.now[i] === set.on, cam = set.camera
        const [high, wide, face] = set.fit[i]
        rig.g.rotation.y = face !== null ? face + (still() ? 0 : (on ? 0.42 : 0.3) * Math.sin(set.t * (on ? 1.3 : 0.7) + i * 0.9)) : still() ? -0.4 : on ? -0.4 + set.t * 1.1 : -0.4 + 0.55 * Math.sin(set.t * 0.7 + i * 0.9)
        animate(rig, set.t + i, dt, false)
        // The whole man and his weapon, whatever the window's shape.
        const tan = Math.tan((cam.fov * Math.PI) / 360), far = Math.max(high / 2 / tan, wide / 2 / tan / (w / h))
        cam.aspect = w / h
        cam.position.set(i * 9, high / 2 + 0.35, far)
        cam.lookAt(i * 9, high / 2 - 0.04, 0)
        cam.updateProjectionMatrix()
        r.setViewport(x * k, size.y - (y + h) * k, w * k, h * k)
        r.setScissor(x * k, size.y - (y + h) * k, w * k, h * k)
        r.setClearColor(on ? 0x9a5a34 : 0x5a3826, 1)
        r.clear(true, true, false)
        r.render(set.scene, cam)
      })
      r.setScissorTest(false)
      r.setViewport(0, 0, size.x, size.y)
      r.setClearColor(tint, alpha)
      r.autoClear = auto
    },
    close() {
      if (!set) return
      for (const rig of set.rigs) rig.g.traverse((m) => m.geometry?.dispose()), rig.g.fadeMaterial?.dispose()
      set.net?.()
      set = null
      el.hidden = true
    },
  }
}
// The Gaul's reach: a thin pale-blue ring on the sand round him, always there and always the same size; bright when his man stands on it.
export function reachRing(parent, ground, r) {
  const geo = new T.RingGeometry(r - 0.045, r + 0.045, 56).rotateX(-Math.PI / 2), mat = new T.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.4, side: T.DoubleSide, depthWrite: false })
  const ring = new T.Mesh(geo, mat)
  ring.frustumCulled = false
  ring.renderOrder = 11
  parent.add(ring)
  return {
    frame(p, right) {
      ring.visible = !!p
      if (!p) return
      ring.position.set(p.x, ground(p.x, p.z) + 0.07, p.z)
      mat.opacity += ((right ? 1 : 0.42) - mat.opacity) * 0.25
    },
    free: () => (geo.dispose(), mat.dispose(), ring.removeFromParent()),
  }
}
// His shield, for as long as a shove would answer the blow it stopped: it swells and shines.
export function shieldFlash(rig, on) {
  const g = rig?.buckler
  if (!g) return
  if (!on && !g.userData.flash) return
  g.userData.flash = on
  g.scale.setScalar(on ? 1.22 : 1)
  g.traverse((m) => {
    if (!m.isMesh || !m.material?.emissive) return
    if (on && !m.userData.plain) (m.userData.plain = m.material), (m.material = m.material.clone()), m.material.emissive.set(0xfff0b0), (m.material.emissiveIntensity = 0.75)
    else if (!on && m.userData.plain) m.material.dispose(), (m.material = m.userData.plain), delete m.userData.plain
  })
}
// How high a figure stands and how wide it is as it turns, crest, plume and trident with it: [high, wide, face], with a little air.
// One with a long weapon would be tiny if it turned right round: it only sways, about the side that shows him and the weapon best (face).
function reach(rig) {
  const v = new T.Vector3(), { x, z } = rig.g.position, P = []
  let high = 0, round = 0
  rig.g.updateMatrixWorld(true)
  rig.g.traverse((m) => {
    const a = m.visible && m.isMesh && m.geometry.attributes.position
    if (a) for (let i = 0; i < a.count; i += 2) v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld), (high = Math.max(high, v.y)), (round = Math.max(round, Math.hypot(v.x - x, v.z - z))), P.push(v.x - x, v.z - z)
  })
  high = Math.max(3.1, high) * 1.09
  if (round < 1.55) return [high, Math.max(1.2, round) * 2.04, null]
  const y0 = rig.g.rotation.y, across = (y) => { let w = 0; const c = Math.cos(y - y0), s = Math.sin(y - y0); for (let i = 0; i < P.length; i += 2) w = Math.max(w, Math.abs(P[i] * c + P[i + 1] * s)); return w }
  let best = [9, 0]
  for (let y = -0.9; y <= 0.9; y += 0.1) { const w = Math.max(across(y - 0.42), across(y), across(y + 0.42)); if (w < best[0] - 0.02) best = [w, y] }
  return [high, best[0] * 2.06, best[1]]
}
const SHUT = 1000 // ms the ring takes to close
export function braceRing(parent, ground) {
  const geo = new T.RingGeometry(0.88, 1, 40).rotateX(-Math.PI / 2), mat = new T.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false, depthTest: false })
  const ring = new T.Mesh(geo, mat)
  ring.renderOrder = 13
  ring.frustumCulled = false
  parent.add(ring)
  let warm = 6, flash = 0
  return {
    hit: () => (flash = 0.35),
    // True while a tap would be in time.
    frame(b, p, dt) {
      if (warm > 0) return warm--, ring.position.set(p.x, ground(p.x, p.z) + 0.2, p.z), (ring.visible = true), false
      flash = Math.max(0, flash - dt)
      const s = b?.wall && over(b, p)
      if (s?.held) { // it holds: the ring stays shut and bright on him till the blow has landed
        ring.visible = true
        ring.position.set(p.x, ground(p.x, p.z) + 0.2, p.z)
        ring.scale.setScalar(1.05)
        mat.color.set(0xffffff)
        mat.opacity = 1
        return false
      }
      const left = s && !s.held && !s.tried ? s.at - b.q.t : Infinity, now = left <= b?.wall?.ms
      ring.visible = left < SHUT + b?.wall?.ms || flash > 0
      if (!ring.visible) return false
      ring.position.set(p.x, ground(p.x, p.z) + 0.2, p.z)
      ring.scale.setScalar(flash ? 1.1 + (0.35 - flash) * 5 : 1.05 + 2.1 * Math.max(0, (left - b.wall.ms) / SHUT))
      mat.color.set(now || flash ? 0xffffff : 0xffc83e)
      mat.opacity = flash ? flash * 2.6 : now ? 1 : 0.75
      return now
    },
    free: () => (geo.dispose(), mat.dispose(), ring.removeFromParent()),
  }
}
