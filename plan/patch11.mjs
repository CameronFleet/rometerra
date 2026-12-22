// Version 1.1: version 1 with only the changes the landmark models need. node plan/patch11.mjs
import { cpSync, readFileSync, writeFileSync } from 'node:fs'
import * as K from './city.mjs'
const here = new URL('./', import.meta.url).pathname, full = process.argv[2], load = (d, f) => JSON.parse(readFileSync(`${d}/${f}.json`)), A = here + 'v1', B = here + 'v1.1', save = (f, d) => writeFileSync(`${B}/${f}.json`, JSON.stringify(d).replace(/},\{/g, '},\n{'))
cpSync(A, B, { recursive: true }); cpSync(full + '/forums.json', B + '/forums.json')
const was = load(A, 'landmarks'), marks = load(full, 'landmarks'), moved = marks.filter((m) => { const o = was.find((q) => q.id === m.id); return !o || ['x', 'z', 'w', 'd', 'yaw', 'floor'].some((k) => Math.abs(o[k] - m[k]) > 0.02) })
const plots = load(A, 'plots'), lands = K.nextLands, cap = lands.find((o) => o.kind === 'capitol'), [tx, tz] = K.turn(cap, [0, 10]), terrace = { x: tx, z: tz, w: 65, d: 90, yaw: cap.yaw }
const ways = [...K.climbs].map((c) => c.pts), onWay = (p) => ways.some((w) => w.some((q, i) => i && K.near(p.x, p.z, w[i - 1], q)[0] < 10))
const out = plots.filter((p) => lands.some((o) => K.clash(p, o, 0.3)) || K.clash(p, terrace, 1) || onWay(p) || K.drop(p) > 6)
save('landmarks', marks); save('plots', plots.filter((p) => !out.includes(p)))
const h = load(A, 'hills'), box = (x, z) => (x > -240 && x < -30 && z > -170 && z < 100) || (x > -75 && x < 190 && z > 30 && z < 190); let n = 0
for (let j = 0; j < h.rows; j++) for (let i = 0; i < h.columns; i++) { const x = h.origin[0] + i * h.step, z = h.origin[1] + j * h.step; if (box(x, z)) { const y = Math.round(K.groundAt(x, z) * 100) / 100, k = j * h.columns + i; if (h.heights[k] !== y) (h.heights[k] = y), n++ } }
save('hills', h)
const R = load(A, 'roads'), N = load(full, 'roads'), four = ['clivus-capitolinus', 'steps-holitorium', 'clivus-palatinus', 'steps-circus']; save('roads', R.map((r) => (four.includes(r.id) ? N.find((q) => q.id === r.id) : r)))
const m = load(A, 'meta'); save('meta', { ...m, version: 'v1.1', from: 'v1', counts: { ...m.counts, plots: plots.length - out.length }, changed: { landmarks: moved.map((q) => q.id), plotsRemoved: out.map((p) => p.id), heightsChanged: n, roads: four } })
console.log('moved or resized', moved.map((q) => q.id).join(', ')); console.log('plots removed', out.length, out.map((p) => p.id).join(' ')); console.log('heights changed', n)
