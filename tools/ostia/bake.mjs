// Draws every model of Ostia (models.mjs) near and distant, works out its soft shade and lamplight, and writes them all
// to ostia-town.json, whose version goes into ostia-mesh.js. Run after any change to the models:  node tools/ostia/bake.mjs   (ONLY=houseA,tavern to time a few)
// Per corner: position (3 x int16), colour and glow (4 x uint8, square-root coded), tag and sway. See ostia-view.js.
import * as T from 'three'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { bake } from '../landmarks/kit.js'
import { bench } from './parts.mjs'
import { models } from './models.mjs'
import { shore } from '../../src/ostia/ostia.js'
import { SHADE, GLOW, SWAY, DEPTH } from '../../src/ostia/ostia-mesh.js'
const only = process.env.ONLY?.split(',')
const root = new URL('../../', import.meta.url).pathname
const byte = (v, top) => Math.max(0, Math.min(63, Math.round(Math.sqrt(Math.max(0, v) / top) * 63))) * 4 // the two low bits are spare: ostia-mesh.js puts the tag and the sway there
function pack(m, tag, sway, unit) {
  const seen = new Map(), out = [], index = []
  for (let i = 0; i < m.glow.length; i++) {
    const o = i * 3
    const v = [0, 1, 2].map((k) => Math.round(m.pos[o + k] / unit)).concat([0, 1, 2].map((k) => byte(m.col[o + k], SHADE)), byte(m.glow[i], GLOW), tag[i], sway[i])
    const key = v.join() + ',' + [0, 1, 2].map((k) => Math.round(m.normal[o + k] * 24)).join()
    if (!seen.has(key)) seen.set(key, out.length), out.push(v)
    index.push(seen.get(key))
  }
  const list = []
  for (let i = 0; i < index.length; i += 3) if (new Set(index.slice(i, i + 3)).size === 3) list.push(index[i], index[i + 1], index[i + 2])
  const order = new Map(), kept = []
  for (let i = 0; i < list.length; i++) { if (!order.has(list[i])) order.set(list[i], kept.length), kept.push(out[list[i]]); list[i] = order.get(list[i]) }
  // In an order that squeezes well on the way to the phone: x, y, z as differences (low bytes, then high), then the rest.
  const bytes = []
  for (let k = 0; k < 3; k++) { const d = kept.map((v, i) => (v[k] - (i ? kept[i - 1][k] : 0)) & 65535); for (const v of d) bytes.push(v & 255); for (const v of d) bytes.push(v >> 8) }
  for (let k = 3; k < 7; k++) for (let i = 0; i < kept.length; i++) bytes.push((kept[i][k] - (i ? kept[i - 1][k] : 0)) & 255)
  const runs = (k) => { const r = []; for (const v of kept) r.length && r.at(-1)[0] === v[k] ? r.at(-1)[1]++ : r.push([v[k], 1]); return r.length === 1 ? r[0][0] : r.flat() }
  let top = -1
  for (const i of list) { let back = top + 1 - i; if (i > top) top = i; for (; back > 127; back >>= 7) bytes.push((back & 127) | 128); bytes.push(back) }
  return { n: kept.length, i: list.length, tag: runs(7), sway: runs(8), data: Buffer.from(bytes).toString('base64') }
}
const out = {}
let tris = 0, seed = 11
for (const [id, [draw, w, d]] of Object.entries(models)) {
  seed += 6
  if (only && !only.includes(id)) continue
  let unit // one for both versions, so that one place holds either
  const parts = [true, false].map((fine) => {
    const b = bench(T, seed, fine)
    draw(b)
    const box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
    b.pos.forEach((v, i) => { box[i % 3] = Math.min(box[i % 3], v); box[3 + (i % 3)] = Math.max(box[3 + (i % 3)], v) })
    unit ??= Math.max(0.005, (Math.max(...box.map(Math.abs)) * 1.15) / 32000)
    const n = b.pos.length / 3, tag = new Uint8Array(n), sway = new Int8Array(n)
    for (const [p, q, v] of b.marks) tag.fill(v, p, q)
    for (const [p, q, v] of b.moves) for (let i = p; i < q; i++) sway[i] = v < 0 ? -1 : Math.round((v / SWAY) * 127)
    if (b.pos.some((v) => !Number.isFinite(v))) throw Error(id + ': a corner is not a number')
    const m = bake(T, b, { cell: Math.max(0.2, Math.min(0.42, Math.max(box[3] - box[0], box[5] - box[2]) / 60)), lamps: b.lamps.map((l) => l.slice(0, 4)), reach: 8 })
    return { m: pack(m, tag, sway, unit), box, lamps: b.lamps }
  })
  const r = (v) => +v.toFixed(2)
  out[id] = { ...(w && { w, d }), box: parts[0].box.map(r), u: +unit.toPrecision(7), near: parts[0].m, far: parts[1].m, lamps: parts[0].lamps.filter((l) => l[4] || l[5]).map((l) => l.map(r)) }
  tris += parts[0].m.i / 3
  console.log(id.padEnd(13), String(parts[0].m.i / 3).padStart(6), 'near', String(parts[1].m.i / 3).padStart(5), 'far', String(parts[0].m.n).padStart(6), 'corners', parts[0].box.map((v) => v.toFixed(1)).join(' '))
}
if (!only) {
  // How far the water at a point is from the shore, on a coarse grid (0 to 40 m), for its colour and its surf.
  const { x0, z0, w, h, step } = DEPTH, near = new Uint8Array(w * h)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) near[j * w + i] = Math.max(0, Math.min(255, Math.round((-shore(x0 + i * step, z0 + j * step) / 40) * 255)))
  out.depth = Buffer.from(near.map((v, i) => v - (i % w ? near[i - 1] : 0))).toString('base64')
  const body = JSON.stringify(out),
    v = createHash('sha256').update(body).digest('hex').slice(0, 10),
    text = '{"v":"' + v + '",' + body.slice(1)
  writeFileSync(root + 'ostia-town.json', text)
  const mesh = readFileSync(root + 'src/ostia/ostia-mesh.js', 'utf8')
  writeFileSync(root + 'src/ostia/ostia-mesh.js', mesh.replace(/BAKED = '\w*'/, "BAKED = '" + v + "'"))
  console.log((text.length / 1048576).toFixed(2), 'MB', tris, 'near triangles in all')
}
