// A crowd for the great buildings (Colosseum, Circus, theatres): cheap people who match the game's citizens, seated by rank.
// Three separate parts. No three.js is loaded here: crowd() is handed the one the page already has.
//   fill(rows, options)  who sits where: plain data, the same every time for the same seed
//   figures              the meshes: seated and standing, seated ones in three grades (fine, plain, slight); and `clump`, a few neighbours from far off
//   crowd(T, people)     draws them: at most 4 draws near and 1 far. .share(0..1) .cheer(0..1) .wave(0..1) .time(seconds) .version('near' | 'far' | 'none')
//
// A building brings only its rows: { line: [[x, z], ...] with the show on the left hand as you walk along it (see `turn`), y: height of the seat,
//   rank: a name in RANKS, first: 0 for the rows that fill first to 1 for the last, mix: 0 all in the rank's own dress to 1 mixed,
//   stand: true for people on their feet (y is then the floor), full: share of the places ever taken, free(x, z): may somebody sit here? }
// Everyone has a number `when`: they are there once the share reaches it. So turning the dial only changes how many are drawn, never who sits where.

const pi = Math.PI, { sin, cos, hypot, min, max, floor, round, atan2 } = Math

// ---- Who: dress, hair and the marks the shader paints. Colours as the game's citizens wear them.
const WHITE = [0xf6eedd, 0xefe4cd, 0xf3e9d6, 0xe9dcc2], WOOL = [0xe2d0ad, 0xd6bf97, 0xcbb089, 0xeadcc0], DYED = [0xb8432f, 0xd9892f, 0x2f7f7c, 0x35588c, 0xc4604a, 0x8d2f33, 0xe0a53c, 0x6d8a4a]
const DARK = [0x5a4335, 0x463a36, 0x6b4f3a, 0x514a48, 0x75563a, 0x3f3a44], STOLA = [0xc85f6a, 0xe0a53c, 0x3b8a86, 0x86608f, 0xd98a5c, 0x4d6fa3, 0xefe0c4, 0xb4483d]
const SKIN = [0xbc754f, 0x8d4832, 0xe7a674, 0xcf8a5f], HAIR = [0x2a1610, 0x3c231b, 0x1d1210, 0x5c3520, 0x7a4a26]
export const TOGA = 1, BROAD = 2, NARROW = 3 // painted folds; and with them a senator's broad stripe, or a knight's two narrow ones
export const RANKS = { // own: the rank's dress. other: what is mixed in, at least `some` of the time and more as a row's `mix` grows
  senator: { own: WHITE, mark: BROAD, other: WHITE, some: 0, grey: 0.45 },
  knight: { own: WHITE, mark: NARROW, other: [0xb8432f, 0x8d2f33, 0xd9892f, 0x35588c, 0x2f7f7c], some: 0.34, grey: 0.2 }, // the others have a cloak on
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
// options: seed; room: metres for each person; packed: 0 many empty places between parties to 1 hardly any; turn: 1 if the show is on the left of
// each line, -1 on the right; grade(x, y, z): 2 where a walker can come close, 1 in the middle, 0 for seats only ever seen from afar; favour(x, y, z): 0..1, the parts the camera sees most
// fill first; triangles: the most a full house may cost (whole parties are left out, evenly, to keep to it); extra: single people [{ x, y, z, yaw, rank, stand, when }].
export function fill(rows, { seed = 1, room = 1.02, packed = 0.6, turn = 1, grade = () => 1, favour = () => 0, triangles = 40000, extra = [] } = {}) {
  let s = seed >>> 0
  const dice = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const pick = (l) => l[floor(dice() * l.length)], people = []
  const dress = (p, rank, mix = 0) => {
    const r = RANKS[rank], own = dice() >= r.some + (1 - r.some) * mix * 0.6
    p.rank = rank; p.cloth = pick(own ? r.own : r.other); p.mark = own ? r.mark : 0; p.skin = pick(SKIN)
    p.hair = r.veil && dice() < r.veil ? p.cloth : dice() < r.grey ? pick([0xb9b0a4, 0x8d857c]) : pick(HAIR)
    p.phase = dice(); p.lean = 0.5 + (dice() - 0.4) * 0.8; p.arms = dice() < 0.07 ? 0.5 + dice() * 0.5 : 0; p.size = 0.93 + dice() * 0.13
    p.grade ??= grade(p.x, p.y, p.z)
    return p
  }
  for (const row of rows) {
    const L = row.line, far = [0]
    for (let i = 1; i < L.length; i++) far.push(far[i - 1] + hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]))
    let u = dice() * room, k = 1, party = 0
    while (u < far.at(-1)) {
      const n = pick([1, 2, 2, 3, 3, 4, 5, 6, 8]), here = dice() < (row.full ?? 1), luck = dice(), stay = dice()
      party++
      let score = null
      for (let m = 0; m < n && u < far.at(-1); m++, u += room * (0.94 + dice() * 0.14)) {
        while (k < far.length - 1 && far[k] < u) k++
        const [ax, az] = L[k - 1], [bx, bz] = L[k], t = (u - far[k - 1]) / (far[k] - far[k - 1] || 1), x = ax + (bx - ax) * t, z = az + (bz - az) * t, nx = (bz - az) * turn, nz = (ax - bx) * turn
        if (!here || (row.free && !row.free(x, z))) continue
        // A party comes together: front rows first, in clusters, never thinned out evenly.
        score ??= 0.62 * (row.first ?? 0) + 0.62 * noise(x / 6.5, row.y / 2.2, z / 6.5, seed) + 0.2 * luck - 0.16 * favour(x, row.y, z)
        const o = (dice() - 0.5) * 0.12, l = hypot(nx, nz) || 1
        people.push(dress({ x: x + (nx / l) * o, y: row.y, z: z + (nz / l) * o, yaw: atan2(nx, nz) + (dice() - 0.5) * 0.5, stand: !!row.stand, score, stay, party: row.y * 1000 + party }, row.rank, row.mix))
      }
      u += room * (dice() < packed ? 0.12 : 0.6 + dice() * 2)
    }
  }
  // Too many for the limit? Then some parties stay at home, up and down the house alike.
  const line = [...people].sort((a, b) => a.stay - b.stay)
  let cost = extra.length * figures.seated.n, n = 0
  while (n < line.length && (cost += price(line[n])) <= triangles) n++
  const last = n < line.length ? line[n].stay : 2, here = people.filter((p) => p.stay < last).sort((a, b) => a.score - b.score)
  people.length = 0
  here.forEach((p, i) => { p.when = (i + 1) / here.length; delete p.score; delete p.stay; people.push(p) })
  for (const q of extra) people.push({ ...dress({ ...q }, q.rank), grade: 2, lean: 0.45, arms: 0, party: -1 - people.length, when: q.when ?? 0.5 })
  return people.sort((a, b) => a.when - b.when)
}
const kindOf = (p) => (p.stand ? 'standing' : ['slight', 'plain', 'seated'][p.grade])
const price = (p) => figures[kindOf(p)].n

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
const arm = (tri, s, y, hand) => { // from the shoulder to a hand in the lap; up it goes over the head
  const a = [s * 0.36, y, 0.12], b = [s * 0.42, y - 0.16, 0.02], c = [s * 0.2, hand, 0.44], d = [s * 0.36, hand - 0.03, 0.4], go = (p, to) => to.map((v, i) => v - p[i])
  const C = go(c, [s * 0.5, y + 0.62, 0.2]), D = go(d, [s * 0.64, y + 0.6, 0.16])
  tri([a, b, d], 1, [0.95, 0.85, 1], [null, null, D]); tri([a, d, c], 1, [0.95, 1, 1], [null, D, C])
}
const wing = (tri, s, y, hand) => tri([[s * 0.24, y, 0.14], [s * 0.42, y - 0.1, 0.02], [s * 0.34, hand, 0.4]], 1, [0.9, 0.85, 1], [null, null, [s * 0.26, y + 0.66 - hand, -0.2]])
function body(tri, quad, y0, y1, reach) { // a body of two faces, a face and a cap of hair
  for (const s of [-1, 1]) quad([s * 0.42, y0, 0.05], [0, y0, reach], [0, y1, 0.2], [s * 0.38, y1, 0], 0, 0.62, 1)
  const y = y1 + 0.02
  quad([-0.24, y, 0.2], [0.24, y, 0.2], [0.25, y + 0.25, 0.2], [-0.25, y + 0.25, 0.2], 1); quad([-0.26, y + 0.22, 0.24], [0.26, y + 0.22, 0.24], [0.22, y + 0.5, -0.06], [-0.22, y + 0.5, -0.06], 2)
}
export const figures = {
  seated: mesh((tri, quad) => {
    trunk(quad, 0, 0.8, 0.42, 0.36, 0.24, 0.2, 0.6); head(quad, 0.82)
    quad([-0.36, 0.3, 0.2], [-0.36, 0.26, 0.6], [0.36, 0.26, 0.6], [0.36, 0.3, 0.2], 0, 0.85, 0.85); quad([-0.36, -0.46, 0.58], [0.36, -0.46, 0.58], [0.36, 0.26, 0.6], [-0.36, 0.26, 0.6], 0, 0.6, 0.95)
    for (const s of [-1, 1]) { tri([[s * 0.36, -0.46, 0.58], [s * 0.36, 0.26, 0.6], [s * 0.36, 0.3, 0.1]], 0, [0.55, 0.85, 0.7]); arm(tri, s, 0.76, 0.34) }
  }),
  standing: mesh((tri, quad) => { trunk(quad, 0, 1.5, 0.42, 0.36, 0.28, 0.2, 0.55); head(quad, 1.52); for (const s of [-1, 1]) arm(tri, s, 1.45, 0.92) }),
  plain: mesh((tri, quad) => { body(tri, quad, -0.05, 0.8, 0.58); for (const s of [-1, 1]) wing(tri, s, 0.76, 0.3) }),
slight: mesh((tri, quad) => { // six triangles: a robe, a face and a cap of hair
    quad([-0.43, -0.05, 0.5], [0.43, -0.05, 0.5], [0.37, 0.8, 0.06], [-0.37, 0.8, 0.06], 0, 0.62, 1)
    quad([-0.24, 0.8, 0.16], [0.24, 0.8, 0.16], [0.25, 1.06, 0.2], [-0.25, 1.06, 0.2], 1); quad([-0.26, 1.03, 0.23], [0.26, 1.03, 0.23], [0.22, 1.32, -0.06], [-0.22, 1.32, -0.06], 2)
  }),
  clump: mesh((tri, quad) => { // one metre wide: stretched over its people. Lifted clear of the far version's smooth slope
    quad([-0.5, 0.16, 0.42], [0.5, 0.16, 0.42], [0.5, 0.98, 0.02], [-0.5, 0.98, 0.02], 0, 0.75, 1)
    quad([-0.5, 0.94, 0.12], [0.5, 0.94, 0.12], [0.5, 1.48, -0.04], [-0.5, 1.48, -0.04], 2) // a strip of heads: the shader cuts the gaps between them
  }),
}

// ---- From far off: neighbours of one row together, in their middle colour.
export function clumps(people, triangles = 4000) {
  const most = floor(triangles / figures.clump.n), rows = new Map(), out = []
  for (const p of people) { const k = p.party < 0 ? p.party : floor(p.party / 1000) + '|' + p.y; rows.has(k) ? rows.get(k).push(p) : rows.set(k, [p]) }
  const mean = (l, f) => { const s = [0, 0, 0]; for (const p of l) f(p).forEach((v, i) => (s[i] += v / l.length)); return s }
  for (let n = 3, reach = 1.9; ; n++, reach += 0.25) { // as few to a clump as the limit allows
    out.length = 0
    for (const l of rows.values()) {
      l.sort((a, b) => a.party - b.party)
      for (let i = 0; i < l.length;) {
        const g = [l[i++]]
        while (i < l.length && g.length < n && hypot(l[i].x - g.at(-1).x, l[i].z - g.at(-1).z) < reach && hypot(l[i].x - g[0].x, l[i].z - g[0].z) < 7.5) g.push(l[i++])
        const a = g[0], z = g.at(-1), w = hypot(z.x - a.x, z.z - a.z) + 0.8, m = (k) => g.reduce((s, p) => s + p[k], 0) / g.length, skin = mean(g, (p) => linear(p.skin)), hair = mean(g, (p) => linear(p.hair))
        out.push({ x: (a.x + z.x) / 2, y: a.y + (a.stand ? 0.7 : 0), z: (a.z + z.z) / 2, yaw: atan2(g.reduce((s, p) => s + sin(p.yaw), 0), g.reduce((s, p) => s + cos(p.yaw), 0)), width: w, heads: max(1, round(w / 1.05)), rgb: mean(g, (p) => linear(p.cloth)), top: hair.map((v, i) => v * 0.7 + skin[i] * 0.3), when: m('when'), phase: a.phase })
      }
    }
    if (out.length <= most || n > 12) break
  }
  return out.sort((a, b) => a.when - b.when).slice(0, most)
}

// ---- Drawing
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const linear = (c) => [lin((c >> 16) / 255), lin(((c >> 8) & 255) / 255), lin((c & 255) / 255)]
const byte = (v) => max(0, min(255, round(v * 255)))
const VERTEX = `
attribute vec3 up;attribute vec2 look;attribute vec4 place;attribute vec4 cloth;attribute vec3 skin;attribute vec3 hair;attribute vec4 mood;
uniform float cheer,wave,clock;varying vec3 vCloth;varying vec4 vAt;varying float vMark;`
const MOVE = `
vec3 q=position;float ph=mood.x*6.2832;
float joins=smoothstep(mood.x*.75,mood.x*.75+.25,cheer)*step(.001,cheer);
float shout=joins*(.8+.2*sin(clock*5.+ph));
float crest=wave*pow(max(0.,cos(atan(place.x,place.z)-clock*1.1+(mood.x-.5)*.35)),14.);
float high=max(max(shout,crest),mood.z);
q+=up*high;
#ifdef CLUMP
q.x*=mood.w*20.;q.y+=.25*max(shout,crest);
#else
q.y+=.3*max(shout*.7,crest)+.07*joins*abs(sin(clock*6.+ph));
float tall=max(q.y,0.);q.z+=tall*(mood.y-.5)*.55;q.x+=tall*.035*sin(clock*1.1+ph);
q*=mood.w*2.;
#endif
float c0=cos(place.w),s0=sin(place.w);
vec3 transformed=vec3(q.x*c0+q.z*s0,q.y,q.z*c0-q.x*s0)+place.xyz;
vec3 ink=look.x<.5?cloth.rgb:look.x<1.5?skin:hair;
vCloth=ink*ink*look.y;vAt=vec4(position,look.x);vMark=floor(cloth.a*255.+.5);`
const PAINT = `
#ifndef CLUMP
{float soft=1.-smoothstep(.04,.16,fwidth(vAt.x)+fwidth(vAt.y)),ax=abs(vAt.x);
if(vAt.w<.5&&vMark>.5){
 float fold=step(.72,fract((vAt.y+vAt.x*.8)*2.6));vec3 c=vCloth*(1.-.1*fold*soft);
 if(vAt.z>.02&&vMark>1.5&&vAt.y>-.05){float stripe=vMark<2.5?1.-step(.08,ax):step(.09,ax)*(1.-step(.135,ax));c=mix(c,vec3(.23,.02,.07),stripe*mix(.35,1.,soft));}
 diffuseColor.rgb*=c;
}else if(vAt.w>.5&&vAt.w<1.5&&vAt.z>.2&&ax>.075&&ax<.145&&abs(vAt.y-EYE)<.045)diffuseColor.rgb*=mix(vCloth,vec3(.03,.015,.01),soft);
else diffuseColor.rgb*=vCloth;}
#else
float who=(vAt.x+.5)*vMark,gap=abs(fract(who)-.5);
if(vAt.w>1.5&&gap>.27)discard;
diffuseColor.rgb*=vCloth*(vAt.w<.5?(gap>.44?.6:1.)*(.55+.6*fract(sin(floor(who)*12.9898+vCloth.r*78.2)*437.58)):1.);
#endif`
// ready: the far version's clumps, worked out beforehand (they take a while).
export function crowd(T, people, { far = 4000, ready = null } = {}) {
  const shared = { cheer: { value: 0 }, wave: { value: 0 }, clock: { value: 0 } }, group = new T.Group(), sets = []
  const add = (name, list, version) => {
    if (!list.length) return
    const f = figures[name], n = list.length, g = new T.InstancedBufferGeometry(), clump = name === 'clump'
    for (const [k, a, size] of [['position', f.pos, 3], ['up', f.up, 3], ['look', f.look, 2]]) g.setAttribute(k, new T.BufferAttribute(a, size))
    const place = new Float32Array(n * 4), cloth = new Uint8Array(n * 4), skin = new Uint8Array(n * 4), hair = new Uint8Array(n * 4), mood = new Uint8Array(n * 4), when = new Float32Array(n)
    list.forEach((p, i) => {
      const put = (a, c) => { for (let k = 0; k < 3; k++) a[i * 4 + k] = byte(Math.sqrt(c[k])) } // square roots: darks keep their steps
      place.set([p.x, p.y, p.z, p.yaw], i * 4); when[i] = p.when
      put(cloth, p.rgb || linear(p.cloth)); put(skin, clump ? p.top : linear(p.skin)); put(hair, p.top || linear(p.hair)); cloth[i * 4 + 3] = p.heads || p.mark || 0
      mood.set(clump ? [byte(p.phase), 128, 0, byte(p.width / 20)] : [byte(p.phase), byte(p.lean), byte(p.arms), byte(p.size / 2)], i * 4)
    })
    g.setAttribute('place', new T.InstancedBufferAttribute(place, 4))
    for (const [k, a] of Object.entries({ cloth, skin, hair, mood })) g.setAttribute(k, new T.InstancedBufferAttribute(a, 4, true))
    const m = new T.MeshStandardMaterial({ flatShading: true, roughness: 1, side: T.DoubleSide })
    m.defines = { ...m.defines, EYE: name === 'standing' ? '1.64' : '.95', ...(clump ? { CLUMP: 1 } : {}) }
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, shared)
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + VERTEX).replace('#include <begin_vertex>', MOVE)
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCloth;varying vec4 vAt;varying float vMark;').replace('#include <color_fragment>', PAINT)
    }
    m.customProgramCacheKey = () => 'crowd'
    const o = new T.Mesh(g, m)
    o.name = 'crowd ' + name; o.frustumCulled = false; o.castShadow = false; o.receiveShadow = true
    group.add(o)
    sets.push({ o, g, when, version, tris: f.n, bytes: n * 32 })
  }
  for (const k of ['seated', 'standing', 'plain', 'slight']) add(k, people.filter((p) => kindOf(p) === k), 'near')
  if (far) add('clump', ready || clumps(people, far), 'far')
  let level = 'near', share = 1
  const upTo = (a, v) => { let l = 0, h = a.length; while (l < h) { const m = (l + h) >> 1; a[m] <= v + 1e-6 ? (l = m + 1) : (h = m) } return l }
  const set = () => { for (const q of sets) { q.g.instanceCount = share > 0 ? upTo(q.when, share) : 0; q.o.visible = q.version === level && q.g.instanceCount > 0; q.o.userData.triangles = q.o.visible ? q.g.instanceCount * q.tris : 0 } }
  set()
  return {
    group,
    share(v) { share = v; set() }, version(v) { level = v; set() },
    cheer(v) { shared.cheer.value = v }, wave(v) { shared.wave.value = v }, time(v) { shared.clock.value = v },
    dispose() { for (const q of sets) { q.g.dispose(); q.o.material.dispose() } },
    cost: () => ({ people: level === 'near' ? upTo(people.map((p) => p.when), share) * (share > 0) : sets.filter((q) => q.version === level).reduce((n, q) => n + q.g.instanceCount, 0), triangles: group.children.reduce((n, o) => n + (o.userData.triangles || 0), 0), draws: group.children.filter((o) => o.visible).length, bytes: sets.reduce((n, q) => n + q.bytes, 0) }),
  }
}
