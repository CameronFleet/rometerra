// A crowd for the great buildings (Colosseum, Circus, theatres): cheap people who match the game's citizens, seated by rank.
// Three separate parts. No three.js is loaded here: crowd() is handed the one the page already has.
//   fill(rows, options)  who sits where: plain data, the same every time for the same seed
//   figures              the meshes: seated and standing, seated ones in three grades (fine, plain, slight); and `clump`, a few neighbours from far off
//   crowd(T, people)     draws them: at most 7 draws near and 1 far. { fine }: how many of the nearest are drawn in full, .eye(x, y, z) from where. { paths }: who walks the steps between the rows, selling, or late. .share(0..1) .cheer(0..1) .wave(0..1) .time(seconds) .lamp(0..1) .version('near' | 'far' | 'none')
//     .leap(0..1) up from their seats all at once; .boo(0..1) fists and leaning forward; .look(x, z, 0..1) where heads turn; .stir(x, z, reach, 0..1) those round a
//     spot are the loudest, so a race draws a wave of people along with it. By themselves they sway, clap, look about and lean over to a neighbour.
// Reduced motion: the crowd moves only when it is told to. For people who ask for less motion, hold the clock still, leave the wave at 0 and
//   set the cheer without easing. The kit cannot know, so the page has to do this.
//
// A building brings only its rows: { line: [[x, z], ...] with the show on the left hand as you walk along it (see `turn`), y: height of the seat,
//   rank: a name in RANKS, first: 0 for the rows that fill first to 1 for the last, mix: 0 all in the rank's own dress to 1 mixed,
//   stand: true for people on their feet (y is then the floor), full: share of the places ever taken, free(x, z): may somebody sit here?,
//   knee: how far the knees may reach, in metres, behind a parapet; glow: 0..1, how much lamplight falls on the row,
//   and, instead of what the rank says: cloaks: [colours] for the ones not in the rank's own dress, some: the least share of them, grey: share of grey heads;
//   keep: true if the row must not be thinned out to meet `triangles` }
// Everyone has a number `when`: they are there once the share reaches it. So turning the dial only changes how many are drawn, never who sits where.

const pi = Math.PI, { sin, cos, hypot, min, max, floor, round, atan2, abs, sign } = Math

// ---- Who: dress, hair and the marks the shader paints. Colours as the game's citizens wear them.
const WHITE = [0xf6eedd, 0xefe4cd, 0xf3e9d6, 0xe9dcc2], WOOL = [0xe2d0ad, 0xd6bf97, 0xcbb089, 0xeadcc0], DYED = [0xb8432f, 0xd9892f, 0x2f7f7c, 0x35588c, 0xc4604a, 0x8d2f33, 0xe0a53c, 0x6d8a4a]
const DARK = [0x5a4335, 0x463a36, 0x6b4f3a, 0x514a48, 0x75563a, 0x3f3a44], STOLA = [0xc85f6a, 0xe0a53c, 0x3b8a86, 0x86608f, 0xd98a5c, 0x4d6fa3, 0xefe0c4, 0xb4483d]
const SKIN = [0xbc754f, 0x8d4832, 0xe7a674, 0xcf8a5f], HAIR = [0x2a1610, 0x3c231b, 0x1d1210, 0x5c3520, 0x7a4a26]
export const TOGA = 1, BROAD = 2, NARROW = 3 // painted folds; and with them a senator's broad stripe, or a knight's two narrow ones
export const RANKS = { // own: the rank's dress. other: what is mixed in, at least `some` of the time and more as a row's `mix` grows
  senator: { own: WHITE, mark: BROAD, other: WHITE, some: 0, grey: 0.18 },
  knight: { own: WHITE, mark: NARROW, other: [0xb8432f, 0x8d2f33, 0xd9892f, 0x35588c, 0x2f7f7c], some: 0.34, grey: 0.15 }, // the others have a cloak on
  citizen: { own: [...WHITE, ...WOOL], mark: TOGA, other: DYED, some: 0.25, grey: 0.15 },
  poor: { own: DARK, mark: 0, other: [...WOOL, 0x8a5a3a, 0x7b3a2e], some: 0.25, grey: 0.15 },
  woman: { own: STOLA, mark: 0, other: STOLA, some: 0, grey: 0.05, veil: 0.55 },
  vestal: { own: [0xfaf4e6], mark: 0, other: [0xfaf4e6], some: 0, grey: 0, veil: 1 },
  attendant: { own: [0xb03528], mark: 0, other: [0xb03528], some: 0, grey: 0 },
}

// ---- Where. A small seeded dice, and smooth noise in space for clusters.
const hash = (a, b, c, s) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1440662683) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; return (h >>> 0) / 4294967296 }
function noise(x, y, z, s) {
  const i = floor(x), j = floor(y), k = floor(z), e = (t) => t * t * (3 - 2 * t), u = e(x - i), v = e(y - j), w = e(z - k), m = (a, b, t) => a + (b - a) * t
  const l = (j, k) => m(hash(i, j, k, s), hash(i + 1, j, k, s), u)
  return m(m(l(j, k), l(j + 1, k), v), m(l(j, k + 1), l(j + 1, k + 1), v), w)
}
// options: seed; room: metres for each person; packed: 0 many empty places between parties to 1 hardly any; clusters: how unevenly a part-full house fills, 0 hardly to 1; turn: 1 if the show is on the left of
// each line, -1 on the right; favour(x, y, z): 0..1, the parts the camera sees most
// fill first; triangles: the most a full house may cost (whole parties are left out, evenly, to keep to it); extra: single people [{ x, y, z, yaw, rank, stand, when }];
// views: where walkers can be, [{ at: [[x, z], ...], close, middle, side }]: within `close` metres people get the full mesh, within `middle` the one that is
// closed all round, and so does everyone seen edge-on or from behind within `side`; the rest are only ever seen from the front;
// round(x, z): 0..1, the place in the wave, such as the distance along the row (without it, the angle round the middle).
export function fill(rows, { seed = 1, room = 1.02, packed = 0.6, clusters = 0.62, turn = 1, views = [], round: place = (x, z) => atan2(x, z) / (2 * pi) + 0.5, favour = () => 0, triangles = 40000, extra = [] } = {}) {
  let s = seed >>> 0
  const dice = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const grade = (p) => {
    let g = 0
    const sx = sin(p.yaw), cz = cos(p.yaw)
    for (const { at, close, middle, side } of views) for (const [x, z] of at) {
      const X = x - p.x, Z = z - p.z, d = hypot(X, Z)
      if (d < close) return 2
      if (d < middle || (d < side && X * sx + Z * cz < 0.38 * d)) g = 1
    }
    return views.length ? g : 1
  }
  const pick = (l) => l[floor(dice() * l.length)], people = []
  const dress = (p, rank, mix = 0, { cloaks, some, grey } = {}) => {
    const r = { ...RANKS[rank] }
    if (cloaks) r.other = cloaks
    if (some !== undefined) r.some = some
    if (grey !== undefined) r.grey = grey
    const own = dice() >= r.some + (1 - r.some) * mix * 0.6
    p.rank = rank; p.cloth = pick(own ? r.own : r.other); p.mark = own ? r.mark : 0; p.skin = pick(SKIN)
    p.hair = r.veil && dice() < r.veil ? p.cloth : dice() < r.grey ? pick([0xa8957e, 0x7d6a58]) : pick(HAIR)
    p.phase = dice(); p.lean = 0.5 + (dice() - 0.4) * 0.8; p.arms = dice() < 0.07 ? 0.5 + dice() * 0.5 : 0; p.size = 0.93 + dice() * 0.13
    p.round = place(p.x, p.z)
    return p
  }
  let party = 0, run = 0
  for (const row of rows) {
    const L = row.line, far = [0]
    for (let i = 1; i < L.length; i++) far.push(far[i - 1] + hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]))
    let u = dice() * room, k = 1
    const end = far.at(-1) - (hypot(L[0][0] - L.at(-1)[0], L[0][1] - L.at(-1)[1]) < 0.01 ? room - u : 0) // a closed ring: the last must not sit on the first
    run++
    while (u < end) {
      const n = pick([1, 2, 2, 3, 3, 4, 5, 6, 8]), here = dice() < (row.full ?? 1), luck = dice(), stay = dice() * (row.keep ? 0 : 1)
      party++
      let score = null
      for (let m = 0; m < n && u < end; m++, u += room * (0.94 + dice() * 0.14)) {
        while (k < far.length - 1 && far[k] < u) k++
        const [ax, az] = L[k - 1], [bx, bz] = L[k], t = (u - far[k - 1]) / (far[k] - far[k - 1] || 1), x = ax + (bx - ax) * t, z = az + (bz - az) * t, nx = (bz - az) * turn, nz = (ax - bx) * turn
        if (row.free && !row.free(x, z)) { run++; continue }
        if (!here) continue
        // A party comes together: front rows first, in clusters, never thinned out evenly.
        score ??= 0.3 * (row.first ?? 0) + clusters * noise(x / 6.5, row.y / 2.2, z / 6.5, seed) + 0.2 * luck - 0.16 * favour(x, row.y, z)
        const o = (dice() - 0.5) * 0.12, l = hypot(nx, nz) || 1
        people.push(dress({ x: x + (nx / l) * o, y: row.y, z: z + (nz / l) * o, yaw: atan2(nx, nz) + (dice() - 0.5) * 0.5, stand: !!row.stand, score, stay, party, run, knee: row.knee ?? 1, glow: row.glow ?? 0 }, row.rank, row.mix, row))
      }
      u += room * (dice() < packed ? 0.12 : 0.6 + dice() * 2)
    }
  }
  for (const p of people) p.grade = grade(p)
  // Too many for the limit? Then some parties stay at home, up and down the house alike.
  const line = [...people].sort((a, b) => a.stay - b.stay)
  let cost = extra.length * figures.seated.n, n = 0
  while (n < line.length && (cost += price(line[n])) <= triangles) n++
  const last = n < line.length ? line[n].stay : 2, here = people.filter((p) => p.stay < last).sort((a, b) => a.score - b.score)
  people.length = 0
  here.forEach((p, i) => { p.when = (i + 1) / here.length; delete p.score; delete p.stay; people.push(p) })
  for (const q of extra) people.push({ ...dress({ ...q }, q.rank, 0, q), grade: 2, lean: 0.45, arms: 0, party: ++party, run: ++run, knee: 1, glow: 0, when: q.when ?? 0.5 })
  return people.sort((a, b) => a.when - b.when)
}
const kindOf = (p) => (p.stand ? 'standing' : ['slight', 'plain', 'seated'][p.grade])
const FINE = 28 // metres: nobody beyond that is drawn in full
const price = (p) => (kindOf(p) === 'slight' ? 4 : figures[kindOf(p)].n) // (their arms, added later, are not counted: or fewer would come)

// ---- The meshes. A person faces +z; y = 0 is the seat, or the ground for those on their feet. part: 0 cloth, 1 skin, 2 hair.
// up: how far a corner moves when the arms go up. Corners that are not shared keep the flat, faceted look.
function mesh(draw) {
  const pos = [], up = [], look = []
  const tri = (p, part, shade = [1, 1, 1], lift) => p.forEach((v, i) => { pos.push(...v); up.push(...(lift?.[i] || [0, 0, 0])); look.push(part, shade[i]) })
  const quad = (a, b, c, d, part, lo = 1, hi = lo) => { tri([a, b, c], part, [lo, lo, hi]); tri([a, c, d], part, [lo, hi, hi]) }
  draw(tri, quad)
  return { pos: new Float32Array(pos), up: new Float32Array(up), look: new Float32Array(look), n: pos.length / 9 }
}
function head(quad, y) { // a big square head under a cap of hair, like the citizens'
  const w = 0.25, f = 0.23, k = -0.2, m = y + 0.27, t = y + 0.45
  quad([-w, y, f], [w, y, f], [w, m, f], [-w, m, f], 1); quad([-w, m, f + 0.03], [w, m, f + 0.03], [w, t, f - 0.02], [-w, t, f - 0.02], 2)
  quad([w, y, f], [w, y, k], [w, t, k], [w, t, f - 0.02], 2, 0.75, 0.95); quad([-w, y, k], [-w, y, f], [-w, t, f - 0.02], [-w, t, k], 2, 0.75, 0.95)
  quad([w, y, k], [-w, y, k], [-w, t, k], [w, t, k], 2, 0.75, 0.95); quad([-w, t, f - 0.02], [w, t, f - 0.02], [w, t, k], [-w, t, k], 2, 1.15)
}
function trunk(quad, y0, y1, w0, w1, z0, z1, lo) { // four sides and the shoulders
  quad([-w0, y0, z0], [w0, y0, z0], [w1, y1, z1], [-w1, y1, z1], 0, lo, 1); quad([w0, y0, -z0], [-w0, y0, -z0], [-w1, y1, -z1], [w1, y1, -z1], 0, lo, 0.95)
  quad([w0, y0, z0], [w0, y0, -z0], [w1, y1, -z1], [w1, y1, z1], 0, lo, 0.95); quad([-w0, y0, -z0], [-w0, y0, z0], [-w1, y1, z1], [-w1, y1, -z1], 0, lo, 0.95)
  quad([-w1, y1, z1], [w1, y1, z1], [w1, y1, -z1], [-w1, y1, -z1], 0, 1.05)
}
const arm = (tri, quad, s, y, hand) => { // three-sided, from inside the shoulder to a blunt hand in the lap; up it goes over the head
  const a = [[s * 0.3, y, 0.12], [s * 0.49, y - 0.08, 0.06], [s * 0.42, y - 0.25, -0.02]], c = [[s * 0.24, hand + 0.13, 0.5], [s * 0.4, hand + 0.11, 0.47], [s * 0.33, hand - 0.01, 0.45]]
  const up = [s * 0.3, y + 0.62 - hand, -0.26]
  for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) { tri([a[i], a[j], c[j]], 1, [0.8, 0.8, 1], [null, null, up]); tri([a[i], c[j], c[i]], 1, [0.8, 1, 1], [null, up, up]) }
  tri(c, 1, [1.05, 1.05, 1.05], [up, up, up])
}
// the same arm as one leaf, broad at the sleeve
const wing = (tri, s, y, hand) => tri([[s * 0.28, y + 0.02, 0.12], [s * 0.45, y - 0.14, 0.02], [s * 0.24, hand, 0.44]], 0, [0.95, 0.8, 1.05], [null, null, [s * 0.28, y + 0.62 - hand, -0.26]])
export const figures = {
  seated: mesh((tri, quad) => {
    trunk(quad, 0, 0.8, 0.42, 0.36, 0.24, 0.2, 0.6); head(quad, 0.82)
    quad([-0.36, 0.3, 0.2], [-0.36, 0.26, 0.6], [0.36, 0.26, 0.6], [0.36, 0.3, 0.2], 0, 0.85, 0.85); quad([-0.36, -0.46, 0.58], [0.36, -0.46, 0.58], [0.36, 0.26, 0.6], [-0.36, 0.26, 0.6], 0, 0.6, 0.95)
    for (const s of [-1, 1]) { tri([[s * 0.36, -0.46, 0.58], [s * 0.36, 0.26, 0.6], [s * 0.36, 0.3, 0.1]], 0, [0.55, 0.85, 0.7]); arm(tri, quad, s, 0.76, 0.3) }
  }),
  standing: mesh((tri, quad) => { trunk(quad, 0, 1.5, 0.42, 0.36, 0.28, 0.2, 0.55); head(quad, 1.52); for (const s of [-1, 1]) arm(tri, quad, s, 1.45, 0.9) }),
  plain: mesh((tri, quad) => { // closed all round, the fringe painted on
    for (const s of [-1, 1]) { quad([s * 0.42, -0.05, -0.1], [0, -0.05, 0.58], [0, 0.8, 0.2], [s * 0.37, 0.8, -0.08], 0, 0.62, 1); wing(tri, s, 0.76, 0.3) }
    quad([0.42, -0.05, -0.1], [-0.42, -0.05, -0.1], [-0.37, 0.8, -0.08], [0.37, 0.8, -0.08], 0, 0.6, 0.95)
    const w = 0.25, f = 0.23, k = -0.24, y = 0.8, t = 1.27, n = 0.13 // the head narrows to the back, and to the nape
    quad([-w, y, f], [w, y, f], [w, t, f - 0.02], [-w, t, f - 0.02], 1); quad([-w, t, f - 0.02], [w, t, f - 0.02], [n, t - 0.03, k], [-n, t - 0.03, k], 2, 1.15)
    quad([w, y, f], [0, y, k], [n, t - 0.03, k], [w, t, f - 0.02], 2, 0.75, 0.95); quad([0, y, k], [-w, y, f], [-w, t, f - 0.02], [-n, t - 0.03, k], 2, 0.75, 0.95); tri([[0, y, k], [-n, t - 0.03, k], [n, t - 0.03, k]], 2, [0.75, 0.95, 0.95])
  }),
  walker: mesh((tri, quad) => { // on his feet, with a tray before him (hair.a 1) or empty-handed (0)
    trunk(quad, 0, 1.5, 0.42, 0.36, 0.28, 0.2, 0.55); head(quad, 1.52); for (const s of [-1, 1]) arm(tri, quad, s, 1.45, 0.9)
    quad([-0.42, 0.96, 0.86], [0.42, 0.96, 0.86], [0.42, 0.96, 0.4], [-0.42, 0.96, 0.4], 3, 0.9); quad([-0.42, 0.84, 0.86], [0.42, 0.84, 0.86], [0.42, 1.0, 0.86], [-0.42, 1.0, 0.86], 3, 0.7)
    for (const s of [-1, 1]) quad([s * 0.42, 0.84, 0.86], [s * 0.42, 0.84, 0.4], [s * 0.42, 1.0, 0.4], [s * 0.42, 1.0, 0.86], 3, 0.6)
    for (const [x, z, k] of [[-0.24, 0.56, 1.5], [0.02, 0.7, 1.9], [0.25, 0.54, 1.6]]) { quad([x - 0.11, 0.96, z + 0.1], [x + 0.11, 0.96, z + 0.1], [x + 0.07, 1.1, z], [x - 0.07, 1.1, z], 3, k); tri([[x - 0.11, 0.96, z - 0.1], [x + 0.07, 1.1, z], [x - 0.07, 1.1, z]], 3, [k, k, k]) }
  }),
  fine: mesh((tri) => { // the nearest: a face with nose and ears, locks, hands with a thumb, a robe in folds, feet
    const at = (r, n, i) => { const a = ((i + 0.5) / n) * 2 * pi; return [r[1] * sin(a), r[0], (r[3] || 0) + r[2] * cos(a)] } // r: height, half width, half depth, how far forward
    const tube = (rings, n, part, shade, wave = 0) => { for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < n; i++) { const w = (j) => 1 + (j % 2 ? wave : -wave), p = (r, j) => { const q = at(r, n, j); return [q[0] * w(j), q[1], (r[3] || 0) + (q[2] - (r[3] || 0)) * w(j)] }, a = p(rings[k], i), b = p(rings[k], i + 1), c = p(rings[k + 1], i + 1), d = p(rings[k + 1], i), l = shade * (0.8 + 0.2 * (k + 1) / rings.length) * (i % 2 ? 1 : 1 - wave * 1.6); tri([a, b, c], part, [l, l, l]); tri([a, c, d], part, [l, l, l]) } }
    tube([[0, 0.43, 0.3], [0.42, 0.39, 0.26], [0.7, 0.36, 0.21], [0.8, 0.2, 0.15]], 12, 0, 1, 0.045) // the robe, to the shoulders
    { const band = [[-0.4, 0.2, 0.2], [-0.27, 0.36, 0.265], [0.02, 0.56, 0.255], [0.24, 0.74, 0.17], [0.27, 0.83, 0.02], [0.24, 0.7, -0.2]] // the fold of the cloth, from the hip over the left shoulder
      for (let i = 0; i + 1 < band.length; i++) { const [a, b] = [band[i], band[i + 1]], d = 0.075, A = [a[0] - d, a[1] + d, a[2]], B = [b[0] - d, b[1] + d * (i > 2 ? 0.2 : 1), b[2]], C = [b[0] + d, b[1] - d * (i > 2 ? 0.2 : 1), b[2]], D = [a[0] + d, a[1] - d, a[2]], l = i % 2 ? 0.93 : 1.06; tri([D, C, B], 0, [l * 0.82, l * 0.82, l]); tri([D, B, A], 0, [l * 0.82, l, l]) } }
    tube([[0.78, 0.12, 0.11], [0.86, 0.12, 0.11]], 6, 1, 0.8)
    tube([[0.82, 0.15, 0.17, 0.03], [0.88, 0.235, 0.215, 0.01], [1.06, 0.25, 0.225], [1.14, 0.24, 0.215]], 8, 1, 1) // jaw, cheeks, brow
    tube([[1.02, 0.262, 0.2, -0.07], [1.12, 0.285, 0.265, -0.015], [1.23, 0.26, 0.245, -0.02], [1.31, 0.14, 0.13, -0.03], [1.325, 0.01, 0.01, -0.03]], 9, 2, 1.05, 0.03) // the hair, in locks
    for (const [g, y, w, dx, dy, dz] of [[-0.75, 1.15, 0.075, -0.02, -0.075, 0.03], [-0.38, 1.15, 0.08, 0.03, -0.07, 0.04], [0, 1.16, 0.085, -0.03, -0.06, 0.05], [0.38, 1.15, 0.08, 0.02, -0.075, 0.04], [0.75, 1.15, 0.075, 0.03, -0.07, 0.03], [-1.35, 1.12, 0.08, -0.03, -0.06, 0], [1.35, 1.12, 0.08, 0.03, -0.06, 0], [-2.2, 1.1, 0.09, -0.03, -0.05, -0.03], [2.2, 1.1, 0.09, 0.03, -0.05, -0.03], [-0.5, 1.26, 0.09, -0.02, 0.06, 0.03], [0.55, 1.27, 0.09, 0.03, 0.055, 0.02], [1.9, 1.27, 0.09, 0.03, 0.05, -0.02], [-1.9, 1.26, 0.09, -0.04, 0.05, -0.02], [3.1, 1.24, 0.1, 0, 0.05, -0.05]]) { // the locks that stand off it
      const k = y > 1.2 ? 0.8 : 1, m = [0.27 * k * sin(g), y, -0.018 + 0.252 * k * cos(g)], side = [cos(g) * w, 0, -sin(g) * w], tip = [m[0] + dx + 0.03 * sin(g), y + dy, m[2] + dz + 0.03 * cos(g)], l = [m[0] - side[0], y, m[2] - side[2]], r = [m[0] + side[0], y, m[2] + side[2]], o = [m[0] + 0.035 * sin(g), y + (dy > 0 ? -0.05 : 0.055), m[2] + 0.035 * cos(g)]
      if (dy > 0) { tri([l, o, tip], 2.25, [1, 1.1, 1.25]); tri([o, r, tip], 2.25, [0.9, 1, 1.15]); tri([r, l, tip], 2.25, [0.75, 0.75, 0.85]) } else { tri([l, tip, o], 2.25, [1, 1.2, 1.1]); tri([tip, r, o], 2.25, [1.1, 0.85, 0.95]) }
    }
    { const strip = (n, from, to, up, low, part) => { for (let i = 0; i < n; i++) { const p = (q, i) => { const g = from + ((to - from) * i) / n; return [q[1] * sin(g), q[0] + (q[4] || 0) * abs(sin(g)), (q[3] || 0) + q[2] * cos(g)] }, a = p(up, i), b = p(up, i + 1), c = p(low, i + 1), d = p(low, i), l = i % 2 ? 0.88 : 1.06; tri([d, c, b], part, [l * 0.8, l * 0.8, l]); tri([d, b, a], part, [l * 0.8, l, l]) } }
      strip(6, -1.4, 1.4, [0.895, 0.252, 0.232, 0.01, 0.07], [0.76, 0.17, 0.2, 0.05], 2.3); strip(2, -0.4, 0.4, [0.925, 0.24, 0.24], [0.9, 0.25, 0.25], 2.3) // a beard, for some of the men
      strip(8, 1.3, 2 * pi - 1.3, [1.1, 0.29, 0.262, -0.02], [0.74, 0.27, 0.26, -0.06], 2.4) } // and a woman's hair, down to the shoulders
    tri([[-0.035, 0.97, 0.21], [0.035, 0.97, 0.21], [0, 0.945, 0.28]], 1, [1.1, 1.1, 1.1]); for (const s of [-1, 1]) tri([[s * 0.035, 0.97, 0.21], [0, 1.05, 0.215], [0, 0.945, 0.28]], 1, [1, 1, 1])
    for (const s of [-1, 1]) {
      tri([[s * 0.24, 0.93, 0.03], [s * 0.285, 1.03, -0.02], [s * 0.24, 1.04, 0.04]], 1, [0.9, 1.05, 1]) // an ear
      // Thigh, knee and shin under the cloth, in two folds; the foot under its hem.
      const x = s * 0.19, leg = (r, a, b) => { const n = 6; for (let i = 0; i < n; i++) { const p = (c, j) => { const g = ((j + 0.5) / n) * 2 * pi; return [c[0] + r * cos(g), c[1] + r * c[3] * sin(g), c[2] + r * c[4] * sin(g)] }, l = 0.72 + 0.28 * ((i * 2) % 3) / 2; tri([p(a, i), p(a, i + 1), p(b, i + 1)], 0, [l, l, l]); tri([p(a, i), p(b, i + 1), p(b, i)], 0, [l, l, l]) } }
      leg(0.17, [x, 0.13, 0.1, 1, 0], [x, 0.12, 0.49, 0.8, 0.6]); leg(0.17, [x, 0.12, 0.5, 0.8, 0.6], [x, -0.36, 0.59, 0, 0.25])
      for (const [a, b, c] of [[[-0.07, -0.46, 0.5], [0.07, -0.46, 0.5], [0, -0.36, 0.52]], [[-0.07, -0.46, 0.76], [0.07, -0.46, 0.76], [0, -0.36, 0.52]], [[-0.07, -0.46, 0.5], [-0.07, -0.46, 0.76], [0, -0.36, 0.52]], [[0.07, -0.46, 0.5], [0.07, -0.46, 0.76], [0, -0.36, 0.52]]]) tri([a, b, c].map((v) => [v[0] + x, v[1], v[2] - 0.08]), 1, [0.7, 0.8, 0.95])
      // The arm: a sleeve, the forearm, a hand with its thumb. How far each goes when it is raised.
      const S = [s * 0.36, 0.7, 0.02], E = [s * 0.43, 0.42, 0.14], H = [s * 0.26, 0.33, 0.44], F = [s * 0.2, 0.33, 0.54], up = { S: [0, 0.03, 0], E: [s * 0.1, 0.5, -0.1], H: [s * 0.26, 0.98, -0.34], F: [s * 0.32, 1.08, -0.42] }
      // Raised, a limb points another way: its rings turn with it, or it would be drawn inside out.
      const limb = (a, b, ra, rb, ua, ub, part, l) => { const n = 5, unit = (v) => { const m = hypot(...v); return v.map((c) => c / m) }, cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]
        const e = unit(b.map((v, k) => v - a[k])), h2 = b.map((v, k) => v + ub[k] - a[k] - ua[k]), e2 = unit(h2), f = hypot(e[2], e[0]) > 0.2 ? unit([e[2], 0, -e[0]]) : [1, 0, 0], g = cross(e, f)
        const w = cross(e, e2), c = e[0] * e2[0] + e[1] * e2[1] + e[2] * e2[2], turn = (v) => { const wv = cross(w, v), wwv = cross(w, wv); return v.map((q, k) => q + wv[k] + wwv[k] / (1 + c)) }, f2 = turn(f), g2 = turn(g)
        const p = (o, r, i, f, g) => { const q = (i / n) * 2 * pi; return o.map((v, k) => v + r * (cos(q) * f[k] + sin(q) * g[k])) }, at = (o, u, r, i) => { const p0 = p(o, r, i, f, g), p1 = p(o.map((v, k) => v + u[k]), r, i, f2, g2); return [p0, p1.map((v, k) => v - p0[k])] }
        for (let i = 0; i < n; i++) { const h = l * (0.82 + 0.18 * (i % 2)), A = at(a, ua, ra, i), B = at(a, ua, ra, i + 1), C = at(b, ub, rb, i + 1), D = at(b, ub, rb, i); tri([A[0], B[0], C[0]], part, [h, h, h], [A[1], B[1], C[1]]); tri([A[0], C[0], D[0]], part, [h, h, h], [A[1], C[1], D[1]]) } }
      limb(S, E, 0.12, 0.125, up.S, up.E, 0, 1.02); limb(E, H, 0.08, 0.062, up.E, up.H, 1, 1); limb(H, F, 0.075, 0.05, up.H, up.F, 1, 1.06)
      tri([[H[0] - s * 0.05, H[1] + 0.05, H[2]], [H[0] - s * 0.11, H[1] + 0.05, H[2] + 0.07], [H[0] - s * 0.03, H[1] + 0.03, H[2] + 0.06]], 1, [1, 1.1, 1], [up.H, up.H, up.H])
    }
  }),
  slight: mesh((tri, quad) => { // six triangles for the far stands: a robe, a head whose hair is painted on, and two arms, which show when they go up
    quad([-0.43, -0.05, 0.5], [0.43, -0.05, 0.5], [0.37, 0.8, 0.06], [-0.37, 0.8, 0.06], 0, 0.62, 1); quad([-0.25, 0.8, 0.24], [0.25, 0.8, 0.24], [0.23, 1.31, -0.06], [-0.23, 1.31, -0.06], 1)
    for (const s of [-1, 1]) tri([[s * 0.27, 0.74, 0.02], [s * 0.3, 0.62, 0.05], [s * 0.22, 0.62, 0.05]], 1, [0.85, 1.05, 1.05], [null, [s * 0.24, 1.0, -0.02], [s * 0.18, 1.06, -0.02]])
  }),
  cloth: mesh((tri) => { // what some of them wave: a leaf in the raised right hand
    const at = [0.3, 0.8, 0.12]
    for (const [a, b, c] of [[[0, 0, 0], [0.5, 0.2, 0.05], [0.44, -0.26, 0.1]], [[0, 0, 0], [0.44, -0.26, 0.1], [0.06, -0.34, 0.05]]]) tri([a, b, c].map((v) => v.map((q, i) => q + at[i])), 0, [0.9, 1.05, 0.95], [0, 0, 0].map(() => [0, 0.58, -0.32]))
  }),
  clump: mesh((tri, quad) => { // one metre wide: stretched over its people. Lifted clear of the far version's smooth slope
    quad([-0.5, 0.16, 0.42], [0.5, 0.16, 0.42], [0.5, 0.98, 0.02], [-0.5, 0.98, 0.02], 0, 0.75, 1)
    quad([-0.5, 0.94, 0.12], [0.5, 0.94, 0.12], [0.5, 1.42, -0.02], [-0.5, 1.42, -0.02], 2) // a strip of heads: the shader cuts the gaps between them
  }),
}

// ---- On the steps. A path runs from a doorway, [x, y, z] by [x, y, z]; he walks it, stops here and there to sell or to look for a seat, and goes back in.
const PACE = 1.05, turned = (a) => atan2(sin(a), cos(a))
export function stroll(path, k) {
  const far = [0], sells = k % 3 !== 2, plan = []
  for (let i = 1; i < path.length; i++) far.push(far[i - 1] + hypot(...path[i].map((v, j) => v - path[i - 1][j])))
  const L = far.at(-1), rnd = (i) => { const v = sin((k + 1) * 12.9898 + i * 78.233) * 43758.5; return v - floor(v) }, stops = []
  for (let s = 4 + 2 * rnd(0), i = 1; s < L - 0.3; s += (sells ? 3 : 6) + 2 * rnd(i++)) stops.push(s)
  stops.push(L)
  let t = 0, at = 0
  const go = (s) => { const d = abs(s - at) / PACE; plan.push([t, t + d, at, s, 0]); t += d; at = s }, stay = (d, side) => { plan.push([t, t + d, at, at, side]); t += d }
  stops.forEach((s, i) => { go(s); stay((sells ? 3.5 : 1.6) + 3 * rnd(20 + i), rnd(40 + i) < 0.5 ? 1 : -1) }); go(0)
  const all = t + 6 + 14 * rnd(9), start = all * rnd(3)
  let yaw = null, was = 0
  return { sells, all, at(time) { // [x, y, z, yaw, arms 0..1, there 0 or 1]
    const u = (time + start) % all, q = plan.find((q) => u < q[1])
    if (!q) return (yaw = null), [...path[0], 0, 0, 0]
    const s = q[2] + (q[3] - q[2]) * ((u - q[0]) / (q[1] - q[0])), back = q[4] ? 1 : sign(q[3] - q[2]) || 1
    let i = 1; while (i < far.length - 1 && far[i] < s) i++
    const a = path[i - 1], b = path[i], m = max(0, min(1, (s - far[i - 1]) / (far[i] - far[i - 1] || 1))), want = atan2((b[0] - a[0]) * back, (b[2] - a[2]) * back) + q[4] * 1.45
    const dt = min(0.2, max(0, time - was)); was = time
    yaw = yaw === null ? want : yaw + turned(want - yaw) * min(1, dt * 6)
    const into = min(1, (u - q[0]) * 2, (q[1] - u) * 2)
    return [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m + (q[4] ? 0 : 0.05 * abs(sin(s * 4.2))), a[2] + (b[2] - a[2]) * m, yaw, q[4] && sells ? into * (0.75 + 0.2 * sin(time * 5)) : 0, 1]
  } }
}

// ---- From far off: neighbours of one row together, each clump with two of its people's own colours.
export function clumps(people, triangles = 4000) {
  const most = floor(triangles / figures.clump.n), rows = new Map(), out = []
  for (const p of people) rows.has(p.run) ? rows.get(p.run).push(p) : rows.set(p.run, [p]) // a run has no aisle, door or stair in it
  const mean = (l, f) => { const s = [0, 0, 0]; for (const p of l) f(p).forEach((v, i) => (s[i] += v / l.length)); return s }
  for (let n = 3, reach = 1.9; ; n++, reach += 0.25) { // as few to a clump as the limit allows
    out.length = 0
    for (const l of rows.values()) {
      l.sort((a, b) => a.party - b.party)
      for (let i = 0; i < l.length;) {
        const g = [l[i++]]
        while (i < l.length && g.length < n && hypot(l[i].x - g.at(-1).x, l[i].z - g.at(-1).z) < reach && hypot(l[i].x - g[0].x, l[i].z - g[0].z) < 7.5) g.push(l[i++])
        const a = g[0], z = g.at(-1), w = hypot(z.x - a.x, z.z - a.z) + 0.8, m = (k) => g.reduce((s, p) => s + p[k], 0) / g.length, hair = mean(g, (p) => linear(p.hair))
        out.push({ x: (a.x + z.x) / 2, y: a.y + (a.stand ? 0.7 : 0), z: (a.z + z.z) / 2, yaw: atan2(g.reduce((s, p) => s + sin(p.yaw), 0), g.reduce((s, p) => s + cos(p.yaw), 0)), width: w, heads: max(1, round(w / 1.05)), rgb: linear(g[0].cloth), other: linear((g.find((p) => p.cloth !== g[0].cloth) || g[0]).cloth), top: hair, glow: g[0].glow, round: g[0].round, when: m('when'), phase: a.phase })
      }
    }
    if (out.length <= most || n > 12) break
  }
  return out.sort((a, b) => a.when - b.when).slice(0, most)
}

// ---- Drawing. What it reads, for a page that ships fill() and clumps() ready made:
//   people: x y z yaw stand grade cloth mark skin hair phase lean arms size when round knee glow
//   clumps: x y z yaw width heads rgb other top when phase round glow
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const linear = (c) => [lin((c >> 16) / 255), lin(((c >> 8) & 255) / 255), lin((c & 255) / 255)]
const byte = (v) => max(0, min(255, round(v * 255)))
const VERTEX = `
attribute vec3 up;attribute vec2 look;attribute vec4 place;attribute vec4 cloth;attribute vec4 skin;attribute vec4 hair;attribute vec4 mood;
#ifdef FINE
attribute vec2 face;
#endif
uniform float cheer,wave,clock,leap,boo;uniform vec4 stir;uniform vec3 look0;varying vec3 vCloth,vOther;varying vec4 vAt;varying vec3 vMark;`
const MOVE = `
vec3 q=position;float ph=mood.x*6.2832;
float own=fract(mood.x*7.31),about=stir.w*(1.-smoothstep(stir.z*.3,stir.z,distance(place.xz,stir.xy)));
float heat=min(1.,max(cheer,about)+.35*min(cheer,about));
float joins=smoothstep(mood.x*.75,mood.x*.75+.25,heat)*step(.001,heat);
float shout=joins*(.8+.2*sin(clock*5.+ph));
float crest=wave*pow(max(0.,cos(skin.a*6.2832-clock*1.1+(mood.x-.5)*.35)),14.);
float jump=leap*step(own,.86)*smoothstep(own*.35,own*.35+.3,leap);
float fist=boo*step(.3,own)*(.62+.26*sin(clock*9.+ph));
float claps=joins*step(.52,own)*(1.-smoothstep(.55,.8,heat));
shout=mix(shout,.4+.1*sin(clock*13.+ph),claps)*(1.-boo);
#ifdef WALK
jump=0.;fist=0.;claps=0.;shout=0.;joins=0.;
#endif
float high=max(max(max(shout,crest),jump*.9),max(fist,mood.z));
#ifdef WALK
high*=step(0.,position.x);
#endif
#ifdef FINE
if(look.x>1.5&&look.x<2.1&&distance(skin.rgb,hair.rgb)<.01){q.xz*=.88;q.y=min(max(q.y-.015,1.06),1.29);}
if(look.x>2.1&&(look.x<2.28?min(distance(cloth.rgb,hair.rgb),distance(skin.rgb,hair.rgb))<.01:look.x<2.35?face.x<.5:face.y<.5))q=vec3(0.,1.15,-.02); // (a covered or a bald head has no locks, not every man a beard)
#endif
q+=up*high;
#ifdef CLOTH
vec3 hand=vec3(.3,1.38,-.2);float out1=smoothstep(.5,.75,max(max(shout,crest),jump))*(1.-boo);
vec3 leaf=position-vec3(.3,.8,.12);float fl=clock*8.+ph;leaf.y+=leaf.x*.55*sin(fl-leaf.x*5.);leaf.z+=leaf.x*.5*cos(fl*.8-leaf.x*4.);
q=hand+vec3(.22*sin(clock*5.+ph),.6*max(shout*.75,max(crest,jump)),0.)+leaf*1.7*out1;q.z+=q.y*(mood.y-.5)*.55;q*=mood.w*2.*step(.01,out1);
#elif defined(CLUMP)
q.x*=mood.w*20.;q.y+=.45*max(max(shout,crest),jump);
#else
float body=step(.01,position.y),quiet=1.-max(joins,boo);
if(HEAD>0.&&look.x>.5&&position.y>HEAD-.01&&position.y<HEAD+.6&&dot(up,up)<.001){ // the head: towards what goes on, else now here, now there
 vec2 to=look0.xy-place.xz;float turn=atan(to.x,to.y)-place.w;turn=clamp(atan(sin(turn),cos(turn)),-.95,.95)*look0.z;
 turn+=(1.-.75*look0.z)*.75*sin(clock*.21+ph*5.)*smoothstep(.2,.8,sin(clock*.33+ph*2.));
 float ct=cos(turn),st=sin(turn);q.xz=vec2(q.x*ct+q.z*st,q.z*ct-q.x*st);}
float rise=max(max(shout*.75*(1.-claps),crest),max(jump,.35*fist))*body;
q.y+=.6*rise+.12*joins*(1.-claps)*body*abs(sin(clock*6.+ph))+.3*jump*body*leap*(1.-leap)*4.;q.z+=.22*rise*position.y;
float tall=max(q.y,0.);q.z+=tall*(mood.y-.5)*.55;q.x+=tall*.035*sin(clock*1.1+ph)+tall*.17*quiet*smoothstep(.72,.95,sin(clock*.17+ph*3.));q.z+=tall*.2*fist;
if(position.y<.42)q.z=min(q.z,hair.a);
#ifdef WALK
if(look.x>2.5)q=mix(vec3(0.,.95,0.),q,hair.a);
#endif
q*=mood.w*2.;
#endif
float c0=cos(place.w),s0=sin(place.w);
vec3 transformed=vec3(q.x*c0+q.z*s0,q.y,q.z*c0-q.x*s0)+place.xyz;
vec3 off=(modelMatrix*vec4(place.xyz,1.)).xyz-cameraPosition;if(dot(off.xz,off.xz)<2.6&&abs(off.y+.9)<1.7)transformed=place.xyz; // (nobody right before the lens: a back that fills the picture)
vec3 ink=look.x>2.5?vec3(.74,.55,.33):look.x<.5?cloth.rgb:look.x<1.5?skin.rgb:hair.rgb;
vCloth=ink*ink*look.y;vAt=vec4(position,look.x);vOther=(look.x<.5||(look.x>1.5&&distance(cloth.rgb,hair.rgb)>.01)?skin.rgb*skin.rgb:hair.rgb*hair.rgb)*(look.x>.5&&look.x<1.5?1.:look.y);float m=floor(cloth.a*255.+.5);vMark=vec3(mod(m,16.),floor(m/16.)/15.,floor(mood.x*255.+.5));`
const PAINT = `
#ifndef CLUMP
{float soft=1.-smoothstep(.04,.16,fwidth(vAt.x)+fwidth(vAt.y)),ax=abs(vAt.x);
if(vAt.w<.5&&vMark.x>.5){
 float fold=step(.72,fract((vAt.y+vAt.x*.8)*2.6));vec3 c=vCloth*(1.-.1*fold*soft);
 if(vAt.z>.02&&vMark.x>1.5&&vAt.y>-.05){float stripe=vMark.x<2.5?1.-step(.08,ax):step(.09,ax)*(1.-step(.135,ax));c=mix(c,vec3(.23,.02,.07),stripe*mix(.35,1.,soft));}
 diffuseColor.rgb*=c;
}else if(vAt.w>.5&&vAt.w<1.5&&vAt.y>HAIRLINE)diffuseColor.rgb*=vOther;
else if(vAt.w>.5&&vAt.w<1.5&&vAt.z>.2&&ax>.075&&ax<.145&&abs(vAt.y-EYE)<.045)diffuseColor.rgb*=mix(vCloth,vec3(.03,.015,.01),soft);
else if(vAt.w>1.5&&vAt.w<2.28&&HEAD>0.&&(vAt.y<HEAD+.1+.05*step(.5,fract(ax*7.+.25))||(ax>.215&&vAt.z>-.06&&vAt.z<.06&&vAt.y<HEAD+.25)))diffuseColor.rgb*=vOther; // a nape and two ears
else if(vAt.w>1.5)diffuseColor.rgb*=vCloth*(1.-.14*soft*step(.6,fract((vAt.x+vAt.z*.6)*9.))); // and locks
else diffuseColor.rgb*=vCloth;}
#else
float who=(vAt.x+.5)*floor(vMark.x+.5),gap=abs(fract(who)-.5),seed=floor(vMark.z+.5);
float roll=fract(sin(dot(vec2(floor(who)+1.,seed),vec2(12.9898,78.233)))*437.585);
if(gap>(vAt.w>1.5?.25:.43))discard;
if(vAt.w<.5)diffuseColor.rgb*=(mod(floor(who)+seed,2.)<.5?vCloth:vOther)*(.8+.35*fract(roll*7.));
else diffuseColor.rgb*=vAt.y<1.17?vec3(.5,.19,.09)*(.7+.5*roll):vCloth;
#endif`
export function crowd(T, people, { far = 4000, ready, paths = [], fine = 0 } = {}) { // ready: clumps(people, far) worked out beforehand
  const shared = { cheer: { value: 0 }, wave: { value: 0 }, clock: { value: 0 }, leap: { value: 0 }, boo: { value: 0 }, stir: { value: new T.Vector4(0, 0, 1, 0) }, look0: { value: new T.Vector3() }, lamp: { value: new T.Color(0, 0, 0) } }, group = new T.Group(), sets = []
  const add = (name, list, version) => {
    if (!list.length) return
    const f = figures[name], n = list.length, g = new T.InstancedBufferGeometry(), clump = name === 'clump'
    for (const [k, a, size] of [['position', f.pos, 3], ['up', f.up, 3], ['look', f.look, 2]]) g.setAttribute(k, new T.BufferAttribute(a, size))
    const place = new Float32Array(n * 4), cloth = new Uint8Array(n * 4), skin = new Uint8Array(n * 4), hair = new Uint8Array(n * 4), mood = new Uint8Array(n * 4), when = new Float32Array(n)
    list.forEach((p, i) => {
      const put = (a, c) => { for (let k = 0; k < 3; k++) a[i * 4 + k] = byte(Math.sqrt(c[k])) } // square roots: darks keep their steps
      place.set([p.x, p.y, p.z, p.yaw], i * 4); when[i] = p.when
      put(cloth, p.rgb || linear(p.cloth)); put(skin, p.other || linear(p.skin)); put(hair, p.top || linear(p.hair))
      cloth[i * 4 + 3] = (p.heads || p.mark || 0) + 16 * round(15 * p.glow); skin[i * 4 + 3] = byte(p.round); hair[i * 4 + 3] = byte(p.knee ?? 1)
      mood.set(clump ? [byte(p.phase), 128, 0, byte(p.width / 20)] : [byte(p.phase), byte(p.lean), byte(p.arms), byte(p.size / 2)], i * 4)
    })
    g.setAttribute('place', new T.InstancedBufferAttribute(place, 4))
    for (const [k, a] of Object.entries({ cloth, skin, hair, mood })) g.setAttribute(k, new T.InstancedBufferAttribute(a, 4, true))
    const m = new T.MeshStandardMaterial({ flatShading: true, roughness: 1, side: T.DoubleSide })
    if (name === 'fine') m.defines = { ...m.defines, FINE: 1 }
    m.defines = { ...m.defines, HEAD: { seated: '.82', standing: '1.52', walker: '1.52', plain: '.8', fine: '.82' }[name] || '0.', EYE: name === 'standing' || name === 'walker' ? '1.64' : '.95', HAIRLINE: { plain: '1.06', slight: '1.02' }[name] || '9.', ...(clump ? { CLUMP: 1 } : {}), ...(name === 'cloth' ? { CLOTH: 1 } : {}), ...(name === 'walker' ? { WALK: 1 } : {}) }
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, shared)
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + VERTEX).replace('#include <begin_vertex>', MOVE)
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 lamp;varying vec3 vCloth,vOther;varying vec4 vAt;varying vec3 vMark;').replace('#include <color_fragment>', PAINT).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*lamp*vMark.y;')
    }
    m.customProgramCacheKey = () => 'crowd'
    const o = new T.Mesh(g, m)
    o.name = 'crowd ' + name; o.frustumCulled = false; o.castShadow = false; o.receiveShadow = true
    group.add(o)
    sets.push({ o, g, when, version, tris: f.n, bytes: n * 32 })
  }
  // Close up no two are alike: a few are bald, some of the men have a beard, women wear their hair long unless it is covered. (Women: by the colours only they wear.)
  if (fine) for (const p of people) {
    const woman = !p.mark && STOLA.includes(p.cloth), covered = p.hair === p.cloth, k = (p.phase * 97.3) % 1
    p.long = woman && !covered; p.beard = !woman && !covered && k > 0.72
    if (!woman && !covered && k < 0.07) p.hair = p.skin
  }
  for (const k of ['seated', 'standing', 'plain', 'slight']) add(k, people.filter((p) => kindOf(p) === k), 'near')
  add('cloth', people.filter((p, i) => !p.stand && i % 7 === 4).map((p, i) => ({ ...p, cloth: [0xfaf0da, 0xb8432f, 0xfaf0da, 0xe0a53c, 0x2f7f7c, 0x6d8a4a][i % 6], mark: 0, glow: 0.4 * p.glow })), 'near') // (red, white, blue and green among them, as the teams)
  let level = 'near', share = 1
  const DRESS = [0xd9a04a, 0xb8432f, 0xe7dcc6, 0x2f7f7c, 0x8a5a3a, 0x35588c], strolls = paths.map(stroll)
  add('walker', strolls.map((q, k) => ({ x: 0, y: 0, z: 0, yaw: 0, cloth: DRESS[k % 6], skin: [0xc98d63, 0x8a5636, 0xb87850][k % 3], hair: [0x2a1a14, 0x4a2c1c][k % 2], phase: (k * 0.37) % 1, round: 0, knee: q.sells ? 1 : 0, glow: 0.1, lean: 0.5, arms: 0, size: 1, when: 0.1 })), 'near')
  const steps = sets.find((q) => q.o.name === 'crowd walker')
  const walk = (t) => {
    if (!steps?.o.visible) return
    const { place, mood } = steps.g.attributes
    strolls.forEach((q, k) => { const [x, y, z, yaw, arms, there] = q.at(t); place.setXYZW(k, x, y, z, yaw); mood.array[k * 4 + 2] = byte(arms); mood.array[k * 4 + 3] = there ? 128 : 0 })
    place.needsUpdate = mood.needsUpdate = true
  }
  // The nearest `fine` of those seated are drawn in full, in place of their plain selves (eye()). They keep their number, their dress and their time, so only the shape changes.
  const sitting = people.filter((p) => !p.stand)
  if (fine && sitting.length) add('fine', sitting.slice(0, fine), 'near')
  const best = sets.find((q) => q.o.name === 'crowd fine'), home = new Map()
  if (best) { best.when.fill(0); for (let k = 0; k < fine; k++) best.g.attributes.mood.array[k * 4 + 3] = 0; for (const q of sets) if (['crowd seated', 'crowd plain', 'crowd slight'].includes(q.o.name)) people.filter((p) => kindOf(p) === q.o.name.slice(6)).forEach((p, i) => home.set(p, [q, i])) }
  if (best) { const face = new T.InstancedBufferAttribute(new Uint8Array(fine * 2), 2, true); face.setUsage(T.DynamicDrawUsage); best.g.setAttribute('face', face) }
  const now = new Array(best ? fine : 0).fill(null), key = new Float32Array(sitting.length), last = [1e9, 0, 0], KEEP = ['place', 'cloth', 'skin', 'hair', 'mood', 'face']
  let shown = 0
  const plainly = (p, on) => { const [q, i] = home.get(p), a = q.g.attributes.mood; a.array[i * 4 + 3] = on ? byte(p.size / 2) : 0; a.needsUpdate = true }
  function nearest(x, y, z) {
    if (!best || level !== 'near' || hypot(x - last[0], y - last[1], z - last[2]) < 0.6) return
    last[0] = x; last[1] = y; last[2] = z
    const near = []
    for (let i = 0; i < sitting.length; i++) { const p = sitting[i]; if (p.when > share) break; key[i] = hypot(p.x - x, p.y + 0.7 - y, p.z - z) - (p.fine !== undefined ? 1.5 : 0); if (key[i] < FINE) near.push(i) } // (who is in full stays so until another is a good step nearer)
    near.sort((a, b) => key[a] - key[b]); near.length = min(near.length, fine)
    const want = new Set(near.map((i) => sitting[i]))
    for (let k = 0; k < fine; k++) if (now[k] && !want.has(now[k])) { plainly(now[k], true); delete now[k].fine; now[k] = null }
    const free = []; for (let k = 0; k < fine; k++) if (!now[k]) free.push(k)
    for (const p of want) if (p.fine === undefined) { now[(p.fine = free.shift())] = p; plainly(p, false) }
    now.forEach((p, k) => { if (!p) return void (best.g.attributes.mood.array[k * 4 + 3] = 0)
      best.g.attributes.place.setXYZW(k, p.x, p.y, p.z, p.yaw)
      const put = (name, c, w) => { const a = best.g.attributes[name].array; for (let j = 0; j < 3; j++) a[k * 4 + j] = byte(Math.sqrt(c[j])); a[k * 4 + 3] = w }
      put('cloth', linear(p.cloth), (p.mark || 0) + 16 * round(15 * p.glow)); put('skin', linear(p.skin), byte(p.round)); put('hair', linear(p.hair), byte(p.knee ?? 1))
      best.g.attributes.mood.array.set([byte(p.phase), byte(p.lean), byte(p.arms), byte(p.size / 2)], k * 4) })
    now.forEach((p, k) => p && best.g.attributes.face.array.set([p.beard ? 255 : 0, p.long ? 255 : 0], k * 2))
    for (const n of KEEP) best.g.attributes[n].needsUpdate = true
    shown = want.size
  }
  if (far) add('clump', ready || clumps(people, far), 'far')
  const upTo = (a, v) => { let l = 0, h = a.length; while (l < h) { const m = (l + h) >> 1; a[m] <= v + 1e-6 ? (l = m + 1) : (h = m) } return l }
  const set = () => { for (const q of sets) { q.g.instanceCount = share > 0 ? upTo(q.when, share) : 0; q.o.visible = q.version === level && q.g.instanceCount > 0; q.o.userData.triangles = q.o.visible ? q.g.instanceCount * q.tris : 0 } }
  set()
  return {
    group,
    share(v) { if (v !== share) last[0] = 1e9; share = v; set() }, version(v) { if (v === level) return; level = v; set(); walk(shared.clock.value) },
    cheer(v) { shared.cheer.value = v }, leap(v) { shared.leap.value = v }, boo(v) { shared.boo.value = v }, look(x, z, v) { shared.look0.value.set(x, z, v) }, stir(x, z, reach, v) { shared.stir.value.set(x, z, reach, v) },
    wave(v) { shared.wave.value = v }, time(v) { shared.clock.value = v; walk(v) },
    eye: nearest, // where the lens is, in the lot's metres
    get fine() { return shown },
    someone: (k) => { const p = people[floor(k * upTo(people.map((p) => p.when), share))]; return p && [p.x, p.z] }, // one of those who are there
    lamp(v) { shared.lamp.value.setRGB(1.75 * v, 0.78 * v, 0.27 * v) }, // 0 by day to about 1 after dark, as the lamps of the buildings
    dispose() { for (const q of sets) { q.g.dispose(); q.o.material.dispose() } },
    cost: () => ({ people: level === 'near' ? upTo(people.map((p) => p.when), share) * (share > 0) : sets.filter((q) => q.version === level).reduce((n, q) => n + q.g.instanceCount, 0), triangles: group.children.reduce((n, o) => n + (o.userData.triangles || 0), 0), draws: group.children.filter((o) => o.visible).length, bytes: sets.reduce((n, q) => n + q.bytes, 0) }),
  }
}
