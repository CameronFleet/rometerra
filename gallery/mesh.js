// How a baked piece is coded (tools/bake.mjs) and read back (gallery/shell.js). No three.js here.
export const SHADE = 1.35 // the brightest colour a corner can have
export const GLOW = 2.6 // ... and lamplight
// packed: { n corners, i indices, unit, mid, tag: runs [value, count, ...] , data: base64 }
export function unpack(m) {
  const text = atob(m.data), n = m.n
  const pos = new Int16Array(n * 4), tint = new Uint8Array(n * 4), normal = new Int8Array(n * 4), tag = new Uint8Array(n)
  const index = new (n > 65535 ? Uint32Array : Uint16Array)(m.i)
  let o = 0
  for (let k = 0; k < 3; k++, o += 2 * n) for (let i = 0, v = 0; i < n; i++) pos[i * 4 + k] = v += text.charCodeAt(o + i) | (text.charCodeAt(o + n + i) << 8)
  for (let k = 0; k < 4; k++, o += n) for (let i = 0; i < n; i++) tint[i * 4 + k] = text.charCodeAt(o + i)
  for (let i = 0, top = -1; i < m.i; i++) {
    let back = 0, shift = 0, b
    do { b = text.charCodeAt(o++); back |= (b & 127) << shift; shift += 7 } while (b & 128)
    const v = top + 1 - back
    if (v > top) top = v
    index[i] = v
  }
  for (let i = 0; i < m.i; i += 3) {
    const a = index[i] * 4, b = index[i + 1] * 4, c = index[i + 2] * 4
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2]
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2]
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = 127 / (Math.hypot(x, y, z) || 1)
    for (const k of [a, b, c]) { normal[k] = Math.round(x * l); normal[k + 1] = Math.round(y * l); normal[k + 2] = Math.round(z * l) }
  }
  for (let i = 0, at = 0; i < m.tag.length; at += m.tag[i + 1], i += 2) tag.fill(m.tag[i], at, at + m.tag[i + 1])
  return { pos, tint, normal, tag, index }
}
