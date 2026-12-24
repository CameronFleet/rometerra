// The ground of a great building (great.js) as routines.js asks for it: where one can stand, to the centimetre, and how high the
// floor is there. The plan's own floor, less whatever solid part stands on it.
export function groundOf(o) {
  const SIDE = 8, rows = new Map(), key = (i, j) => i + ',' + j
  for (const b of o.boxes || []) {
    const e = Math.hypot(b[2], b[3]) / 2 + 0.3
    for (let i = Math.floor((b[0] - e) / SIDE); i <= (b[0] + e) / SIDE; i++) for (let j = Math.floor((b[1] - e) / SIDE); j <= (b[1] + e) / SIDE; j++) { const k = key(i, j); rows.has(k) ? rows.get(k).push(b) : rows.set(k, [b]) }
  }
  const floor = (u, v) => o.slope?.(u, v) ?? o.height(u, v)
  const open = (u, v) => {
    const h = floor(u, v)
    if (h === null) return false
    for (const [a, b, w, d, from, to, turn = 0] of rows.get(key(Math.floor(u / SIDE), Math.floor(v / SIDE))) || []) {
      if (from > h + 1.6 || to < h + 0.4) continue
      const x = u - a, z = v - b, c = Math.cos(turn), s = Math.sin(turn)
      if (Math.abs(x * c - z * s) < w / 2 + 0.22 && Math.abs(x * s + z * c) < d / 2 + 0.22) return false
    }
    return [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]].every(([a, b]) => { const n = floor(u + a, v + b); return n === null || Math.abs(n - h) < 0.45 })
  }
  return { open, floor, reach: Math.max(...o.plot) + Math.abs(o.mid || 0) }
}
