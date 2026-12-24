// The porticoes and halls: the Saepta, the Diribitorium, the ship-sheds, the salt merchants and the Portico of Livia, put
// together from the pieces of tools/street/models/kit-porticoes.js (kit-view.js draws them). Lots, solid ground, names and taps
// are as before: columns stand where the old ones stood, because the ground under them is closed there and nowhere else.
import { elevation } from './geography.js'
const pi = Math.PI, S = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i)
const PLASTER = 0xfff1d8, OCHRE = 0xffd58f, ROSE = 0xf3b99c, PALE = 0xffffff, SAND = 0xf0d8ac, TILE = 0xffffff, OLD = 0xe9d6c4
const RED = 0xc8402c, BLUE = 0x2f7391, GOLD = 0xe8a938, GREEN = 0x6f8a45, WINE = 0x8d2c3a, HUES = [RED, BLUE, GOLD, WINE, GREEN]
// The old front row: every 4 m from 3.5 m in, but none within 2.6 m of the middle.
const row = (w) => range(Math.floor((w - 4.3) / 4) + 1).map((i) => -w / 2 + 3.5 + 4 * i).filter((u) => Math.abs(u) >= 2.6)
// A length of a building: its own spot at the height of the lot's middle, still a tap on the whole.
const cut = (o) => (id, x, z, turn, parts, more) => { const c = Math.cos(o.yaw), n = Math.sin(o.yaw); const X = o.x + x * c + z * n, Z = o.z - x * n + z * c; return { id: `${o.id}-${id}`, name: o.id, x: X, z: Z, y: elevation(o.x, o.z) - elevation(X, Z), yaw: o.yaw + turn, parts, ...more } }
const inward = (s) => (-s * pi) / 2 // for what stands at the right (1) or left (-1) edge and looks into the court
const TRIBES = 'AEM ANI ARN CAM CLA CLV COL COR ESQ FAB FAL GAL HOR LEM MAE MEN OVF PAL PAP POB POL POM PVP QVI ROM SAB SCA SER STE SVC TER TRO VEL VET VOL'.split(' ')
function northvote(o) {
  const at = cut(o), X = 18.125, Z = 97.5, colours = [PLASTER, TILE, RED], out = []
  out.push(at('floor', 0, 0, 0, range(5).map((i) => ({ k: 'port-vote-floor', z: (i - 2) * 39 }))))
  let t = 0
  for (const s of S) {
    for (const i of range(6)) {
      const parts = [{ k: 'port-vote-side' }]
      for (const j of range(3)) if (TRIBES[t]) parts.push({ k: 'port-tribe-' + TRIBES[t++], x: (j - 1) * 22 / 3, y: 3.28, z: 2.68 })
      if (i === (s > 0 ? 5 : 4)) parts.push({ k: 'port-vote-queue' })
      if (i % 3 === 1) parts.push({ k: 'port-teller', x: 3.4, y: 0.16, z: 1.7, yaw: -pi / 2, colours: [PALE, PALE, HUES[(i + (s > 0 ? 1 : 0)) % 5]] })
      out.push(at(`side${s}${i}`, s * X, (i - 2.5) * 22, inward(s), parts, { colours: [[PLASTER, OCHRE, SAND][i % 3], TILE, HUES[i % 5]], boxes: [[0, 0.45, 22, 0.9, 0, 5], [0, 1.9, 22, 4.3, 4.2, 5.8]] }))
    }
    for (const e of S) for (const i of range(2)) out.push(at(`wall${s}${e}${i}`, s * X, e * (73.875 + i * 15.75), inward(s), [{ k: 'port-vote-wall' }], { colours, boxes: [[0, 0.45, 15.75, 0.9, 0, 3.9]] }))
  }
  for (const i of range(7)) out.push(at('ropes' + i, 0, (i - 3) * 22, 0, [{ k: 'port-vote-ropes' }], { colours: [PALE, PALE, HUES[i % 5]] }))
  out.push(at('front', 0, Z, 0, [{ k: 'port-vote-front' }], { colours, thin: true, boxes: [[0, -2, 36, 4.8, 5.6, 7], [1.4, -0.9, 9.6, 1.5, 6.3, 9.2], ...row(o.w).map((u) => [u, -1, 0.9, 0.9, 0, 5.7])] }))
  out.push(at('back', 0, -Z, 0, [{ k: 'port-vote-back' }], { colours, boxes: [[0, 0.25, 36, 0.6, 0, 5.7], [0, 1.4, 36, 3.2, 5, 6.2]] }))
  return out
}
function diribitorium(o) {
  const at = cut(o), Z = 24.375, us = row(o.w), out = []
  for (const i of range(8)) {
    const m = (i - 3.5) * 20, mine = us.filter((u) => Math.abs(u - m) < 10)
    const parts = [{ k: 'port-count-bay' }, ...mine.flatMap((u) => [{ k: 'port-count-column', x: u - m, z: Z - 1 }, { k: 'port-count-half', x: u - m, z: 1 - Z }])]
    if (i === 3) parts.push({ k: 'port-count-gate', x: -0.5 - m, z: Z - 0.3 })
    if (i > 1 && i < 6) parts.push({ k: 'port-count-clerk', x: mine[2] - m - 0.75, z: Z - 1.2, yaw: i % 2 ? 0.3 : 0.55, colours: [PALE, PALE, HUES[i % 5]] })
    out.push(at(i, m, 0, 0, parts, { colours: [PLASTER, i % 2 ? 0xfbeee4 : TILE, BLUE], thin: true, boxes: [[0, 0, 20, 2 * Z, EAVES, 17.2], [0, 0.4 - Z, 20, 0.8, 0, 9.4], ...mine.map((u) => [u - m, Z - 1, 0.9, 0.9, 0, 9])] }))
  }
  for (const s of S) out.push(at('end' + s, s * 80, 0, inward(s), [{ k: 'port-count-end' }, ...[-12.4, 4.1].map((x, i) => ({ k: 'port-teller', x: x + 1.5, y: 0.16, z: 1.12, colours: [PALE, PALE, HUES[i + (s > 0 ? 2 : 0)]] }))], { colours: [PLASTER, TILE, RED], boxes: [[0, 0.45, 2 * Z, 0.95, 0, 9.4], [0, 0.45, 24, 0.95, 9.4, 13.4], [0, 2, 33, 1.3, 0, 1.4]] }))
  return out
}
const EAVES = 9.4
const LAID = { 1: [['gear', 2, 12]], 3: [['keel', -2, 4]], 4: [['gear', -1.6, 17]], 6: [['gear', 2, -8]], 8: [['keel', 2, -3]], 9: [['gear', -1.8, 14]], 11: [['gear', 1.8, -2]] } // low things on the slips: what, across, along
function navalia(o) {
  const at = cut(o), X = o.w / 2, Z = o.d / 2, us = row(o.w), out = [], hue = [RED, BLUE, GOLD, WINE, 0x5f8f86]
  for (const i of range(13)) {
    const m = us[0] + 4 + 8 * i, has = (u) => us.some((v) => Math.abs(v - u) < 0.1), ends = i === 12 ? [-4, 4] : [-4]
    const stand = (z, ram) => [...ends.map((x) => ({ k: ram === undefined ? 'port-ship-post' : 'port-ship-low', x, z })), ...(has(m) ? [{ k: ram === undefined ? 'port-ship-post' : 'port-ship-tall', z }] : []), ...(ram ? [{ k: 'port-ship-ram', x: -4, z }] : [])]
    const colours = [[PLASTER, SAND, OCHRE][i % 3], i % 2 ? OLD : TILE, hue[i % 5]], posts = [...ends, ...(has(m) ? [0] : [])]
    out.push(at('mouth' + i, m, Z, 0, [{ k: 'port-ship-front' }, { k: 'port-ship-slip', z: -Z }, ...(LAID[i] || []).map(([k, x, z]) => ({ k: 'port-ship-' + k, x, z: z - Z })), ...stand(-1, i % 3 === 0 || i === 6 || i === 7)], { colours, thin: true, boxes: [[0, -3.5, 8, 7.8, 5.2, 7.4], [0, -3.5, 3.4, 7.8, 7.4, 8.9], ...posts.map((x) => [x, -1, 0.8, 0.8, 0, 5.4])] }))
    out.push(at('head' + i, m, -Z, 0, [{ k: 'port-ship-back' }, ...(has(m) && i % 2 ? [{ k: 'port-windlass' }] : []), ...stand(1)], { colours, thin: true, boxes: [[0, 0.3, 8, 0.6, 0, 7.4], [0, 3.6, 8, 7.8, 5.2, 7.4], [0, 3.6, 3.4, 7.8, 7.4, 8.9]] }))
  }
  for (const s of S) {
    for (const i of range(3)) out.push(at(`wall${s}${i}`, s * X, (i - 1) * 21.25, inward(s), [{ k: 'port-ship-wall' }], { colours: [SAND, TILE, RED], boxes: [[0, 0.5, 21.25, 1, 0, 3]] }))
    out.push(at('ship' + s, s * X, 0, inward(s), [{ k: s < 0 ? 'port-ship-old' : 'port-ship-new', yaw: 0 }, { k: 'port-ship-tools', x: s * 1.5 }, ...[-6.5, 6.8].map((x, i) => ({ k: 'port-caulker', x, z: 3, yaw: pi, colours: [PALE, PALE, [OCHRE, BLUE][i]] }))], { small: 2, boxes: [[0, 2.1, 38, 2.6, 0.9, 4.8]] }))
  }
  return out
}
function southporticus(o) {
  const at = cut(o), GOODS = ['heap', 'sacks', 'door', 'heap', 'scale', 'heap', 'sacks', 'heap', 'door', 'scale', 'sacks', 'heap']
  return range(12).map((i) => {
    const parts = [{ k: 'port-salt-bay' }, { k: 'port-salt-' + GOODS[i] }]
    if (i === 0) parts.push({ k: 'port-salt-end', x: -4.5 }); if (i === 11) parts.push({ k: 'port-salt-end', x: 4.5, yaw: 0, sx: -1 })
    parts.push(i % 3 === 1 ? { k: 'port-salt-hoist' } : { k: 'port-salt-patch', sx: i % 2 ? -1 : 1 })
    if (i === 5) parts.push({ k: 'port-salt-sign', x: 4.5 })
    if (i === 1 || i === 7) parts.push({ k: 'port-teller', x: 2.6, y: 0.5, z: 6.8, yaw: -0.8, colours: [PALE, PALE, [BLUE, GREEN][i % 2]] })
    if (i === 4) parts.push({ k: 'port-teller', x: -1.1, y: 0.5, z: 7.9, yaw: pi, colours: [PALE, PALE, OCHRE] })
    if (i === 3 || i === 9) parts.push({ k: 'port-mule', x: 1.6, y: 0.5, z: 8, yaw: pi / 2 + 0.3 }, { k: 'port-teller', x: -0.9, y: 0.5, z: 8.3, yaw: pi / 2, colours: [PALE, PALE, RED] })
    return at(i, (i - 5.5) * 9, 0, 0, parts, { colours: [[0xf7e3bf, 0xefd3a4, 0xf9ead0][i % 3], [TILE, OLD, 0xf6e4d2][i % 3], HUES[i % 5]], boxes: [[0, -3.9, 9, 16.2, 0, 6.6], [0, -3.9, 6, 16.2, 6.6, 8.6], [0, 8.2, 9, 8.2, 4.7, 6.8], ...S.map((s) => [s * 3.85, 11.1, 1.3, 1, 0, 4.8]), ...(i === 5 ? [[4.5, 11.6, 7.2, 0.8, 5, 9]] : [])] })
  })
}
function liviawalk(o) {
  const at = cut(o), X = o.w / 2, Z = o.d / 2, us = row(o.w), out = []
  const beds = range(8).map((i) => (i - 3.5) * 12)
  for (const [i, m] of beds.entries()) {
    const l = i === 7 ? 6.75 : 6, mine = us.filter((u) => u > m - 6 && u <= m + l), stand = []
    for (const u of mine) { // two rows of columns where the ground is closed, one beside the way in
      stand.push({ k: 'port-livia-column', x: u - m, z: -1.4 }); if (Math.abs(u) > 7) stand.push({ k: 'port-livia-inner', x: u - m, z: -0.5 })
      if (us.includes(u + 4) && u + 2 < m + 8 && Math.abs(u + 2) > 6) stand.push({ k: 'port-livia-rail', x: u + 2 - m, z: -1.15 })
    }
    out.push(at('front' + i, m, Z, 0, [{ k: 'port-livia-front' }, ...stand, ...(i === 3 ? [{ k: 'port-livia-gate', x: -m }] : [])], { colours: [PLASTER, TILE, RED], thin: true, boxes: [...(i === 3 ? [[-m, -0.8, 9.2, 2.6, 5.2, 8.5]] : []), [0, -2.3, 12, 5.4, 5.1, 6.8], ...mine.map((u) => [u - m, -1, 0.8, 1.5, 0, 5.2])] }))
    out.push(at('back' + i, m, -Z, 0, [{ k: 'port-livia-back' }, ...mine.map((u) => ({ k: 'port-livia-half', x: u - m, z: 1 }))], { colours: [ROSE, TILE, RED], boxes: [[0, 0.25, 12, 0.5, 0, 6.4], [0, 2.4, 12, 5, 5, 6.7]] }))
  }
  out.push(at('court', 0, 0, 0, beds.map((m) => ({ k: 'port-livia-floor', x: m }))))
  for (const [i, m] of [-37, -28, -19, 19, 28, 37].entries()) out.push(at('vine' + i, m, 0, 0, [{ k: 'port-vine', ...(i % 2 && { yaw: pi }) }], { thin: true, boxes: [[0, 0, 8, 24, 4.5, 5.6]] }))
  for (const s of S) out.push(at('side' + s, s * X, 0, inward(s), [{ k: 'port-livia-side' }, { k: s > 0 ? 'port-concord' : 'port-fountain' }, { k: 'port-vine-stem', x: s * 5.4 }, s > 0 ? { k: 'port-vinedresser', x: 6.35, z: 1.7, yaw: -0.5 } : { k: 'port-bench', x: 5.4, z: 1.7 }], { colours: [ROSE, TILE, RED], boxes: [[0, 0.45, 2 * Z, 0.9, 0, 6.4], [0, 1.8, 2 * Z, 4.2, 5, 6.7]] }))
  return out
}
// ---- the three by the Circus Flaminius
function octavius(o) {
  const at = cut(o), X = o.w / 2, Z = o.d / 2, L = o.w / 8, us = row(o.w), out = []
  for (const i of range(8)) {
    const m = (i - 3.5) * L, mine = us.filter((u) => Math.abs(u - m) <= L / 2)
    const parts = [{ k: i % 2 ? 'port-oct-bay-b' : 'port-oct-bay' }, ...mine.flatMap((u) => [{ k: 'port-oct-column', x: u - m, z: Z - 1 }, { k: 'port-oct-half', x: u - m, z: 1 - Z }]), ...mine.filter((u) => us.includes(u + 4) && Math.abs(u + 2) > 6 && u + 2 < m + L / 2 + 1).map((u) => ({ k: 'port-oct-shield', x: u + 2 - m }))]
    if (i === 3) parts.push({ k: 'port-oct-gate', x: -m })
    if (i === 2 || i === 5) parts.push({ k: 'port-polisher', x: mine[1] - m, z: Z - 1, colours: [PALE, PALE, i > 3 ? RED : BLUE] })
    out.push(at(i, m, 0, 0, parts, { colours: [i % 2 ? 0xffe6c4 : PLASTER, i % 2 ? OLD : TILE, BLUE], thin: true, boxes: [[0, 0, L, o.d + 0.6, 6.2, 9.4], [0, 0.25 - Z, L, 0.5, 0, 6.9], ...mine.map((u) => [u - m, Z - 1, 0.9, 0.9, 0, 6.2]), ...(i === 3 ? [[-m, 6.6, 9, 1.2, 6.6, 8.9]] : [])] }))
  }
  for (const s of S) out.push(at('end' + s, s * X, 0, inward(s), [{ k: 'port-oct-end' }, s > 0 ? { k: 'port-oct-prow' } : { k: 'port-oct-painter', colours: [PALE, PALE, GOLD] }], { colours: [PLASTER, TILE, BLUE], boxes: [[0, 0.45, o.d, 0.9, 0, 6.9], [0, 0.45, 7, 0.9, 6.9, 9.2]] }))
  return out
}
// What a walled court is made of: a floor, two sides, a back and a front.
function court(o, { name, column, h, side, back = [], colours }) {
  const at = cut(o), X = o.w / 2, Z = o.d / 2, us = row(o.w), roof = (l) => [[0, 0.45, l, 0.9, 0, h], [0, 1.8, l, 4.2, h - 0.8, h + 0.8]]
  return [at('court', 0, 0, 0, [{ k: `port-${name}-floor` }]),
    ...S.map((s) => at('side' + s, s * X, 0, inward(s), [{ k: `port-${name}-side` }, ...side(s)], { colours, boxes: roof(o.d) })),
    at('back', 0, -Z, 0, back, { colours, boxes: [...roof(o.w), [0, 0.6, 7, 1.3, h, h + 2.5]] }),
    at('front', 0, Z, 0, [{ k: `port-${name}-front` }, ...us.map((u) => ({ k: column, x: u, z: -1 }))], { colours, thin: true, boxes: [[0, -1.9, o.w, 4.6, h - 1, h + 0.7], [0.2, -0.8, 7.2, 1.4, h, h + 2.3], ...us.map((u) => [u, -1, 0.9, 0.9, 0, h - 0.6])] })]
}
const ROBES = [0xf3dcb0, 0xd98a7a, 0x9fc0c4, 0xe3b45c, 0xb7c08a, 0xcaa3b8, 0xf0e6d2, 0x7fa3b8, 0xe0a083]
function philippus(o) {
  let n = 0
  const muses = (xs) => xs.map((x) => ({ k: 'port-muse-' + [0, 1, 2, 3][n % 4], x, colours: [PALE, PALE, ROBES[n++]] }))
  return court(o, { name: 'phil', column: 'port-phil-column', h: 6.2, colours: [ROSE, TILE, BLUE], back: [{ k: 'port-phil-temple' }], side: (s) => (s < 0 ? [...muses([-9.2, -4.6, 0, 4.6, 9.2]), { k: 'port-player', x: 2.1, colours: [PALE, PALE, RED] }] : [...muses([-9.2, -4.6, 0, 9.2]), { k: 'port-wigs', x: 4.6, colours: [PALE, PALE, WINE] }]) })
}
function minucia(o) {
  const NUM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'], what = ['serve', 'wait', 'corn', 'serve', 'wait', 'serve', 'corn', 'wait']
  return court(o, { name: 'min', column: 'port-min-column', h: 5.8, colours: [OCHRE, OLD, GREEN], back: [{ k: 'port-min-back' }], side: (s) => range(4).flatMap((i) => { const k = i + (s > 0 ? 4 : 0), x = -7.2 + 4.8 * i; return [{ k: 'port-number-' + NUM[k], x, y: 3.2, z: 1.13 }, { k: 'port-min-' + what[k], x, colours: [PALE, PALE, HUES[k % 5]] }] }) })
}
const ALL = { northvote, diribitorium, navalia, southporticus, liviawalk, octavius, philippus, minucia }
export const OFF = ['octavius', 'philippus', 'minucia'] // ids that keep their old drawing (these three: until they have been seen)
export const takes = (mark) => mark.id in ALL && !OFF.includes(mark.id)
export const places = (asked) => asked.flatMap((o) => ALL[o.id](o))
