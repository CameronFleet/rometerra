// Rome from above, to scale: the game now, and as proposed, drawn from data.
//   ROOT=~/rome-game node plan/map.mjs <outdir>      writes SVGs; plan/render.mjs turns them into PNGs
// The data comes from plan/city.mjs, which reads the game's own files (nothing is changed there) and plan/changes.js.
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import * as C from './changes.js'
import * as K from './city.mjs'
const { G, inPoly, turn } = K, S = C.SCALE
const out = resolve(process.argv[2] || '.')
mkdirSync(out, { recursive: true })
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
shapes.oldforum = (w, d) => ({ mass: [rect(-w / 2, w / 2, -d / 2, d / 2)], court: [rect(-w * 0.35, w * 0.35, -d * 0.46, d * 0.47)], fine: [rect(-w * 0.2, w * 0.2, -d * 0.45, -d * 0.2)] })
shapes.house = (w, d) => ({ mass: [rect(-w / 2, w / 2, -d / 2, d / 2)], court: [rect(-w * 0.12, w * 0.12, d * 0.12, d * 0.3)], garden: [rect(-w * 0.3, w * 0.3, -d * 0.4, -d * 0.04)] })
const poly = (o, pts) => pts.map((p) => turn(o, p))
export const outline = (o) => { const s = shapes[o.shape](o.w, o.d); return [...(s.mass || s.court || s.garden)].map((p) => poly(o, p)) }
const now = { next: false, lands: K.lands, streets: K.streets, plots: K.houses.map((o) => ({ ...o, w: o.width, d: o.depth })), height: (x, z) => G.elevation(x, z), river: G.river, island: G.island, walls: G.walls, servian: G.servian, gates: G.gates, decks: G.decks, k: 1 }
const next = { next: true, lands: K.nextLands, streets: K.nextStreets, plots: K.plots, yards: K.greens, lanes: K.backLanes, height: K.height, ...K.water, squares: K.squares, reserved: K.reserved, climbs: K.climbs, ring: K.ring, crossroads: K.crossroads, k: S }

// ---- Drawing
const INK = '#3b2a26', f1 = (n) => n.toFixed(1), main = new Set(['artery', 'street', 'via'])
const RELIEF = ['#e3e2bd', '#d9d6a6', '#cfc88e', '#c4b67b', '#b8a26a', '#ab8d5e', '#9c7751'], LEVELS = [1, 5, 10, 15, 20, 24, 27.5]
const POOR = '#c9a27c', RICH = '#b9785a'
// One map: view = metres, w = its width on paper, k = text scale
export function chart({ city, view, x: ox, y: oy, w, title, sub, labels, fine, k = 1, id, step }) {
  const s = w / (view.x1 - view.x0), h = (view.z1 - view.z0) * s, X = (x) => f1((x - view.x0) * s), Z = (z) => f1((z - view.z0) * s)
  const d = (p, close = true) => 'M' + p.map(([x, z]) => X(x) + ' ' + Z(z)).join('L') + (close ? 'Z' : '')
  const top = 46 * k, seen = (x, z, r = 0) => x > view.x0 - r && x < view.x1 + r && z > view.z0 - r && z < view.z1 + r
  const o = [`<g transform="translate(${ox} ${oy + top})"><clipPath id="${id}"><rect width="${w}" height="${f1(h)}" rx="${10 * k}"/></clipPath><g clip-path="url(#${id})"><rect width="${w}" height="${f1(h)}" fill="#ece3c6"/>`]
  const P = (paths, fill, stroke = 'none', sw = 0, extra = '') => paths.length && o.push(`<path d="${paths.join('')}" fill="${fill}" stroke="${stroke}" stroke-width="${f1(sw)}" stroke-linejoin="round" ${extra}/>`)
  contours(city.height, view, step || (fine ? 3 : 7), LEVELS).forEach(({ loops }, i) => P(loops.map((l) => d(l)), RELIEF[i], '#8a7650', 0.5 * k, 'fill-rule="evenodd"'))
  o.push(`<path d="${d(city.river, false)}" fill="none" stroke="#6fa9b8" stroke-width="${f1(Math.max(32 * city.k * s, 3))}" stroke-linejoin="round" stroke-linecap="round"/>`)
  const isl = city.island; o.push(`<ellipse cx="${X(isl[0])}" cy="${Z(isl[1])}" rx="${f1(36 * city.k * s)}" ry="${f1(13 * city.k * s)}" transform="rotate(24 ${X(isl[0])} ${Z(isl[1])})" fill="#e2d6b2"/>`)
  for (const b of city.decks) o.push(`<path d="${d([[b.x - (b.dx * b.length) / 2, b.z - (b.dz * b.length) / 2], [b.x + (b.dx * b.length) / 2, b.z + (b.dz * b.length) / 2]], false)}" stroke="#f3ead2" stroke-width="${f1(Math.max(9 * s, 2.4 * k))}"/>`)
  for (const q of city.squares || []) P([d(q.next)], '#f6e7bd', '#a5823e', 1.2 * k)
  for (const q of city.reserved || []) P([d(q.pts)], '#d9c9e0', '#7a5a86', 1.4 * k, `stroke-dasharray="${5 * k} ${3 * k}"`)
  for (const q of city.streets) if (fine || main.has(q.cls)) {
    const ww = Math.max(q.half * 2 * s, (q.cls === 'artery' ? 2.2 : 1.3) * k)
    o.push(`<path d="${d(q.pts, false)}" fill="none" stroke="#fffaf0" stroke-width="${f1(ww)}" stroke-linejoin="round" ${q.foot ? `stroke-dasharray="${5 * k} ${4 * k}"` : ''}/>`)
  }
  if (fine) for (const q of city.lanes || []) o.push(`<path d="${d(q.pts, false)}" fill="none" stroke="#f7efdc" stroke-width="${f1(4 * s)}"/>`)
  const lot = (q) => d([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => turn(q, [(a * q.w) / 2, (b * q.d) / 2])))
  const shown = city.plots.filter((q) => seen(q.x, q.z, 20))
  P(shown.filter((q) => !['domus', 'garden'].includes(q.type)).map(lot), POOR, fine ? '#7d5a3c' : 'none', 0.6 * k)
  P(shown.filter((q) => ['domus', 'garden'].includes(q.type)).map(lot), RICH, fine ? '#6b3a26' : 'none', 0.6 * k)
  if (fine) P((city.yards || []).filter((q) => seen(q.x, q.z)).map(lot), '#b4bf82', '#8d9a5c', 0.5 * k)
  if (city.ring) { const R = (f) => city.ring.filter((q) => f(q) && seen(q.x, q.z, 40)).map(lot); P(R((q) => q.kind === 'garden'), '#c3cb93', '#97a266', 0.6 * k); P(R((q) => q.kind === 'villa'), RICH, '#6b3a26', 0.5 * k); P(R((q) => q.kind === 'tomb'), '#8b8378', '#5b544b', 0.8 * k) }
  if (fine) for (const q of city.crossroads || []) if (seen(q.x, q.z)) o.push(`<circle cx="${X(q.x)}" cy="${Z(q.z)}" r="${f1(4.5 * k)}" fill="${q.thing === 'shrine' ? '#e2b23a' : '#6fa9b8'}" stroke="${INK}" stroke-width="${f1(1.2 * k)}"/>`)
  for (const line of city.walls) o.push(`<path d="${d(line, false)}" fill="none" stroke="#5b4038" stroke-width="${f1(3 * k)}" stroke-linejoin="round"/>`)
  o.push(`<path d="${d(city.servian, false)}" fill="none" stroke="#5b4038" stroke-width="${f1(1.4 * k)}" stroke-dasharray="${6 * k} ${4 * k}"/>`)
  for (const [x, z] of city.gates) o.push(`<rect x="${f1((x - view.x0) * s - 3.5 * k)}" y="${f1((z - view.z0) * s - 3.5 * k)}" width="${7 * k}" height="${7 * k}" fill="#f6ecd6" stroke="#5b4038" stroke-width="${1.6 * k}"/>`)
  for (const q of city.lands) if (seen(q.x, q.z, 200)) {
    const g = shapes[q.shape](q.w, q.d), hot = city.next && q.changed, dark = hot ? '#a83a28' : '#7d4f42', ln = hot ? '#5d180f' : '#432822', lw = (fine ? 1.1 : 0.6) * k, dash = hot && q.basis === 'rough' ? `stroke-dasharray="${3 * k} ${2 * k}"` : ''
    P((g.mass || []).map((p) => d(poly(q, p))), dark, ln, lw, dash)
    P((g.court || []).map((p) => d(poly(q, p))), hot ? '#f7e3bf' : '#eadcc0', ln, lw)
    P((g.garden || []).map((p) => d(poly(q, p))), '#a7bd78', ln, lw)
    P((g.water || []).map((p) => d(poly(q, p))), '#6fa9b8')
    P((g.fine || []).map((p) => d(poly(q, p))), dark, ln, lw * 0.8)
  }
  if (fine) for (const c of city.climbs || []) o.push(`<path d="${d(c.pts, false)}" fill="none" stroke="#1f6f6b" stroke-width="${f1(3.2 * k)}" stroke-linecap="round" stroke-linejoin="round" ${c.kind === 'steps' ? `stroke-dasharray="${2 * k} ${5 * k}"` : ''}/>`)
  for (const [t, x, z, size = 1, col = INK, anchor = 'middle'] of labels) {
    const fs = 15 * k * size
    t.split('\n').forEach((row, i) => o.push(`<text x="${X(x)}" y="${f1((z - view.z0) * s + i * 16 * k * size)}" font-size="${f1(fs)}" text-anchor="${anchor}" fill="${col}" stroke="#fbf4e0" stroke-width="${f1(3.8 * k)}" paint-order="stroke" stroke-linejoin="round" font-weight="600">${row}</text>`))
  }
  o.push('</g>')
  o.push(`<rect x="0" y="${-top}" width="${f1(w)}" height="${top}" fill="#3b2a26"/><text x="${14 * k}" y="${31 * k - top}" font-size="${23 * k}" font-weight="700" fill="#fff4dc">${title}</text><text x="${w - 14 * k}" y="${30 * k - top}" font-size="${15 * k}" text-anchor="end" fill="#f2d9a8">${sub}</text>`)
  const bar = fine ? 100 : 500, bx = 16 * k, by = h - 18 * k
  o.push(`<rect x="${bx - 8 * k}" y="${by - 24 * k}" width="${f1(Math.max(bar * s, 96 * k) + 16 * k)}" height="${35 * k}" rx="${5 * k}" fill="#fbf4e0" opacity="0.92"/><path d="M${bx} ${by}h${f1(bar * s)}" stroke="${INK}" stroke-width="${4 * k}"/><text x="${bx}" y="${by - 8 * k}" font-size="${13 * k}" fill="${INK}" font-weight="600">${bar} m, ${Math.round(bar / 9.5)} s run</text>`)
  const nx = w - 24 * k, ny = 30 * k
  o.push(`<circle cx="${nx}" cy="${ny}" r="${18 * k}" fill="#fbf4e0" opacity="0.92"/><path d="M${nx} ${ny - 14 * k}l${6 * k} ${17 * k}l${-6 * k} ${-4 * k}l${-6 * k} ${4 * k}Z" fill="${INK}"/><text x="${nx}" y="${ny + 14 * k}" font-size="${10 * k}" font-weight="700" text-anchor="middle" fill="${INK}">N</text></g>`)
  return { svg: o.join('\n'), h: h + top }
}
const HILL = '#5f4718', FOR = '#7a1f12', RIV = '#1d5c6e', DIS = '#5d5448'
// Labels are placed in today's metres; on the new map they move with the city.
const names = (n) => [
  ['CAPITOLINE' + (n ? '\n28 m' : '\n9 m'), -225, -78, 0.74, HILL], ['PALATINE' + (n ? '\n30 m' : '\n12 m'), 92, 190, 0.74, HILL], ['AVENTINE' + (n ? '\n30 m' : '\n17 m'), -140, 505, 0.85, HILL], ['CAELIAN' + (n ? '\n28 m' : '\n16 m'), 530, 280, 0.85, HILL],
  ['ESQUILINE' + (n ? '\n30 m' : '\n15 m'), 770, -130, 0.85, HILL], ['VIMINAL' + (n ? '\n25 m' : '\n11 m'), 420, -375, 0.85, HILL], ['QUIRINAL' + (n ? '\n30 m' : '\n14 m'), 230, -500, 0.85, HILL], ['JANICULUM' + (n ? '\n29 m' : '\n23 m'), -905, -60, 0.78, HILL], ['PINCIAN' + (n ? '\n20 m' : '\n16 m'), -150, -900, 0.78, HILL],
  ['Tiber', -590, 330, 0.95, RIV], ['Forum', 15, 8, 0.85, FOR], ['Colosseum', 305, 172, 0.78], ['Circus Maximus', 30, 392, 0.78], ['Baths of\nCaracalla', 288, 600, 0.78], ['Baths of\nDiocletian', 459, -650, 0.78], ['Pantheon', -345, -378, 0.78], ['Pompey', -455, -212, 0.78], ['Baths of\nTrajan', 560, -110, 0.72], ['Praetorian\nCamp', 812, -790, 0.78], ['Emporium', -500, 560, 0.75], ['Augustus’s\ntomb', -361, -790, 0.72], ['Hadrian’s\ntomb', -748, -610, 0.72], ['Stadium', -585, -345, 0.72], ['Via Appia', 640, 900, 0.78], ['Field of Mars', -330, -560, 0.72, DIS], ['Subura', 262, -190, 0.72, DIS], ['Across the Tiber', -640, 120, 0.72, DIS],
]
const close = (n) => [
  ['Forum Romanum', 5, -12, 1, FOR], ['Trajan', ...(n ? [-22, -158] : [-10, -152]), 1, FOR], ['Augustus', ...(n ? [42, -122] : [47, -108]), 1, FOR], ['Caesar', ...(n ? [-20, -96] : [-14, -88]), 0.95, FOR], ['Nerva', ...(n ? [72, -92] : [64, -80]), 0.9, FOR], ['Peace', ...(n ? [98, -58] : [104, -45]), 1, FOR],
  ['Forum\nBoarium', -132, n ? 163 : 160, 0.9, FOR], ['Forum\nHolitorium', n ? -172 : -196, 72, 0.85, FOR], ['Jupiter', -124, -14, 0.95], ['Arx', n ? -88 : -66, n ? -124 : -118, 0.85, HILL], ['CAPITOLINE', n ? -170 : -150, n ? -84 : -78, 0.9, HILL], [n ? '26 to 28 m' : '9 m', n ? -170 : -150, n ? -70 : -62, 0.8, HILL], ['PALATINE', 84, n ? 184 : 178, 1.05, HILL], [n ? '30 m' : '12 m', 84, n ? 199 : 196, 0.85, HILL], ['Circus Maximus', 40, 322, 0.95], ['Colosseum', 276, 104, 1], ['Venus and\nRoma', 164, 66, 0.8], ['Tiber', -252, 170, 1, RIV], ['Theatre of\nMarcellus', -240, 18, 0.8], ['Tabularium', ...(n ? [-80, -60] : [-90, -46]), 0.75], ['Julia', n ? -30 : -19, 28, 0.8], ['Aemilia', n ? 38 : 40, -46, 0.75], ['Subura', 200, -118, 0.95, DIS], ['Velabrum', -62, 92, 0.8, DIS],
  ...(n ? [['Ulpia', -48, -186, 0.85], ['grand houses', 62, 128, 0.85, '#5a3a68'], ['palace', 108, 222, 0.85]] : [['palace', 84, 214, 0.85]]),
]
const hillside = (n) => [['Temple of Diana', n ? -70 : -91, 440, 0.95], ['Circus Maximus', -40, 330, 1], ['Clivus Publicius', -140, 318, 0.85, DIS], ['Tiber', -350, 400, 1, RIV], ['to the docks', -330, n ? 610 : 610, 0.8, DIS], ['AVENTINE ' + (n ? '30 m' : '17 m'), -140, n ? 574 : 548, 1, HILL], ...(n ? [['Vicus Armilustri', -212, 528, 0.85, DIS], ['Juno Regina', -222, 456, 0.85], ['Minerva', -118, 506, 0.85], ['Armilustrium', -152, 430, 0.8, FOR]] : [])]
const valley = () => [['Subura', 190, -165, 1.1, FOR], ['Argiletum', 150, -115, 0.85, DIS], ['Peace', 100, -58, 0.9, FOR], ['Vicus Patricius', 330, -250, 0.85, DIS], ['Baths of Titus', 380, -60, 0.85]]
const move = (l, k) => l.map(([t, x, z, ...r]) => [t, x * k, z * k, ...r])
const wide = (v, k) => ({ x0: v.x0 * k, x1: v.x1 * k, z0: v.z0 * k, z1: v.z1 * k })
const views = { rome: { x0: -1090, x1: 1270, z0: -1050, z1: 960 }, heart: { x0: -285, x1: 325, z0: -300, z1: 330 }, aventine: { x0: -370, x1: 60, z0: 262, z1: 692 }, subura: { x0: 60, x1: 430, z0: -350, z1: 0 } }
export const RUN = 9.5, WALK = 4.56
const TIMES = [['Jupiter’s temple', 130], ['Forum of Augustus', 208], ['Colosseum', 425], ['Circus Maximus', 565], ['Pantheon', 620], ['Baths of Caracalla', 1027]]
const mmss = (s) => { s = Math.round(s); return s < 60 ? s + ' s' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') }
function legend(x, y, w, k, fine) {
  const o = [`<g transform="translate(${x} ${y})">`], it = [['#a83a28', 'changes more than the city does'], ['#7d4f42', 'grows with the city'], [POOR, 'houses and shops'], [RICH, 'courtyard houses'], ...(fine ? [['#b4bf82', 'yards and gardens'], ['#e2b23a', 'crossroads shrine'], ['#6fa9b8', 'fountain']] : [['#c3cb93', 'market gardens'], ['#8b8378', 'tombs']]), ['#b8a26a', 'high ground'], ...(fine !== 'plain' ? [['#d9c9e0', 'kept for the grand houses']] : []), ...(fine === 'plain' ? [] : fine ? [['#1f6f6b', 'new ways up (dotted: steps)']] : [['#5b4038', 'city walls (dashed: the old wall)']])]
  let cx = 0, cy = 0
  for (const [c, t] of it) { const ww = (40 + t.length * 8.6) * k; if (cx + ww > w) (cx = 0), (cy += 27 * k); o.push(`<rect x="${cx}" y="${cy}" width="${17 * k}" height="${17 * k}" rx="3" fill="${c}" stroke="${INK}" stroke-width="1"/><text x="${cx + 24 * k}" y="${cy + 14 * k}" font-size="${15 * k}" fill="${INK}">${t}</text>`); cx += ww }
  return { svg: o.join('') + '</g>', h: cy + 27 * k }
}
function times(x, y, w, k, cols) {
  const o = [`<g transform="translate(${x} ${y})"><text x="0" y="${17 * k}" font-size="${17 * k}" font-weight="700" fill="${INK}">Running from the Forum: now, then in the bigger city</text>`]
  TIMES.forEach(([t, m], i) => o.push(`<text x="${((i % cols) * w) / cols}" y="${(44 + Math.floor(i / cols) * 25) * k}" font-size="${15 * k}" fill="${INK}">${t}: ${mmss(m / RUN)}, then <tspan font-weight="700">${mmss((m * S) / RUN)}</tspan></text>`))
  return { svg: o.join('') + '</g>', h: (44 + Math.ceil(TIMES.length / cols) * 25) * k }
}
const page = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${Math.round(h)}" viewBox="0 0 ${w} ${Math.round(h)}" font-family="Avenir Next, Avenir, Helvetica, Arial, sans-serif"><rect width="100%" height="100%" fill="#fbf4e0"/>${body}</svg>`
const inView = (c, v) => c.plots.filter((p) => inPoly([[v.x0, v.z0], [v.x1, v.z0], [v.x1, v.z1], [v.x0, v.z1]], p.x, p.z)).length
// Both maps at one scale: a metre is the same length on each, so the new city is drawn a quarter bigger.
function sheet(name, labels, fine, count) {
  const v = views[name], v2 = wide(v, S), say = (c, vv) => (fine ? inView(c, vv) : c.plots.length).toLocaleString('en-GB') + ' houses'
  { const W = 2560, g = 24, k = 1.25, w2 = Math.round((W - 3 * g) * (S / (1 + S))), w1 = Math.round(w2 / S)
    const a = chart({ city: now, view: v, x: g, y: g, w: w1, title: 'Now', sub: say(now, v), labels: labels(false), fine, k, id: 'a' }), b = chart({ city: next, view: v2, x: 2 * g + w1, y: g, w: w2, title: 'Proposed', sub: say(next, v2), labels: move(labels(true), S), fine, k, id: 'b' })
    const under = g * 2 + a.h, L = legend(g, 0, w1, k, fine), T = fine === 'plain' ? { svg: '', h: 0 } : times(g, 0, w1, k, 1)
    writeFileSync(`${out}/${name}.svg`, page(W, Math.max(b.h + 2 * g, under + L.h + 14 + T.h + 60), a.svg + b.svg + `<g transform="translate(0 ${under})">${L.svg}</g><g transform="translate(0 ${under + L.h + 14})">${T.svg}</g>` + `<text x="${g}" y="${under + L.h + T.h + 44}" font-size="${14 * k}" fill="${INK}">Both maps are drawn to the same scale. Draft.</text>`)) }
  { const w = 1140, g = 15, k = 1.75, w1 = Math.round(w / S)
    const a = chart({ city: now, view: v, x: g, y: g, w: w1, title: 'Now', sub: say(now, v), labels: labels(false).map(([t, x, z, z0 = 1, ...r]) => [t, x, z, z0 * 0.88, ...r]), fine, k, id: 'c' }), b = chart({ city: next, view: v2, x: g, y: 2 * g + a.h, w, title: 'Proposed', sub: say(next, v2), labels: move(labels(true), S), fine, k, id: 'd' })
    const y = 4 * g + a.h + b.h, L = legend(g, y, w, k, fine), T = fine === 'plain' ? { svg: '', h: 0 } : times(g, y + L.h + 14, w, k, 1)
    writeFileSync(`${out}/${name}-phone.svg`, page(w + 2 * g, y + L.h + T.h + 3 * g, a.svg + b.svg + L.svg + T.svg)) }
}
// How alive each district is today (plan/score.mjs), on today's map, and the ranking beside or below it.
async function districts() {
  const { scores } = await import('./score.mjs'), hue = (s) => (s < 19 ? '#b8402c' : s < 26 ? '#d57a3c' : s < 40 ? '#e3b04e' : '#6f9e5a'), v = views.rome
  const draw = (w, k) => {
    const s = w / (v.x1 - v.x0), h = (v.z1 - v.z0) * s, X = (x) => f1((x - v.x0) * s), Z = (z) => f1((z - v.z0) * s), d = (p) => 'M' + p.map(([x, z]) => X(x) + ' ' + Z(z)).join('L')
    const o = [`<clipPath id="q"><rect width="${w}" height="${f1(h)}" rx="${10 * k}"/></clipPath><g clip-path="url(#q)"><rect width="${w}" height="${f1(h)}" fill="#ece3c6"/>`]
    for (const r of G.regions) { const q = scores.find((t) => t.num === r.num); o.push(`<path d="${d(r.outline)}Z" fill="${hue(q.score)}" fill-opacity="0.85" stroke="#fbf4e0" stroke-width="${2.5 * k}"/>`) }
    o.push(`<path d="${d(G.river)}" fill="none" stroke="#6fa9b8" stroke-width="${f1(32 * s)}" stroke-linejoin="round"/>`)
    for (const p of now.plots) o.push(`<rect x="${f1((p.x - v.x0) * s - 1.6 * k)}" y="${f1((p.z - v.z0) * s - 1.6 * k)}" width="${3.2 * k}" height="${3.2 * k}" fill="#3b2a26" opacity="0.55"/>`)
    for (const p of Object.values(K.W.sites)) if (['talk', 'voice'].includes(p.type)) o.push(`<circle cx="${X(p.x)}" cy="${Z(p.z)}" r="${4 * k}" fill="#fff" stroke="#3b2a26" stroke-width="${1.4 * k}"/>`)
    for (const r of G.regions) { const q = scores.find((t) => t.num === r.num), P = r.outline, cx = P.reduce((a, p) => a + p[0], 0) / P.length, cz = P.reduce((a, p) => a + p[1], 0) / P.length; o.push(`<text x="${X(cx)}" y="${Z(cz)}" font-size="${17 * k}" font-weight="700" text-anchor="middle" fill="${INK}" stroke="#fbf4e0" stroke-width="${4 * k}" paint-order="stroke">${scores.indexOf(q) + 1}</text>`) }
    return { svg: o.join('') + '</g>', h }
  }
  const known = { XIII: 'Aventine', XIV: 'Across the Tiber', X: 'Palatine', IV: 'Subura side', VIII: 'Forum and Capitoline', IX: 'Field of Mars', VI: 'Quirinal', V: 'Esquiline', II: 'Caelian', III: 'Oppian', VII: 'Via Lata', XI: 'Circus and Velabrum', XII: 'Lesser Aventine', I: 'Porta Capena' }
  const table = (x, y, w, k) => { const o = [`<g transform="translate(${x} ${y})"><text y="${20 * k}" font-size="${20 * k}" font-weight="700" fill="${INK}">Emptiest first</text><text y="${43 * k}" font-size="${14 * k}" fill="${INK}">houses per hectare; people to talk to; longest empty walk</text>`]; scores.forEach((r, i) => { const Y = (72 + i * 27) * k; o.push(`<rect y="${Y - 14 * k}" width="${16 * k}" height="${16 * k}" rx="3" fill="${hue(r.score)}"/><text x="${24 * k}" y="${Y}" font-size="${16 * k}" fill="${INK}"><tspan font-weight="700">${i + 1}. ${known[r.num]}</tspan></text><text x="${w}" y="${Y}" text-anchor="end" font-size="${16 * k}" fill="${INK}">${r.perHa.toFixed(1)}; ${r.people}; ${r.empty} m</text>`) }); return { svg: o.join('') + '</g>', h: (72 + scores.length * 27) * k } }
  const head = (w, k, x = 0) => `<rect x="${x}" width="${w}" height="${46 * k}" fill="#3b2a26"/><text x="${x + 14 * k}" y="${31 * k}" font-size="${23 * k}" font-weight="700" fill="#fff4dc">Where Rome is empty today</text>`
  const key = (x, y, k) => `<g transform="translate(${x} ${y})"><circle cx="${7 * k}" cy="${8 * k}" r="${4.5 * k}" fill="#fff" stroke="#3b2a26" stroke-width="${1.4 * k}"/><text x="${20 * k}" y="${13 * k}" font-size="${15 * k}" fill="${INK}">a named person to talk to</text><rect x="${235 * k}" y="${5 * k}" width="${6 * k}" height="${6 * k}" fill="#3b2a26" opacity="0.6"/><text x="${250 * k}" y="${13 * k}" font-size="${15 * k}" fill="${INK}">a house</text></g>`
  { const k = 1.25, a = draw(1500, k), t = table(1590, 100, 700, k); writeFileSync(`${out}/districts.svg`, page(2360, 60 + a.h + 80, head(2360, k) + `<g transform="translate(24 78)">${a.svg}</g>` + key(1590, 110 + t.h, k) + t.svg)) }
  { const k = 1.75, a = draw(1140, k), t = table(30, a.h + 150, 1110, k); writeFileSync(`${out}/districts-phone.svg`, page(1170, a.h + 160 + t.h, head(1170, k) + `<g transform="translate(15 96)">${a.svg}</g>` + key(30, a.h + 110, k) + t.svg)) }
}
if (process.argv[3]) for (const n of process.argv[3].split(',')) n === 'districts' ? await districts() : sheet(n, { rome: names, heart: close, aventine: hillside, subura: valley }[n], { rome: false, heart: true }[n] ?? 'plain')
else if (process.argv[1]?.endsWith('map.mjs')) { for (const [n, l, f] of [['rome', names, false], ['heart', close, true], ['aventine', hillside, 'plain'], ['subura', valley, 'plain']]) sheet(n, l, f); await districts() }
