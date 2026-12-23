// The great buildings (great.js) from their models in tools/street/models, as the game loads them:
//   great-far.js             the distant versions, loaded with the bigger city
//   great-<id>-<piece>.js    the full version of one piece, fetched when Lucius comes near (great-view.js)
// Run after any change to a model:   node tools/landmarks/great.mjs [id ...]
// A full piece comes in several parts, cut where it stands: each is unpacked and sent to the graphics card in a frame of
// its own, and those behind the lens are not drawn. The coding is the one landmark-view.js `unpack` reads.
import * as T from 'three'
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { bake } from '../street/kit/kit.js'
import { bench } from '../street/kit/parts.js'
import { fill, clumps } from '../street/kit/crowd.js'
import { SHADE, GLOW } from '../../landmarks.js'
const root = new URL('../../', import.meta.url).pathname
// What the game draws of each: far versions of these pieces, full versions of those.
const wanted = {
  pantheon: { far: ['outside'], near: ['outside', 'within', 'shut', 'sunlight', 'shaft'] },
  colosseum: { far: ['outside', 'inside', 'awning'], near: ['outside', 'inside', 'awning', 'shut'] },
  forumaugustus: { model: 'augustus', far: ['temple', 'court', 'cliff', 'wall-caesar', 'wall-trajan', 'wall-nerva'], near: ['temple', 'court', 'cliff', 'wall-caesar', 'wall-trajan', 'wall-nerva', 'halls', 'colossus', 'cella', 'shut'] },
  nerva: { far: ['colonnade', 'temple', 'ends', 'wall-peace'], near: ['colonnade', 'temple', 'ends', 'wall-peace', 'halls', 'cella', 'shut'] },
  caesarforum: { model: 'caesar', far: ['temple', 'court', 'side', 'wall-trajan'], near: ['temple', 'court', 'side', 'wall-trajan', 'halls', 'cella', 'shut'] },
  peace: { far: ['garden', 'walks', 'front'], near: ['garden', 'walks', 'front', 'hall', 'plan', 'shut'] },
  curia: { far: ['body', 'front', 'roof', 'lictors'], near: ['body', 'front', 'roof', 'lictors', 'shut', 'hall', 'hallfront', 'ceiling', 'sunlight', 'shafts'] },
  aemilia: { far: ['front', 'shops', 'terrace', 'body', 'roof', 'scaffold', 'stair-shut'], near: ['front', 'shops', 'terrace', 'body', 'roof', 'scaffold', 'stair-shut', 'shut', 'hall', 'galleries', 'works', 'sunlight', 'shafts'] },
  forumtrajan: { model: 'trajan', far: ['square', 'walks', 'front', 'edge'], near: ['square', 'walks', 'front', 'edge', 'courts', 'vestibule', 'shut'] },
  capitol: { model: 'jupiter', far: ['temple', 'terrace', 'wallFront', 'wallRight', 'wallBack', 'wallLeft'], near: ['temple', 'terrace', 'wallFront', 'wallRight', 'wallBack', 'wallLeft', 'rooms', 'shut'] },
  theatre: { model: 'pompey', far: ['theatre', 'portico', 'seats', 'garden'], near: ['theatre', 'portico', 'seats', 'garden', 'curia', 'shut', 'shutCuria'] },
  circus: { far: ['stand-west', 'stand-midwest', 'stand-middle', 'stand-mideast', 'stand-bend', 'gates', 'barrier-west', 'barrier-east', 'sand'], near: ['stand-west', 'stand-midwest', 'stand-middle', 'stand-mideast', 'stand-bend', 'gates', 'barrier-west', 'barrier-east', 'sand', 'under-west', 'under-midwest', 'under-middle', 'under-mideast', 'under-bend', 'shut-west', 'shut-midwest', 'shut-middle', 'shut-mideast', 'shut-bend', 'shut-gates'] },
  ulpia: { far: ['shell', 'porches', 'column', 'court'], near: ['shell', 'porches', 'column', 'court', 'hall', 'ends', 'library-greek', 'library-latin', 'shut', 'sunlight', 'shafts'] },
  'house-cicero': { model: 'cicero', far: ['house', 'court', 'terrace'], near: ['house', 'court', 'terrace', 'hall', 'study', 'dining', 'service', 'shut'], lay: { study: (plan) => plan.inside.desk.tidy }, footing: 2.2 },
  'house-clodia': { model: 'clodia', far: ['house', 'garden'], near: ['house', 'garden', 'hall', 'plants', 'quiet', 'dining', 'kitchen', 'guests', 'shut'], footing: 2.2 },
  'house-scaurus': { model: 'scaurus', far: ['house', 'garden'], near: ['house', 'garden', 'hall', 'left', 'right', 'shut'], footing: 2.2 },
  'house-catulus': { model: 'catulus', far: ['house', 'garden', 'courts'], near: ['house', 'garden', 'courts', 'hall', 'chamber', 'dining', 'kitchen', 'poets', 'shut'], footing: 2.2 },
  // Its lower rooms are drawn with their floor at 0 (the baker takes what is below for solid ground) and set down here.
  'house-griffins': { model: 'griffins', far: ['house', 'court'], near: ['house', 'court', 'hall', 'kitchen', 'ways', 'griffins', 'columns', 'yellow', 'cubes', 'shut'], footing: 1, flush: true, down: ['ways', 'griffins', 'columns', 'yellow', 'cubes'] },
  saturn: { far: ['podium', 'temple', 'roof', 'tablets', 'things', 'people', 'shut', 'cella'], near: ['podium', 'temple', 'roof', 'tablets', 'things', 'people', 'shut', 'cella'] },
  aerarium: { far: [], near: ['vault', 'vaulting', 'fittings', 'treasure', 'leaf'] }, // (the treasury's vaults: a scene of their own, aerarium-view.js)
  works: { model: 'julia', far: ['steps', 'front', 'upper', 'roof', 'shops', 'scaffold', 'shut'], near: ['steps', 'front', 'upper', 'roof', 'shops', 'scaffold', 'shut', 'hall', 'galleries', 'courts', 'sunlight', 'shafts'] },
  divi: { far: ['podium', 'temple', 'roof'], near: ['podium', 'temple', 'roof', 'people'] },
  moneta: { far: ['temple', 'yard'], near: ['temple', 'yard'] },
  consentes: { far: ['house', 'columns', 'gods', 'court'], near: ['house', 'columns', 'gods', 'court'] },
  juturna: { far: ['basin', 'twins', 'shrine', 'people'], near: ['basin', 'twins', 'shrine', 'people'] },
  castor: { far: ['podium', 'temple', 'roof', 'riders', 'vaults', 'people', 'cella'], near: ['podium', 'temple', 'roof', 'riders', 'vaults', 'people', 'cella'] },
  mark4: { far: ['arch', 'statues', 'beside'], near: ['arch', 'statues', 'beside'] },
  mark138: { far: ['gate', 'spring', 'portico', 'people'], near: ['gate', 'spring', 'portico', 'people'] },
  mark129: { far: ['gate', 'water', 'people'], near: ['gate', 'water', 'people'] },
  villa: { far: ['house', 'garden', 'people'], near: ['house', 'garden', 'people'] },
  mark3: { far: ['arch', 'bronzes'], near: ['arch', 'bronzes'] },
  mark1: { far: ['podium', 'temple', 'roof', 'things'], near: ['podium', 'temple', 'roof', 'things'] },
  mark2: { far: ['round', 'front', 'halls', 'things'], near: ['round', 'front', 'halls', 'things'] },
  concord: { far: ['podium', 'temple', 'roof', 'crowning', 'guards', 'people', 'cella'], near: ['podium', 'temple', 'roof', 'crowning', 'guards', 'people', 'cella'] },
  vespasian: { far: ['podium', 'temple', 'frieze', 'roof', 'people', 'cella'], near: ['podium', 'temple', 'frieze', 'roof', 'people', 'cella'] },
  lapisniger: { far: ['stone'], near: ['stone'] },
  mensae: { far: ['tables'], near: ['tables'] },
  // (their few people are the city's own: great-seen.js)
  vesta: { far: ['shrine'], near: ['shrine'], alone: true },
  ...Object.fromEntries(['atrium', 'regia', 'publica'].map((k) => [k, { far: ['house'], near: ['house'], alone: true }])),
  rostra: { far: ['platform', 'bronzes', 'things'], near: ['platform', 'bronzes', 'things'] },
  // (under, deep: their footings, where the walls are not one even block)
  'house-hortensius': { model: 'hortensius', far: ['house', 'garden', 'shut'], near: ['house', 'garden', 'shut', 'hall', 'court'], under: [[-17.47, 17.47, -22.55, 19.17], [-7.9, 7.9, 19, 22.7]], deep: 1.2 },
  'house-quintus': { model: 'quintus', far: ['house', 'shut'], near: ['house', 'shut', 'hall', 'mended', 'sunlight', 'shafts'], under: [[-13.47, 13.47, -16.57, 0.37], [-12.47, -5, 0, 15.37], [-5.6, 13.47, 0, 16.37]], deep: 2.4 },
  'house-caelius': { model: 'caelius', far: ['house', 'shut'], near: ['house', 'shut', 'hall', 'party'], under: [[-8.37, 8.37, -12.67, 11.67]], deep: 1 },
  'arch-constantine': { model: 'constantine', far: ['outside'], near: ['outside', 'panels'] },
  'arch-titus': { model: 'titus', far: ['outside'], near: ['outside', 'panels'] },
  'arch-severus': { model: 'severus', far: ['outside'], near: ['outside', 'reliefs'] },
  caracalla: { far: ['block', 'range', 'garden', 'back', 'shut', 'shutlib'], near: ['block', 'range', 'garden', 'back', 'pool', 'cold', 'yards', 'hot', 'library', 'shut', 'shutlib', 'sunlight', 'shafts'] },
  basilicaconstantine: { far: ['outside'], near: ['outside', 'shut', 'nave', 'sunlight', 'shafts'] },
  diocletian: { far: ['block', 'front', 'sides', 'back', 'garden', 'shut'], near: ['block', 'front', 'sides', 'back', 'garden', 'shut', 'pool', 'cold', 'round', 'sunlight', 'shafts'] },
  marcellus: { far: ['outer', 'house', 'seats'], near: ['outer', 'house', 'seats', 'show'] },
  ...Object.fromEntries(['janus', 'juno', 'spes'].map((k) => [k, { far: ['temple', 'roof', 'market'], near: ['temple', 'roof', 'market'] }])),
  apollo: { far: ['temple', 'roof', 'relief', 'people'], near: ['temple', 'roof', 'relief', 'people'] },
  mark48: { far: ['arch'], near: ['arch'] },
  maxima: { far: ['altar'], near: ['altar'] },
  southmarket: { far: ['market'], near: ['market'] },
  divusclaudius: { far: ['terrace', 'temple', 'garden'], near: ['terrace', 'temple', 'garden'] }, // (not `around`: the gallery's own hill)
  hadrian: { far: ['tomb', 'fence'], near: ['tomb', 'fence', 'shut', 'rooms', 'ramp', 'urns', 'mass', 'sunlight', 'shafts'] },
  roma: { far: ['yard', 'walks', 'temple', 'roof', 'life'], near: ['yard', 'walks', 'temple', 'roof', 'life'] },
  octavia: { far: ['gate', 'portico', 'temples', 'court'], near: ['gate', 'portico', 'temples', 'court'] },
  tituspool: { far: ['front', 'terrace', 'block'], near: ['front', 'terrace', 'block'] },
}
const PART = 14000 // triangles
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(wanted)
const r = (v, n = 6) => +v.toFixed(n)
// Triangles in parts of no more than PART, halved along the longer side.
function cut(m, list) {
  if (list.length <= PART) return [list]
  const mid = (t, k) => m.pos[t * 9 + k] + m.pos[t * 9 + 3 + k] + m.pos[t * 9 + 6 + k]
  const span = (k) => { let a = 1e9, b = -1e9; for (const t of list) { const v = mid(t, k); if (v < a) a = v; if (v > b) b = v } return b - a }
  const axis = span(0) > span(2) ? 0 : 2
  const sorted = Int32Array.from(list).sort((a, b) => mid(a, axis) - mid(b, axis)), half = sorted.length >> 1
  // Back to the order they were drawn in: neighbours share corners, and it squeezes better.
  return [...cut(m, sorted.slice(0, half).sort()), ...cut(m, sorted.slice(half).sort())]
}
function pack(m, tris, mid, unit) {
  const seen = new Map(), out = [], index = []
  const byte = (v, top) => Math.max(0, Math.min(255, Math.round(Math.sqrt(Math.max(0, v) / top) * 255)))
  for (const t of tris) {
    const at = []
    for (let i = t * 3; i < t * 3 + 3; i++) {
      const o = i * 3
      const v = [0, 1, 2].map((k) => Math.round((m.pos[o + k] - mid[k]) / unit)).concat(byte(m.col[o], SHADE), byte(m.col[o + 1], SHADE), byte(m.col[o + 2], SHADE), byte(m.glow[i], GLOW))
      const key = v.join() + ',' + [0, 1, 2].map((k) => Math.round(m.normal[o + k] * 60)).join()
      if (!seen.has(key)) seen.set(key, out.length), out.push(v)
      at.push(seen.get(key))
    }
    // Faces squashed to nothing by the rounding are dropped.
    if (at[0] !== at[1] && at[1] !== at[2] && at[0] !== at[2]) index.push(...at)
  }
  const order = new Map(), kept = []
  for (let i = 0; i < index.length; i++) { if (!order.has(index[i])) order.set(index[i], kept.length), kept.push(out[index[i]]); index[i] = order.get(index[i]) }
  const n = kept.length, bytes = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
  if (n > 65535) throw Error('a part has too many corners')
  for (const v of kept) for (let k = 0; k < 3; k++) (lo[k] = Math.min(lo[k], v[k] * unit + mid[k])), (hi[k] = Math.max(hi[k], v[k] * unit + mid[k]))
  for (let k = 0; k < 3; k++) { const d = kept.map((v, i) => (v[k] - (i ? kept[i - 1][k] : 0)) & 65535); for (const v of d) bytes.push(v & 255); for (const v of d) bytes.push(v >> 8) }
  for (let k = 3; k < 7; k++) for (const v of kept) bytes.push(v[k])
  let top = -1
  for (const i of index) { let back = top + 1 - i; if (i > top) top = i; for (; back > 127; back >>= 7) bytes.push((back & 127) | 128); bytes.push(back) }
  return { corners: n, count: index.length, unit: +unit.toPrecision(9), mid: mid.map((v) => r(v)), low: lo.map((v) => r(v)), high: hi.map((v) => r(v)), data: Buffer.from(bytes).toString('base64') }
}
// (A piece's data stays on one line that begins `let parts = `: great-view.js may read it as text.)
const head = '// Made by tools/landmarks/great.mjs from tools/street/models. Do not edit.\n'
const farFile = root + 'great-far.js'
const far = existsSync(farFile) ? (await import(farFile)).far : {}
for (const id of ids) {
  const want = wanted[id], file = want.model || id // (the game's own name for it, and the model's)
  const { default: model } = await import(`../street/models/${file}.js`)
  const whole = (far[id] = { far: {}, lamps: {} })
  for (const name of new Set([...want.far, ...want.near])) {
    const piece = model.pieces[name]
    let seed = 7
    for (const ch of file + name) seed = (seed * 31 + ch.charCodeAt(0)) % 9973
    for (const [v, level] of [['near', 2], ['far', 0]]) {
      if (!want[v].includes(name)) continue
      const b = bench(T, seed, level === 2)
      b.level = level
      piece.draw(b)
      // The hill round a house isn't level: its walls stand on a stone footing that goes this far down.
      for (const [x0, x1, z0, z1] of (name === 'house' && want.under) || []) b.box((x0 + x1) / 2, -want.deep, (z0 + z1) / 2, x1 - x0, want.deep, z1 - z0, 0x9a7f62, 'flrb')
      if (want.footing && name === 'house') { const { D } = await import(`../street/plan/${file}.js`); b.box(0, -want.footing, 0, D.X * 2 - 0.06, want.footing, D.Z * 2 - 0.06, 0x9a7f62, 'f'); b.box(0, -want.footing, 0, D.X * 2 - 0.06, want.footing + (want.flush ? 0 : D.F), D.Z * 2 - 0.06, 0x9a7f62, 'lrb') }
      // Small things the plan lays out one by one, baked with the room they lie in.
      for (const q of want.lay?.[name]?.((await import(`../street/plan/${file}.js`)).default) ?? []) b.at(q.x, q.y, q.z, () => model.pieces[q.piece].draw(b), q.yaw)
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
      for (let i = 0; i < b.pos.length; i++) (lo[i % 3] = Math.min(lo[i % 3], b.pos[i])), (hi[i % 3] = Math.max(hi[i % 3], b.pos[i]))
      const size = lo.map((q, k) => hi[k] - q)
      const cell = Math.max(piece.cell || Math.max(0.2, Math.min(0.42, Math.max(size[0], size[2]) / 60)), Math.cbrt(((size[0] + 6) * (size[1] + 6) * (size[2] + 6)) / 3e7))
      const m = bake(T, b, { cell, lamps: b.lamps.map((l) => l.slice(0, 4)), reach: piece.reach || 8, ground: piece.ground ?? 0.7, strength: piece.strength || 1 })
      if (want.down?.includes(name)) { const { L } = (await import(`../street/plan/${file}.js`)).D; for (let i = 1; i < m.pos.length; i += 3) m.pos[i] += L; for (const l of b.lamps) l[1] += L; lo[1] += L; hi[1] += L }
      const mid = lo.map((q, k) => (q + hi[k]) / 2), unit = Math.max(...size) / 2 / 32767
      const parts = cut(m, Int32Array.from({ length: m.pos.length / 9 }, (_, i) => i)).map((list) => pack(m, list, mid, unit))
      const sum = (f) => parts.reduce((a, p) => a + f(p), 0)
      console.log(id, name, v, parts.length, 'parts', sum((p) => p.count) / 3, 'triangles', (sum((p) => p.corners * 16 + p.count * 2) / 1048576).toFixed(2), 'MB held', (sum((p) => p.data.length) / 1048576).toFixed(2), 'MB sent')
      if (v === 'far') { whole.far[name] = parts; continue }
      const lamps = b.lamps.filter((l) => l[4]).map((l) => l.slice(0, 5).map((q) => r(q, 2)))
      if (lamps.length) whole.lamps[name] = lamps
      writeFileSync(root + `great-${id}-${name}.js`, head + 'let parts = ' + JSON.stringify(parts) + '\n// Handed over once, so the text is not kept beside the arrays made from it.\nexport const take = () => {\n  const p = parts\n  parts = null\n  return p\n}\n')
    }
  }
  // Who sits where, worked out here so the phone need not (great-view.js draws them with kit/crowd.js).
  const { crowd } = (await import(`../street/plan/${file}.js`)).default
  if (crowd && !want.alone) {
    const people = fill(crowd.rows(), crowd.options), far = clumps(people, 4000)
    const row = (p) => [r(p.x, 2), r(p.y, 2), r(p.z, 2), r(p.yaw, 2), p.stand ? 1 : 0, p.grade, p.cloth, p.mark, p.skin, p.hair, r(p.phase, 3), r(p.lean, 2), r(p.arms, 2), r(p.size, 2), r(p.round, 3), r(p.knee ?? 1, 2), r(p.glow, 2)]
    const clump = (p) => [r(p.x, 2), r(p.y, 2), r(p.z, 2), r(p.yaw, 2), r(p.width, 2), p.heads, p.rgb.map((v) => r(v, 3)), p.top.map((v) => r(v, 3)), p.other.map((v) => r(v, 3)), r(p.when, 4), r(p.phase, 3), r(p.round, 3), r(p.glow, 2)]
    writeFileSync(root + `great-${id}-crowd.js`, head + 'let all = ' + JSON.stringify({ people: people.map(row), clumps: far.map(clump) }) + `
// In the order they come: each is there once the house is as full as their place in the list.
export const take = () => {
  const { people, clumps } = all
  all = null
  return {
    people: people.map(([x, y, z, yaw, stand, grade, cloth, mark, skin, hair, phase, lean, arms, size, round, knee, glow], i) => ({ x, y, z, yaw, stand: !!stand, grade, cloth, mark, skin, hair, phase, lean, arms, size, round, knee, glow, when: (i + 1) / people.length })),
    clumps: clumps.map(([x, y, z, yaw, width, heads, rgb, top, other, when, phase, round, glow]) => ({ x, y, z, yaw, width, heads, rgb, top, other, when, phase, round, glow })),
  }
}
`)
    console.log(id, 'crowd', people.length, 'people', far.length, 'clumps')
  }
}
writeFileSync(farFile, head + 'export const far = ' + JSON.stringify(far) + '\n')
