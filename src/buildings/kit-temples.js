// The small temples (tools/street/models/kit-temples.js, kit-view.js): which body, columns, sign and things each of the
// eighteen has, and its colours. Whose they are, since when, and what is guessed: sources/kit-temples.md in the models' house.
// Place and turn come from art.js. `shut`: the ground closed under it, [x, z, w, d] in the temple's own metres.
import { blockProp, walkable } from '../city/world.js'
import { elevation } from '../map/geography.js'
import { PLAN } from '../city/city-plan.js'
const row = (k, xs, z, y, h, own = 4) => xs.map((x) => ({ k: 'temple-' + k, x, y, z, sx: h > 4 ? 1.08 : 1, sy: h / own, sz: h > 4 ? 1.08 : 1 }))
const round = (k, n, r, y, h) => Array.from({ length: n }, (_, i) => ({ k: 'temple-' + k, x: r * Math.sin(((i + 0.5) * 2 * Math.PI) / n), y, z: r * Math.cos(((i + 0.5) * 2 * Math.PI) / n), sy: h / 4 }))
const WHOLE = [0, 0, 7.4, 8]
// A body: its pieces with these columns, where the signs go (on the roof, in the gable, on the blocks beside the steps), and what
// is solid for the lens and a tap: [x, z, w, d, from, to].
const FORMS = {
  tall: { parts: (c) => [{ k: 'temple-tall' }, ...row(c, [-2.95, -1.2, 1.2, 2.95], 2.12, 1.14, 3.7), ...row(c, [-2.95, 2.95], 0.55, 1.14, 3.7)], top: [0, 7.34, 2.75], gable: [0, 5.42, 2.66], foot: [2.95, 1.07, 3.27], side: [3.32, 3.1, -2.1], shut: WHOLE,
    boxes: [[0, 0, 7.3, 8.2, 0, 1.2], [0, -2.1, 5.8, 3.6, 1.2, 4.9], [0, -0.7, 8.4, 7.2, 4.8, 6.2], [0, -0.7, 3.6, 7.2, 6.2, 7.4]] },
  low: { parts: (c) => [{ k: 'temple-low' }, ...row(c, [-1.25, 1.25], 1.45, 0.16, 3.3)], top: [0, 6.0, 2.75], gable: [0, 3.9, 1.88], foot: [2.9, 0.16, 2.0], side: [3.45, 1.9, -2], shut: [0, -0.9, 6.8, 5.6],
    boxes: [[0, -2, 6.9, 3.8, 0, 3.6], [0, -0.7, 9.4, 7.4, 3.6, 4.6], [0, -0.7, 5, 7.4, 4.6, 6]] },
  six: { parts: (c) => [{ k: 'temple-six' }, ...row(c, [-3.4, -2.08, -0.86, 0.86, 2.08, 3.4], 1.98, 1.3, 4.5), ...row(c, [-3.4, 3.4], 0.7, 1.3, 4.5)], top: [0, 8.35, 2.4], gable: [0, 6.62, 2.42], foot: [3.45, 1.25, 3.2], side: [3.1, 3.4, -2.1], shut: WHOLE,
    boxes: [[0, 0, 7.9, 8.2, 0, 1.4], [0, -2.1, 6.2, 3.5, 1.4, 5.8], [0, -0.75, 8.1, 6.8, 5.8, 7.2], [0, -0.75, 4, 6.8, 7.2, 8.2]] },
  round: { parts: (c) => [{ k: 'temple-round-base' }, { k: 'temple-drum', y: 0.45 }, ...round(c, 8, 3.3, 0.45, 3.9), { k: 'temple-round-roof', y: 4.35 }], top: [0, 7.05, 0], foot: [1.75, 0.45, 3.0], shut: [0, 0, 6.6, 6.6],
    boxes: [[0, 0, 7.4, 7.4, 0, 0.5], [0, 0, 4.6, 4.6, 0.5, 4.4], [0, 0, 7.6, 7.6, 4.4, 5.6], [0, 0, 4, 4, 5.6, 7.1]] },
  ring: { parts: (c) => [{ k: 'temple-round-floor' }, ...round(c, 8, 3.3, 0.12, 3.9), { k: 'temple-round-roof', y: 4.02 }], top: [0, 6.72, 0], middle: [0, 0.12, 0],
    boxes: [[0, 0, 7.6, 7.6, 4.0, 5.2], [0, 0, 4, 4, 5.2, 6.8]] },
  canopy: { parts: (c) => [{ k: 'temple-canopy' }, ...row(c, [-2.75, 2.75], 2.75, 0.12, 3.5), ...row(c, [-2.75, 2.75], -2.75, 0.12, 3.5)], top: [0, 6.0, 3.3], gable: [0, 4.12, 3.12], between: [0, 3.6, 2.75],
    boxes: [[0, 0, 7.9, 7.2, 3.6, 4.8], [0, 0, 4, 7.2, 4.8, 6.1]] },
  sky: { parts: (c) => [{ k: 'temple-sky' }, ...row(c, [-2.95, -1.2, 1.2, 2.95], 2.2, 1, 3.2)], top: [0, 4.75, 2.6], wall: [2.2, 3.1, 1.0], foot: [3, 0.94, 3.25], shut: WHOLE,
    boxes: [[0, -0.1, 7.3, 8, 0, 1.1], [0, -1.45, 6.8, 4.9, 1.1, 5.4], [0, -1.45, 7.8, 5.8, 5.4, 6.4], [0, 1.9, 7.2, 2, 4.2, 5.2]] },
  court: { parts: () => [{ k: 'temple-court' }], top: [0, 4.78, -0.85], yard: [0, 0.06, 1.4], shut: [0, -0.1, 8.4, 7.6],
    boxes: [[0, 3.75, 9, 0.5, 0, 2.3], [0, -3.95, 9, 0.5, 0, 2.3], [-4.3, 0, 0.5, 8, 0, 2.3], [4.3, 0, 0.5, 8, 0, 2.3], [0, 3.75, 3.4, 1.2, 0, 3.7], [0, -2.3, 4.2, 3.2, 0, 4.6]] },
  grotto: { parts: () => [{ k: 'temple-grotto' }], top: [0, 3.9, -3], shut: [0, -0.8, 7.4, 6],
    boxes: [[0, -2.7, 8, 2.8, 0, 3.4], [0, 0.55, 4.6, 3.6, 0, 0.6]] },
}
const both = (k, s = 1) => ['foot', k, s]
// [body, columns, sign on the roof, its size, colours [walls, roof, paint], things: [place, piece, size]]
const TILE = 0xffffff, GREY = 0xc9d3d6, LEAD = 0xaebcc6
export const TEMPLES = {
  mark26: ['ring', 'tuscan', null, 1, [0xf2d9a8, TILE, 0xb5342a], [['middle', 'hercules']]], // Hercules the Guardian: open all round, he stands guard inside
  mark58: ['six', 'corinthian', 'eagle', 1.15, [0xfffaf0, 0xfff0e0, 0x9a56a8], [both('trophy')]], // the deified Hadrian: white marble, arms of the provinces
  mark61: ['tall', 'ionic', 'trident', 1.2, [0xbfe0e0, TILE, 0x36a0b8], [both('prow', 0.95)]], // Neptune: four columns (his coin), two ships' bows
  mark62: ['round', 'corinthian', 'shield', 1.1, [0xf6e6bc, LEAD, 0x3f94a8], [both('standard')]], // Minerva in the Campus, built by Pompey
  mark71: ['low', 'tuscan', 'snake', 1.2, [0xfbf3dc, TILE, 0x4f8a4a], [['gable', 'snake', 0.72]]], // Health
  mark72: ['sky', 'tuscan', null, 1, [0xe9c98f, TILE, 0x8a4a2c], [['wall', 'disc', 1.05]]], // Sancus: the hole in the roof, the bronze discs
  mark83: ['tall', 'tuscan', 'sheaf', 1.15, [0xd9b27a, TILE, 0x7f9c44], [['side', 'italy', 1.05], both('jar', 0.7)]], // the Earth: corn, and Italy painted on the wall
  mark86: ['court', '', null, 1, [0xc9c0a0, 0xb8b8a0, 0x7a7a3c], [['yard', 'cleft', 1]]], // Mephitis: bad air out of the ground
  mark88: ['low', 'ionic', 'torch', 1.1, [0xfbe3dc, TILE, 0xc4606a], [['tree', 'tree', 0.95]]], // Juno Lucina, who brings to the light; the hair tree
  mark100: ['grotto', '', null, 1, [0xffffff, TILE, 0xffffff], []], // Egeria's spring
  mark102: ['court', '', 'snake', 0.8, [0xe8b48c, TILE, 0x9a4676], [['yard', 'simples', 1.1], ['gate', 'jar', 0.9]]], // Bona Dea: shut to men
  mark104: ['six', 'tuscan', 'helmet', 1.25, [0xd98a6a, TILE, 0xc0362c], [both('wolf')]], // Mars outside the gate, with his wolves
  mark109: ['canopy', 'tuscan', 'owl', 1.05, [0xffffff, TILE, 0x3f9cac], [['between', 'masks', 1]]], // the writers' and actors' Minerva
  mark110: ['six', 'ionic', 'wreath', 1.15, [0xfff0e4, 0xffe9d8, 0xd87a86], [both('standard')]], // Youth
  mark113: ['low', 'ionic', 'flowers', 1.2, [0xffe08a, TILE, 0x4f9a5a], [['swags', 'swag', 1]]], // Flora
  mark114: ['round', 'ionic', 'crescent', 1.35, [0xaebfe0, 0x8fa6c8, 0x3f5aa8], [both('standard', 1.05)]], // the Moon
  mark117: ['tall', 'tuscan', 'peacock', 1.2, [0xf0dcc4, TILE, 0x8a50ac], [both('cypressJuno')]], // Queen Juno, and her two cypress images
  mark118: ['tall', 'ionic', 'horn', 1.2, [0xffd98c, TILE, 0x3f9cc8], [both('swag', 0.5)]], // Fors Fortuna across the river
}
const TREE = [3.55, 0.16, 3.0]
export function partsOf(id) {
  const [form, columns, sign, size, , more] = TEMPLES[id], F = FORMS[form], out = F.parts(columns), put = (k, [x, y, z], s = 1, o) => out.push({ k: 'temple-' + k, x, y, z, s, ...o })
  if (sign) put(sign, F.top, size)
  for (const [at, k, s = 1] of more) {
    if (at === 'foot' || at === 'wall') for (const e of [1, -1]) k === 'swag' ? put(k, [e * 2.08, 4.35, 2.45], 0.72) : put(k, [e * F[at][0], F[at][1] - (at === 'wall' ? 0.78 : 0), F[at][2]], s)
    else if (at === 'side') for (const e of [1, -1]) put(k, [e * 2.86, F.side[1], F.side[2]], s, { yaw: (e * Math.PI) / 2 })
    else if (at === 'gable') out.push({ k: 'temple-' + k, x: F.gable[0], y: F.gable[1], z: F.gable[2], sx: s, sy: s, sz: s * 0.4 })
    else if (at === 'swags') for (const x of [-2.2, 0, 2.2]) put(k, [x, 3.3, 1.86], x ? 0.82 : 1.08)
    else if (at === 'tree') put(k, TREE, s)
    else if (at === 'gate') for (const e of [1, -1]) put(k, [e * 1.95, 0, 4.15], 0.62)
    else put(k, F[at], s)
  }
  return out
}
export const takes = (mark) => !OFF.has(mark.id) && (mark.id in LARGE || (mark.id in TEMPLES && !mark.gone && !mark.landmark))
export const boxesOf = (id) => FORMS[TEMPLES[id][0]].boxes
export const shutOf = (id) => FORMS[TEMPLES[id][0]].shut || null
// The larger ones, each at its own true size. The six halls (h) keep the plan of the ground one walks on: columns, tables,
// braziers and the god stand where the ground is closed (castra.js). [colours, w, d, parts]
const many = (k, at, y, h, t = 0.85) => at.map(([x, z]) => ({ k: 'temple-' + k, x, y, z, sx: (h / 4) * t, sy: h / 4, sz: (h / 4) * t }))
const set = (k, x, y, z, s = 1, o) => ({ k: 'temple-' + k, x, y, z, s, ...o })
const pair = (k, x, y, z, s = 1, o = {}) => [1, -1].map((e) => set(k, e * x, y, z, s, { ...o, ...(o.yaw && { yaw: e * o.yaw }) }))
const inside = (w, d) => { const x = w / 30, z = d / 25, s = Math.min(1.25, Math.max(0.62, x)); return [set('cult', 0, 0.09, -7.5 * z, s * 1.1), ...pair('offerings', 4.9 * x, 0.09, -1 * z, s), ...pair('brazier', 4.6 * x, 0.09, 6.5 * z, s)] }
function hall(form, w, d, up, columns, front) {
  const [W, D, col, beam, rise] = form === 'wide' ? [26.25, 21.25, 9.6, 1.35, 0.3] : [17, 30, 8.2, 1.1, 0.36]
  const x = w / 30, z = d / 25, n = front === 8 ? [3.9, 6.6, 9.3, 12] : front === 6 ? [3.9, 7.9, 12] : [3.9, 12], side = [-9, -5, -1, 3, 7]
  const at = [...n.flatMap((u) => [[u * x, 10.5 * z], [-u * x, 10.5 * z]]), ...side.flatMap((v) => [[12 * x, v * z], [-12 * x, v * z]])], X = ((12 * W) / 30 + (0.55 * W) / 26 + 0.75)
  return { parts: [{ k: 'temple-hall-' + form, sx: w / W, sy: up, sz: d / D }, ...many(columns, at, 0.09, col * up), ...inside(w, d)],
    top: [0, (col + 0.09 + beam + rise * X + 0.35) * up, 10.5 * z + 0.9], gable: [0, (col + beam + 0.35) * up, 10.5 * z + 0.95], porch: [0, (col + 0.35) * up, 10.5 * z + 0.95],
    boxes: [[0, 0, (X * 2 * w) / W, 22.6 * z, col * up, (col + beam + 1.6) * up], [0, 0, (X * w) / W, 22.6 * z, (col + beam + 1.6) * up, (col + beam + rise * X) * up], ...[1, -1].map((e) => [e * 10.8 * x, -2 * z, 3.4 * x, 17 * z, 0, col * up]), [0, -10.6 * z, 22 * x, 1.2, 0, col * up]] }
}
const wide = hall('wide', 26.25, 21.25, 1, 'ionic', 8), quirinus = hall('wide', 33.75, 26.25, 1.2, 'tuscan', 4), juno = hall('long', 20, 30, 1.08, 'corinthian', 6), writers = hall('long', 14.6, 30, 1, 'ionic', 6)
const ringOf = (n, r, zc) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) * 2 * Math.PI) / n; return [r * Math.sin(a), zc + r * Math.cos(a)] })
const GRAND = [[-9.4, 9.9], [-5.6, 9.9], [-2.2, 9.9], [2.2, 9.9], [5.6, 9.9], [9.4, 9.9], [-9.4, 5.9], [9.4, 5.9]]
const CERES = [[-11.4, 12], [-4, 12], [4, 12], [11.4, 12], [-11.4, 6.2], [-4, 6.2], [4, 6.2], [11.4, 6.2]]
export const LARGE = {
  diana: { ...wide, colours: [0xfff4e0, 0xf4ece0, 0x4f9a74], parts: [...wide.parts, set('horns', ...wide.gable, 1.25), set('crescent', ...wide.top, 2), ...pair('hind', 6, 0, 13.2, 0.95)] }, // eight columns; the great horns of the cow that hung here
  carina: { ...quirinus, colours: [0xe8c79a, TILE, 0xb8463a], parts: [...quirinus.parts, set('birds', ...quirinus.gable, 1.5), ...pair('clay', 7.4, quirinus.top[1] - 3.2, quirinus.top[2], 2), set('helmet', ...quirinus.top, 1.7), ...pair('myrtle', 8.2, 0, 15.2, 1.15), set('sundial', 14.6, 0, 14.6, 1.25)] }, // Quirinus: birds in the gable, two myrtles, the first sundial
  sol: { colours: [0xffe9b0, TILE, 0xd08a1c], parts: [{ k: 'temple-sol' }, ...many('corinthian', ringOf(16, 9.6, -2.2), 0.1, 8.4), set('sun', 0, 14.95, -2.2, 1.5), set('cult', 0, 0.1, -8.6, 1.35), ...pair('offerings', 6.1, 0.1, -1.15, 1.2), ...pair('brazier', 5.75, 0.1, 7.5, 1.2)],
    boxes: [[0, -2.2, 21, 21, 8.6, 11], [0, -2.2, 11, 11, 11, 15], ...[1, -1].map((e) => [e * 14, -2, 5.6, 21, 0, 5.6])] },
  regina: { ...juno, colours: [0xf4d8d4, 0xffe6d8, 0x8f54b0], parts: [...juno.parts, set('peacock', ...juno.top, 2), set('swag', juno.gable[0], juno.gable[1] + 1.5, juno.gable[2], 1.6), ...pair('peacock', 5.4, 0, 15.6, 1.3)] }, // Queen Juno
  minerva: { ...writers, colours: [0xd9ecec, TILE, 0x3f90a4], parts: [...writers.parts, set('owl', ...writers.top, 1.7), set('masks', 0, writers.porch[1] + 1.0, writers.porch[2] + 0.1, 1.15), ...pair('standard', 5.2, 0, 14.6, 1.25)] }, // the writers' and actors' guild
  medica: { colours: [TILE, TILE, 0x4f7f78], parts: [{ k: 'temple-medica' }, set('cult', 0, 0.07, -10.9, 1.1), ...pair('offerings', 4.9, 0.07, -1.45), ...pair('brazier', 4.6, 0.07, 9.4)],
    boxes: [[0, -2.4, 20, 20, 12.5, 21.6], [0, -2.4, 13, 13, 21.6, 31], [0, -2.4, 21, 21, 8.6, 12.5], ...[1, -1].map((e) => [e * 11.4, -6, 3.6, 17, 0, 9])] },
  northquirinal: { scale: [1.15, 1.08, 1.12], colours: [0xfbe08e, TILE, 0x4f9a5a], parts: [{ k: 'temple-grand' }, ...many('ionic', GRAND, 2.6, 9.4), set('flowers', 0, 17.2, 11.4, 2.3), set('swag', 0, 15.2, 10.95, 1.9), ...[-7.5, -3.9, 0, 3.9, 7.5].map((x) => set('swag', x, 11.9, 10.4, 1.35)), ...pair('jar', 9.6, 2.2, 13.8, 1.2)], boxes: [[0, -2.7, 21.6, 27.4, 0, 2.6], [0, -6.7, 18.4, 18.2, 2.6, 12], [0, -2.6, 23, 28.5, 12, 14.5], [0, -2.6, 12, 28.5, 14.5, 17.2], [0, 13.5, 21.6, 5.6, 0, 2.2]] },
  eastminerva: { colours: [0xe4c8a4, 0xd8dee0, 0xb05044], parts: [{ k: 'temple-grand' }, ...many('tuscan', GRAND, 2.6, 9.4), set('owl', 0, 17.2, 11.4, 2.3), set('shield', 0, 13.2, 10.95, 1.25), ...pair('standard', 9.6, 2.2, 13.8, 1.6)], boxes: [[0, -2.7, 21.6, 27.4, 0, 2.6], [0, -6.7, 18.4, 18.2, 2.6, 12], [0, -2.6, 23, 28.5, 12, 14.5], [0, -2.6, 12, 28.5, 14.5, 17.2], [0, 13.5, 21.6, 5.6, 0, 2.2]] },
  southceres: { scale: [1.1, 1.06, 1.08], colours: [0xf0c890, TILE, 0xb0492c], parts: [{ k: 'temple-ceres' }, ...many('tuscan', CERES, 1.3, 8.2, 1.05), set('sheaf', 0, 15.5, 13.6, 2.2), ...pair('clay', 7.6, 13, 13.8, 2.3), ...pair('clay', 14.4, 10.6, 13.8, 1.9), set('italy', 0, 11.7, 13.1, 1.2), set('vine', 9.5, 1.3, 13, 1.5), set('sheaf', -9.5, 1.3, 13, 1.5)], boxes: [[0, -2, 27, 31, 0, 1.3], [0, -8, 24.4, 18, 1.3, 9.5], [0, -1.9, 30, 32.4, 9.5, 12], [0, -1.9, 16, 32.4, 12, 15.4]] },
  southdiana: { scale: [1.05, 1, 1.05], colours: [TILE, TILE, 0x3f7a5c], parts: [{ k: 'temple-grove' }, set('pine', -4.6, 0.05, -5, 1.25), set('pine', 6.6, 0.05, -9.5, 1.05, { yaw: 2 }), ...pair('antlers', 3.6, 0.05, 11.5, 1.1), ...pair('hind', 6.4, 0.05, 4, 1), set('crescent', 0, 1.6, 6, 0.9)], boxes: [[0, -18.5, 28, 0.8, 0, 1.6], [-14, 0, 0.8, 37, 0, 1.6], [14, 0, 0.8, 37, 0, 1.6], [-4.6, -5, 9, 9, 9, 13]] },
}
// THE SWITCH: an id in here keeps its old drawing, its old ground, and the stalls and trees on it.
// All off: new Set([...Object.keys(TEMPLES), ...Object.keys(LARGE)])
export const OFF = new Set([])
// Its base and steps are solid (as art.js closes the ground under the old gates while it builds), and whoever is sent there comes
// to stand before the steps. OPEN: those whose ground stays as it was.
export const OPEN = new Set(['mark26', 'mark109'])
function close({ id, mark, x, z, yaw }) {
  const q = !OPEN.has(id) && shutOf(id)
  if (!q) return
  const c = Math.cos(yaw), n = Math.sin(yaw), at = (u, v) => ({ x: x + u * c + v * n, z: z - u * n + v * c }), mid = at(q[0], q[1])
  blockProp(mid.x, mid.z, q[2] - 0.6, q[3] - 0.6, yaw)
  const stop = [5.2, 6, 7].map((v) => at(0, v)).map((p) => ({ x: Math.round(p.x), z: Math.round(p.z) })).find((p) => walkable(p.x, p.z))
  if (stop) mark.arrive ??= stop
}
// On a slope it stands as high as the ground at its highest side, on its own foundation; an open one stands on the ground.
function lift({ id, x, z }) {
  if (OPEN.has(id)) return 0
  let top = 0
  for (const u of [-3, 0, 3]) for (const v of [-3.5, 0, 3.5]) top = Math.max(top, elevation(x + u, z + v) - elevation(x, z))
  return Math.min(0.7, top)
}
// Where the small ones stand (art.js sets six of them on free ground near their mark; tests/kit-temples.test.js compares), so that
// yards.js and landscape.js leave out what would stand on their steps. r: how far the thing itself reaches.
const LOTS = { mark26: [-198, -143], mark58: [-245, -499], mark61: [-365, -401], mark62: [-332, -375], mark71: [321, -721.88], mark72: [12, -563], mark83: [284, -86], mark86: [666, -564], mark88: [581.12, -306.68], mark100: [446, 695], mark102: [145, 659], mark104: [866, 1253], mark109: [-111, 465], mark110: [10, 478], mark113: [-132.47, 401.47], mark114: [-212, 394], mark117: [-161, 478], mark118: [-645.82, 654.75] }
export const onTemple = (x, z, r) => PLAN && Object.entries(LOTS).some(([id, [a, b]]) => Math.abs(x - a) < 4.3 + r && z - b > -4.4 - r && z - b < 5.2 + r && !OFF.has(id))
export const places = (asked) =>
  asked.map((o) => {
    const big = LARGE[o.id]
    if (big) return { id: o.id, name: o.id, x: o.x, z: o.z, yaw: o.yaw, scale: big.scale || 1, parts: big.parts, colours: big.colours, boxes: big.boxes }
    close(o)
    return { id: o.id, name: o.id, mark: o.mark, x: o.x, z: o.z, yaw: o.yaw, y: lift(o), scale: 1, parts: partsOf(o.id), colours: TEMPLES[o.id][4], boxes: boxesOf(o.id) }
  })
