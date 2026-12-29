// The bigger city's map on the screen (map 2 only): map.js's cityChart keeps the gestures and hands the drawing over to
// this. The painted city (atlas-paint.js) is a ready sheet, larger than the screen: while fingers move, the sheet moves
// and stretches with them, and a new one is painted when they rest, a few milliseconds a frame. The names, the pins and the
// way to the goal are laid over it each frame, at places settled beforehand (atlas-names.js).
import { PLAN } from '../city/city-plan.js'
import { sites } from '../city/world.js'
import { atOnce } from '../streaming/turns.js'
import { paint, paintNow, prepare, forget, shopSign, behind, RISE, medal, INK, PAPER } from './atlas-paint.js'
import { ground, buildings, rest, layout, layoutSteps, shows, FAR, NEAR, CLOSEST, PICTURE, growth, pictureUntil, cardLine, nameOf, reachOf, namesAlong, lines } from './atlas-names.js'

export const FONT = '600 ', FACE = 'px Cinzel, Georgia, serif'
const INKS = { hill: '#6d3b17', river: '#17525a', forum: '#96220f', forums: '#96220f', romanum: '#96220f', landmark: '#2b180d', street: '#5a3a20', bridge: '#5a3a20', gate: '#5a3a20', barge: '#17525a', shop: '#4a3322', shrine: '#4a3322', pin: '#2b180d', goal: '#96220f', home: '#7d4600' }
const spaced = (q) => (q.kind === 'hill' ? 1.1 : q.kind === 'river' ? 2.4 : 0) // pixels between the letters
let ruler = null
const widths = new Map()
function measure(text, size, q = {}) {
  const key = text + size + (q.kind === 'hill' || q.kind === 'river' ? q.kind : '')
  if (!widths.has(key)) {
    ruler ??= document.createElement('canvas').getContext('2d')
    ruler.font = FONT + 20 + FACE
    widths.set(key, (ruler.measureText(text).width * size) / 20 + spaced(q) * text.length + 3)
  }
  return widths.get(key)
}
// The names were measured before the letters had arrived: measure again.
let letters = 0
if (PLAN) globalThis.document?.fonts?.load?.('600 20px Cinzel').then(() => (widths.clear(), letters++)).catch(() => {})

// One name as a small picture: its rows in ink with a halo of plaster, or (chosen) pale on a red board.
function sprite(q, dpr, { chosen = false } = {}) {
  const pad = 5, w = Math.ceil((q.wide + pad * 2) * dpr), h = Math.ceil((q.tall + pad * 2) * dpr), cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const c = cv.getContext('2d')
  c.scale(dpr, dpr)
  c.font = FONT + q.size + FACE
  c.textBaseline = 'middle'
  c.textAlign = 'left'
  c.lineJoin = 'round'
  if (chosen) {
    c.fillStyle = '#8e1f14'
    c.strokeStyle = '#ffe9b8'
    c.lineWidth = 1.5
    c.beginPath()
    c.roundRect(1, 1, w / dpr - 2, h / dpr - 2, 6)
    c.fill()
    c.stroke()
  }
  const gap = spaced(q)
  q.rows.forEach((text, i) => {
    const y = pad + (i + 0.54) * (q.tall / q.rows.length), wide = measure(text, q.size, q) - 3 - gap, put = (how) => {
      let x = (w / dpr - wide) / 2
      if (!gap) return how(text, x, y)
      for (const ch of text) (how(ch, x, y), (x += c.measureText(ch).width + gap))
    }
    if (!chosen) (c.strokeStyle = '#fbf1d6'), (c.lineWidth = 4.4), (c.globalAlpha = 0.92), put((...a) => c.strokeText(...a)), (c.globalAlpha = 1)
    c.fillStyle = c.strokeStyle = chosen ? '#fff3d3' : INKS[q.kind] || INK
    c.lineWidth = q.size > 14 ? 0.55 : 0.35 // (a little heavier than the letters come: they are read at arm's length, in the sun)
    put((...a) => c.strokeText(...a))
    put((...a) => c.fillText(...a))
  })
  return cv
}
const clear = (cv) => { if (cv) cv.width = cv.height = 0 }
const clamp = (n) => Math.max(0, Math.min(1, n))
// From which zoom each kind of pin shows. (What there is to do shows from any height: Cameron, 26 Dec, saw only the sights from far off.)
const PINS = { goal: 0, landmark: 0, story: 0, job: 0, task: 0, quest: 0, drill: 0, player: 0, boss: 0, event: 0, rival: 0, shop: 0, talk: NEAR, orders: NEAR, voice: NEAR, trade: NEAR, bank: NEAR, gather: NEAR, craft: NEAR, shortcut: NEAR, training: NEAR }

export { medal, shopSign }
// With the sights off, the names that lead him through the city stay.
const ALWAYS = new Set(['street', 'road', 'hill', 'water', 'river', 'barge'])
// The way home (way-home.js) says its name from any height, without a tap.
const homeward = (e) => e.key === 'extra:home'
// (A place that another module has put on the map by itself, mapExtras, always has its pin.)
const extraPlace = (e) => e.f === 'landmark' && e.key.startsWith('extra:')
const pinned = (e, on) => extraPlace(e) || (e.f !== 'landmark' && e.f !== 'gate' && e.f !== 'road' && e.f !== 'region' && e.f !== 'minor' && e.f !== 'hill' && e.f !== 'water' && (e.kind !== 'shop' || on.has('shops')) && !e.key.startsWith('go:barge') && (on.has(e.f) || e.key === 'goal') && !(e.errand?.wait > 0) && !(e.under && on.has('errand')) && PINS[e.kind] !== undefined)
// What there is to do goes before every name.
const TODO = new Set(['quest', 'rival', 'boss', 'event'])
// Everything there is to name or keep clear of, and from which zoom each shows.
// First the pins, as if there were no sights at all; then the sights' names, in the room that is left (Cameron, 26 Dec).
export const arrange = (how) => atOnce(arrangeSteps(how))
export function* arrangeSteps({ list, on, p, solo, base, measure, whole = null }) {
  const extra = [] // (a great sight's own picture is no hindrance to its name: it stands above it)
  // Of the shops, the nearest of each trade comes first, from the start.
  const first = new Map()
  if (on.has('shops') && p) for (const e of list) if (e.kind === 'shop') { const d = Math.hypot(e.x - p.x, e.z - p.z), was = first.get(e.n.sign); if (!was || d < was.d) first.set(e.n.sign, { d, e }) }
  for (const e of list) if (pinned(e, on)) {
    const goal = e.key === 'goal', min = solo ? 0 : PINS[e.kind], away = goal && p ? Math.hypot(e.x - p.x, e.z - p.z) : 999, pin = { id: 'pin:' + e.key, kind: 'pin', x: e.x, z: e.z, block: goal ? (away < 250 ? { x: 10, y: -46, w: 58, h: 100 } : { x: 0, y: -24, w: 40, h: 56 }) : { x: 0, y: ['story', 'job', 'player', 'event', 'boss'].includes(e.kind) ? 0 : e.kind === 'rival' ? -9 : -14, w: 28, h: e.kind === 'rival' ? 42 : 30 }, min, fixed: goal, pri: goal ? 0.5 : solo && e.f !== 'rival' ? 1.6 + e.pri / 1e4 : 17 + e.pri / 20, e, goal } // (what he asked to see comes before the names)
    if (e.kind === 'shop') { extra.push(Object.assign(pin, { block: { x: 0, y: 0, w: 22, h: 22 }, ...(first.get(e.n.sign)?.e === e ? { fixed: true, pri: 1.5 } : { pri: 90 }) })); continue }
    if (extraPlace(e)) Object.assign(pin, { fixed: true, pri: 1.55 })
    else if (!goal && TODO.has(e.f)) pin.pri = 1.65 + e.pri / 1e3
    if (homeward(e)) { const w = Math.max(...lines(e.name).map((t) => measure(t, 13))); pin.block = { x: (w + 4) / 2, y: -30, w: w + 32, h: 62 } } // (on its stem, and its name beside it: the lesser pins keep off both)
    if (!goal && e.f === 'errand') { extra.push(Object.assign(pin, { fixed: true, pri: 1.6, block: { x: 0, y: 0, w: 28, h: 28 } })); continue } // (its name is in the list and on its card; the map keeps the places')
    if (!goal && base.some((q) => q.o && e.name.startsWith(q.text) && Math.hypot(q.x - e.x, q.z - e.z) < Math.max(40, q.w + q.d))) { extra.push(pin); continue } // (the building says it already)
    extra.push(pin, { id: 'name:' + e.key, kind: goal ? 'goal' : homeward(e) ? 'home' : 'pin', text: e.name.replace(/^✓ /, ''), short: '', x: e.x, z: e.z, w: 0, d: 0, pin: goal ? 40 : 26, own: pin, min: homeward(e) ? 0 : goal ? 0.2 : solo ? 0.5 : Math.max(min, NEAR), pri: homeward(e) ? 1.56 : goal ? 2.5 : 60, size: 13, e })
  }
  for (const q of base) if (q.great) {
    const [, d] = reachOf(q.o)
    extra.push({ id: 'picture:' + q.id, kind: 'picture', x: q.x, z: q.z + d, block: { x: 0, y: -PICTURE * 0.42, w: PICTURE, h: PICTURE * 0.78 }, min: 0, max: pictureUntil(q.o), fixed: true, pri: 2 })
  }
  const barge = base.find((q) => q.kind === 'barge')
  if (barge) extra.push({ id: 'boat', kind: 'boat', x: barge.x, z: barge.z, block: { x: 0, y: -4, w: 32, h: 30 }, min: 0, fixed: true, pri: 1 })
  if (p) extra.push({ id: 'me', kind: 'me', x: p.x, z: p.z, block: { x: 0, y: 0, w: 52, h: 52 }, min: 0, fixed: true, pri: 0 })
  // (A shop has its sign, and its name when he taps it: not twenty times on one screen.)
  const names = (sights) => base.filter((q) => q.kind !== 'shop' && (sights || ALWAYS.has(q.kind))).map((q) => ({ ...q }))
  // (The small pictures of the greatest sights give way as well: a pin stands on them.)
  const copy = new Map(extra.map((q) => [q, { ...q }]))
  for (const q of copy.values()) if (q.own) q.own = copy.get(q.own)
  yield* layoutSteps([...names(false), ...[...copy.values()].filter((q) => q.kind !== 'picture')], measure, { whole })
  const pins = extra.filter((q) => q.kind !== 'pin' || !q.block || copy.get(q).lo < copy.get(q).hi)
  for (const q of pins) if (q.kind === 'pin' && q.block) Object.assign(q, { fixed: true, min: copy.get(q).lo, pri: Math.min(q.pri, 1.7 + q.pri / 1e3) })
  return yield* layoutSteps([...names(on.has('landmark')), ...pins.filter((q) => !q.own || pins.includes(q.own))], measure, { whole })
}
// map.js asks for this once per opening. art: { marker } (its own pins). redraw(): one more frame, please.
export function atlas(el, { dpr, redraw, art, controls }) {
  let gone = false, front = null, back = null, job = null, under = null, spare = null // the painted sheets
  let shown = null, items = [], key = '', shopsIn = false, way = { key: '', path: [] }, last = null, stirred = 0, timer = 0, faded = 0
  const fade = new Map(), sprites = new Map()
  const picture = (q, how) => {
    const k = q.id + (how.chosen ? '!' : '')
    if (!sprites.has(k)) sprites.set(k, sprite(q, dpr, how))
    return sprites.get(k)
  }
  // Where the names and pins go is settled in steps, a few milliseconds a frame: until it is, the places there were stay. What
  // is asked for meanwhile comes next (only the last of it).
  let sorting = null, asked = null
  const settle = ({ list, on, p, solo, whole }, far = false) => { asked = { list, on: new Set(on), p: p && { ...p }, solo, base, measure, whole: far && whole && { ...whole, boards: controls() } || null } }
  function sort(ms) {
    const from = performance.now()
    while ((sorting || asked) && performance.now() - from < ms) {
      if (!sorting) (sorting = arrangeSteps(asked)), (asked = null)
      const q = sorting.next()
      if (q.done) (items = q.value), (sorting = null)
    }
  }
  let base = []
  const seenOf = (state) => { const been = new Set(state?.survey || []); return (id) => !sites[id]?.ward || been.has(id) }
  let seen = () => true
  function names(list, all) {
    base = [...ground(), ...buildings(list), ...rest(list)].filter((q) => all || (q.kind !== 'shop' && q.kind !== 'shrine')) // (they come a moment after the map has opened)
  }
  // ---- The sheets ----
  const covers = (sheet, m) => { const a = sheet.m, r = a.scale; return Math.min(a.x + a.hw / r - (m.x + m.hw / m.scale), m.x - m.hw / m.scale - (a.x - a.hw / r), a.z + a.hh / r - (m.z + m.hh / m.scale), m.z - m.hh / m.scale - (a.z - a.hh / r)) * m.scale } // spare pixels at its nearest edge
  function start(m) {
    const room = Math.min(1, Math.sqrt(7e6 / (m.hw * m.hh * 4 * 1.75))), more = room < 1 ? 1.08 : 1
    const w = Math.round(m.hw * 2 * (more === 1 ? 1.36 : more)), h = Math.round(m.hh * 2 * (more === 1 ? 1.28 : more)), cv = back || document.createElement('canvas')
    back = null
    if (cv.width !== w || cv.height !== h) (cv.width = w), (cv.height = h)
    const at = { x: m.x, z: m.z, scale: m.scale, hw: w / 2, hh: h / 2, dpr }
    // (A new one is due when less than this is to spare. It has to be well under what a fresh sheet has, or each one calls for the next, for ever.)
    at.least = Math.min(40 * dpr, Math.min(w / 2 - m.hw, h / 2 - m.hh) / 2)
    job = { cv, m: at, steps: paint(cv.getContext('2d'), at, { seen }) }
  }
  function work(ms) {
    const from = performance.now()
    while (job && performance.now() - from < ms)
      if (job.steps.next().done) {
        if (spare) back = spare.cv
        spare = front
        front = { cv: job.cv, m: job.m, born: performance.now() }
        if (!spare) front.born = 0
        job = null
      }
  }
  // The whole city, small, for behind a sheet that no longer reaches the edge of the screen. Painted once, at leisure.
  function backdrop() {
    const x0 = -1732, x1 = 1717, z0 = -1417, z1 = 1325, scale = 0.36, cv = document.createElement('canvas')
    cv.width = Math.round((x1 - x0) * scale)
    cv.height = Math.round((z1 - z0) * scale)
    const m = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, scale, hw: cv.width / 2, hh: cv.height / 2, dpr: 2 }
    under = { cv, m, steps: paint(cv.getContext('2d'), m, { corner: true }) }
  }
  const blit = (c, sheet, m, a = 1) => {
    const r = m.scale / sheet.m.scale, x = m.hw + (sheet.m.x - m.x) * m.scale - sheet.m.hw * r, y = m.hh + (sheet.m.z - m.z) * m.scale - sheet.m.hh * r
    c.globalAlpha = a
    if (Math.abs(r - 1) < 1e-6) c.drawImage(sheet.cv, Math.round(x), Math.round(y))
    else c.drawImage(sheet.cv, x, y, sheet.cv.width * r, sheet.cv.height * r)
    c.globalAlpha = 1
  }
  // The very way "Take me there" would walk him (with a crossing, if one is open to him), in short pieces that know what stands in front of them.
  let walked = {}
  const pieces = (steps) => {
    const out = [], way = (steps || []).flatMap((q) => (q.line ? q.line.map(({ x, z }) => ({ x, z })) : [q])) // (a crossing, from end to end)
    for (let i = 1; i < way.length; i++) {
      const p = way[i - 1], q = way[i], n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / 2))
      for (let j = i > 1 ? 1 : 0; j <= n; j++) { const x = p.x + ((q.x - p.x) * j) / n, z = p.z + ((q.z - p.z) * j) / n; out.push({ x, z, hid: behind(x, z) }) }
    }
    return out
  }
  function trail(p, goal, path, plan) {
    if (path.length) return walked.of === path && walked.n === path.length ? walked.path : (walked = { of: path, n: path.length, path: pieces([p, ...path]) }).path
    if (!goal || !p) return []
    const k = [Math.round(p.x), Math.round(p.z), goal.x, goal.z].join()
    if (way.key !== k && front && plan) way = { key: k, path: Math.hypot(goal.x - p.x, goal.z - p.z) > 6 ? pieces([p, ...(plan(goal.id && sites[goal.id] ? sites[goal.id] : { x: goal.x, z: goal.z }) || [])]) : [] }
    return way.key === k ? way.path : []
  }
  function ink(c, pts, m) {
    if (pts.length < 2) return
    const k = m.scale / dpr, hid = (q) => q.hid > (k >= NEAR ? 0 : k >= FAR ? 1 : 2) // (houses stand up only near by)
    const draw = (off) => {
      c.beginPath()
      let u = NaN, v = NaN, on = false
      pts.forEach((q, i) => {
        const x = m.hw + (q.x - m.x) * m.scale, y = m.hh + (q.z - m.z) * m.scale, mine = hid(q) === off
        const turns = i + 1 < pts.length && hid(pts[i + 1]) !== hid(q)
        if (mine && on && !turns && i < pts.length - 1 && Math.hypot(x - u, y - v) < 4 * dpr) return
        if (mine && !on) i ? (c.moveTo(u, v), c.lineTo(x, y)) : c.moveTo(x, y)
        else if (mine) c.lineTo(x, y)
        on = mine
        u = x
        v = y
      })
      c.stroke()
    }
    c.lineCap = c.lineJoin = 'round'
    c.strokeStyle = '#fff4d2'
    c.lineWidth = 7.5 * dpr
    draw(false)
    c.strokeStyle = '#a3200f'
    c.lineWidth = 3.6 * dpr
    c.setLineDash([9 * dpr, 7 * dpr])
    draw(false)
    c.lineWidth = 2.6 * dpr
    c.setLineDash([0.1, 6 * dpr])
    draw(true)
    c.setLineDash([])
  }
  const blobAt = (c, x, y, r, color) => (c.beginPath(), c.arc(x, y, r, 0, 7), (c.fillStyle = color), c.fill())
  // The goal: a red banner on a pole, in a gold ring.
  // Always on the very spot; the pole is longer (up) when he stands in front of it.
  function banner(c, x, y, up = 0) {
    const r = dpr * 1.25
    up /= 1.25
    c.lineJoin = c.lineCap = 'round'
    for (const [w, color] of [[7, INK], [4, '#ffc62e']]) (c.beginPath(), c.ellipse(x, y, 14 * r, 8.6 * r, 0, 0, 7), (c.lineWidth = w * r * 0.8), (c.strokeStyle = color), c.stroke())
    const stroke = (pts, w, color) => (c.beginPath(), pts.forEach(([a, b]) => c.lineTo(x + a * r, y + b * r)), (c.lineWidth = w * r), (c.strokeStyle = color), c.stroke())
    const lean = Math.min(16, up) // (raised over his head it leans a little, like a standard that is carried)
    stroke([[0, 0], [lean, -42 - up]], 5, INK), stroke([[0, 0], [lean, -42 - up]], 2.4, '#ffd45e')
    y -= up * r
    x += lean * r
    c.beginPath()
    for (const [a, b] of [[-13, -40], [13, -40], [13, -15], [6.5, -19], [0, -15], [-6.5, -19], [-13, -15]]) c.lineTo(x + a * r, y + b * r)
    c.closePath()
    c.fillStyle = '#c2261a'
    c.fill()
    c.lineWidth = 2 * r
    c.strokeStyle = '#fff1c9'
    c.stroke()
    c.lineWidth = 0.9 * r
    c.strokeStyle = INK
    c.stroke()
    c.fillStyle = '#ffdc6b'
    c.fillRect(x - 2 * r, y - 36 * r, 4 * r, 9 * r)
    c.beginPath(), c.arc(x, y - 23.4 * r, 2.2 * r, 0, 7), c.fill()
  }
  // The barge to Ostia: a boat with a sail, the same size from far off as from near by.
  function boat(c, x, y, r) {
    c.lineJoin = c.lineCap = 'round'
    c.lineWidth = 1.5 * dpr
    c.strokeStyle = INK
    const shape = (fill, pts) => (c.beginPath(), pts.forEach(([a, b]) => c.lineTo(x + a * r, y + b * r)), c.closePath(), (c.fillStyle = fill), c.fill(), c.stroke())
    c.beginPath(), c.ellipse(x, y + 5 * r, 16 * r, 5 * r, 0, 0, 7), (c.fillStyle = '#d9efe9'), c.fill()
    shape('#a8552d', [[-14, 0], [-10, 7], [9, 7], [14, -1], [10, 1], [-10, 1]])
    c.beginPath(), c.moveTo(x, y + r), c.lineTo(x, y - 17 * r), c.stroke()
    shape('#fff3d3', [[-8, -15], [8, -15], [9, -4], [0, -2], [-9, -4]])
    c.beginPath(), c.moveTo(x - 3 * r, y - 14.6 * r), c.lineTo(x - 3.4 * r, y - 3.4 * r), c.moveTo(x + 3 * r, y - 14.6 * r), c.lineTo(x + 3.4 * r, y - 3.4 * r), (c.lineWidth = 2.4 * r), (c.strokeStyle = '#b8301c'), c.stroke()
  }
  return {
    limits: (fit) => ({ min: fit * 0.94, max: CLOSEST * dpr }),
    open: (W, H) => (Math.min(W, H) / dpr / 390) * dpr,
    scaleFor: (e, scale) => (e.f === 'hill' || e.f === 'water' || e.key === 'forums' ? 0.62 : e.f === 'landmark' || e.f === 'gate' || e.f === 'road' ? Math.max(1, Math.min(2, scale / dpr)) : Math.max(2.4, Math.min(4, scale / dpr))) * dpr,
    // What the list and the cards call things here, and the hills, bridges and such that the older map had no entry for.
    entries(list) {
      const more = new Map()
      for (const q of ground()) if (!more.has(q.e.key)) more.set(q.e.key, q.e)
      const out = []
      for (const e of list) {
        if (e.f === 'region' || more.has(e.key) || (e.f === 'road')) continue
        const id = e.n?.id
        if (e.f === 'landmark' && id && e.key === 'go:' + id && sites[id]) {
          if (!nameable.has(id)) continue
          out.push({ ...e, name: nameOf(id, sites[id].name), also: sites[id].name })
        } else out.push(e)
      }
      return [...out, ...more.values()]
    },
    refresh(st) {
      seen = seenOf(st.state)
      const k = [letters, controls().map((b) => [b.x, b.y, b.w, b.h].map(Math.round)).join(), st.list.length, [...st.on].join(), st.solo, st.p && Math.round(st.p.x / 3) + ',' + Math.round(st.p.z / 3), st.list.filter((e) => pinned(e, st.on)).map((e) => e.key + e.x + ',' + e.z).join()].join('|')
      if (k === key) return
      key = k
      names(st.list, shopsIn)
      settle(st, shopsIn)
      last = st
    },
    draw(m, st) {
      if (gone) return shown || { pins: [], labels: [], count: 0 }
      const now = performance.now(), c = el.getContext('2d'), W = m.hw * 2, H = m.hh * 2, k = m.scale / dpr
      const v = [m.x, m.z, m.scale, W, H].join()
      if (v !== stirred.v) stirred = { v, at: now }
      const resting = now - stirred.at > 90 || !front, off = front && Math.abs(front.m.scale / m.scale - 1) > 1e-4, room = front ? covers(front, m) : -1
      const wrong = (a) => Math.max(a.m.scale / m.scale, m.scale / a.m.scale)
      if (job && (wrong(job) > 1.4 || covers(job, m) < -60) && front) (back = job.cv), (job = null)
      if (!job && (!front || (resting && (off || room < front.m.least)) || wrong(front) > 1.8 || room < -20 * dpr)) start(m)
      const busy = !!job
      if (job) work(front ? (resting ? 11 : 5) : 16)
      if (!resting) (clearTimeout(timer), (timer = setTimeout(redraw, 100)))
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.imageSmoothingEnabled = true
      c.fillStyle = '#dccf9a'
      c.fillRect(0, 0, W, H)
      const born = front ? clamp((now - front.born) / 170) : 1
      if (under && !under.steps && (!front || room < 0)) blit(c, under, m)
      if (!front) blit(c, job, m)
      else {
        if (born < 1 && spare) blit(c, spare, m)
        blit(c, front, m, spare && born < 1 ? born : 1)
      }
      if (front && !job && resting && !under) backdrop()
      else if (under?.steps && resting && !job) { const from = performance.now(); while (under.steps && performance.now() - from < 7) if (under.steps.next().done) under.steps = null }
      sort(job ? 4 : resting ? 9 : 4)
      if (front && !shopsIn && !sorting && !asked && resting && !job && under && !under.steps && last) (shopsIn = true), names(last.list, true), settle(last, true)
      const goal = items.find((q) => q.goal)
      ink(c, trail(st.p, goal?.e, st.path, st.plan), m)
      // ---- The pins and the names ----
      const at0 = (q) => [m.hw / dpr + (q.x - m.x) * k, m.hh / dpr + (q.z - m.z) * k] // (in the page's pixels)
      const at = (q) => [m.hw + (q.x - m.x) * m.scale, m.hh + (q.z - m.z) * m.scale]
      const boards = controls()
      const step = faded ? (now - faded) / 170 : 1
      faded = now
      let moving = false
      const pins = [], labels = [], drawn = []
      let chosen = st.selected && items.find((q) => q.e && !q.block && q.e.key === st.selected.key && (shows(q, k) || !items.some((o) => o !== q && o.e?.key === q.e.key && !o.block && shows(o, k))))
      if (st.selected && !chosen) chosen = Object.assign(layout([{ id: 'chosen:' + st.selected.key, kind: 'landmark', text: st.selected.name, x: st.selected.x, z: st.selected.z, w: 0, d: 0, pin: 12, min: 0, pri: 0, size: 13, e: st.selected }], measure)[0])
      if (chosen) { // the name he has tapped is never cut off by the edge
        const p = chosen.spot.parts[0], x = m.hw / dpr + (chosen.spot.x - m.x) * k + p.x, y = m.hh / dpr + (chosen.spot.z - m.z) * k + p.y, u = Math.max(chosen.wide / 2 + 14, Math.min(W / dpr - chosen.wide / 2 - 14, x)) - x
        if (u && Math.abs(u) < chosen.wide && y > 0 && y < H / dpr) chosen = { ...chosen, spot: { ...chosen.spot, parts: [{ ...p, x: p.x + u }, ...chosen.spot.parts.slice(1)] } }
      }
      if (chosen && st.p) { // nor does he stand on it: beside him it goes above his head
        const [a, b] = at0(st.p), p = chosen.spot.parts[0], x = m.hw / dpr + (chosen.spot.x - m.x) * k + p.x, y = m.hh / dpr + (chosen.spot.z - m.z) * k + p.y
        if (Math.abs(x - a) < chosen.wide / 2 + 24 && Math.abs(y - b) < chosen.tall / 2 + 26) chosen = { ...chosen, spot: { ...chosen.spot, parts: [{ ...p, y: p.y + (b - 32 - chosen.tall / 2 - y) }, ...chosen.spot.parts.slice(1)] } }
      }
      const board = chosen && { x: m.hw / dpr + (chosen.spot.x - m.x) * k + chosen.spot.parts[0].x, y: m.hh / dpr + (chosen.spot.z - m.z) * k + chosen.spot.parts[0].y, w: chosen.wide + 12, h: chosen.tall + 12 }
      for (const q of items) {
        if (q.block && !q.e) continue
        const x = m.hw / dpr + (q.spot.x - m.x) * k, y = m.hh / dpr + (q.spot.z - m.z) * k
        if (x < -260 || y < -120 || x > W / dpr + 260 || y > H / dpr + 120) { fade.delete(q.id); continue }
        let want = shows(q, k) ? 1 : 0, most = k < q.lo ? clamp((k / q.lo - 0.94) / 0.06) : k >= q.hi ? clamp((q.hi * 1.06 - k) / (q.hi * 0.06)) : 1
        if (q.block) {
          if (want && x > -30 && y > -30 && x < W / dpr + 30 && y < H / dpr + 60) pins.push(q)
          continue
        }
        if (chosen && q.id === chosen.id) { fade.set(q.id, 1); continue }
        // A name is never cut off: near the edge of the screen, or by a button, it goes.
        let gap = 99
        for (const p of q.spot.parts) {
          const l = x + p.x - p.w / 2, t = y + p.y - p.h / 2, r = l + p.w, b = t + p.h
          gap = Math.min(gap, l, t, W / dpr - r, H / dpr - b)
          for (const o of boards) gap = Math.min(gap, Math.max(o.x - r, l - o.x - o.w, o.y - b, t - o.y - o.h))
          if (board && Math.abs(x + p.x - board.x) < (p.w + board.w) / 2 && Math.abs(y + p.y - board.y) < (p.h + board.h) / 2) gap = 0
        }
        if (gap < 7) want = 0 // (at rest a name is wholly there or not at all)
        most = Math.min(most, clamp(gap / 7))
        const was = fade.get(q.id) ?? (front && front.born ? 0 : want), is = Math.min(most, want ? Math.min(1, was + step) : Math.max(0, was - step))
        if (want && was < 1 && most > 0) moving = true
        if (!want && is > 0) moving = true
        fade.set(q.id, want ? Math.min(1, was + step) : is)
        if (is > 0.01) labels.push({ q, x, y, a: is })
      }
      const barge = items.find((q) => q.kind === 'barge')
      if (barge) { const [x, y] = at(barge.e); if (x > -60 && y > -60 && x < W + 60 && y < H + 60) (boat(c, x, y, Math.max(1, Math.min(2.2, k * 0.5)) * dpr), drawn.push({ x, y, r: 16 * dpr, tip: y, n: barge.e.n, e: barge.e })) }
      // A fine line from a name that stands to one side, back to its place. (Under the pins: it never crosses a mark.)
      for (const { q, x, y, a } of labels) if (q.spot.lead) {
        const p = q.spot.parts[0], u = Math.max(p.x - p.w / 2 + 4, Math.min(p.x + p.w / 2 - 4, 0)), v = Math.max(p.y - p.h / 2 + 2, Math.min(p.y + p.h / 2 - 2, 0)), b = [Math.abs(p.x) > p.w / 2 ? p.x - Math.sign(p.x) * (p.w / 2 - 2) : u, Math.abs(p.y) > p.h / 2 ? p.y - Math.sign(p.y) * (p.h / 2) : v]
        c.globalAlpha = a
        c.lineCap = 'round'
        for (const [w, color] of [[4, '#fbf1d6'], [1.5, INKS[q.kind] || INK]]) (c.beginPath(), c.moveTo(x * dpr, y * dpr), c.lineTo((x + b[0]) * dpr, (y + b[1]) * dpr), (c.lineWidth = w * dpr), (c.strokeStyle = color), c.stroke(), c.beginPath(), c.arc(x * dpr, y * dpr, (w > 2 ? 4 : 2.6) * dpr, 0, 7), (c.fillStyle = color), c.fill())
        c.globalAlpha = 1
      }
      // Pins first, then the names over them (they keep clear of each other anyway).
      // Errands that would lie on one another are one mark with their number.
      const packs = []
      for (const q of pins) if (q.e.f === 'errand' && !q.goal && q.e.key !== 'goal') {
        const [x, y] = at(q), near = packs.find((g) => Math.hypot(g.x - x, g.y - y) < 27 * dpr)
        near ? near.of.push(q.e) : packs.push({ x, y, of: [q.e] })
      }
      for (const g of packs) {
        const e = g.of.length > 1 ? { key: 'group', group: g.of, name: g.of.length + ' errands here', x: g.of[0].x, z: g.of[0].z } : g.of[0]
        drawn.push({ ...art.marker(c, e, g.x, g.y, dpr, e.key === st.selected?.key), tip: g.y, n: e.n || e, e })
      }
      for (const q of pins.reverse()) {
        if (q.goal || (q.e.f === 'errand' && q.e.key !== 'goal')) continue
        if (q.e.link) { // a short cut, from end to end
          c.setLineDash([5 * dpr, 5 * dpr]), c.beginPath()
          for (const e of q.e.link) c.lineTo(...at(e))
          c.lineWidth = 3 * dpr, c.strokeStyle = q.e.locked ? '#5a4a3a' : '#8e1f14', c.stroke(), c.setLineDash([])
        }
        const [x, y] = at(q)
        if (q.e.kind === 'shop') { shopSign(c, x, y, 10.5 * dpr, q.e.n.sign); drawn.push({ x, y, r: 10 * dpr, tip: y, n: q.e.n, e: q.e }); continue }
        const hit = art.marker(c, q.e, x, y, dpr * 0.92, q.e.key === st.selected?.key)
        drawn.push({ ...hit, tip: hit.tip ?? y, n: q.e.n, e: q.e })
        if (q.e.kind === 'rival') { // what its number is
          c.font = `700 ${10 * dpr}px system-ui, sans-serif`
          c.textAlign = 'center'
          c.lineJoin = 'round'
          c.lineWidth = 3 * dpr
          c.strokeStyle = '#fbf1d6'
          c.strokeText('level', x, y + 11 * dpr)
          c.fillStyle = INK
          c.fillText('level', x, y + 11 * dpr)
          c.textAlign = 'left'
        }
      }
      // Where he is walking to, unless that is the quest's own flag.
      const end = st.path.at(-1)
      if (end && !(goal && Math.hypot(end.x - goal.e.x, end.z - goal.e.z) < 12)) {
        const [x, y] = at(end)
        for (const [r, color] of [[11, INK], [9.4, '#fff4d2'], [6.4, '#a3200f'], [2.6, '#fff4d2']]) blobAt(c, x, y, r * dpr, color)
      }
      if (st.ground) {
        const [x, y] = at(st.ground)
        for (const [w, color] of [[7, '#fff4d2'], [3.6, '#a3200f']]) (c.beginPath(), c.moveTo(x - 8 * dpr, y - 8 * dpr), c.lineTo(x + 8 * dpr, y + 8 * dpr), c.moveTo(x + 8 * dpr, y - 8 * dpr), c.lineTo(x - 8 * dpr, y + 8 * dpr), (c.lineWidth = w * dpr), (c.strokeStyle = color), c.stroke())
      }
      const write = (q, x, y, a, how) => {
        const cv = picture(q, how), p = q.spot.parts, mid = q.spot.turn != null ? [0, 0] : [p[0].x, p[0].y]
        c.save()
        c.globalAlpha = a
        c.translate((x + mid[0]) * dpr, (y + mid[1]) * dpr)
        if (q.spot.turn != null) c.rotate(q.spot.turn)
        c.drawImage(cv, -cv.width / 2, -cv.height / 2)
        c.restore()
      }
      const hits = []
      for (const { q, x, y, a } of labels) {
        write(q, x, y, a, {})
        if (a > 0.3 && q.e) for (const p of q.spot.parts) hits.push({ x: (x + p.x - p.w / 2) * dpr, y: (y + p.y - p.h / 2) * dpr, w: p.w * dpr, h: p.h * dpr, e: q.e, id: q.id, a, part: q.spot.parts.length > 1 })
      }
      let flag = null
      if (goal) {
        const [x, y] = at(goal), [a, b] = at(st.p), up = Math.abs(x - a) < 42 * dpr && y > b - 40 * dpr && y < b + 90 * dpr ? Math.max(0, (y - b) / dpr + 24) : 0
        flag = { x, y }
        banner(c, x, y, up)
        drawn.push({ x: x + Math.min(20, up) * dpr, y: y - (34 + up) * dpr, r: 22 * dpr, tip: y, n: goal.e.n, e: goal.e })
      }
      if (chosen) write(chosen, m.hw / dpr + (chosen.spot.x - m.x) * k, m.hh / dpr + (chosen.spot.z - m.z) * k, 1, { chosen: true })
      if (sprites.size > 420) for (const id of [...sprites.keys()].slice(0, 150)) if (!labels.some((l) => id.startsWith(l.q.id))) clear(sprites.get(id)), sprites.delete(id)
      if (moving || busy || job || born < 1 || !under || under.steps || !resting || !shopsIn || sorting || asked) redraw()
      el.dataset.settled = !job && !busy && born >= 1 && shopsIn && !sorting && !asked && resting ? '1' : ''
      return (shown = { pins: drawn, labels: hits, count: labels.length, flag })
    },
    // What was tapped: a pin, a name (each at least 44 pixels to the finger), a building, or the ground there.
    pick(drawn, m, x, y) {
      const reach = 22 * dpr, far = (l) => Math.hypot(Math.max(l.x - x, 0, x - l.x - l.w), Math.max(l.y - y, 0, y - l.y - l.h))
      const near = [...drawn.pins.map((q) => ({ e: q.e, c: Math.hypot(x - q.x, y - q.y), d: Math.max(0, Math.min(Math.hypot(x - q.x, y - q.y), Math.hypot(x - q.x, y - q.tip)) - q.r) })), ...drawn.labels.map((l) => ({ e: l.e, c: Infinity, d: far(l) }))].sort((a, b) => a.d - b.d || (a.c === b.c ? 0 : a.c - b.c))[0] // (a finger on a pin means the pin, whatever name is near)
      const k = m.scale / dpr, w = { x: m.x + (x - m.hw) / m.scale, z: m.z + (y - m.hh) / m.scale }
      const on = base.filter((q) => (q.o || (q.kind === 'shop' && k > 1.9))).find((q) => {
        const o = q.o || { x: q.x, z: q.z, width: q.w * 2, depth: q.d * 2, yaw: q.e.n.yaw }, c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0), a = w.x - o.x, b = w.z - o.z
        const grow = q.great ? growth(q.o, k) : 1
        return Math.abs(a * c - b * s) < (o.width / 2) * grow && Math.abs(a * s + b * c) < (o.depth / 2) * grow
      })
      // Trajan's Column is thin and tall: its whole height as it is drawn, and a finger's width.
      const tall = base.find((q) => q.o?.tall && q.o.style === 'column')
      if (tall && near?.d !== 0) {
        const g = growth(tall.o, k), foot = m.hh + (tall.o.z + reachOf(tall.o)[1] - m.z) * m.scale, up = (foot - y) / (m.scale * g * RISE), side = Math.abs(x - m.hw - (tall.o.x - m.x) * m.scale)
        if (up > -3 && up < tall.o.tall + 3 && side < Math.max(2.6 * m.scale * g, 20 * dpr)) return tall.e
      }
      if (near && near.d < (on ? 5 * dpr : reach)) return near.e
      return on && (k > FAR || on.great) ? on.e : near && near.d < reach ? near.e : w
    },
    // How much memory its pictures hold, in megabytes.
    held: () => [front, spare, under, job, back && { cv: back }, { cv: el }, ...[...sprites.values()].map((cv) => ({ cv }))].filter(Boolean).reduce((n, q) => n + (q.cv.width * q.cv.height * 4) / 1e6, 0),
    items: () => items,
    last: () => shown,
    release() {
      gone = true
      clearTimeout(timer)
      for (const q of [front, spare, under, job]) clear(q?.cv)
      clear(back)
      for (const cv of sprites.values()) clear(cv)
      sprites.clear()
      clear(el)
      front = spare = under = job = back = null
      forget()
    },
  }
}
const nameable = PLAN ? new Set(Object.keys(sites).filter((id) => sites[id].type !== 'land' || buildings([{ key: 'go:' + id, f: 'landmark' }]).some((q) => q.id === id))) : new Set()

// What both maps need once, while the game loads: in the first frame that shows a map it was a stop of its own.
let ready = null // the corner map's names, and the letters they were measured with
export function* mapSteps() {
  ground()
  yield
  prepare()
  yield
  ready = { letters, groups: groups() }
}
// ---- The corner map ----
// The same city and the same names, in their short form. The ground is one ready sheet about him, painted again when he
// comes near its edge or changes the zoom.
let corner = null
export function cornerMap(c, canvas, m) {
  const d = canvas.width / (canvas.clientWidth || canvas.width / 2), k = m.scale / d
  if (!corner || corner.scale !== m.scale || corner.w !== canvas.width || Math.abs(corner.m.x - m.x) * m.scale > canvas.width * 0.34 || Math.abs(corner.m.z - m.z) * m.scale > canvas.height * 0.34) {
    const easing = corner && corner.scale !== m.scale && performance.now() - corner.at < 160
    if (!easing) {
      const cv = corner?.cv || document.createElement('canvas'), w = Math.round(canvas.width * 1.7), h = Math.round(canvas.height * 1.7)
      if (cv.width !== w || cv.height !== h) (cv.width = w), (cv.height = h)
      const at = { x: m.x, z: m.z, scale: m.scale, hw: w / 2, hh: h / 2, dpr: d }
      paintNow(cv.getContext('2d'), at, { corner: true })
      corner = { cv, m: at, scale: m.scale, w: canvas.width, at: performance.now(), names: corner?.names }
    }
  }
  const r = m.scale / corner.m.scale
  c.drawImage(corner.cv, m.hw + (corner.m.x - m.x) * m.scale - corner.m.hw * r, m.hh + (corner.m.z - m.z) * m.scale - corner.m.hh * r, corner.cv.width * r, corner.cv.height * r)
  if (!corner.names || corner.names.letters !== letters) corner.names = { groups: ready?.letters === letters ? ready.groups : groups(), sprites: new Map(), letters, at: new Map(), last: 0 }
  // One name for each thing, at a spot of its own in the city that is in view: it keeps that spot while it can, and the more
  // important things choose first. Clear of the edge, of him in the middle, and of the pins there were a moment ago.
  const { groups: all, sprites, at } = corner.names, W = canvas.width / d, H = canvas.height / d, now = performance.now(), step = Math.min(1, (now - corner.names.last) / 200)
  corner.names.last = now
  const taken = [{ x: W / 2, y: H / 2, w: 20, h: 22 }, { x: W - 14, y: 14, w: 30, h: 32 }, ...(canvas.pins || []).map((q) => ({ x: q.x / d, y: q.y / d, w: 18, h: 18 }))]
  const fits = (g, q) => {
    const x = W / 2 + (q.x - m.x) * k, y = H / 2 + (q.z - m.z) * k
    if (q.long && g.wide > q.long * k * 1.1) return false
    return q.parts.every((p) => {
      const u = x + p.x, v = y + p.y
      return u - p.w / 2 > 6 && u + p.w / 2 < W - 6 && v - p.h / 2 > 5 && v + p.h / 2 < H - 5 && taken.every((o) => Math.abs(o.x - u) >= (o.w + p.w) / 2 || Math.abs(o.y - v) >= (o.h + p.h) / 2)
    })
  }
  for (const g of all) {
    const near = Math.abs(g.x - m.x) * k < W / 2 + g.w * k && Math.abs(g.z - m.z) * k < H / 2 + g.d * k && k >= g.min
    const old = near && at.get(g.id), spot = near && (old && fits(g, old.q) ? old.q : freeSpot(g, fits))
    if (!spot) { at.delete(g.id); continue }
    const a = old && old.q === spot ? Math.min(1, old.a + step) : step, x = W / 2 + (spot.x - m.x) * k, y = H / 2 + (spot.z - m.z) * k
    at.set(g.id, { q: spot, a })
    for (const p of spot.parts) taken.push({ x: x + p.x, y: y + p.y, w: p.w + 5, h: p.h + 2 })
    if (!sprites.has(g.id)) sprites.set(g.id, sprite(g, d))
    const cv = sprites.get(g.id)
    c.save()
    c.globalAlpha = a
    c.translate(x * d, y * d)
    if (spot.turn != null) c.rotate(spot.turn)
    c.drawImage(cv, -cv.width / 2, -cv.height / 2)
    c.restore()
  }
}
// Steps of 7 m across and 4 m down over so much ground, the nearest to the middle first. Kept as numbers, one list for each
// size: written out as a spot each, for the whole city, they took 17 MB.
const abouts = new Map()
function about(across, down) {
  const key = across * 4096 + down
  if (!abouts.has(key)) {
    const spots = []
    for (let a = -across; a <= across; a++) for (let b = -down; b <= down; b++) spots.push([a * 7, b * 4])
    abouts.set(key, Int16Array.from(spots.sort((i, j) => Math.hypot(...i) - Math.hypot(...j)).flat()))
  }
  return abouts.get(key)
}
// The first spot where this name fits.
export function freeSpot(g, fits) {
  for (const s of g.spots) {
    if (!s.about) {
      if (fits(g, s)) return s
      continue
    }
    const q = { x: 0, z: 0, parts: [{ x: 0, y: 0, w: g.wide, h: g.tall }] }
    for (let n = 0; n < s.about.length; n += 2) {
      q.x = s.x + s.about[n]
      q.z = s.z + s.about[n + 1]
      if (fits(g, q)) return q
    }
  }
}
// What the corner map can name, the most important first, each with the spots in the city where its name may stand: here and
// there over a building's own ground, or along a street or the river.
export function groups() {
  const list = Object.values(sites).filter((n) => n.type === 'land').map((n) => ({ key: 'go:' + n.id, f: 'landmark' })), by = new Map()
  for (const q of [...ground(), ...buildings(list)].sort((a, b) => a.pri - b.pri)) {
    if (!q.short || q.kind === 'bridge' || q.kind === 'forums') continue
    const id = q.kind === 'river' ? 'river' : q.kind === 'street' ? 'street:' + q.text : q.id, line = q.angle != null
    if (!by.has(id)) {
      const size = q.kind === 'hill' ? 12 : 11.5, g = { id, kind: q.kind, text: q.short, rows: [q.short], size, pri: q.kind === 'hill' ? 70 : q.kind === 'street' ? 45 : q.pri, min: q.kind === 'hill' ? 0 : 0.45, x: q.x, z: q.z, w: line ? 9e3 : q.w, d: line ? 9e3 : q.d, spots: [], tall: size * 1.12 }
      g.wide = measure(q.short, size, q)
      by.set(id, g)
    }
    const g = by.get(id)
    if (line) for (const [spot] of [namesAlong(q, g.wide, g.tall)]) g.spots.push({ ...spot, long: q.long })
    else {
      g.spots.push({ x: q.x, z: q.z, about: about(Math.floor(((q.w || 0) * 0.85) / 7), Math.floor(((q.d || 0) * 0.85) / 4)) })
    }
  }
  return [...by.values()].sort((a, b) => a.pri - b.pri)
}
export { cardLine }

// ---- The kinds of places the page can show and list (main.js) ----
export const mapKinds = [['quest', 'Quests'], ['errand', 'Errands'], ['landmark', 'Sights'], ['people', 'People'], ['trade', 'Shops'], ['hill', 'Hills and river'], ['road', 'Streets'], ['gate', 'Gates'], ['supplies', 'Supplies'], ['rival', 'Rivals'], ['training', 'Training'], ['shortcut', 'Shortcuts'], ['event', 'Street events'], ['boss', 'Boss arena'], ['player', 'Players'], ['minor', 'Shrines']]
