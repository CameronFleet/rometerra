// The old city wall's gates: what each of the sixteen is put together from (tools/street/models/kit-gates.js, kit-view.js),
// and the stubs of wall that still stand beside them. Place, turn and opening come from art.js (archSites, oldWall).
import { elevation } from '../map/geography.js'
import { gateBoxes } from '../../tools/street/plan/gates.js'
const GREY = [0xf3efe6, 0xffffff, 0xffffff], YELLOW = [0xffe3b0, 0xffffff, 0xffffff], RED = [0xf3c6a6, 0xffffff, 0xffffff], PALE = [0xfff8ec, 0xffffff, 0xffffff], GREEN = [0xe2e4c8, 0xffffff, 0xffffff]
// A body's measures as it is baked, for a gate `s` times art.js' own 4.6 m opening.
const WIDE = { s: 2.25, r: 5.175, spring: 3.3, rise: 3.9, z0: -3.375, z1: 3.375, xl: -10.575, xr: 10.575, top: 9.3, sign: [7.95, 5.5, 1.25], foot: 7.95 }
const SMALL = { s: 1.2, r: 2.76, spring: 2.7, rise: 2.35, z0: -1.8, z1: 1.8, xl: -5.64, xr: 5.64, top: 6.6, sign: [4.3, 4.35, 0.9], foot: 4.2 }
// [body, what is on top, tint, signs]. A sign: [piece, side, height or none for the usual, size]; side -1 left, 1 right as one faces it, 0 the middle
// of the top. 'way': a way of its own, so on both faces of the pier to the right as one leaves the city.
export const GATES = {
  mark19: ['double', 'coping', YELLOW, [['door', 1, 0, 1, 'way']]], // Porta Carmentalis: two openings, one of them never used
  mark43: ['ringed', 'coping', YELLOW, [['water', 1, 0.4, 1.2]]], // Porta Flumentana, by the river
  mark116: ['small', 'room', GREY, [['shrine', -1, 1.5, 1]]], // Porta Minucia, by the altar of Minucius
  mark121: ['wide', 'room', GREY, [['spear', -1], ['shield', 1]]], // Porta Collina: Hannibal before it
  mark122: ['wide', 'walk', RED, [['osiers', -1], ['osiers', 1]]], // Porta Viminalis, of the willows
  mark123: ['small', 'coping', PALE, [['snake', 1]]], // Porta Salutaris, by the temple of Health
  mark124: ['ringed', 'walk', PALE, [['bird', -1], ['bird', 1]]], // Porta Sanqualis, by the temple of Sancus
  mark125: ['ringed', 'room', RED, [['wheel', -1], ['wheel', 1]]], // Porta Ratumena: the runaway chariot
  mark126: ['wide', 'worn', YELLOW, [['banner', 1, 6.6]]], // Porta Esquilina, half pulled down
  mark127: ['ringed', 'worn', GREEN, [['oak', -1], ['oak', 1]]], // Porta Querquetulana, of the oaks
  mark128: ['double', 'room', RED, [['shield', 1]]], // Porta Caelimontana
  mark130: ['small', 'coping', GREY, [['horns', 0, 0, 1.5], ['plates', -1, 0], ['plates', 1, 0]]], // Porta Raudusculana, the bronzed gate
  mark131: ['wide', 'coping', GREEN, [['shrine', -1, 1.6, 1.4]]], // Porta Lavernalis, by the altar of Laverna
  mark132: ['double', 'walk', PALE, [['prow', -1], ['anchor', 1]]], // Porta Navalis, of the ships
  mark133: ['double', 'walk', YELLOW, [['leaves', -1, 0], ['leaves', 1, 0]]], // Porta Trigemina, of the three ways
  mark139: ['small', 'worn', YELLOW, [['pines', -1], ['pines', 1]]], // Porta Naevia, by the wood
}
const OFF = [] // ids that keep their old drawing, e.g. ['mark121']; all of them: Object.keys(GATES)
export const takes = (mark) => mark.id in GATES && !OFF.includes(mark.id)
function gate(o) {
  const [body, top, tint, signs] = GATES[o.id], big = body === 'wide' || body === 'ringed', D = big ? WIDE : SMALL
  const k = o.scale / D.s, h = big ? 0.85 + 0.15 * k : Math.max(1, 0.7 + 0.3 * k) // (a wider way is not that much higher: the arch lies flatter)
  const parts = [{ k: 'gate-' + body }, { k: `gate-${top}-${big ? 'wide' : 'small'}`, y: D.top }]
  const inner = Math.sin(o.yaw) * o.x + Math.cos(o.yaw) * o.z > 0 ? -1 : 1 // (its face to the middle of the city)
  for (const face of [1, -1]) for (const [piece, side, y = D.sign[1], s = D.sign[2], way] of signs) {
    if (!side && face < 0) continue
    const u = side * (way && face !== inner ? -1 : 1) * (y < 2 ? D.foot : D.sign[0])
    // (Signs keep their own shape, whatever the gate's proportions.)
    parts.push({ k: 'gate-' + piece, x: face * u, y: side ? y : D.top + 1.2, z: side ? face * (D.z1 + 0.02) : 0, yaw: face > 0 ? 0 : Math.PI, sx: s / k, sy: s / h, sz: side ? s / k : s / k })
  }
  return { id: o.id, name: o.id, mark: o.mark, x: o.x, z: o.z, yaw: o.yaw, scale: [k, h, k], parts, colours: tint, boxes: gateBoxes(D, 3), thin: true }
}
// The stubs on each side of a gate go together: one thing to draw, one to fade.
function walls(o) {
  const out = [], tint = GATES[o.id][2]
  for (const side of [-1, 1]) {
    const list = o.stubs.filter((q) => ((q.x - o.x) * Math.cos(o.yaw) - (q.z - o.z) * Math.sin(o.yaw)) * side > 0)
    if (!list.length) continue
    const x = list.reduce((a, q) => a + q.x, 0) / list.length, z = list.reduce((a, q) => a + q.z, 0) / list.length, y = elevation(x, z), parts = [], boxes = []
    let r = 0
    for (const q of list) {
      const [k, own] = q.h > 3.7 ? ['high', 4.8] : q.h > 1.9 ? ['mid', 3] : ['low', 1.3], turn = q.n % 2 ? Math.PI : 0
      parts.push({ k: 'gate-stub-' + k, x: q.x, y: elevation(q.x, q.z), z: q.z, yaw: q.yaw + turn, sx: 1, sy: q.h / own, sz: 1 })
      r = Math.max(r, Math.hypot(q.x - x, elevation(q.x, q.z) - y + q.h / 2, q.z - z) + 3)
      if (q.h > 2.2) boxes.push({ x: q.x, z: q.z, w: 2.6, d: 2.2, yaw: q.yaw, up: -1, h: q.h, thin: true })
    }
    const span = 2 * Math.max(...list.map((q) => Math.max(Math.abs(q.x - x), Math.abs(q.z - z)) + 1.7))
    out.push({ x, y: y + 1.5, z, r, small: 1.5, parts, tint, box: boxes.length ? { id: `${o.id}-wall${side > 0 ? 1 : 0}`, x, z, w: span, d: span, h: Math.max(...list.map((q) => q.h)), boxes } : null })
  }
  return out
}
export const places = (asked) => asked.flatMap((o) => [gate(o), ...walls(o)])
