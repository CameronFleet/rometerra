// Lucius lends a hand: he caulks a ship's seam, turns a windlass, sorts votes, casts one, sits in a theatre and claps.
// One main.js stage, built as bathe.js: lend = lendStage({...}); lend.frame(dt) in the loop. main.js fetches it when he first comes near.
// He walks to the spot himself; from there his body is ours: `cur` is what he is at, `T` the pose he goes for, `P` the one he is in.
// A tap on the ground, the stick, a key or the button ends it at once. He is put on open ground in that same frame, and only the
// picture of him takes a third of a second to follow. Where he is on ground closed to everybody (a seat, the gangway) a save is made
// on the open ground beside it (presence.js savedAt).
// More jobs come from files of their own, listed in MORE: lend-quay.js, lend-shops.js. Each exports
//   stations  as below (y: the height he stands at, if it isn't FLOOR)    lookFrom, noise: lines for the lists of those names
//   text      { kind: [title, note], done: { kind: line } }
//   jobs(kit) { kind: { start(c), step(c, dt), props(c, put), end(c), scene(put, q, th, c), moves } }; scene: what lies there, each
//             frame, c: he, if he is at it; moves: true: only where the people move too, so not with less motion. kit: see `kit`.
//             button: the text of its own button instead of `stop`; tap(c, kind) -> true: what a press of it does
import { walkable, nearest } from '../city/world.js'
import { busy } from '../network/presence.js'
import { lowMiddle } from '../landmarks/great.js'
import { seat, living } from './living.js'
import { text as words } from '../../quests/text-living.js'
import * as quay from './lend-quay.js'
import * as shops from './lend-shops.js'
import * as forum from './lend-forum.js'
import * as baths from './lend-baths.js'
import * as walks from './lend-walks.js'
import * as games from './lend-games.js'
import * as halls from './lend-halls.js'
import * as fora from './lend-fora.js'
import * as trade from './lend-trade.js'
import * as homes from './lend-homes.js'

const { sin, cos, abs, min, max, hypot, atan2, acos, asin, sqrt, floor, round, PI } = Math
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), ease = (v) => { const t = clamp(v); return t * t * (3 - 2 * t) }, mix = (a, b, k) => a + (b - a) * k, wrap = (a) => atan2(sin(a), cos(a))
const FLOOR = 0.16 // the floor of these lots, and how high his soles stand on common ground (view.js):
const SOLE = 0.09
const MORE = [quay, shops, forum, baths, walks, games, halls, fora, trade, homes], text = Object.assign({}, words, ...MORE.map((m) => m.text), { done: Object.assign({}, words.done, ...MORE.map((m) => m.text.done)), halt: Object.assign({}, words.halt, ...MORE.map((m) => m.text.halt)) })
const plan = Object.fromEntries(living.map((o) => [o.id, { id: o.id, x: o.x, z: o.z, yaw: o.yaw || 0, c: cos(o.yaw || 0), s: sin(o.yaw || 0), r: o.reach - 1 }]))
const all = Object.values(plan)
export const within = (o, x, z) => [(x - o.x) * o.c - (z - o.z) * o.s, (x - o.x) * o.s + (z - o.z) * o.c]
export const without = (o, u, v) => ({ x: o.x + u * o.c + v * o.s, z: o.z + v * o.c - u * o.s })

// ---- His body, in metres of the hero (art.js person): x to his left, z the way he looks, y up from his soles.
const HIP = 0.645, SHIN = 0.347, THIGH = 0.298, SHOULDER = [0.467, 1.385], UP = 0.345, FORE = 0.296
// A pose: where each hand is, how he leans and turns, what his legs do.
const REST = { rx: -0.53, ry: 0.77, rz: 0.05, lx: 0.53, ly: 0.77, lz: 0.05, lean: 0, twist: 0, nod: 0, look: 0, hipR: 0, hipL: 0, kneeR: 0, kneeL: 0, seat: 0 }
const HEAPS = [-1, 0, 1], VOTES = 24 // sorting: where the heaps lie, to his left, and how many tablets there are
const KEYS = Object.keys(REST)
const sole = (hip, knee) => THIGH * cos(hip) + SHIN * cos(hip + knee) + (hip + knee > 0 ? 0.24 : -0.13) * sin(hip + knee) * 0.5
// An arm that puts its hand at (x, y, z): the swing forwards, the way outwards and the elbow (limbs turn 'YXZ', animation.js).
const arm = { pitch: 0, out: 0, elbow: 0 }
export function reach(side, x, y, z, lean, twist) { // side: 1 the left, -1 the right
  // Into the frame of his trunk, which leans about the hips.
  y -= HIP
  ;[y, z] = [y * cos(lean) + z * sin(lean), z * cos(lean) - y * sin(lean)]
  ;[x, z] = [x * cos(twist) - z * sin(twist), x * sin(twist) + z * cos(twist)]
  x -= side * SHOULDER[0]; y -= SHOULDER[1] - HIP
  const l = min(hypot(x, y, z), UP + FORE - 0.004), k = l / (hypot(x, y, z) || 1)
  x *= k; y *= k; z *= k
  const e = -acos(clamp((l * l - UP * UP - FORE * FORE) / (2 * UP * FORE), -1, 1)), A = UP + FORE * cos(e), B = -FORE * sin(e)
  arm.out = asin(clamp(x / A, -0.98, 0.98))
  arm.pitch = wrap(atan2(z, y) - atan2(B, -A * cos(arm.out)))
  arm.elbow = e
  return arm
}

// ---- The places. u, v: where he stands, in the lot's metres; yaw: the way he looks there; near(u, v): may he start from here?
const NAV = { x: 55.625, z: 31.875 }
// How far from the lot's edge the hull is at height y, and v along it (kit-porticoes.js `ship`, its lower planks).
// Its planks run straight from rib to rib, 14 to a side (41 m): [how far, how much it turns there].
const RIB = 41 / 14, rib = (y, v) => { const a = min(1, abs(v) / 20.5), keel = 0.95 + 2.2 * a ** 7, top = 4.5 + 2.3 * a ** 5; return 2.1 + (1 - a ** 3.2) ** 0.7 * (0.1 + (0.56 * (y - keel)) / (top - keel) / 0.36) }
export const hull = (y, v) => { const i = floor((v + 20.5) / RIB) * RIB - 20.5, g = rib(y, i), h = rib(y, i + RIB); return [g + ((h - g) * (v - i)) / RIB, (h - g) / RIB] }
const LONG = 3.3 // metres of seam
const seamV = (q, m) => q.e * (9.5 + m)
const HUB = { y: 1.05, z: -NAV.z + 0.9 }, GRIP = 0.66, HAUL = 2, HEAVES = 7 // the windlass: its axle, where on the bar he holds it, metres the timber comes
const TABLES = [[1, -4.15], [1, 12.35], [-1, 4.15], [-1, -12.35]]
const WAYS = [{ s: 1, m: 55, group: 'northvote-vote-31' }, { s: -1, m: 33, group: 'northvote-vote-21' }] // the gangways with a line of voters: the side, the bay's middle, who is in the line (living.js)
const SEATS = { odeum: [0.55, 0.3, 0.78], balbus: [0.5, 0.27, 0.76] } // free places on the front rows (living.js has the taken ones)
export const stations = [
  ...[1, -1].flatMap((s) => [1, -1].map((e) => ({ id: `caulk${s}${e}`, kind: 'caulk', lot: 'navalia', s, e, u: s * (NAV.x - 3.2), v: seamV({ e }, 0), yaw: (s * PI) / 2, lens: -e * s, near: (u, v) => abs(u - s * (NAV.x - 3.6)) < 2.6 && v * e > 8.2 && v * e < 14 }))),
  ...[5, 7].map((i) => { const m = -48.125 + 8 * i; return { id: 'windlass' + i, kind: 'windlass', lot: 'navalia', m, u: m + 1, v: HUB.z + 1.1, yaw: PI, near: (u, v) => abs(u - m - 0.8) < 3 && v < -NAV.z + 5.4 && v > -NAV.z } }),
  ...TABLES.map(([s, v], i) => ({ id: 'sort' + i, kind: 'sort', lot: 'diribitorium', s, u: s * 76.98, v, yaw: (s * PI) / 2, near: (a, b) => abs(b - v) < 3 && abs(a - s * 76.2) < 2.6 })),
  ...WAYS.map(({ s, m, group }) => ({ id: 'vote' + s, kind: 'vote', lot: 'northvote', s, m, group, u: s * 13.7, v: m - 5 * s, yaw: s > 0 ? 0 : PI, near: (u, v) => abs(u - s * 14) < 3.4 && abs(v - m + 3.4 * s) < 6 })),
  ...Object.entries(SEATS).flatMap(([lot, list]) => list.map((at) => { const q = seat(lot, 0, at), back = 0.08, c = cos(q.yaw), n = sin(q.yaw), u = q.x + n * 0.85, v = q.z + c * 0.85; return { id: `sit-${lot}-${at}`, kind: 'sit', lot, u, v, yaw: q.yaw, lens: at > 0.6 ? -1 : 1, on: { u: q.x + n * back, v: q.z + c * back, y: q.y }, near: (a, b) => hypot(a - u, b - v) < 4 } })),
  ...MORE.flatMap((m) => m.stations),
]
export const lookFrom = { caulk: [-2, 0.3, 7], windlass: [2.2, 0.5, 13, 0.15], sort: [-1.95, 0.42, 10.5], vote: [-2.35, 0.34, 11], cast: [-2.2, 0.08, 11.5], sit: [-2.65, 0.5, 8], balbus: [-2.85, 0.74, 8.5, -0.1], ...Object.assign({}, ...MORE.map((m) => m.lookFrom)) } // the lens: turned from the way he looks (minus: on his right), tilt, distance, and how far the picture moves up

export function lendStage(ctx) {
  const { p, view } = ctx
  let cur = null, t = 0, fade = null, home = null
  const T = { ...REST }, P = { ...REST }, things = new Map() // things: what has changed at each place (a seam, a pile), for as long as the lot is awake
  const still = () => document.body.classList.contains('still')
  const lotOf = (id) => view.folk?.lot(id)

  // ---- The button, where the baths' one is; never both, since the places lie far apart.
  const label = document.createElement('button')
  label.id = 'lendLabel'
  label.hidden = true
  document.body.append(label)
  const style = document.createElement('style')
  style.textContent = '#lendLabel{position:fixed;left:0;top:0;z-index:20;margin:-24px 0 0;min-width:96px;min-height:48px;max-width:128px;padding:5px 10px;border:1px solid #e8cf9a;border-radius:10px;background:#5a3520ee;color:#fff6df;font:600 14px/1.2 Georgia,serif;text-align:center}#lendLabel[hidden]{display:none}#lendLabel b{display:block;font:700 15px/1.2 Cinzel,serif}#lendLabel small{font-size:13px}'
  document.head.append(style)
  label.addEventListener('click', (e) => (e.stopPropagation(), act(label.dataset.for)))
  const show = (kind) => {
    const title = text[kind][0], note = (cur && (kind === 'stop' || kind === 'leave') && text.halt[cur.kind]) || text[kind][1]
    if (label.dataset.for !== kind || label.lastChild.textContent !== note) (label.dataset.for = kind), (label.innerHTML = '<b></b><small></small>'), (label.firstChild.textContent = title), (label.lastChild.textContent = note)
    label.hidden = false
    const y = lowMiddle()[1]
    label.style.transform = innerWidth > 500 ? `translate(${round(innerWidth * 0.62)}px,${y}px)` : `translate(${innerWidth - 12}px,${y}px) translate(-100%)`
  }

  // ---- Sounds, made in code on the game's own mixer (audio.js tap): wood on iron, a pawl, a tablet, a pair of hands.
  const NOISE = { mallet: [700, 0.05, 0.5, 165], pawl: [420, 0.06, 0.35, 95], creak: [310, 0.4, 0.09, 0], tablet: [1500, 0.035, 0.2, 340], clap: [1150, 0.05, 0.42, 0], step: [240, 0.08, 0.2, 80], ...Object.assign({}, ...MORE.map((m) => m.noise)) }
  function noise(kind, loud = 1) {
    const a = ctx.audio?.tap?.()
    if (!a) return
    const [f, secs, v, low] = NOISE[kind], at = a.ctx.currentTime, wobble = 0.93 + 0.14 * Math.random()
    const g = a.ctx.createGain(), b = a.ctx.createBiquadFilter(), n = a.ctx.createBufferSource()
    b.type = 'bandpass'; b.frequency.value = f * wobble; b.Q.value = kind === 'creak' ? 9 : 1.4
    if (kind === 'creak') b.frequency.linearRampToValueAtTime(f * 1.5, at + secs)
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(v * loud, at + (kind === 'creak' ? 0.12 : 0.003)); g.gain.exponentialRampToValueAtTime(0.0001, at + secs)
    n.buffer = a.noise; n.loop = true
    n.connect(b).connect(g).connect(a.master)
    n.start(at, Math.random() * 2); n.stop(at + secs + 0.02)
    if (!low) return
    const o = a.ctx.createOscillator(), h = a.ctx.createGain()
    o.frequency.setValueAtTime(low * 1.6 * wobble, at); o.frequency.exponentialRampToValueAtTime(low, at + 0.09)
    h.gain.setValueAtTime(0.0001, at); h.gain.linearRampToValueAtTime(v * 0.5 * loud, at + 0.004); h.gain.exponentialRampToValueAtTime(0.0001, at + 0.13)
    o.connect(h).connect(a.master)
    o.start(at); o.stop(at + 0.15)
  }

  // ---- His body. `him` is laid over animation.js; k: how far it is ours.
  const armsOf = (a, i, side, x, y, z, k) => {
    const q = reach(side, x, y - low, z, P.lean, P.twist), l = a.limbs[i], j = a.joints?.[i]
    l.rotation.set(mix(l.rotation.x, l.rotation.x + wrap(q.pitch - l.rotation.x), k), mix(l.rotation.y || 0, 0, k), mix(l.rotation.z || 0, q.out, k), 'YXZ')
    if (j) j.rotation.x = mix(j.rotation.x, q.elbow, k)
  }
  let low = 0 // how far his hips have come down
  let empty = null // whose hands we emptied
  function hands(a, on) {
    for (const k of ['weapon', 'buckler', 'second']) if (a?.[k]) a[k].visible = !on
    empty = on ? a : null
  }
  function shape(a, k) {
    low = mix(max(sole(P.hipR, P.kneeR), sole(P.hipL, P.kneeL)) - HIP, 0.13 - HIP, P.seat) // as low as his longer leg lets him; on a seat his hips lie on it
    a.body.rotation.x = mix(a.body.rotation.x, P.lean, k)
    a.body.rotation.y = mix(a.body.rotation.y || 0, P.twist, k)
    a.body.rotation.z = mix(a.body.rotation.z || 0, 0, k)
    if (a.body.position) (a.body.position.z = mix(a.body.position.z, -HIP * sin(P.lean), k)), (a.body.position.y = mix(a.body.position.y, HIP * (1 - cos(P.lean)), k))
    if (a.head) (a.head.rotation.x = mix(a.head.rotation.x, P.nod - P.lean * 0.5, k)), (a.head.rotation.y = mix(a.head.rotation.y || 0, P.look - P.twist * 0.6, k))
    armsOf(a, 0, -1, P.rx, P.ry, P.rz, k)
    armsOf(a, 2, 1, P.lx, P.ly, P.lz, k)
    for (const [i, h, n] of [[1, P.hipR, P.kneeR], [3, P.hipL, P.kneeL]]) {
      a.limbs[i].rotation.x = mix(a.limbs[i].rotation.x, h, k)
      if (a.limbs[i].position) a.limbs[i].position.y = mix(a.limbs[i].position.y, HIP, k)
      if (a.joints?.[i]) a.joints[i].rotation.x = mix(a.joints[i].rotation.x, n, k)
    }
    if (a.rig?.position) a.rig.position.y = mix(a.rig.position.y, low, k)
  }
  function him(a, dt) {
    try {
      if (cur && cur.at) {
        const k = min(1, dt * (cur.quick || 16))
        for (const q of KEYS) P[q] += (T[q] - P[q]) * k
        cur.k = min(1, cur.k + dt * 3.4)
        if (cur.k > 0.35 && empty !== a) hands(a, true)
        shape(a, ease(cur.k))
      } else if (fade) { // he has left: he is where the game says, and his picture catches up
        fade.k -= dt * 3.4
        if (fade.k <= 0) return off()
        const k = ease(fade.k), y = a.g?.rotation.y || 0, X = fade.x - p.x, Z = fade.z - p.z
        shape(a, k)
        if (hypot(X, Z) < 3 && a.rig?.position) (a.rig.position.x += (X * cos(y) - Z * sin(y)) * k), (a.rig.position.z += (X * sin(y) + Z * cos(y)) * k), (a.rig.position.y += fade.y * k)
      } else off()
    } catch (e) { console.warn(e); off(); drop() }
  }
  function off() { // his body is his own again
    fade = null
    if (view.hero?.pose === him) view.hero.pose = null
    if (empty) hands(empty, false)
  }

  // ---- In and out.
  function act(kind) {
    if (kind === 'stop' || kind === 'leave') return leave()
    if (kind === 'clap') return clap()
    if (cur && JOBS[cur.kind].tap?.(cur, kind)) return // (a button that belongs to the work itself)
    if (cur || ctx.busy()) return
    const q = here(kind)
    if (!q) return
    cur = { q, kind, o: plan[q.lot], at: '', t: 0, n: 0, k: 0, u: q.u, v: q.v, yaw: q.yaw, y: q.y ?? FLOOR, phase: 0, waited: 0, quick: 0 }
    ctx.travel(without(cur.o, q.u, q.v))
    ctx.sound([294], 0.1)
  }
  const to = (at) => { cur.at = at; cur.t = 0; cur.beat = -1 }
  // He is at the spot, on his own feet: from here he is ours.
  function begin() {
    const [u, v] = within(cur.o, p.x, p.z), yaw = (view.hero?.g?.rotation.y ?? cur.yaw) - cur.o.yaw
    Object.assign(cur, { from: { u, v }, u, v, k: 0, last: { x: p.x, z: p.z }, yaw })
    Object.assign(T, REST); Object.assign(P, REST)
    fade = null
    home = view.yaw === undefined ? null : [view.yaw, view.lens?.pitch ?? 0.28, view.distance]
    to('settle')
  }
  // Taken out of it by himself: a tap, the stick, a key, the button.
  function leave() {
    if (!cur) return
    const c = cur, was = { x: p.x, z: p.z, y: p.lift || 0 }
    drop(c.at !== '')
    if (c.at === '') return
    fade = { k: ease(c.k), ...was }
    if (view.hero) view.hero.pose = him
  }
  // The end of it, whatever ended it. put: is he still beside the place (then on open ground), or did something take him away?
  function drop(put = true) {
    if (!cur) return
    const c = cur
    cur = null
    JOBS[c.kind].end?.(c)
    if (c.at === '') return
    p.lift = 0
    if (busy.shore === c.shore) busy.shore = null
    if (put && c.last && hypot(p.x - c.last.x, p.z - c.last.z) < 3 && !walkable(round(p.x), round(p.z))) Object.assign(p, nearest(c.shore || p))
    if (view.hero?.pose === him) view.hero.pose = null
    if (empty) hands(empty, false)
    if (home) (home = { lens: home, t: 0 })
    else view.aimLens?.(null)
  }
  const finish = () => { const { kind } = cur; leave(); ctx.notify(text.done[kind], 2600) }

  // Steps of his own, on ground that is closed to the common walk, or a pace to the side.
  function pace(u, v, dt, speed = 1.3, back = false) {
    const du = u - cur.u, dv = v - cur.v, l = hypot(du, dv), s = min(l, speed * dt)
    if (l > 0.001) (cur.u += (du * s) / l), (cur.v += (dv * s) / l)
    if (l > 0.12 && !back) turnTo(atan2(du, dv), dt)
    cur.phase += (s / 0.62) * PI
    const k = min(1, l / 0.25), a = sin(cur.phase) * k
    T.hipR = 0.5 * a; T.hipL = -0.5 * a
    T.kneeR = 0.7 * k * max(0, cos(cur.phase)); T.kneeL = 0.7 * k * max(0, -cos(cur.phase))
    return l < 0.02
  }
  const swing = () => { const a = sin(cur.phase); T.rz = 0.05 + 0.26 * a; T.lz = 0.05 - 0.26 * a; T.ry = T.ly = 0.79 }
  const turnTo = (yaw, dt, rate = 8) => { const d = wrap(yaw - cur.yaw); cur.yaw += clamp(d, -rate * dt, rate * dt) * min(1, 0.35 + abs(d)); return abs(d) < 0.06 }
  const bendDown = (k, side = 0) => { T.lean = 0.95 * k; T.hipR = T.hipL = -0.75 * k; T.kneeR = T.kneeL = 1.25 * k; T.twist = side * 0.5 * k; T.nod = 0.1 * k }
  const near = (u, v, r, but) => lotOf(cur?.o.id)?.sim.people.some((q) => q !== but && hypot(q.x - u, q.z - v) < r)

  // Where a hand is, in the lot's metres, as it is now.
  const hand = { x: 0, y: 0, z: 0 }
  function handAt(side, far = 0.3) {
    const j = view.hero?.joints?.[side > 0 ? 2 : 0]
    j?.updateWorldMatrix?.(true, false) // (this frame's arm, not the last one's: the mallet swings fast)
    const e = j?.matrixWorld?.elements, o = lotOf(cur.o.id)
    let X = p.x, Y = 1.2, Z = p.z
    if (e) (X = e[12] - far * e[4]), (Y = e[13] - far * e[5]), (Z = e[14] - far * e[6])
    ;[hand.x, hand.z] = within(cur.o, X, Z)
    hand.y = Y - (o?.base || 0)
    return hand
  }
  // From his own metres (to his left, up, forwards) to the lot's.
  const mine = { x: 0, y: 0, z: 0 }
  const ahead = (x, y, z, c = cur) => { mine.x = c.u + x * cos(c.yaw) + z * sin(c.yaw); mine.z = c.v - x * sin(c.yaw) + z * cos(c.yaw); mine.y = c.y + y; return mine }

  // ---- What there is to do. start(c): once, at the spot; step(c, dt): one frame; props(put): what he holds.
  const JOBS = {
    // The oakum is in; the seam is driven tight with iron and mallet, and payed with pitch as he goes: four blows, and a pace on.
    caulk: {
      start(c) { const th = thing(c.q.id); if (!th.m || th.m >= LONG) th.m = 0; to('take') },
      step(c, dt) {
        const th = thing(c.q.id), n = c.at
        if (n === 'take' || n === 'down') { // the tools lie at his feet
          const L = n === 'take' ? 1.15 : 0.95, k = sin(PI * clamp(c.t / L))
          bendDown(ease(k * 1.15))
          T.rx = mix(-0.5, -0.2, k); T.ry = mix(0.77, 0.2, k); T.rz = mix(0.1, 0.5, k); T.lx = mix(0.5, 0.14, k); T.ly = T.ry; T.lz = T.rz
          c.tools = n === 'take' ? c.t > L / 2 : c.t < L / 2
          if (c.t >= L) n === 'take' ? to('work') : to('look')
          return
        }
        if (n === 'look') { // a step back, and he has a look at it
          pace(c.q.s * (NAV.x - 3.75), c.v, dt, 1, true)
          Object.assign(T, { rx: -0.42, ry: 0.98, rz: 0.12, lx: 0.53, ly: 0.77, lz: 0.05, lean: -0.04, twist: 0, nod: -0.05, look: 0.5 * sin(c.t * 2) })
          if (c.t > 1.5) finish()
          return
        }
        const BLOW = 0.66, STEP = 0.7, round4 = 4 * BLOW + STEP, u = c.t % round4, b = floor(u / BLOW), f = (u % BLOW) / BLOW, on = u < 4 * BLOW
        const back = on ? ease(f / 0.5) * (1 - ease((f - 0.5) / 0.16)) : 0, hit = on ? ease((f - 0.5) / 0.16) * (1 - ease((f - 0.72) / 0.28)) : 0
        T.lean = 0.12 + 0.07 * hit - 0.05 * back; T.twist = 0.1 - 0.42 * back + 0.14 * hit; T.nod = -0.12; T.look = 0
        T.lx = 0.1; T.ly = 1.4; T.lz = 0.52 + 0.015 * hit
        T.rx = mix(-0.2, -0.66, back) + 0.1 * hit; T.ry = mix(1.08, 1.46, back); T.rz = mix(0.28, -0.12, back) + 0.1 * hit
        T.hipR = 0.22 + 0.05 * hit; T.hipL = -0.3 - 0.08 * hit; T.kneeR = 0.08; T.kneeL = 0.34 + 0.12 * hit
        c.cock = back - 0.35 * hit
        const s = floor(c.t / round4) * 5 + (on ? b + (f > 0.6 ? 1 : 0) : 4)
        if (s > c.beat) { if (on && f > 0.6) noise('mallet', 0.85 + 0.15 * (b === 3)), (th.m = min(LONG, th.m + 0.14)); c.beat = s }
        // Between two rounds he moves on along the hull, iron and all.
        if (!on) pace(c.u, seamV(c.q, min(LONG - 0.2, th.m)), dt, 0.95, true), (T.lz = 0.4), (T.rz = 0.3)
        if (th.m >= LONG && on && f > 0.9) to('down')
      },
      props(c, put) {
        if (!c.tools) return
        const h = handAt(1), d = c.yaw
        put('iron', h.x, h.y, h.z, d, c.at === 'work' ? -0.35 : 0.3)
        const r = handAt(-1, 0.41)
        put('mallet', r.x, r.y, r.z, d, c.at === 'work' ? -PI / 2 + 0.1 - 0.85 * (c.cock || 0) : 0.2)
      },
    },
    // One bar in the drum: he sets it upright, throws his weight on it, and walks it down to level. The rope comes taut, the timber comes.
    windlass: {
      start(c) { const th = thing(c.q.id); if (th.m >= HAUL - 0.01) th.m = 0; to('take') },
      end(c) { thing(c.q.id).taut = 0 },
      step(c, dt) {
        const th = thing(c.q.id), L = 2.1
        if (c.at === 'look') {
          pace(c.q.u, c.q.v + 0.45, dt, 0.9, true)
          Object.assign(T, { rx: -0.1, ry: 1.28, rz: 0.24, lx: 0.53, ly: 0.8, lz: 0.05, lean: -0.05, twist: 0, nod: -0.05, look: 0 }) // (the back of his hand over his brow, then he turns to look at it)
          turnTo(c.q.yaw + PI * 0.8, dt, 5)
          th.taut = max(0, th.taut - dt)
          if (c.t > 1.7) finish()
          return
        }
        if (c.at === 'take' && c.t > 0.4) to('work')
        const u = c.at === 'take' ? 0 : c.t % L, n = c.at === 'take' ? 0 : floor(c.t / L)
        const up = ease(u / 0.6), strain = ease((u - 0.55) / 0.35), pull = ease((u - 0.85) / 0.85), rest = ease((u - 1.8) / 0.3)
        th.a = PI / 2 * (1 - up) + (PI / 2 - 0.06) * pull + 0.06 * up
        const near1 = up * (1 - pull)
        pace(c.q.u, c.q.v - 0.24 * near1, dt, 0.9, true)
        const fwd = c.v - HUB.z - GRIP * sin(th.a), y = HUB.y - FLOOR + GRIP * cos(th.a)
        T.lx = 0.1; T.rx = -0.1; T.ly = y + 0.05; T.ry = y - 0.06; T.lz = T.rz = fwd
        T.lean = 0.08 + 0.36 * near1 - 0.34 * strain * (0.35 + 0.65 * pull) * (1 - rest); T.nod = 0.12 * strain * (1 - rest)
        const w = strain * (1 - rest)
        T.hipR = -0.42 * w + 0.1; T.kneeR = 0.8 * w; T.hipL = 0.3 * w - 0.16; T.kneeL = 0.42 * w + 0.12
        th.taut = mix(th.taut || 0, strain * (1 - 0.6 * rest), min(1, dt * 9))
        if (c.at === 'work') {
          if (n !== c.beat) (c.beat = n), (c.m0 = th.m), (c.marks = 0)
          th.m = min(HAUL, c.m0 + (HAUL / HEAVES) * pull)
          if (u > 0.8 && c.marks < 1) (c.marks = 1), noise('creak')
          if (u > 1.25 && c.marks < 2) (c.marks = 2), noise('pawl', 0.7)
          if (u > 1.66 && c.marks < 3) { c.marks = 3; noise('pawl'); if (th.m >= HAUL - 0.05) to('look') }
        }
      },
    },
    // A handful out of the basket, and one by one to the heaps: a pace to the side for each.
    sort: {
      start(c) { const th = thing(c.q.id); if (!th.heaps || !th.left) (th.heaps = [0, 0, 0]), (th.left = VOTES); c.held = 0; to('fetch') },
      end(c) { const th = thing(c.q.id); if (th.heaps) th.left += c.held || 0 },
      step(c, dt) {
        const th = thing(c.q.id), side = (l) => pace(c.q.u, c.q.v - sin(c.q.yaw) * l, dt, 1.1, true)
        T.look = 0
        if (c.at === 'fetch') {
          const L = 1.25, k = ease(sin(PI * clamp(c.t / L)) * 1.1)
          side(-0.35)
          T.lean = 0.2 + 0.5 * k; T.twist = -0.75 * k; T.hipR = -0.7 * k; T.kneeR = 1.25 * k; T.hipL = -0.5 * k; T.kneeL = 1.1 * k; T.nod = 0.15
          T.rx = mix(-0.2, -0.82, k); T.ry = mix(1.05, 0.52, k); T.rz = mix(0.4, 0.2, k)
          T.lx = 0.22; T.ly = mix(1.02, 0.85, k); T.lz = 0.4
          if (!c.held && c.t > L / 2) { c.held = min(3, th.left); th.left -= c.held; noise('tablet', 0.8) }
          if (c.t >= L) to('deal'), (c.deal = 0)
          return
        }
        if (c.at === 'look') {
          side(0)
          const b = c.t * 5
          Object.assign(T, { rx: -0.17, lx: 0.17, ry: 1.02, ly: 1.02, lean: 0.2, twist: 0, nod: 0.1, hipR: 0, hipL: 0, kneeR: 0, kneeL: 0 }); T.rz = T.lz = 0.55 + (c.t < 0.9 ? 0.03 * sin(b * 2) : -0.2) // (he squares the middle heap)
          if (c.t > 1.5) finish()
          return
        }
        const L = 0.62, i = c.deal, l = HEAPS[i], f = c.t / L, out = ease((f - 0.15) / 0.4) * (1 - ease((f - 0.72) / 0.28)), h = 0.98 + 0.05 * th.heaps[i]
        side(l * 0.42)
        if (l === 0 || abs(c.v - (c.q.v - sin(c.q.yaw) * l * 0.42)) < 0.05) T.hipR = T.hipL = T.kneeR = T.kneeL = 0
        T.lean = 0.16 + 0.2 * out; T.twist = 0.32 * l * out; T.nod = 0.16
        T.lx = 0.2; T.ly = 1.04; T.lz = 0.38
        T.rx = mix(0.08, l * 0.58 - 0.06, out); T.ry = mix(1.12, h + 0.12, out); T.rz = mix(0.4, 0.72, out)
        if (f > 0.62 && c.beat !== i) { c.beat = i; c.held--; th.heaps[i]++; noise('tablet') }
        if (f >= 1) { if (c.held > 0) c.at = 'deal', c.t = 0, c.deal = (i + 1) % 3; else to(th.left ? 'fetch' : 'look') }
      },
      props(c, put) {
        const h = handAt(1)
        for (let i = 0; i < c.held - (c.at === 'deal' ? 1 : 0); i++) put('tablet', h.x, h.y + 0.05 + 0.05 * i, h.z, c.yaw + 0.1 * i, 0, 0.9)
        if (c.held && c.at === 'deal' && c.beat !== c.deal) { const r = handAt(-1); put('tablet', r.x, r.y - 0.02, r.z, c.yaw, 0.1, 0.9) }
      },
    },
    // He joins the end of the line and goes up the plank with it (routines.js `vote`), holds his tablet up, drops it in the basket, and
    // steps down on the court's side.
    vote: {
      button: 'leave', moves: true,
      start(c) {
        const g = lotOf(c.o.id)?.sim.groups?.find((g) => g.places.some((b) => b.id === c.q.group))
        if (!g?.R.join) return leave()
        c.g = g; c.me = g.R.join(g)
        to('join')
      },
      end(c) { if (c.me && !c.me.over && c.g.guest === c.me) c.g.R.quit(c.g) },
      step(c, dt) {
        const m = c.me
        Object.assign(T, { lean: 0, twist: 0, nod: 0, look: 0 })
        if (c.at === 'join' || c.at === 'line') { // (to his place at the end of it, then on with the others)
          c.has = c.at === 'line' || c.t > 0.45
          if (c.at === 'join') { if (pace(m.x, m.z, dt, 1.9) || hypot(m.x - c.u, m.z - c.v) < 0.12) to('line'); c.y = m.y }
          else {
            const went = hypot(m.x - c.u, m.z - c.v), k = min(1, m.gait || 0)
            c.u = m.x; c.v = m.z; c.y += (m.y - c.y) * min(1, dt * 14)
            c.phase += (min(went, 0.2) / 0.62) * PI
            turnTo(m.yaw, dt, 6)
            const a = sin(c.phase) * k
            T.hipR = 0.5 * a; T.hipL = -0.5 * a; T.kneeR = 0.7 * k * max(0, cos(c.phase)); T.kneeL = 0.7 * k * max(0, -cos(c.phase))
            if (k < 0.1) T.look = 0.5 * sin(c.t * 0.6), T.hipR = 0.05 * sin(c.t * 0.9), T.hipL = -T.hipR // (he looks along the line)
            if (m.turn) return to('cast')
          }
          T.rx = -0.53; T.ry = 0.79; T.rz = 0.05 + 0.2 * sin(c.phase) * min(1, abs(T.hipR) * 3)
          T.lx = 0.24; T.ly = 1.08; T.lz = 0.4 // (the tablet, before his breast)
          return
        }
        if (c.at === 'cast') {
          const u = c.t, up = ease(u / 0.7) * (1 - ease((u - 1.3) / 0.55)), over = ease((u - 1.3) / 0.55) * (1 - ease((u - 2.3) / 0.5))
          turnTo(c.q.yaw, dt, 6)
          T.hipR = T.hipL = T.kneeR = T.kneeL = 0
          T.lean = 0.34 * over - 0.05 * up; T.nod = 0.1 * over - 0.15 * up
          T.rx = mix(mix(-0.3, -0.4, up), -0.08, over); T.ry = mix(mix(1.08, 1.86, up), 0.92, over); T.rz = mix(mix(0.38, 0.2, up), 0.72, over)
          T.lx = 0.5; T.ly = 0.82; T.lz = 0.1
          if (u > 2 && c.has) (c.has = false), noise('tablet', 1.3)
          if (u > 2.9) (m.done = true), (c.y0 = c.y), to('down')
          return
        }
        // Down from the end of the plank with a jump, into the court.
        const U = c.q.s * (18.125 - 3.6), V = c.q.m + 1.7 * c.q.s, side = c.q.s * (18.125 - 1.7), k = clamp((c.t - 0.35) / 0.55), g = ease(k)
        swing()
        if (c.t < 0.35) turnTo(atan2(U - c.u, V - c.v), dt, 9)
        c.u = mix(side, U, ease(clamp((c.t - 0.25) / 0.65))); c.v += (V - c.v) * min(1, dt * 4)
        c.y = mix(c.y0, FLOOR, k * k) + 0.16 * sin(PI * k)
        const crouch = ease(c.t / 0.3) * (1 - ease((c.t - 0.35) / 0.2)) * 0.6 + ease((c.t - 0.85) / 0.1) * (1 - ease((c.t - 1) / 0.35))
        T.hipR = -0.7 * crouch - 0.35 * sin(PI * g); T.hipL = -0.7 * crouch + 0.2 * sin(PI * g); T.kneeR = 1.3 * crouch + 0.3 * sin(PI * g); T.kneeL = 1.3 * crouch + 0.3 * sin(PI * g); T.lean = 0.35 * crouch
        T.rx = -0.53 - 0.12 * sin(PI * g); T.lx = -T.rx; T.ry = T.ly = 0.8 + 0.3 * sin(PI * g)
        if (k >= 1 && c.beat < 0) (c.beat = 0), noise('step', 1.4)
        if (c.t > 1.6) finish()
      },
      props(c, put) {
        if (!c.has) return
        const cast = c.at === 'cast', h = handAt(cast ? -1 : 1), up = cast ? ease(c.t / 0.7) * (1 - ease((c.t - 1.3) / 0.55)) : 0
        put('tablet', h.x + 0.06 * sin(c.yaw), h.y + 0.05, h.z + 0.06 * cos(c.yaw), c.yaw, -0.6 - 0.8 * up, 0.8)
      },
    },
    // The front row is as high as his chest: he turns his back to it, sets his hands on the edge and pushes himself up.
    sit: {
      button: 'clap',
      start() { to('up') },
      step(c, dt) {
        const e = c.q.on
        if (c.at === 'up') {
          const L = 1.35, u = c.t / L, dip = ease(u / 0.3) * (1 - ease((u - 0.36) / 0.2)), go = ease((u - 0.38) / 0.5)
          c.u = mix(c.q.u, e.u, ease((u - 0.1) / 0.75)); c.v = mix(c.q.v, e.v, ease((u - 0.1) / 0.75))
          c.y = mix(FLOOR, e.y, go) + 0.1 * sin(PI * go)
          T.seat = ease((u - 0.55) / 0.4)
          T.lean = 0.3 * dip + 0.25 * sin(PI * go); T.hipR = T.hipL = -0.7 * dip - 1.45 * go; T.kneeR = T.kneeL = 1.2 * dip + 1.3 * go
          const lift = mix(e.y - FLOOR, 0.02, go); T.rx = -0.5; T.lx = 0.5; T.ry = T.ly = mix(0.8, max(lift, 0.05), ease(u / 0.3)); T.rz = T.lz = mix(0.05, -0.32, ease(u / 0.3)) * (1 - 0.7 * go)
          T.look = 0.5 * dip
          if (c.t > L * 0.95 && c.beat < 0) (c.beat = 0), noise('step')
          if (u >= 1) (c.u = e.u), (c.v = e.v), (c.y = e.y), to('sat')
          return
        }
        const a = c.t * 0.5, calm = still() ? 0 : 1, lean = calm * ease(sin(a * 0.7) * 2 - 0.5), kick = calm * sin(c.t * 1.9)
        Object.assign(T, { seat: 1, lean: 0.03 + 0.2 * lean, twist: 0, nod: 0, look: 0.45 * sin(c.t * 0.37) * (1 - lean), hipR: -1.5, hipL: -1.5, kneeR: 1.32 + 0.12 * kick, kneeL: 1.32 - 0.12 * kick })
        T.rx = -0.2; T.lx = 0.2; T.ry = T.ly = 0.3; T.rz = T.lz = 0.24
        c.quick = 0
        if (!(c.claps > 0)) return
        const B = 0.21
        c.claps -= dt / B
        const f = 1 - (((c.claps % 1) + 1) % 1), k = f < 0.55 ? ease(f / 0.55) : 1 - ease((f - 0.55) / 0.45), n = floor(c.claps)
        c.quick = 34
        Object.assign(T, { rx: -0.26 * k - 0.05, lx: 0.26 * k + 0.05, ry: 0.72, ly: 0.78, rz: 0.42, lz: 0.42, lean: 0.06, look: 0 })
        if (n !== c.clap) (c.clap = n), noise('clap', 0.8 + 0.2 * Math.random())
      },
    },
  }

  const kit = { T, P, REST, FLOOR, to, pace, swing, turnTo, bendDown, near, noise, handAt, ahead, thing: (id) => thing(id), lotOf, still, leave, finish, clamp, ease, mix, wrap, get cur() { return cur } }
  for (const m of MORE) Object.assign(JOBS, m.jobs(kit))

  // ---- What lies there, and what he has changed. Drawn for as long as the lot's people are awake.
  const thing = (id) => things.get(id) || (things.set(id, { m: 0, n: 0 }), things.get(id))
  function scene(put, id) {
    try {
      for (const q of stations) {
        if (q.lot !== id) continue
        const th = thing(q.id), busyHere = cur?.q === q ? cur : null
        if (q.kind === 'caulk') {
          const Y = 1.5, seam = (kind, y, v, w) => { const [far, turn] = hull(y, v); put(kind, q.s * (NAV.x - far + 0.005), y, v, -q.s * atan2(turn, 1), 0, w) } // (they lie in the planks, a finger proud)
          for (let a = 0; a < th.m; a += 0.4) { const w = min(0.5, th.m - a), v = seamV(q, a + w / 2 - 0.25); seam('tar', Y, v, w < 0.5 ? max(0.12, w / 0.5) : 1) }
          for (let a = th.m; a < LONG - 0.05; a += 0.48) { const w = min(0.5, LONG - a), v = seamV(q, a + w / 2); seam('rope', Y, v, w) } // (the tow that waits in the open seam)
          if (!busyHere?.tools) put('mallet', q.s * (NAV.x - 2.75), FLOOR + 0.07, seamV(q, 0) - 0.14, q.yaw + 0.5, 0), put('iron', q.s * (NAV.x - 2.78), FLOOR + 0.04, seamV(q, 0) + 0.2, q.yaw - 0.3, 0)
          put('pitch', q.s * (NAV.x - 2.7), FLOOR, seamV(q, -0.75), 0, 0)
        }
        if (q.kind === 'windlass') {
          const a = th.a ?? 1.1, U = q.m - 1.6, V = -27.6 - (th.m || 0), taut = th.taut || 0, n = 11, x0 = q.m - 0.45, y0 = 1.24, z0 = HUB.z + 0.12, y1 = 0.42
          put('bar', q.m + 0.95, HUB.y, HUB.z, 0, a - PI / 2, 0.86)
          for (const [x, y] of [[-0.17, 0.22], [0.17, 0.22], [-0.17, 0.31], [0.17, 0.31]]) put('plank', U + x, FLOOR + y, V + 1.5 + 0.1 * x, 0, 0)
          for (const z of [0.5, 2.4]) put('rope', U, FLOOR + 0.37, V + z, PI / 2, 0, 0.72), put('rope', U, FLOOR + 0.09, V + z + 0.2, PI / 2, 0, 1.15)
          const at = (k) => { const g = -(0.5 * (1 - taut)) * 4 * k * (1 - k) * min(1, (V - z0) / 8); return [mix(x0, U, k), max(FLOOR + 0.04, mix(y0, y1, k) + g), mix(z0, V + 0.4, k)] }
          for (let i = 0, A = at(0); i < n; i++) { const B = at((i + 1) / n), l = hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]); put('rope', (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, atan2(B[0] - A[0], B[2] - A[2]), -asin((B[1] - A[1]) / l), l * 1.02); A = B }
        }
        if (q.kind === 'sort') {
          const heaps = th.heaps || [0, 0, 0], left = th.heaps ? th.left : VOTES, n = sin(q.yaw)
          const B = { x: q.u + n * 0.12, z: q.v + n * 1.28 }
          put('basket', B.x, FLOOR, B.z, 0, 0)
          for (let i = 0; i < Math.ceil(left / 3); i++) put('tablet', B.x + 0.07 * sin(i * 2.4), FLOOR + 0.44 + 0.045 * i, B.z + 0.07 * cos(i * 2.4), i * 1.3, 0.12 * sin(i * 1.7), 0.8)
          heaps.forEach((h, j) => { for (let i = 0; i < h; i++) put('tablet', q.u + n * 0.74, 1.1 + 0.047 * i, q.v - n * HEAPS[j], q.yaw + 0.22 * sin(i * 2.1 + j), 0, 0.95) })
        }
        JOBS[q.kind].scene?.(put, q, th, busyHere)
      }
      if (cur && cur.at && cur.q.lot === id) JOBS[cur.kind].props?.(cur, put)
    } catch (e) { console.warn(e); drop() }
  }

  function clap() {
    if (cur?.at !== 'sat') return
    cur.claps = min(14, max(0, cur.claps || 0) + 7)
    api.clapped = performance.now()
    if (view.folk) view.folk.clap = api.clapped // (who sits with him joins in: routines.js)
  }
  // Which place is he at? kind: only of that kind.
  function here(kind) {
    if (view.region) return null
    for (const o of all) {
      if (hypot(p.x - o.x, p.z - o.z) > o.r + 40) continue
      if (!lotOf(o.id)) continue
      const [u, v] = within(o, p.x, p.z)
      const q = stations.find((q) => q.lot === o.id && (!kind || q.kind === kind) && JOBS[q.kind] && !(JOBS[q.kind].moves && still()) && q.near(u, v)) // (with less motion the line of voters stands still)
      if (q) return q
    }
    return null
  }
  const awake = new Map()
  function wake() { // the lots he is near: their things are drawn with their people
    for (const o of all) {
      const l = !view.region && hypot(p.x - o.x, p.z - o.z) < o.r + 60 ? lotOf(o.id) : null, had = awake.get(o.id) || null
      if (l === had) continue
      if (had) had.extra = null
      if (l) l.extra = (put) => scene(put, o.id)
      else for (const q of stations) if (q.lot === o.id) things.delete(q.id)
      awake.set(o.id, l)
    }
  }

  function frame(dt) {
    t += dt
    dt = min(dt, 0.1)
    label.hidden = true
    wake()
    if (home?.lens) { // the lens goes back to where he had it, unless he turns it himself
      home.t += dt
      view.aimLens?.(home.t < 1.1 && !cur && view.yaw !== undefined ? { yaw: view.yaw, pitch: home.lens[1], zoom: home.lens[2] } : null)
      if (home.t >= 1.1 || cur) home = cur && cur.at ? home.lens : null
    }
    const page = !!ctx.page?.()
    if (cur) {
      const c = cur
      if (view.region || (ctx.fight ? ctx.fight() : ctx.busy() && !page)) return drop()
      if (c.at === '') { // on his way there
        c.waited += dt
        const w = without(c.o, c.q.u, c.q.v)
        if (!ctx.moving()) { if (hypot(p.x - w.x, p.z - w.z) < 1.7) begin(); else return drop() } else if (c.waited > 25) return drop()
      } else if (hypot(p.x - c.last.x, p.z - c.last.z) > 3) return drop(false) // (something took him away)
      else if (ctx.moving()) return leave()
      else {
        const w = without(c.o, c.u, c.v), slow = page ? 0 : dt
        if (hypot(p.x - w.x, p.z - w.z) > 0.6) return leave()
        c.t += slow
        if (c.at === 'settle') { // the last pace, and he turns to it
          const there = pace(c.q.u, c.q.v, slow, 1.2, true), turned = turnTo(c.q.yaw, slow)
          swing()
          if ((there && turned) || c.t > 2.5) JOBS[c.kind].start(c)
        } else JOBS[c.kind].step(c, slow)
        if (cur !== c) return
      }
      if (c.at) {
        const w = without(c.o, c.u, c.v), shut = !walkable(round(w.x), round(w.z))
        if (shut) c.shore = nearest(w), (busy.shore = c.shore)
        else if (busy.shore === c.shore) busy.shore = null
        Object.assign(p, w)
        c.last = w
        p.lift = c.y - SOLE
        if (view.hero && view.hero.pose !== him) view.hero.pose = him
        const [turn, tilt, far, lift] = lookFrom[c.at] || lookFrom[c.q.lot] || lookFrom[c.kind], face = c.o.yaw + c.yaw
        if (still()) view.aimLens?.({ yaw: view.yaw ?? 0, pitch: home?.[1] ?? 0.28, zoom: view.distance ?? 14, face }) // (less motion asked for: the lens stays where he has it)
        else view.aimLens?.({ yaw: c.o.yaw + c.q.yaw + turn * (c.q.lens || 1), pitch: tilt, zoom: innerWidth > innerHeight ? far * 1.1 : far, rate: 1.8, lift: innerWidth > innerHeight ? 0.14 : lift || 0, face })
      }
    }
    if (page || ctx.busy() || !document.querySelector('#veil').hidden || document.body.classList.contains('opening')) return
    if (cur) { if (cur.at && cur.at !== 'settle' && cur.at !== 'up' && cur.at !== 'down') show(JOBS[cur.kind].button || 'stop') } else { const q = here(); if (q) show(q.kind) }
  }
  const api = {
    frame, act,
    pace: () => 1,
    active: () => !!cur && cur.at !== '',
    holds: () => false,
    clapped: 0,
    get state() { return cur && { kind: cur.kind, at: cur.at, t: cur.t, u: cur.u, v: cur.v, y: cur.y, ...thing(cur.q.id) } },
    get fading() { return !!fade },
    end() { drop(); off() },
    key(k) {
      if (k === 'escape' && cur?.at) return leave(), true
      if ((k !== 'e' && k !== ' ') || label.hidden) return false
      return act(label.dataset.for), true
    },
  }
  return (globalThis.__lend = api)
}
