// Rome from above, to scale: the game now, and as proposed, drawn from data.
//   ROOT=~/rome-game node plan/map.mjs <outdir>      writes SVGs; plan/render.mjs turns them into PNGs
// Reads the game's own files (nothing is changed there) and plan/changes.js.
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import * as C from './changes.js'
const root = resolve(process.env.ROOT || '/Users/cameronfleet/rome-game'), out = resolve(process.argv[2] || '.')
mkdirSync(out, { recursive: true })
const W = await import(root + '/world.js'), G = await import(root + '/geography.js'), V = await import(root + '/viae.js')

// ---- Heights
const at = G.at, STEP = 6
const box = { x0: -1050, x1: 1290, z0: -1080, z1: 1000 }
const smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t) }
const segd = (x, z, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - t * dx, z - az - t * dz) }
export const inPoly = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > z !== e > z && x < ((d - a) * (z - b)) / (e - b) + a) c = !c } return c }
const rings = C.hills.map((h) => ({ ...h, pts: h.ring.map(([u, v]) => at(u, v)) }))
// Which of the old round hills the new shapes replace; the rest (Pincian, Janiculum, Vatican) keep today's form.
const kept = G.hills.filter(([n]) => ['Pincius', 'Janiculum', 'Vatican'].includes(n))
export const risen = (x, z) => {
  let y = 0
  for (const h of rings) {
    const p = h.pts
    if (inPoly(p, x, z)) { y = Math.max(y, h.top); continue }
    let d = Infinity
    for (let i = 0; i < p.length; i++) d = Math.min(d, segd(x, z, p[i], p[(i + 1) % p.length]))
    if (d < h.skirt) y = Math.max(y, h.top * smooth(1 - d / h.skirt))
  }
  for (const [, hx, hz, w, d, h] of kept) y = Math.max(y, h * smooth(1 - ((x - hx) / w) ** 2 - ((z - hz) / d) ** 2))
  return y
}
// Closed contour rings (marching squares) of f above `level` inside a box.
function contours(f, b, step, levels) {
  const nx = Math.ceil((b.x1 - b.x0) / step) + 3, nz = Math.ceil((b.z1 - b.z0) / step) + 3, H = new Float32Array(nx * nz)
  for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) H[j * nx + i] = f(b.x0 + (i - 1) * step, b.z0 + (j - 1) * step)
  return levels.map((q) => {
    const L = q + 0.037 // never exactly on a stored height, so every ring closes
    const next = new Map(), key = (p) => p[0].toFixed(3) + ',' + p[1].toFixed(3)
    const e = (i, j, k, l) => { const a = H[j * nx + i], c = H[l * nx + k], t = (L - a) / (c - a); return [b.x0 + (i - 1 + t * (k - i)) * step, b.z0 + (j - 1 + t * (l - j)) * step] }
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const q = (H[j * nx + i] > L) | ((H[j * nx + i + 1] > L) << 1) | ((H[(j + 1) * nx + i + 1] > L) << 2) | ((H[(j + 1) * nx + i] > L) << 3)
      if (!q || q === 15) continue
      const T = () => e(i, j, i + 1, j), R = () => e(i + 1, j, i + 1, j + 1), B = () => e(i, j + 1, i + 1, j + 1), Lf = () => e(i, j, i, j + 1)
      const add = (p, r) => next.set(key(p), [p, r])
      // high ground kept on the right of travel
      ;({ 1: () => add(Lf(), T()), 2: () => add(T(), R()), 3: () => add(Lf(), R()), 4: () => add(R(), B()), 5: () => (add(Lf(), T()), add(R(), B())), 6: () => add(T(), B()), 7: () => add(Lf(), B()), 8: () => add(B(), Lf()), 9: () => add(B(), T()), 10: () => (add(T(), R()), add(B(), Lf())), 11: () => add(B(), R()), 12: () => add(R(), Lf()), 13: () => add(R(), T()), 14: () => add(T(), Lf()) })[q]()
    }
    const loops = []
    while (next.size) {
      let [k, [p, r]] = next.entries().next().value; const loop = [p]
      next.delete(k)
      while (r) { loop.push(r); const n = next.get(key(r)); if (!n) break; next.delete(key(r)); r = n[1] }
      if (loop.length > 5) loops.push(loop)
    }
    return { L, loops }
  })
}

// ---- Footprints. Local (u, v): u across, v towards the front, metres.
const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]]
const arc = (cx, cy, rx, ry, from, to, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = from + ((to - from) * i) / n; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)] })
const PI = Math.PI
// Each returns { mass: [roofed], court: [open ground], fine: [drawn on top as roofed] }
const shapes = {
  hall: (w, d) => ({ mass: [rect(-w / 2, w / 2, -d / 2, d / 2)] }),
  temple: (w, d) => ({ court: [rect(-w / 2, w / 2, -d / 2, d / 2)], fine: [rect(-w * 0.42, w * 0.42, -d * 0.47, d * 0.3)] }),
  twin: (w, d) => ({ court: [rect(-w / 2, w / 2, -d / 2, d / 2)], fine: [rect(-w * 0.38, w * 0.38, -d * 0.24, d * 0.24)] }),
  court: (w, d) => { const t = Math.min(w, d) * 0.16; return { mass: [rect(-w / 2, w / 2, -d / 2, d / 2)], court: [rect(-w / 2 + t, w / 2 - t, -d / 2 + t, d / 2 - t)] } },
  precinct: (w, d) => ({ mass: [rect(-w / 2, w / 2, -d / 2, d / 2)], court: [rect(-w * 0.45, w * 0.45, -d * 0.45, d * 0.45)], fine: [rect(-w * 0.13, w * 0.13, -d * 0.2, d * 0.14)] }),
  round: (w, d) => ({ mass: [arc(0, 0, w / 2, d / 2, 0, 2 * PI, 40)] }),
  ellipse: (w, d) => ({ mass: [arc(0, 0, w / 2, d / 2, 0, 2 * PI, 48)], court: [arc(0, 0, w * 0.24, d * 0.17, 0, 2 * PI, 40)] }),
  pantheon: (w, d) => ({ mass: [arc(0, -d / 2 + w / 2, w / 2, w / 2, 0, 2 * PI, 40), rect(-w * 0.3, w * 0.3, -d / 2 + w * 0.8, d / 2)] }),
  theatre: (w, d) => ({ mass: [[...arc(0, d * 0.14, w / 2, d * 0.64, PI, 2 * PI), [w / 2, d / 2], [-w / 2, d / 2]]], court: [[...arc(0, d * 0.14, w * 0.17, d * 0.2, PI, 2 * PI, 14)]] }),
  circus: (w, d) => ({ mass: [[[-w / 2, -d / 2], ...arc(w / 2 - d / 2, 0, d / 2, d / 2, -PI / 2, PI / 2, 18), [-w / 2, d / 2]]], court: [[[-w / 2 + d * 0.12, -d * 0.27], ...arc(w / 2 - d / 2, 0, d * 0.27, d * 0.27, -PI / 2, PI / 2, 16), [-w / 2 + d * 0.12, d * 0.27]]], fine: [rect(-w * 0.28, w * 0.3, -d * 0.02, d * 0.02)] }),
  stadium: (w, d) => { const s = shapes.circus(d, w), t = (p) => p.map(([u, v]) => [v, -u]); return { mass: s.mass.map(t), court: s.court.map(t) } },
  baths: (w, d) => ({ court: [rect(-w / 2, w / 2, -d / 2, d / 2)], fine: [rect(-w * 0.33, w * 0.33, -d * 0.24, d * 0.14)], edge: true }),
  gardens: (w, d) => ({ garden: [rect(-w / 2, w / 2, -d / 2, d / 2)] }),
  // The imperial forums in the axes of `block`: u north-east, v south-east.
  caesar: (w, d) => ({ mass: [rect(-w / 2, w / 2, -d / 2, d / 2)], court: [rect(-w * 0.27, w * 0.27, -d * 0.47, d * 0.38)], fine: [rect(-w * 0.18, w * 0.18, -d * 0.45, -d * 0.2)] }),
  augustus: (w, d) => ({
    mass: [rect(-w / 2, w / 2, -d * 0.32, d * 0.32), arc(w * 0.12, -d * 0.3, w * 0.16, d * 0.2, PI, 2 * PI, 16), arc(w * 0.12, d * 0.3, w * 0.16, d * 0.2, 0, PI, 16)],
    court: [rect(-w * 0.46, w * 0.46, -d * 0.2, d * 0.2)], fine: [rect(w * 0.12, w * 0.46, -d * 0.13, d * 0.13)] }),
  nerva: (w, d) => ({ mass: [rect(-w / 2, w / 2, -d / 2, d / 2)], court: [rect(-w * 0.47, w * 0.4, -d * 0.4, d * 0.4)], fine: [rect(w * 0.2, w * 0.4, -d * 0.2, d * 0.2)], horseshoe: true }),
  peace: (w, d) => ({ mass: [rect(-w / 2, w / 2, -d / 2, d / 2)], garden: [rect(-w * 0.4, w * 0.4, -d * 0.46, d * 0.26)], water: [-0.3, -0.22, -0.14, 0.14, 0.22, 0.3].map((u) => rect(u * w - 0.8, u * w + 0.8, -d * 0.36, d * 0.14)), fine: [rect(-w * 0.13, w * 0.13, d * 0.2, d * 0.47)] }),
  trajan: (w, d) => ({ mass: [rect(-w * 0.31, w * 0.31, -d / 2, d / 2), arc(-w * 0.31, -d * 0.08, w * 0.19, d * 0.3, PI / 2, 1.5 * PI, 18), arc(w * 0.31, -d * 0.08, w * 0.19, d * 0.3, -PI / 2, PI / 2, 18)], court: [rect(-w * 0.245, w * 0.245, -d * 0.47, d * 0.3), rect(-w * 0.13, w * 0.13, d * 0.37, d * 0.46)], fine: [rect(-2, 2, d * 0.05, d * 0.12)] }),
  ulpia: (w, d) => ({ mass: [[[-w * 0.36, -d / 2], [w * 0.36, -d / 2], ...arc(w * 0.36, 0, w * 0.14, d / 2, -PI / 2, PI / 2, 14), [-w * 0.36, d / 2], ...arc(-w * 0.36, 0, w * 0.14, d / 2, PI / 2, 1.5 * PI, 14)]] }),
  column: (w, d) => ({ mass: [rect(-w / 2, -w * 0.18, -d / 2, d / 2), rect(w * 0.18, w / 2, -d / 2, d / 2)], court: [rect(-w * 0.18, w * 0.18, -d / 2, d / 2)], fine: [arc(0, 0, 3, 3, 0, 2 * PI, 14)] }),
}
const today = { imperialforum: 'oldforum', court: 'court', temple: 'temple', hearth: 'round', theatre: 'theatre', colosseum: 'ellipse', castrense: 'ellipse', horti: 'gardens', circus: 'circus', smallcircus: 'stadium', stadium: 'stadium', mausoleum: 'round', hadrian: 'round', pantheon: 'pantheon', diocletian: 'baths', caracalla: 'baths', constantine: 'baths', trajan: 'baths', titus: 'baths', bath: 'hall', naumachia: 'court' }
shapes.oldforum = (w, d) => ({ mass: [rect(-w / 2, w / 2, -d / 2, d / 2)], court: [rect(-w * 0.35, w * 0.35, -d * 0.46, d * 0.47)], fine: [rect(-w * 0.2, w * 0.2, -d * 0.45, -d * 0.2)] })
const special = { theatre: 'theatre', hercules: 'round', juturna: 'court', island: 'round' }
const skip = new Set(['sacra', 'northturn', 'northtargets', 'northmuster', 'mundus', 'argent', 'northbenches', 'aventine'])
export const turn = (o, [u, v]) => { const c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0); return [o.x + u * c + v * s, o.z - u * s + v * c] }
const list = W.objects.filter((o) => !skip.has(o.kind) && (o.style || o.landmark || W.sites[o.kind]?.type === 'land')).map((o) => ({ kind: o.kind, name: W.sites[o.kind]?.name || o.landmark?.name || o.kind, x: o.x, z: o.z, w: o.width ?? o.w, d: o.depth ?? o.d, yaw: o.yaw || 0, shape: special[o.kind] || today[o.style] || 'hall' }))
for (const o of list) if (o.kind === 'theatre') Object.assign(o, { w: o.d, d: o.w, yaw: PI / 2 })
export const before = list
export const after = [...list.map((o) => (C.landmarks[o.kind] ? { ...o, ...C.landmarks[o.kind], changed: !C.landmarks[o.kind].keep } : o)), ...C.added.map((o) => ({ ...o, yaw: o.yaw || 0, changed: true }))]
const poly = (o, pts) => pts.map((p) => turn(o, p))
export const outline = (o) => { const s = shapes[o.shape](o.w, o.d); return [...(s.mass || s.court || s.garden)].map((p) => poly(o, p)) }

// ---- Roads and plots
const main = new Set(['artery', 'street', 'via'])
const streets = V.viae.map((v) => ({ key: v.key, cls: v.cls, pts: v.pts.map((p) => (Array.isArray(p) ? p : [p.x, p.z])), half: { artery: 5.8, street: 4.1, lane: 2.6, via: 5.4 }[v.cls] }))
const nextStreets = [...streets.filter((s) => !C.roads[s.key]), ...Object.entries(C.roads).map(([key, r]) => ({ key, foot: r.foot, moved: true, cls: 'street', half: r.foot ? 2 : 4.1, pts: r.pts }))]
export const houses = W.objects.filter((o) => o.kind === 'house')
const hit = (o) => { const R = Math.hypot(o.width, o.depth) / 2; return after.some((l) => l.changed && Math.hypot(l.x - o.x, l.z - o.z) < R + Math.hypot(l.w, l.d) / 2 && outline(l).some((p) => [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]].some(([a, b]) => inPoly(p, ...turn(o, [(a * o.width) / 2, (b * o.depth) / 2]))))) }
export const displaced = houses.filter(hit)
const gone = new Set(displaced)

// ---- Drawing
const INK = '#3b2a26', f1 = (n) => n.toFixed(1)
const RELIEF = ['#dfe0b4', '#d3d39c', '#c9c287', '#bfae74', '#b39863', '#a58255', '#956d49']
const nowH = contours((x, z) => G.elevation(x, z), box, STEP, [1, 4, 8, 12, 16, 20, 24]), nextH = contours(risen, box, STEP, [1, 4, 8, 12, 16, 20, 23.5].map((v) => Math.min(v, 23.4)))
const heart = { x0: -297, x1: 336, z0: -312, z1: 342 }
const nowF = contours((x, z) => G.elevation(x, z), heart, 3, [1, 4, 8, 12, 16, 20, 24]), nextF = contours(risen, heart, 3, [1, 4, 8, 12, 16, 20, 23.4])
// One map: view = game metres, px = size on paper, k = text scale
function chart({ view, x: ox, y: oy, w, title, sub, next, fine, labels, k = 1, id }) {
  const s = w / (view.x1 - view.x0), h = (view.z1 - view.z0) * s, X = (x) => f1((x - view.x0) * s), Z = (z) => f1((z - view.z0) * s)
  const d = (p, close = true) => 'M' + p.map(([x, z]) => X(x) + ' ' + Z(z)).join('L') + (close ? 'Z' : '')
  const top = 46 * k
  const o = [`<g transform="translate(${ox} ${oy + top})"><clipPath id="${id}"><rect width="${w}" height="${f1(h)}" rx="${10 * k}"/></clipPath><g clip-path="url(#${id})"><rect width="${w}" height="${f1(h)}" fill="#ece3c6"/>`]
  const P = (paths, fill, stroke = 'none', sw = 0, extra = '') => paths.length && o.push(`<path d="${paths.join('')}" fill="${fill}" stroke="${stroke}" stroke-width="${f1(sw)}" stroke-linejoin="round" ${extra}/>`)
  ;(fine ? (next ? nextF : nowF) : next ? nextH : nowH).forEach(({ loops }, i) => P(loops.map((l) => d(l)), RELIEF[i], '#7d6a48', 0.7 * k, 'fill-rule="evenodd"'))
  o.push(`<path d="${d(G.river, false)}" fill="none" stroke="#6fa9b8" stroke-width="${f1(Math.max(32 * s, 3))}" stroke-linejoin="round" stroke-linecap="round"/>`)
  const isl = G.island; o.push(`<ellipse cx="${X(isl[0])}" cy="${Z(isl[1])}" rx="${f1(36 * s)}" ry="${f1(13 * s)}" transform="rotate(24 ${X(isl[0])} ${Z(isl[1])})" fill="#e2d6b2"/>`)
  for (const b of G.decks) o.push(`<path d="${d([[b.x - (b.dx * b.length) / 2, b.z - (b.dz * b.length) / 2], [b.x + (b.dx * b.length) / 2, b.z + (b.dz * b.length) / 2]], false)}" stroke="#f3ead2" stroke-width="${f1(Math.max(9 * s, 2.4 * k))}"/>`)
  if (next) for (const q of C.squares) P([d(q.next)], '#f6e7bd', '#a5823e', 1.2 * k)
  for (const q of next ? nextStreets : streets) if (fine || main.has(q.cls)) {
    const ww = Math.max(q.half * 2 * s, (q.cls === 'artery' ? 2.6 : 1.6) * k)
    o.push(`<path d="${d(q.pts, false)}" fill="none" stroke="#fffaf0" stroke-width="${f1(ww)}" stroke-linejoin="round" ${q.foot ? `stroke-dasharray="${5 * k} ${4 * k}"` : ''}/>`)
  }
  const lots = (next ? houses.filter((q) => !gone.has(q)) : houses).map((q) => d([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => turn(q, [(a * q.width) / 2, (b * q.depth) / 2]))))
  P(lots, '#cdb597', fine ? '#a68a6a' : 'none', 0.6 * k)
  for (const line of G.walls) o.push(`<path d="${d(line, false)}" fill="none" stroke="#5b4038" stroke-width="${f1(3.4 * k)}" stroke-linejoin="round"/>`)
  o.push(`<path d="${d(G.servian, false)}" fill="none" stroke="#5b4038" stroke-width="${f1(1.5 * k)}" stroke-dasharray="${6 * k} ${4 * k}"/>`)
  for (const [x, z] of G.gates) o.push(`<rect x="${f1((x - view.x0) * s - 4 * k)}" y="${f1((z - view.z0) * s - 4 * k)}" width="${8 * k}" height="${8 * k}" fill="#f6ecd6" stroke="#5b4038" stroke-width="${1.6 * k}"/>`)
  for (const q of next ? after : before) {
    const g = shapes[q.shape](q.w, q.d), hot = next && q.changed, dark = hot ? '#b4402c' : '#8b5a4a', ln = hot ? '#6d1d12' : '#4d2f28', lw = (fine ? 1.1 : 0.7) * k
    P((g.mass || []).map((p) => d(poly(q, p))), dark, ln, lw)
    P((g.court || []).map((p) => d(poly(q, p))), hot ? '#f7e3bf' : '#eadcc0', ln, lw)
    P((g.garden || []).map((p) => d(poly(q, p))), '#a7bd78', ln, lw)
    P((g.water || []).map((p) => d(poly(q, p))), '#6fa9b8')
    P((g.fine || []).map((p) => d(poly(q, p))), dark, ln, lw * 0.8)
  }
  if (next && fine) for (const c of C.climbs) o.push(`<path d="${d(c.pts, false)}" fill="none" stroke="#1f6f6b" stroke-width="${f1(3.4 * k)}" stroke-linecap="round" stroke-linejoin="round" ${c.kind === 'steps' ? `stroke-dasharray="${2 * k} ${5 * k}"` : ''}/>`)
  for (const l of labels) {
    const [t, x, z, size = 1, col = INK, anchor = 'middle'] = l
    const fs = f1(15 * k * size)
    t.split('\n').forEach((row, i) => o.push(`<text x="${X(x)}" y="${f1((z - view.z0) * s + i * 16 * k * size)}" font-size="${fs}" text-anchor="${anchor}" fill="${col}" stroke="#fbf4e0" stroke-width="${f1(3.6 * k)}" paint-order="stroke" stroke-linejoin="round" font-weight="600">${row}</text>`))
  }
  o.push('</g>')
  // Title, north arrow, scale bar
  o.push(`<rect x="0" y="${-top}" width="${f1(w)}" height="${top}" fill="#3b2a26"/><text x="${14 * k}" y="${31 * k - top}" font-size="${23 * k}" font-weight="700" fill="#fff4dc">${title}</text><text x="${w - 14 * k}" y="${30 * k - top}" font-size="${15 * k}" text-anchor="end" fill="#f2d9a8">${sub}</text>`)
  const bar = fine ? 100 : 500, bx = 16 * k, by = h - 20 * k
  o.push(`<rect x="${bx - 8 * k}" y="${by - 26 * k}" width="${f1(bar * s + 16 * k)}" height="${38 * k}" rx="${5 * k}" fill="#fbf4e0" opacity="0.92"/><path d="M${bx} ${by}h${f1(bar * s)}" stroke="${INK}" stroke-width="${4 * k}"/><path d="M${bx} ${by}h${f1((bar * s) / 2)}" stroke="#c98f3c" stroke-width="${4 * k}"/><text x="${f1(bx + (bar * s) / 2)}" y="${by - 8 * k}" font-size="${14 * k}" text-anchor="middle" fill="${INK}" font-weight="600">${bar} m · ${Math.round(bar / 9.5)} s run</text>`)
  const nx = w - 28 * k, ny = 40 * k
  o.push(`<circle cx="${nx}" cy="${ny}" r="${22 * k}" fill="#fbf4e0" opacity="0.92"/><path d="M${nx} ${ny - 17 * k}l${7 * k} ${20 * k}l${-7 * k} ${-5 * k}l${-7 * k} ${5 * k}Z" fill="${INK}"/><text x="${nx}" y="${ny + 16 * k}" font-size="${12 * k}" font-weight="700" text-anchor="middle" fill="${INK}">N</text></g>`)
  return { svg: o.join('\n'), h: h + top }
}
const HILL = '#5f4718', FOR = '#7a1f12', RIV = '#1d5c6e', DIS = '#6b6255'
const names = (next) => [
  ['CAPITOLINE' + (next ? '\n21–23 m' : '\n9 m'), -215, -72, 0.78, HILL], ['PALATINE' + (next ? '\n24 m' : '\n12 m'), 86, 192, 0.8, HILL], ['AVENTINE' + (next ? '\n24 m' : '\n17 m'), -150, 505, 0.95, HILL], ['CAELIAN' + (next ? '\n22 m' : '\n16 m'), 510, 290, 0.95, HILL],
  ['ESQUILINE' + (next ? '\n18–23 m' : '\n15 m'), 760, -150, 0.95, HILL], ['VIMINAL' + (next ? '\n20 m' : '\n11 m'), 400, -345, 0.95, HILL], ['QUIRINAL' + (next ? '\n24 m' : '\n14 m'), 240, -500, 0.95, HILL], ['JANICULUM\n23 m', -930, -40, 0.85, HILL], ['PINCIAN\n16 m', -150, -900, 0.85, HILL],
  ['Tiber', -590, 330, 1, RIV], ['Forum', 15, 8, 0.9, FOR], ['Colosseum', 300, 160, 0.85], ['Circus Maximus', 20, 385, 0.85], ['Baths of\nCaracalla', 288, 600, 0.85], ['Baths of\nDiocletian', 459, -640, 0.85], ['Pantheon', -345, -365, 0.85], ['Theatre and Portico\nof Pompey', -520, -205, 0.8], ['Baths of Trajan', 520, -200, 0.8], ['Praetorian\nCamp', 812, -790, 0.85], ['Emporium', -500, 560, 0.8], ['Augustus’s\ntomb', -361, -780, 0.8], ['Hadrian’s\ntomb', -748, -600, 0.8], ['Stadium', -580, -345, 0.8], ['Via Appia', 640, 900, 0.85], ['Field of Mars', -330, -560, 0.75, DIS], ['Subura', 330, -215, 0.7, DIS], ['Across the Tiber', -640, 120, 0.75, DIS], ['Gardens', 760, -420, 0.7, DIS],
]
const close = (next) => [
  ['Forum Romanum', 5, -12, 1, FOR], ['Trajan', ...(next ? [-22, -160] : [-10, -152]), 1, FOR], ['Augustus', ...(next ? [44, -122] : [47, -108]), 1, FOR], ['Caesar', ...(next ? [-22, -100] : [-14, -88]), 1, FOR], ['Nerva', ...(next ? [76, -94] : [64, -80]), 0.9, FOR], ['Peace', ...(next ? [100, -58] : [104, -45]), 1, FOR],
  ['Forum\nBoarium', -132, next ? 163 : 160, 0.95, FOR], ['Forum\nHolitorium', next ? -172 : -196, 72, 0.9, FOR], ['Jupiter', -124, -14, 0.95], ['Arx', -66, -118, 0.85, HILL], ['CAPITOLINE', -150, next ? -72 : -78, 0.95, HILL], [next ? '21–23 m' : '9 m', -150, next ? -56 : -62, 0.85, HILL], ['PALATINE', 84, 178, 1.1, HILL], [next ? '24 m' : '12 m', 84, 196, 0.9, HILL], ['Circus Maximus', 40, 322, 1], ['Colosseum', 276, 104, 1], ['Venus and\nRoma', 170, 64, 0.85], ['Tiber', -252, 170, 1, RIV], ['Theatre of\nMarcellus', -240, 18, 0.85], ['Tabularium', -90, -46, 0.75], ['Julia', next ? -30 : -19, 28, 0.8], ['Aemilia', next ? 38 : 40, -46, 0.75], ['Subura', 190, -112, 0.95, DIS], ['Velabrum', -62, 92, 0.8, DIS], ['Sacred Way', 100, next ? -14 : -18, 0.7, DIS],
  ...(next ? [['Ulpia', -48, -186, 0.85]] : []),
]
const cityView = { x0: -1050, x1: 1270, z0: -1050, z1: 960 }, heartView = { x0: -285, x1: 325, z0: -300, z1: 330 }
const TIMES = [['Jupiter’s temple', 130], ['Forum of Augustus', 208], ['Colosseum', 425], ['Circus Maximus', 565], ['Pantheon', 620], ['Baths of Caracalla', 1027], ['Baths of Diocletian', 1031]]
export const RUN = 9.5, WALK = 4.56
function legend(x, y, w, k) {
  const o = [`<g transform="translate(${x} ${y})">`], it = [['#b4402c', 'size or place changes'], ['#8b5a4a', 'stays as it is'], ['#cdb597', 'street plots'], ['#c9c287', 'high ground, 4 m steps'], ['#1f6f6b', 'ways up'], ['#5b4038', 'city walls (dashed: the old wall)'], ['#f6ecd6', 'gates']]
  let cx = 0, cy = 0
  for (const [c, t] of it) { const ww = (34 + t.length * 9.2) * k; if (cx + ww > w) (cx = 0), (cy += 28 * k); o.push(`<rect x="${cx}" y="${cy}" width="${18 * k}" height="${18 * k}" rx="3" fill="${c}" stroke="${INK}" stroke-width="1"/><text x="${cx + 25 * k}" y="${cy + 15 * k}" font-size="${16 * k}" fill="${INK}">${t}</text>`); cx += ww }
  return { svg: o.join('') + '</g>', h: cy + 26 * k }
}
const SAY = 'The hills rise to about 24 m, the forums grow and join up, and the squares get edges. The city itself stays this size, and nearly every street plot stays put.'
function times(x, y, w, k, cols) {
  const o = [`<g transform="translate(${x} ${y})"><text x="0" y="${18 * k}" font-size="${18 * k}" font-weight="700" fill="${INK}">From the Forum, on foot today: running / walking</text>`]
  TIMES.forEach(([t, m], i) => { const c = i % cols, r = Math.floor(i / cols); o.push(`<text x="${(c * w) / cols}" y="${(48 + r * 26) * k}" font-size="${16 * k}" fill="${INK}">${t}: <tspan font-weight="700">${mmss(m / RUN)}</tspan> / ${mmss(m / WALK)}</text>`) })
  return { svg: o.join('') + '</g>', h: (48 + Math.ceil(TIMES.length / cols) * 26) * k }
}
const mmss = (s) => (s < 60 ? Math.round(s) + ' s' : Math.floor(s / 60) + ' min ' + Math.round(s % 60) + ' s')
const page = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${Math.round(h)}" viewBox="0 0 ${w} ${Math.round(h)}" font-family="Avenir Next, Avenir, Helvetica, Arial, sans-serif"><rect width="100%" height="100%" fill="#fbf4e0"/>${body}</svg>`
function sheet(name, view, labels, fine) {
  { // side by side
    const w = 1240, k = 1.25, g = 24, a = chart({ view, x: g, y: g, w, title: 'Now', sub: fine ? 'the heart of the city' : 'all Rome in the game', labels: labels(false), fine, k, id: 'a' + name }), b = chart({ view, x: 2 * g + w, y: g, w, title: 'Proposed', sub: 'rough draft', next: true, labels: labels(true), fine, k, id: 'b' + name })
    const L = legend(g, a.h + 2 * g, w * 2, k), T = times(g, a.h + 2 * g + L.h + 8, w * 2, k, 4)
    writeFileSync(`${out}/${name}.svg`, page(2 * w + 3 * g, a.h + 4 * g + L.h + T.h, a.svg + b.svg + L.svg + T.svg))
  }
  { // stacked, for a phone
    const w = 1140, k = 1.75, g = 15, a = chart({ view, x: g, y: g, w, title: 'Now', sub: '', labels: labels(false), fine, k, id: 'c' + name }), b = chart({ view, x: g, y: 2 * g + a.h, w, title: 'Proposed', sub: 'rough draft', next: true, labels: labels(true), fine, k, id: 'd' + name })
    const y = 4 * g + 2 * a.h, L = legend(g, y, w, k), T = times(g, y + L.h + 14, w, k, 1)
    writeFileSync(`${out}/${name}-phone.svg`, page(w + 2 * g, y + L.h + T.h + 3 * g, a.svg + b.svg + L.svg + T.svg))
  }
}
if (process.argv[1].endsWith('map.mjs')) {
  sheet('rome', cityView, names, false)
  sheet('heart', heartView, close, true)
  // What the draft disturbs
  console.log('plots today', houses.length, 'under a changed building', displaced.length)
  const S = []
  for (const l of after.filter((q) => q.changed)) for (const m of after) if (l !== m && outline(l).some((p) => outline(m).some((q) => p.some((c) => inPoly(q, ...c)) || q.some((c) => inPoly(p, ...c))))) S.push([l.kind, m.kind].sort().join(' x '))
  console.log('buildings that touch or overlap:', [...new Set(S)].join(', '))
  const R = []
  for (const q of nextStreets) for (let i = 1; i < q.pts.length; i++) { const [a, b] = [q.pts[i - 1], q.pts[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2); for (let t = 0; t <= n; t++) { const x = a[0] + ((b[0] - a[0]) * t) / n, z = a[1] + ((b[1] - a[1]) * t) / n; if (q.foot) continue; for (const l of after) if (l.changed && outline(l).some((p) => inPoly(p, x, z))) R.push(q.key + ' > ' + l.kind) } }
  console.log('roads under changed buildings:', [...new Set(R)].join(', '))
  const reg = await import(root + '/registry.js'); await import(root + '/quest-places.js')
  const spots = [...Object.values(W.sites).filter((p) => p.type !== 'land').map((p) => ['person or thing ' + p.id, p.x, p.z]), ...Object.values(reg.places).map((p) => ['quest place ' + p.id, p.x, p.z]), ...(await import(root + '/clearings.js')).clearings.map((c) => ['clearing', c[0], c[1]]), ...W.zones.map((z) => ['fight ' + z.name, z.x, z.z])]
  const solid = after.filter((l) => l.changed)
  for (const [n, x, z] of spots) { const l = solid.find((l) => outline(l).some((p) => inPoly(p, x, z))); if (l) console.log('  inside', l.kind, ':', n, Math.round(x), Math.round(z)) }
}
