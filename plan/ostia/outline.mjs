// Ostia, second pass: the rough outline. Metres in the game: x east, z south; u is measured from the crossing of the
// old fort's two streets, so x = CX + u. The town grows by GROW from today's plan (ostia.js in the game); people, doors
// and streets keep their size.
//   node plan/ostia/outline.mjs [out.svg]      prints the checks, writes outline.json beside this file
import { writeFileSync } from 'node:fs'
import * as O from '/Users/cameronfleet/rome-game-m3/ostia.js'
export const GROW = 1.5, CX = 2466, SEA = 'west'
const g = ([u, z]) => [u * GROW, z * GROW]
export const shore = O.SHORE.map(g)
export const river = { bank: O.RIVER.bank * GROW, far: O.RIVER.bank * GROW - 118 }
export const quay = { u: [-219, 279], z: river.bank, deep: 15 } // the built edge, deep water beside it
export const wall = O.WALL.map((p) => p && g(p)) // null = a gate
export const gates = O.GATES.map((o) => ({ id: o.id, name: o.name, u: (o.x - O.CX) * GROW, z: o.z * GROW, yaw: o.yaw, span: o.span }))
// The old fort at 0.625 of its real 194 x 125.7 m, the scale of Rome's streets: 121 x 79. Real size: ostia-antica.org/introduction/ostia-early.htm
export const fort = { u: [-67, 54], z: [-40, 39], real: [194, 125.7] }
export const forum = { u: [-32, 20], z: [-34, 14], note: 'open ground on the crossing, two temples on its north side' }
export const streets = O.STREETS.map((q) => ({ name: q.name, w: q.w, paved: !!q.paved, at: q.at.map(g) }))
export const marks = [ // main buildings. when: of the time | borrowed from later Ostia | guess
  { id: 'hercules', name: 'Temple of Hercules', real: [16, 31], size: [16, 31], u: -135, z: -99, yaw: Math.PI / 2, when: 'of the time', src: 'https://www.ostia-antica.org/regio1/15/15-5.htm' },
  { id: 'four-temples', name: 'The four small temples', real: [33.5, 11.55], size: [33.5, 14.6], u: 134, z: -73, yaw: 0, when: 'of the time', src: 'https://www.ostia-antica.org/regio2/8/8-2.htm' },
  { id: 'republican-stores', name: 'Republican stores on the main street', real: null, size: [58, 26], u: 216, z: -26, yaw: 0, when: 'about 50 to 30 BC', src: 'http://www.ostia-antica.org/map/chronind.htm' },
  { id: 'bonded-warehouse', name: 'The bonded warehouse', real: null, size: [46, 26], u: 40, z: -121, yaw: Math.PI, when: 'guess', src: null },
  { id: 'grain-office', name: 'The grain office', real: null, size: [26, 14], u: 98, z: -127, yaw: Math.PI, when: 'guess', src: null },
]
// Every place id of today's Ostia. Those that must lie close together on the quay are set by hand; the rest move with the town.
const HAND = { landing: [-14, -157], ship: [58, -157], warehouse: [40, -138], 'warehouse-fight': [8, -146], office: [104, -138], scales: [98, -138], 'home-clerk': [110, -137], 'home-shipper': [66, -154], 'yard-fight': [40, -86] }
export const places = Object.fromEntries(Object.entries(O.PLACES).map(([id, p]) => [id, { name: p.name, r: p.r, ...(([u, z]) => ({ u: Math.round(u * 10) / 10, z: Math.round(z * 10) / 10 }))(HAND[id] || g([p.x - O.CX, p.z])) }]))
const inside = (P, u, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && u < ((P[j][0] - P[i][0]) * (z - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c }
const area = (P) => Math.abs(P.reduce((s, [a, b], i) => { const [c, d] = P[(i + 1) % P.length]; return s + a * d - c * b }, 0)) / 2
const ring = wall.filter(Boolean), D = (a, b) => Math.hypot(places[a].u - places[b].u, places[a].z - places[b].z)
const us = [...shore, ...streets.flatMap((s) => s.at), ...ring].map((p) => p[0])
export const report = { x: [CX + Math.min(...us), CX + Math.max(...us)].map(Math.round), z: [river.far, Math.max(...shore.map((p) => p[1]))].map(Math.round), wallHa: +(area(ring) / 1e4).toFixed(1), todayHa: +(area(O.WALL.filter(Boolean)) / 1e4).toFixed(1), realHa: 69, shipToWarehouse: Math.round(D('ship', 'warehouse')), landingToShip: Math.round(D('landing', 'ship')), quayWalk: Math.round(D('landing', 'office')), placesOnLand: Object.entries(places).filter(([, p]) => p.z < river.bank + 1).map(([k]) => k), count: Object.keys(places).length }
if (process.argv[1]?.endsWith('outline.mjs')) {
  console.log(JSON.stringify(report))
  const r = (p) => p && [Math.round((CX + p[0]) * 10) / 10, Math.round(p[1] * 10) / 10]
  writeFileSync(new URL('./outline.json', import.meta.url), JSON.stringify({ status: 'rough', cx: CX, grow: GROW, bounds: report, shore: shore.map(r), river, quay: { ...quay, x: quay.u.map((u) => CX + u) }, wall: wall.map(r), gates: gates.map(({ u, ...q }) => ({ ...q, x: CX + u })), fort: { x: fort.u.map((u) => CX + u), z: fort.z }, forum: { x: forum.u.map((u) => CX + u), z: forum.z }, streets: streets.map((q) => ({ ...q, at: q.at.map(r) })), landmarks: marks.map(({ u, ...q }) => ({ ...q, x: CX + u })), places: Object.fromEntries(Object.entries(places).map(([k, { u, ...q }]) => [k, { ...q, x: CX + u }])) }).replace(/("\w[\w-]*":(\{|\[))/g, '\n$1'))
  if (process.argv[2]) {
    const s = 1.7, X = (u) => ((u + 360) * s).toFixed(1), Z = (z) => ((z + 300) * s).toFixed(1), d = (P) => 'M' + P.map(([u, z]) => X(u) + ' ' + Z(z)).join('L'), W = 830 * s, H = 800 * s, T = (t, u, z, k = 1, c = '#3b2a26') => `<text x="${X(u)}" y="${Z(z)}" font-size="${17 * k}" font-weight="600" text-anchor="middle" fill="${c}" stroke="#fbf4e0" stroke-width="4" paint-order="stroke">${t}</text>`
    const rect = (o, f) => { const c = Math.cos(o.yaw), q = Math.sin(o.yaw), [w, h] = o.size; return `<path d="${d([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [o.u + (a * w * c + b * h * q) / 2, o.z + (-a * w * q + b * h * c) / 2]))}Z" fill="${f}" stroke="#3b2a26"/>` }
    const o = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Avenir Next, Helvetica, sans-serif"><rect width="100%" height="100%" fill="#6fa9b8"/>`]
    o.push(`<path d="${d([...shore, [470, 500], [470, river.bank]])}Z" fill="#ece3c6"/><rect x="${X(-150)}" y="0" width="${W}" height="${(river.far + 300) * s}" fill="#dfe2b8"/>`)
    o.push(`<path d="${d([[fort.u[0], fort.z[0]], [fort.u[1], fort.z[0]], [fort.u[1], fort.z[1]], [fort.u[0], fort.z[1]]])}Z" fill="#e6d3a3" stroke="#8a6a3a" stroke-width="3"/><path d="${d([[forum.u[0], forum.z[0]], [forum.u[1], forum.z[0]], [forum.u[1], forum.z[1]], [forum.u[0], forum.z[1]]])}Z" fill="#f6e7bd" stroke="#a5823e"/>`)
    for (const q of streets) o.push(`<path d="${d(q.at)}" fill="none" stroke="${q.paved ? '#fffaf0' : '#f3e6c4'}" stroke-width="${q.w * s}" stroke-linejoin="round"/>`)
    let run = []; for (const p of [...wall, null]) { if (p) run.push(p); else { if (run.length > 1) o.push(`<path d="${d(run)}" fill="none" stroke="#5b4038" stroke-width="6"/>`); run = [] } }
    for (const q of marks) o.push(rect(q, '#a83a28'))
    for (const [k, p] of Object.entries(places)) o.push(`<circle cx="${X(p.u)}" cy="${Z(p.z)}" r="${/fight/.test(k) ? 12 * s : 5}" fill="${/fight/.test(k) ? '#c0392b33' : '#1f6f6b'}" stroke="#1f6f6b" stroke-width="1.5"/>`)
    for (const q of marks) o.push(T(q.name, q.u, q.z + (q.id === 'grain-office' ? 16 : 4), 0.72)); for (const q of gates) o.push(T(q.name, q.u, q.z + 14, 0.8, '#5b4038'))
    o.push(T('old fort', -6, 32, 0.8), T('forum', -6, -12, 0.9), T('RIVER QUAY', 0, river.bank - 12, 1), T('Tiber', 200, river.bank - 60, 1.3, '#fff'), T('beach', -318, 110, 1), T('cove', -250, 345, 1), T('salt pans', 350, 110, 1), `<path d="M30 ${H - 30}h${100 * s}" stroke="#3b2a26" stroke-width="5"/><text x="30" y="${H - 42}" font-size="16">100 m, 11 s run</text><text x="30" y="40" font-size="26" font-weight="700" fill="#fff">Ostia, rough outline</text></svg>`)
    writeFileSync(process.argv[2], o.join('\n'))
  }
}
