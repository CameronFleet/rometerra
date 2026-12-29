// What Lucius does in the great baths himself: he goes for a swim, he joins in the ball game or the wrestling. (The people round him: routines.js.)
// One main.js stage: balnea = bathStage({...}); balnea.frame(dt) in the loop, balnea.pace() where his speed is worked out.
// The open-air pool is closed ground to everybody else in the game: only while he is in it are its cells open (world.js `flood`),
// and then he walks there as anywhere else, by a tap or the stick, at a swimmer's pace. He may climb out wherever the edge is.
// Which building he bathes in goes by where he stands: `H`, and what bathe.js has to know of it is in its `bathing` (great-baths.js).
// A save made in the water is made on the dry floor beside it (presence.js savedAt), so no build ever loads him into a pool.
import { greats, within, without, inGreat, lowMiddle } from '../landmarks/great.js'
import { walkable, flood } from '../city/world.js'
import { busy } from '../network/presence.js'
import { text } from '../../quests/text-bath.js'

const { abs, sin, cos, min, max, hypot, round, PI } = Math
const REST = 7 // seconds in the water, all told, that do him good
export const MEAL = 6 // the same as any bath gives: health on top at the next fight (main.js `bathing`)

export function bathStage(ctx) {
  const { s, p, view } = ctx, houses = greats.filter((o) => o.bathing)
  let H = houses[0], W = H?.bathing.water
  const none = { frame() {}, pace: () => 1, active: () => false, holds: () => false, act() {}, key: () => false }
  if (!H) return none // (the first, small map)
  const uv = (q = p) => within(H, q.x, q.z), at = (u, v) => without(H, u, v)
  const inPool = (u, v, r = 0) => u > W.x0 - r && u < W.x1 + r && v > W.z0 - (W.wall ? 0 : r) && v < W.z1 + r
  const pond = (x, z) => H.bathing.open(...uv({ x, z }))
  const dry = (x, z) => { const [u, v] = uv({ x, z }); return !inPool(u, v, 0.1) && walkable(x, z) && !(W.rim && pond(x, z)) }
  const court = (u, v) => { const [a, from, to] = H.bathing.court; return abs(u) <= a && v >= from && v <= to }
  // The bath house he is in, or was in last: never another while he still wears its towel.
  const pick = () => { for (const o of houses) if (o !== H && inGreat(o, p, 0)) return void ((H = o), (W = o.bathing.water)) }
  let swim = null // { edge, secs, k: how flat he lies, phase, rested }
  let t = 0, down = 0, lent = false, game = null, loading = false

  // ---- The button: one thing at a time, low in the middle of the picture, where the thumb is.
  const label = document.createElement('button')
  label.id = 'bathLabel'
  label.hidden = true
  document.body.append(label)
  const style = document.createElement('style')
  style.textContent = `#bathLabel{position:fixed;left:0;top:0;z-index:20;margin:-24px 0 0;min-width:96px;min-height:48px;max-width:122px;padding:5px 10px;border:1px solid #bfe6e2;border-radius:10px;background:#14545ee8;color:#f4fbf6;font:600 14px/1.2 Georgia,serif;text-align:center}#bathLabel b{display:block;font:700 15px/1.2 Cinzel,serif}#bathLabel small{font-size:13px}
body.bathGame :is(header,nav,#dock,#radar,#expand,#resize,#trail,#bearing,#place,#placeCard,#viaCard,#labels,#fieldEat,#stick,#mp,#mpLog,#mpChat,#mpBadge,#profile,#health,#progress,#repeat,#counter,#skillAct,#stam,#stamp,#dispatch,#tip,#piles,#notice,#walkFlag,#street,#turf,#pill,#questCard){display:none!important}`
  document.head.append(style)
  const show = (kind, [title, note]) => {
    if (label.dataset.for !== kind) (label.dataset.for = kind), (label.innerHTML = '<b></b><small></small>'), (label.firstChild.textContent = title), (label.lastChild.textContent = note)
    label.hidden = false
    // At the right, under his other thumb: in the middle it would lie on Lucius himself.
    const y = lowMiddle()[1], wide = innerWidth > 500
    label.style.transform = wide ? `translate(${round(innerWidth * 0.62)}px,${y}px)` : `translate(${innerWidth - 12}px,${y}px) translate(-100%)`
  }
  label.addEventListener('click', (e) => (e.stopPropagation(), act(label.dataset.for)))
  function act(k) {
    if (k === 'swim') getIn()
    else if (k === 'out') getOut()
    else if (k in DOORS) play(k)
  }
  // The dry whole metre nearest a spot at the pool.
  function shore(q) {
    let best = null
    for (let x = round(q.x) - 14; x <= q.x + 14; x++) for (let z = round(q.z) - 14; z <= q.z + 14; z++) {
      const d = hypot(x - q.x, z - q.z)
      if ((!best || d < best.d) && dry(x, z)) best = { x, z, d }
    }
    return best && { x: best.x, z: best.z }
  }
  function getIn() {
    if (swim || ctx.busy() || !bySide()) return
    const edge = shore(p)
    if (!edge) return
    const [u, v] = uv(), [a, b, c, d] = H.bathing.to, to = at(max(W.x0 + a, min(W.x1 - b, u)), max(W.z0 + c, min(W.z1 - d, v)))
    flood.open = pond
    busy.shore = edge
    swim = { edge, secs: 0, k: 0, phase: 0, rested: false, wet: false, left: 0, was: view.hero.pose }
    ctx.save()
    if (!lent) view.lend({ armour: 'dyed', dyed: 0xf6ead0, bare: true }) // (he still has it on from the last swim: a new figure each time is several MB to clear away)
    lent = true
    ctx.travel({ x: to.x, z: to.z })
    ctx.sound([330, 262])
  }
  function getOut() {
    const to = swim && shore(p)
    if (to) ctx.travel(to)
  }
  function end() {
    if (!swim) return
    const { rested } = swim, near = hypot(p.x - swim.edge.x, p.z - swim.edge.z) < H.bathing.far
    flood.open = null
    busy.shore = null
    swim = null
    down = W.rim && near && !view.region ? p.lift || 0 : 0 // (the last of the step off the rim)
    p.lift = down
    if (view.hero.pose === stroke) view.hero.pose = null
    document.body.classList.remove('swimming')
    const l = view.folk?.lot(H.id)
    if (l) l.extra = null
    ctx.save()
    ctx.hud()
    if (rested) ctx.notify(text.rested, 4200)
  }
  // Clean and rested: once each time he goes in, and never more than a bath has always given.
  function rest() {
    swim.rested = true
    s.meal = max(s.meal || 0, MEAL)
    ctx.refresh()
    ctx.save()
    ctx.hud()
    ctx.sound([415, 523, 659])
  }

  // ---- The games at the side. Each has a file of its own, fetched when he first joins in; while one is on, he is in its hands.
  // OPEN: which of them have a button. A game not yet seen working has none (globalThis.__bathGames opens it for the tests).
  const OPEN = { trigon: false, wrestle: false }
  const DOORS = { trigon: { at: 'trigon', file: () => import('./trigon-view.js').then((m) => m.trigonStage) }, wrestle: { at: 'ring', file: () => import('./wrestle-view.js').then((m) => m.wrestleStage) } }
  const near = (q, u, v) => hypot(u - q.x, v - q.z) < q.r + 4.5
  const byGame = () => { const [u, v] = uv(); return Object.keys(DOORS).find((k) => (OPEN[k] || globalThis.__bathGames) && near(H.bathing[DOORS[k].at], u, v)) }
  async function play(k) {
    if (game || loading || swim || ctx.busy()) return
    loading = true
    ctx.travel(null)
    const make = await DOORS[k].file().catch(() => null)
    loading = false
    if (!make || ctx.busy() || swim) return make || ctx.notify(text.away)
    busy.at = shoreless(p)
    try { game = make({ s, p, view, folk: view.folk, lot: H.id, uv, world: at, yaw: H.yaw, sound: ctx.sound, save: ctx.save, hud: ctx.hud, notify: ctx.notify, done() { game = null; busy.at = null; ctx.save() } }, { place: H.bathing[DOORS[k].at] }) } catch (e) { console.warn(e) }
    if (!game) (busy.at = null), ctx.notify(text.gone)
  }
  const shoreless = (q) => ({ x: round(q.x), z: round(q.z) })

  // ---- How he lies in the water: upright when he stops, flat when he swims (laid over animation.js, as the bouts do).
  function stroke(a, dt) {
    const q = swim
    if (!q || !q.wet) return
    const go = min(1, (a.speed || 0) / 2.2), still = document.body.classList.contains('still')
    q.k += ((go > 0.25 ? 1 : 0) - q.k) * min(1, dt * 4)
    if (!still) q.phase += dt * (2.2 + 2.6 * go)
    const k = q.k, u = q.phase, wave = sin(u)
    a.rig.rotation.x = 1.36 * k
    a.rig.position.set(0, 0.02 * wave, -0.95 * k)
    a.body.rotation.x *= 1 - k
    if (a.head) a.head.rotation.x = -0.85 * k
    for (const [i, side] of [[0, 1], [2, -1]]) { // arms: over and forward by turns; upright, they fan the water
      const reach = -((u * 0.95 + (side > 0 ? 0 : PI)) % (2 * PI))
      a.limbs[i].rotation.set(k * reach + (1 - k) * (-1.1 - 0.16 * wave), 0, side * (1 - k) * -(0.55 + 0.3 * wave), 'YXZ')
      if (a.joints[i]) a.joints[i].rotation.x = -0.35 * (1 - k) - 0.5 * k * max(0, sin(-reach))
    }
    for (const [i, side] of [[1, 1], [3, -1]]) {
      const kick = side * sin(u * (1 + 2 * k))
      a.limbs[i].rotation.x = kick * (0.2 + 0.12 * (1 - k))
      if (a.joints[i]) a.joints[i].rotation.x = 0.15 + 0.2 * (1 - k)
    }
  }
  const water = (u, v) => view.folk?.lot(H.id) && ((view.folk.lot(H.id).extra = (put, ring) => {
    if (!swim?.wet) return
    const n = swim.k > 0.4 ? 3 : 2
    for (let i = 0; i < n; i++) { const f = (t * 0.6 + i / n) % 1; ring(u, W.y + 0.03, v, 1 + 2.6 * f, 0.42 * (1 - f)) }
  }))

  // Beside the water, on its own floor: near enough to step in.
  const bySide = () => { const [u, v] = uv(), [a, from, to] = H.bathing.side; return !view.region && !inPool(u, v, 0) && abs(u) < a && v > from && v < to }
  // Over the stone rim on his way in and out: up onto it, a pace before the water.
  const onRim = (u, v) => W.rim * max(0, min(1, (0.95 - max(W.x0 - u, u - W.x1, W.z0 - v, v - W.z1)) / 0.35))
  function frame(dt) {
    t += dt
    if (!swim && !game && !lent && !loading) pick()
    const [u, v] = uv()
    label.hidden = true
    if (down && !swim) p.lift = down = down > 0 ? max(0, down - 2.4 * dt) : 0
    if (game) return game.frame(min(dt, 0.1))
    if (swim) {
      const wet = inPool(u, v), far = hypot(p.x - swim.edge.x, p.z - swim.edge.z) > H.bathing.far || view.region
      if (wet) {
        swim.wet = true
        swim.left = 0
        swim.secs += dt
        if (!swim.rested && swim.secs > REST) rest()
        document.body.classList.add('swimming')
        if (view.hero.pose !== stroke) view.hero.pose = stroke
        // Down the steps and in: he wades as far as his chest, and only then lies down to swim. Out the same way: up on his feet first.
        const edge = min(u - W.x0, W.x1 - u, W.z1 - v, W.wall ? Infinity : v - W.z0), deep = max(0, min(1, edge / 1.3))
        swim.k = min(swim.k, max(0, min(1, (edge - 1) / 0.9)))
        p.lift = -deep * (1.26 * (1 - swim.k) + 0.14 * swim.k) + (W.rim ? W.rim + (W.face - W.rim) * deep : 0)
        water(u, v)
      } else {
        p.lift = W.rim ? (p.lift || 0) + max(-2.4 * dt, min(2.4 * dt, onRim(u, v) - (p.lift || 0))) : 0
        if (view.hero.pose === stroke) view.hero.pose = null
        document.body.classList.remove('swimming')
        swim.left += dt
        // Out on the dry floor (or he never got in, or something took him away): the pool is closed ground again.
        const cell = dry(round(p.x), round(p.z)) || !pond(round(p.x), round(p.z))
        if (far || (swim.wet && cell && swim.left > 0.15) || (!swim.wet && swim.left > 1.2 && !ctx.moving())) end()
      }
    }
    // His own clothes again once he has left the water's court.
    if (lent && !swim && (!inGreat(H, p, 0) || !court(u, v) || patrolling())) (lent = false), view.lend(null)
    if (ctx.busy() || !document.querySelector('#veil').hidden || document.body.classList.contains('opening')) return
    if (swim?.wet) show('out', text.out)
    else if (!swim && !loading) { const k = byGame(); k ? show(k, text[k].door) : bySide() && show('swim', text.swim) }
  }
  const patrolling = () => ctx.busy()
  return (globalThis.__bath = {
    frame,
    act,
    pace: () => (swim?.wet ? 0.34 : 1),
    active: () => !!swim || !!game,
    holds: () => !!game, // (no step of his own)
    get game() { return game },
    get state() { return swim && { wet: swim.wet, secs: swim.secs, rested: swim.rested, edge: swim.edge, flat: swim.k } },
    end() { if (game) try { game.quit() } catch { game = null; busy.at = null } ; end() },
    key(k) {
      if (game) return (k === 'arrowleft' || k === 'a' ? game.press(1) : k === 'arrowright' || k === 'd' ? game.press(2) : k === 'escape' ? game.quit() : 0), true
      if (k !== 'e' && k !== ' ') return false
      if (label.hidden) return false
      return act(label.dataset.for), true
    },
  })
}
