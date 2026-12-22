// Builds one building's pieces and writes gallery/data/<id>.js.   node tools/bake.mjs <id> [piece ...]
// With piece names, only those are built again; the rest are kept from the last bake. No names: everything.
import * as T from 'three'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { bake } from '../kit/kit.js'
import { bench } from '../kit/parts.js'
import { SHADE, GLOW } from '../kit/mesh.js'
import { borrow } from './borrow.mjs'
const [id, ...only] = process.argv.slice(2)
const root = new URL('../', import.meta.url).pathname
const { default: model } = await import(root + `models/${id}.js`)
const LEVELS = { near: 2, mid: 1, far: 0 }
function pack(m, tags) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
  for (let i = 0; i < m.pos.length; i++) (lo[i % 3] = Math.min(lo[i % 3], m.pos[i])), (hi[i % 3] = Math.max(hi[i % 3], m.pos[i]))
  const mid = lo.map((v, k) => (v + hi[k]) / 2), unit = Math.max(...lo.map((v, k) => (hi[k] - v) / 2)) / 32767
  const seen = new Map(), out = [], index = [], byte = (v, top) => Math.max(0, Math.min(255, Math.round(Math.sqrt(Math.max(0, v) / top) * 255)))
  for (let i = 0; i < m.glow.length; i++) {
    const o = i * 3
    const v = [0, 1, 2].map((k) => Math.round((m.pos[o + k] - mid[k]) / unit)).concat(byte(m.col[o], SHADE), byte(m.col[o + 1], SHADE), byte(m.col[o + 2], SHADE), byte(m.glow[i], GLOW), tags[i])
    const key = v.join() + ',' + [0, 1, 2].map((k) => Math.round(m.normal[o + k] * 60)).join()
    if (!seen.has(key)) seen.set(key, out.length), out.push(v)
    index.push(seen.get(key))
  }
  const list = []
  for (let i = 0; i < index.length; i += 3) if (index[i] !== index[i + 1] && index[i + 1] !== index[i + 2] && index[i] !== index[i + 2]) list.push(index[i], index[i + 1], index[i + 2])
  const order = new Map(), kept = []
  for (let i = 0; i < list.length; i++) { if (!order.has(list[i])) order.set(list[i], kept.length), kept.push(out[list[i]]); list[i] = order.get(list[i]) }
  const n = kept.length, bytes = []
  for (let k = 0; k < 3; k++) { const d = kept.map((v, i) => (v[k] - (i ? kept[i - 1][k] : 0)) & 65535); for (const v of d) bytes.push(v & 255); for (const v of d) bytes.push(v >> 8) }
  for (let k = 3; k < 7; k++) for (const v of kept) bytes.push(v[k])
  let top = -1
  for (const i of list) { let back = top + 1 - i; if (i > top) top = i; for (; back > 127; back >>= 7) bytes.push((back & 127) | 128); bytes.push(back) }
  const tag = []
  for (const v of kept) tag.length && tag.at(-2) === v[7] ? tag[tag.length - 1]++ : tag.push(v[7], 1)
  return { n, i: list.length, unit: +unit.toPrecision(9), mid: mid.map((v) => +v.toFixed(6)), low: lo.map((v) => +v.toFixed(3)), high: hi.map((v) => +v.toFixed(3)), tag, data: Buffer.from(bytes).toString('base64'), held: n * 16 + list.length * (n > 65535 ? 4 : 2) }
}
const file = root + `gallery/data/${id}.js`
const old = existsSync(file) && only.length ? (await import(file)).default : null
const made = {}
let held = 0
for (const [name, piece] of Object.entries(model.pieces)) {
  if (only.length && !only.includes(name) && old?.pieces[name]) { made[name] = old.pieces[name]; continue }
  const versions = {}
  let near = null, lamps = [], seed = 7
  for (const ch of id + name) seed = (seed * 31 + ch.charCodeAt(0)) % 9973
  for (const v of piece.versions || ['near', 'mid', 'far']) {
    const b = bench(T, seed, LEVELS[v] === 2)
    b.level = LEVELS[v]
    piece.draw(b)
    if (!b.pos.length) throw Error(`${name} ${v}: nothing was drawn`)
    if (b.pos.some((q) => !Number.isFinite(q))) throw Error(`${name} ${v}: a corner is not a number`)
    const box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
    b.pos.forEach((q, i) => { box[i % 3] = Math.min(box[i % 3], q); box[3 + (i % 3)] = Math.max(box[3 + (i % 3)], q) })
    const size = [0, 1, 2].map((k) => box[3 + k] - box[k])
    // The soft-shade grid: as fine as 30 million cells allow.
    const cell = Math.max(piece.cell || Math.max(0.2, Math.min(0.42, Math.max(size[0], size[2]) / 60)), Math.cbrt(((size[0] + 6) * (size[1] + 6) * (size[2] + 6)) / 3e7))
    let m = bake(T, b, { cell, lamps: b.lamps.map((l) => l.slice(0, 4)), reach: piece.reach || 8, ground: piece.ground ?? 0.7, strength: piece.strength || 1 })
    if (v === 'near') near = m, lamps = b.lamps
    else if (piece.borrow && near) m = borrow(m, near, piece.borrow === true ? 0.6 : piece.borrow)
    const tags = new Uint8Array(b.pos.length / 3)
    for (const [p, q, t] of b.marks) tags.fill(t, p, q)
    versions[v] = pack(m, tags)
    held += versions[v].held
    console.log(`${id} ${name}`.padEnd(22), v.padEnd(5), String(versions[v].i / 3).padStart(7), 'triangles', String(versions[v].n).padStart(7), 'corners', (versions[v].held / 1048576).toFixed(2).padStart(6), 'MB held', (versions[v].data.length / 1048576).toFixed(2).padStart(6), 'MB sent   box', box.map((q) => q.toFixed(1)).join(' '))
  }
  made[name] = { ...versions, lamps: lamps.filter((l) => l[4]).map((l) => l.slice(0, 5).map((q) => +q.toFixed(3))) }
}
const { pieces, ...about } = model
const say = Object.fromEntries(Object.entries(pieces).map(([k, { draw, ...rest }]) => [k, rest]))
writeFileSync(file, '// Made by tools/bake.mjs. Do not edit.\nexport default ' + JSON.stringify({ about: { ...about, say }, pieces: made }) + '\n')
console.log('wrote', file, (readFileSync(file).length / 1048576).toFixed(2), 'MB', 'held', (held / 1048576).toFixed(1), 'MB')
