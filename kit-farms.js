// The working places: farms, workshops, stores, the Emporium and the camp of the guards, put together from the pieces of
// tools/street/models/kit-farms.js (kit-view.js draws them). Lots, solid ground, names and taps are as before.
const pi = Math.PI, PLASTER = 0xfff1d8, OCHRE = 0xffd58f, ROSE = 0xf3b99c, PALE = 0xffffff, SAND = 0xf0d8ac, TILE = 0xffffff, OLD = 0xe9d6c4, DARK = 0xf0bfa6
const RED = 0xc8402c, BLUE = 0x2f7391, GOLD = 0xe8a938, GREEN = 0x6f8a45, WINE = 0x8d2c3a
// [piece, [walls, roofs, cloth], [[x, z, width, depth, from, to], ...]: what stops the lens and a tap]
const SMALL = {
  northviminal: ['fullery', [PLASTER, TILE, BLUE], [[0, -4.6, 23, 10, 0, 6.7], [-7.3, 2.1, 9.6, 3.6, 2.4, 4], [0, 7, 23, 0.6, 2.4, 5.4]]],
  northorchards: ['orchards', [SAND, OLD, GREEN], [[0, 3.6, 15, 7.4, 3.4, 5.4], [0, 3.8, 11.5, 2.4, 0, 3.4], [-8, -5, 3, 3, 1.6, 4.6], [0, -5.4, 3, 3, 1.6, 4.6], [8, -5, 3, 3, 1.6, 4.6]]],
  southwarehouses: ['stores', [SAND, TILE, RED], [[-11.8, -5, 21, 21, 0, 9.4], [11.8, -5, 21, 21, 0, 9.4], [0, 9, 4, 5, 0, 5], [0, 10.6, 1.4, 2, 5, 11.2], [-13, 12.6, 14, 4.4, 0, 1.8], [13, 12.4, 14, 4, 0, 2]]],
  southappia: ['stables', [ROSE, TILE, RED], [[-10.4, -3, 13.4, 14.6, 0, 8.8], [6.6, -6, 21, 8, 0, 6.5], [11.6, 5.6, 3, 5, 0, 2.6]]],
  southfarms: ['dovecote', [PLASTER, OLD, GREEN], [[-8, -4.8, 17.6, 11.4, 0, 6], [7.6, -5, 8, 8, 0, 12.6], [6.6, 5.4, 12, 3, 0, 3.4]]],
  westjaniculum: ['watch', [SAND, TILE, RED], [[0, -2, 11.8, 11.8, 0, 16.8], [2.6, -2, 5.4, 0.8, 18.6, 23], [0, 14.1, 28, 1, 0, 3], [0, -14.1, 28, 1, 0, 3], [14.1, 0, 1, 28, 0, 3], [-14.1, 0, 1, 28, 0, 3]]],
  westdyers: ['dyers', [OCHRE, TILE, WINE], [[0, -4.6, 25.4, 8.8, 0, 4.9], [0, -1.6, 24, 0.8, 5, 8.4], [0, -6.4, 24, 0.8, 5, 9], [-8.1, 4.4, 7, 2.8, 0, 1.9], [8.1, 4.4, 7, 2.8, 0, 1.9]]],
  westkiln: ['pottery', [ROSE, TILE, RED], [[6.2, -1.6, 7.4, 7.4, 0, 6.4], [-6, -4.9, 10.8, 7.4, 0, 5], [-6, 0.6, 10.8, 4, 2.2, 3.8]]],
  westferry: ['ferry', [PLASTER, OLD, BLUE], [[-3.6, -1.6, 8.4, 12.2, 3.6, 6.3], [-3.6, -0.6, 4, 13, 0, 3.6], [5.4, -4.4, 7.6, 6.6, 0, 4.4], [5.4, 2.6, 7, 2, 0.6, 2.4]]],
  westplain: ['fold', [PALE, PALE, GREEN], [[-7.4, -4.2, 7.6, 7.6, 0, 7], [6.4, -6.9, 13.6, 6.2, 1.8, 3.8]]],
  westolives: ['olives', [SAND, TILE, GREEN], [[-9, -4.9, 10.6, 7.6, 0, 5], [5.4, -4.4, 17.2, 7, 0, 5]]],
  westgrain: ['grain', [PALE, OLD, GOLD], [[-5.6, -6.8, 8.8, 5.8, 0, 5.8], [8.1, 0.8, 5, 5, 0, 5.4], [8.3, 6.4, 4.4, 4.4, 0, 4.4]]],
  eastweavers: ['weavers', [ROSE, TILE, RED], [[0, -3.2, 25.2, 11.6, 0, 9.2]]],
  eastkilns: ['twins', [OCHRE, OLD, RED], [[4.2, -2.6, 5.8, 5.8, 0, 8], [10.1, -2.6, 5.8, 5.8, 0, 8], [-7.4, -4.6, 12, 9.2, 0, 5.6], [-8.2, 1.6, 10.4, 4, 2.2, 4]]],
  eastlamps: ['lamps', [PLASTER, TILE, BLUE], [[0, -2.4, 14.2, 7.6, 0, 4.9], [0.6, 0.3, 5.4, 3.2, 4.6, 8]]],
  eastrelay: ['relay', [SAND, TILE, RED], [[0, -7.4, 33, 6, 0, 4.4], [12.2, -1.2, 9, 8, 0, 7.1], [-9.9, 9.8, 13.4, 1, 0, 3], [9.9, 9.8, 13.4, 1, 0, 3], [0, 9.8, 7.6, 2.4, 4.4, 6.6], [-6.6, 2.4, 3, 4, 0, 3]]],
  eastcartwright: ['cartwright', [PLASTER, OLD, RED], [[-2.6, -2.6, 12, 10, 3.6, 6.6], [-2.6, -7, 11, 0.6, 0, 4.3], [-2.6, 2.4, 3.4, 0.8, 3.4, 6.9], [-3.2, -2.6, 2.4, 4, 0, 2]]],
  eastshields: ['shields', [OCHRE, TILE, RED], [[0, -3.2, 19, 8.8, 0, 7.2]]],
  eastpress: ['presses', [SAND, OLD, GREEN], [[0, -5.6, 23.6, 7.8, 0, 5.5], [-6.6, 3, 3, 9.6, 0, 4], [6.6, 3, 3, 9.6, 0, 4]]],
  eastgranary: ['granary', [PALE, TILE, GOLD], [[0, -2.4, 15, 11, 0, 8.6], [0, 5.8, 3, 7, 0, 2.6]]],
  northbenches: ['benches', [PALE, PALE, RED], [[0, 0.4, 25.8, 9.4, 0, 3.4], [0, -1.3, 26.4, 7.6, 7.4, 9.3]]],
  northturn: ['posts', [PALE, PALE, PALE], [[0, 0, 11.6, 4.4, 0, 1.3], [-3.2, 0, 2.2, 2.2, 1.2, 6.6], [0, 0, 2.2, 2.2, 1.2, 6.6], [3.2, 0, 2.2, 2.2, 1.2, 6.6]]],
  northmuster: ['muster', [PALE, PALE, PALE], [[0, -1.6, 9.8, 6.6, 0, 1.7], [-9.4, -5, 6.4, 8, 0, 3.6], [9.4, -5, 6.4, 8, 0, 3.6], [0, -4.2, 9.6, 0.6, 3, 8]]],
  northtargets: ['targets', [PALE, PALE, PALE], [[0, -1.7, 21.4, 2.2, 0, 2.2], [0, 0.6, 18.6, 1, 0, 3]]],
}
const ALL = { ...SMALL, emporium: 1, fortress: 1 }
export const OFF = ['fortress'] // (the camp: in its front gate the wall can fill the whole picture) ids that keep their old drawing, e.g. ['fortress', 'emporium']
export const takes = (mark) => mark.id in ALL && !OFF.includes(mark.id)
// A part of a large place: its own spot, still a tap on the whole.
const cut = (o) => (id, x, z, turn, parts, more) => { const c = Math.cos(o.yaw), n = Math.sin(o.yaw); return { id: `${o.id}-${id}`, name: o.id, x: o.x + x * c + z * n, z: o.z - x * n + z * c, yaw: o.yaw + turn, parts, ...more } }
const LEN = 28.46, STORES = ['crates', 'jarstore', 'grainstore', 'marble', 'jarstore', 'grainstore'], HUES = [RED, BLUE, GOLD, WINE, GREEN]
function emporium(o) {
  const at = cut(o), out = [at('gate', 0, 0, 0, [{ k: 'farm-gateway', z: 5 * LEN }], { colours: [PLASTER, TILE, BLUE], thin: true, boxes: [[-11.6, 5 * LEN, 12.6, 1.4, 0, 8.6], [11.6, 5 * LEN, 12.6, 1.4, 0, 9.6], [0, 5 * LEN, 15.6, 2.6, 6.4, 10.6]] })]
  for (let i = 0; i < 10; i++) out.push(at(i, 0, (i - 4.5) * LEN, 0, [{ k: 'farm-bays' }, { k: 'farm-' + STORES[i % 6] }], { colours: [[PLASTER, OCHRE, SAND][i % 3], [0xffffff, 0xf6e4d2, 0xffeedd][(i * 2) % 3], HUES[i % 5]], boxes: [[-12.3, 0, 11.2, LEN, 0, 8.8], [12.3, 0, 11.2, LEN, 0, 9.8]] }))
  return out
}
function fortress(o) {
  const at = cut(o), WALLS = [PLASTER, TILE, RED], S = [-1, 1], out = []
  // First what stands in the very middle, so that whoever looks the camp up finds its centre.
  out.push(at('standards', 0, 0, 0, S.flatMap((s) => [-45.5, 14, 86.3].map((z) => ({ k: 'farm-eagle', x: s * 11, z }))), { boxes: S.flatMap((s) => [-45.5, 14, 86.3].map((z) => [s * 11, z, 1.4, 1.4, 0, 8])) }))
  for (const [i, turn] of [0, pi / 2, pi, -pi / 2].entries()) out.push(at('ground' + i, 0, 0, turn, [{ k: 'farm-ground', ...(i % 2 ? { sx: 101.8 / 111, sz: 111 / 101.8 } : {}) }]))
  const wall = (id, x, z, turn, len) => out.push(at('wall' + id, x, z, turn, S.map((s) => ({ k: 'farm-rampart', x: (s * len) / 4, sx: len / 38 })), { boxes: [[0, 0, len, 4.8, 0, 6]] }))
  const tower = (id, x, z) => out.push(at('tower' + id, x, z, 0, [{ k: 'farm-tower' }], { colours: WALLS, boxes: [[0, 0, 14.6, 14, 0, 9]] }))
  for (const e of S) {
    out.push(at('gate' + e, 0, e * 104.3, e > 0 ? 0 : pi, [{ k: 'farm-campgate' }], { colours: WALLS, thin: true, boxes: [[0, 0, 15.2, 7, 6, 9.8]] }))
    for (const s of S) {
      wall(`${e}${s}a`, s * 37.75, e * 104.3, e > 0 ? 0 : pi, 31.7); wall(`${e}${s}b`, s * 87.1, e * 104.3, e > 0 ? 0 : pi, 37.8)
      wall(`${e}${s}c`, s * 113.3, e * 26.1, (s * pi) / 2, 38.2); wall(`${e}${s}d`, s * 113.3, e * 78.2, (s * pi) / 2, 38.2)
      for (const x of [14.6, 60.9, 113.3]) tower(`${e}${s}${x}`, s * x, e * 104.3)
      tower(`${e}${s}m`, s * 113.3, e * 52.2)
      // The barracks: verandas to the middle, the officers at the outer end.
      for (const [j, x] of [52.4, 87.75].entries()) for (const h of S) {
        const outer = h === e, z = e * 51.3 + h * 18.08, turn = s > 0 ? pi : 0
        out.push(at(`rooms${e}${s}${j}${h}`, s * x, z, turn, [{ k: 'farm-barrack' }, ...(outer ? [{ k: 'farm-centurion', z: (s > 0 ? -1 : 1) * h * 13.6 }] : [])], { colours: [j ? OCHRE : PLASTER, j ? OLD : TILE, RED], boxes: [[0, 0, 19, 36.15, 0, 6.6], [10.9, 0, 3.4, 36.15, 2.4, 3.8], ...(outer ? [[0, (s > 0 ? -1 : 1) * h * 13.6, 19.2, 9, 0, 8.4]] : [])] }))
      }
    }
  }
  for (const s of S) {
    tower('side' + s, s * 113.3, 0)
    out.push(at('tables' + s, s * 23.2, -21.5, 0, [{ k: 'farm-mess', z: -7.6 }, { k: 'farm-mess', z: 7.5, yaw: pi }, { k: 'farm-trophy', x: -s * 3.7, z: -21.6 }], { boxes: [[0, -7.6, 9.8, 6.6, 3, 3.7], [0, 7.5, 9.8, 6.6, 3, 3.7], [-s * 3.7, -21.6, 3.4, 3.4, 0, 6.6]] }))
    const at4 = [26.8, 42, 57.1, 72.3], m = 49.5
    out.push(at('drill' + s, s * 30.5, m, 0, at4.flatMap((z) => [{ k: 'farm-rack', x: s * 4.8, z: z - m, yaw: s > 0 ? pi : 0 }, { k: 'farm-dummy', x: -s * 4.9, z: z - m }]), { boxes: at4.flatMap((z) => [[s * 4.8, z - m, 1.8, 5.8, 0, 2.6], [-s * 4.9, z - m, 2, 1.2, 0, 3]]) }))
  }
  out.push(at('shrine', 0, -71.7, 0, [{ k: 'farm-shrine' }], { colours: [PLASTER, 0xf2d2bc, RED], thin: true, boxes: [[0, -16.7, 40, 1.2, 0, 8], [-17.7, 0, 4, 34, 0, 8], [17.7, 0, 4, 34, 0, 8], [0, 0, 40.4, 35.4, 7.4, 13.4], [0, -14.4, 7, 3.6, 0, 6]] }))
  return out
}
export const places = (asked) => asked.flatMap((o) => {
  if (o.id === 'emporium') return emporium(o)
  if (o.id === 'fortress') return fortress(o)
  const [k, colours, boxes] = SMALL[o.id]
  return [{ id: o.id, name: o.id, x: o.x, z: o.z, yaw: o.yaw, parts: [{ k: 'farm-' + k }], colours, boxes }]
})
