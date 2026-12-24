// Loose triangles on their way into shared corners (corners.js), for the paving (paving.js): in pieces of one size, used
// again and again. They were lists that grew by themselves and were cut up afterwards: a walk through the city threw away
// gigabytes of them, faster than a phone's browser clears up.
export const SLICE = 240 // triangles in a piece
const KEPT = 128 // pieces kept for the next square, 23 KB each; what is more goes
const idle = []
const piece = () => idle.pop() || { n: 0, position: new Float32Array(SLICE * 9), uv: new Float32Array(SLICE * 6), color: new Float32Array(SLICE * 9), hasUv: false, hasColor: false }
// Whoever had a piece has copied what he needs out of it.
export const giveBack = (p) => { if (idle.length < KEPT) (p.n = 0), (p.hasUv = p.hasColor = false), idle.push(p) }
export const idlePieces = () => idle.length
const ORDER = [0, 1, 2, 0, 2, 3], NONE = new Float32Array(0)
export class Loose {
  constructor() {
    this.pieces = []
  }
  get length() { return this.pieces.length }
  // Two triangles from four corners. uvs: four pairs, or nothing; color: { r, g, b }, or nothing.
  quad(a, b, c, d, uvs, color) {
    let p = this.pieces[this.pieces.length - 1]
    if (!p || p.n === SLICE) this.pieces.push((p = piece()))
    const { position, uv, color: paint } = p
    for (let i = 0, at = p.n * 9, to = p.n * 6; i < 6; i++, at += 3, to += 2) {
      const k = ORDER[i], q = k === 0 ? a : k === 1 ? b : k === 2 ? c : d
      position[at] = q[0]
      position[at + 1] = q[1]
      position[at + 2] = q[2]
      if (uvs) (uv[to] = uvs[k][0]), (uv[to + 1] = uvs[k][1])
      if (color) (paint[at] = color.r), (paint[at + 1] = color.g), (paint[at + 2] = color.b)
    }
    if (uvs) p.hasUv = true
    if (color) p.hasColor = true
    p.n += 2
  }
  // A piece's own numbers, as long as it is full: [position, uv, color]. They are the piece's: good until it is given back.
  static of(p) {
    return [p.position.subarray(0, p.n * 9), p.hasUv ? p.uv.subarray(0, p.n * 6) : NONE, p.hasColor ? p.color.subarray(0, p.n * 9) : NONE]
  }
  // All of it in one, in arrays of its own (the smaller city, laid whole).
  whole() {
    return [0, 1, 2].map((k) => {
      const parts = this.pieces.map((p) => Loose.of(p)[k]), out = new Float32Array(parts.reduce((n, q) => n + q.length, 0))
      let at = 0
      for (const q of parts) out.set(q, at), (at += q.length)
      return out
    })
  }
}
