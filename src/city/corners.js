// Loose triangles in, one shape with shared corners out: what the bigger map's paving is laid with (paving.js). Nothing
// moves: a corner is shared only by triangles that have the very same place, texture place, normal and colour there, the
// last two as the bytes pack.js makes of them (all the live city's paving has had those since 22 Dec). The triangles
// keep their order, so what lies over what stays as it was. Three quarters of the paving's memory was corners said twice.
import * as T from 'three'
const WORDS = 7 // a corner: x y z, u v, normal, colour
const SLOTS = 1 << 16
const signed = (v) => (((v * 127 + 127.5) | 0) - 127) & 255
const plain = (v) => Math.min(255, (v * 255 + 0.5) | 0)
export class Corners {
  // most: corners that may come in before take()
  constructor(most) {
    this.words = new Uint32Array((most + 1) * WORDS)
    this.floats = new Float32Array(this.words.buffer)
    this.index = new Uint16Array(most)
    this.slots = new Uint16Array(SLOTS) // corner + 1; 0 none
    this.count = this.used = 0
    if (most > 65535) throw Error('corners: too many for two bytes')
  }
  // uv, color and normal may be empty.
  add({ position, uv, color, normal }) {
    const { words, floats, slots, index } = this, n = position.length / 3
    const hasUv = (this.uv = uv.length > 0), hasColor = (this.color = color.length > 0), hasNormal = (this.normal = normal.length > 0)
    if (this.used + n > index.length) throw Error('corners: no room')
    let { count, used } = this
    for (let i = 0; i < n; i++) {
      const i3 = i * 3, at = count * WORDS // (written where the next new corner goes; it stays there only if it is one)
      floats[at] = position[i3]
      floats[at + 1] = position[i3 + 1]
      floats[at + 2] = position[i3 + 2]
      floats[at + 3] = hasUv ? uv[i * 2] : 0
      floats[at + 4] = hasUv ? uv[i * 2 + 1] : 0
      // (As in pack.js, to the last bit.)
      words[at + 5] = hasNormal ? signed(normal[i3]) | (signed(normal[i3 + 1]) << 8) | (signed(normal[i3 + 2]) << 16) : 0
      words[at + 6] = hasColor ? plain(color[i3]) | (plain(color[i3 + 1]) << 8) | (plain(color[i3 + 2]) << 16) : 0
      const a = words[at], b = words[at + 1], c = words[at + 2], d = words[at + 3], e = words[at + 4], f = words[at + 5], g = words[at + 6]
      let h = Math.imul(a, 0x9e3779b1) ^ Math.imul(b, 0x85ebca6b) ^ Math.imul(c, 0xc2b2ae35) ^ Math.imul(f + g, 0x27d4eb2f)
      h = (h ^ (h >>> 15) ^ (h >>> 7)) & (SLOTS - 1)
      for (;;) {
        const seen = slots[h]
        if (!seen) {
          slots[h] = ++count
          index[used++] = count - 1
          break
        }
        const k = (seen - 1) * WORDS
        if (words[k] === a && words[k + 1] === b && words[k + 2] === c && words[k + 3] === d && words[k + 4] === e && words[k + 5] === f && words[k + 6] === g) {
          index[used++] = seen - 1
          break
        }
        h = (h + 1) & (SLOTS - 1)
      }
    }
    this.count = count
    this.used = used
  }
  // The shape so far; the next one starts empty.
  take() {
    const { count: n, used, words, floats } = this, g = new T.BufferGeometry(), position = new Float32Array(n * 3)
    for (let i = 0, a = 0, b = 0; i < n; i++, a += 3, b += WORDS) (position[a] = floats[b]), (position[a + 1] = floats[b + 1]), (position[a + 2] = floats[b + 2])
    g.setAttribute('position', new T.BufferAttribute(position, 3))
    if (this.uv) {
      const uv = new Float32Array(n * 2)
      for (let i = 0; i < n; i++) (uv[i * 2] = floats[i * WORDS + 3]), (uv[i * 2 + 1] = floats[i * WORDS + 4])
      g.setAttribute('uv', new T.BufferAttribute(uv, 2))
    }
    for (const [name, at, Bytes] of [['color', 6, Uint8Array], ['normal', 5, Int8Array]]) {
      if (!this[name]) continue
      const w = new Uint32Array(n)
      for (let i = 0; i < n; i++) w[i] = words[i * WORDS + at]
      g.setAttribute(name, new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Bytes(w.buffer), 4), 3, 0, true))
    }
    g.setIndex(new T.BufferAttribute(this.index.slice(0, used), 1))
    this.slots.fill(0)
    this.count = this.used = 0
    return g
  }
}
