// Is there a level landing at both ends of every stair, as people walk it? Fails where the ground beyond the end isn't level
// (within 0.25) for 2 m, or where another stair begins on the landing (a square as deep as the stair is wide).
import * as T from './slopes.mjs'
import * as K from './city.mjs'
export const landings = (inside = () => true) => { const out = []
  for (const q of T.stairs) for (const [end, a, b, y] of [['foot', q.pts[0], q.pts.at(-1), q.foot], ['top', q.pts.at(-1), q.pts[0], q.top]]) { if (!inside(...a)) continue
    const L = Math.hypot(a[0] - b[0], a[1] - b[1]), u = [(a[0] - b[0]) / L, (a[1] - b[1]) / L], w = q.half * 2; let level = 0, other = null
    for (let s = 0.5; s <= w; s += 0.5) { const x = a[0] + u[0] * s, z = a[1] + u[1] * s, h = T.made(x, z) ?? K.surface(x, z); if (Math.abs(h - y) > 0.25) break; level = s }
    for (const o of T.stairs) if (o !== q) for (let s = 0.4; s <= w - 0.4 && !other; s += 0.4) for (let v = -q.half + 0.2; v <= q.half; v += 0.4) { const x = a[0] + u[0] * s - u[1] * v, z = a[1] + u[1] * s + u[0] * v, [d, t] = K.near(x, z, o.pts[0], o.pts.at(-1)); if (d < o.half && t > 0.002 && t < 0.998) { other = o.id; break } }
    const line = (p, r, h) => { const l = Math.hypot(r[0] - p[0], r[1] - p[1]), n = [-(r[1] - p[1]) / l, (r[0] - p[0]) / l]; return [-1, -0.5, 0, 0.5, 1].map((k) => [p[0] + n[0] * h * k, p[1] + n[1] * h * k]) } // between the end of one stair and the start of the next: at least 2 m to walk
    for (const o of T.stairs) if (o !== q && !other) for (const [p, r, h] of [[o.pts[0], o.pts.at(-1), o.foot], [o.pts.at(-1), o.pts[0], o.top]]) { if (Math.abs(h - y) > 0.3) continue; const E = line(p, r, o.half), M = line(a, b, q.half), gap = Math.min(...M.map((m) => K.near(...m, E[0], E[4])[0]), ...E.map((m) => K.near(...m, M[0], M[4])[0])); if (gap < 2 && end === 'top') other = `${o.id}, only ${gap.toFixed(1)} m on,` }
    if (level < 2 || other) out.push(`${q.id} ${end} at ${a.map(Math.round)}${level < 2 ? `, level for ${level} m` : ''}${other ? `, ${other} begins on it` : ''}`) }
  return out }
if (process.argv[1]?.endsWith('landings.mjs')) console.log(landings().join('\n') || 'all level')
