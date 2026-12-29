// Draws the people of routines.js: one mesh for each dress, near and far, bent on the graphics card, so a bath house full of
// them is a dozen draw calls. One set for the whole city, whichever buildings are near.
//   const folk = peopleView(root)
//   folk.add({ id, list, x, z, yaw, base, ground, reach, steam, hidden })
//     list: the marked places (routines.js); x, z, yaw, base: where the lot stands in the city; ground() -> { open(u, v), floor(u, v) }
//     (great buildings: () => groundOf(o), routines-lot.js), or open and floor themselves; reach: metres from its middle to its edge; steam: [[u, y, v], ...]; hidden(u, v): behind doors that are shut now
//   folk.update(p, t, dt, { camera, clear, still })   once a frame. Buildings do nothing more: showing, hiding and thinning are here.
//   folk.remove(id), folk.lot(id) -> { sim } while he is near, folk.stats()
import * as T from 'three'
import { kit, spot, peopleLift } from '../../art.js'
import { sight } from '../graphics/detail.js'
import { streetOn } from './folk.js'
import { BODY as B, createRoutines, THINGS } from './routines.js'

// How many are drawn at once in one view, and from how far. tests/crowd-cost.js: PLACES=baths measured them.
export const LIMITS = { near: 12, all: 56, close: 24, reach: 76, awake: 120, gone: 200 } // people in full, people at all; metres: in full, drawn, moving, forgotten

// ---- The figure: [part, slot] on every corner. part: which limb; slot: whose colour (0 its own, 1 dress, 2 skin, 3 hair).
const PART = { body: 0, armR: 1, foreR: 2, armL: 3, foreL: 4, thighR: 5, shinR: 6, thighL: 7, shinL: 8, head: 9, skirt: 10 }
function maker() {
  const at = [], tint = [], part = [], C = new T.Color()
  let P = 0, W = 0 // W: worn only by those who have this (STYLE), 0: by everybody
  const tri = (a, b, c, slot, shade, hex) => { for (const q of [a, b, c]) { at.push(...q); hex !== undefined ? C.set(hex) : C.setRGB(1, 1, 1); tint.push(C.r * shade, C.g * shade, C.b * shade); part.push(P, slot, W, 0) } }
  const quad = (a, b, c, d, ...m) => (tri(a, b, c, ...m), tri(a, c, d, ...m))
  // rings: [radius, height, slot, shade, own colour]; the last three belong to the band above it. sx, sz: flattened; x, z: its middle
  const lathe = (rings, n, { x = 0, z = 0, sx = 1, sz = 1, turn = 0 } = {}) => {
    const q = ([r, y], i) => { const a = turn + (i * 2 * Math.PI) / n; return [x + Math.sin(a) * r * sx, y, z + Math.cos(a) * r * sz] }
    for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < n; i++) {
      const [, , slot = 0, shade = 1, hex] = rings[k], a = q(rings[k], i), b = q(rings[k], i + 1), c = q(rings[k + 1], i + 1), d = q(rings[k + 1], i)
      if (rings[k][0] > 0) tri(a, b, rings[k + 1][0] > 0 ? c : d, slot, shade, hex)
      if (rings[k + 1][0] > 0) tri(a, c, d, slot, shade, hex)
    }
  }
  const box = (x, y, z, w, h, d, ...m) => {
    const [X, Y, Z] = [w / 2, h / 2, d / 2], v = (i, j, k) => [x + i * X, y + j * Y, z + k * Z]
    quad(v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1), ...m); quad(v(1, -1, -1), v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1), ...m)
    quad(v(1, -1, 1), v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), ...m); quad(v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1), ...m); quad(v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1), ...m)
  }
  return { on: (k) => ((P = PART[k]), (W = 0)), worn: (w) => (W = w), lathe, box, quad, tri, done() {
    const g = new T.InstancedBufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
    g.setAttribute('color', new T.Uint8BufferAttribute(tint.map((v) => Math.round(Math.min(1, v) * 255)), 3, true))
    g.setAttribute('part', new T.Uint8BufferAttribute(part, 4, false))
    return g
  } }
}
// What only some of them have, all in the one mesh: the graphics card leaves out what this person hasn't got.
const STYLE = { cap: 1, curls: 2, bald: 3, fringe: 4, long: 5, bun: 6, crown: 7, tail: 8, short: 9, full: 10, felt: 11, cloth: 12, apron: 13, mantle: 14, strap: 15 }
const hashOf = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h }
// Who looks how: [hair, beard, on his head, over his dress, girth]. Those next to each other in the list never have the same head.
const MEN = ['cap', 'curls', 'fringe', 'bald', 'cap', 'long', 'curls'], WOMEN = ['bun', 'crown', 'tail', 'crown', 'bun']
function styleOf(q) {
  const h = hashOf(q.id), i = q.i + (hashOf(q.id.split('-').slice(0, -2).join()) % 7), woman = q.dress === 'long' && !['old', 'master', 'chair'].includes(q.place.role), bath = q.dress === 'towel'
  const old = q.hair === 0x8f8a84 || q.hair === 0xb8b4aa, hair = (woman ? WOMEN : old ? ['bald', 'fringe', 'cap'] : MEN)[i % (woman ? 5 : old ? 3 : 7)]
  const beard = woman ? 0 : [0, 'short', 0, 0, 'full', 0, 'short', 0][(i * 3 + (h % 3)) % 8], cover = bath ? 0 : woman ? [0, 'cloth', 0][i % 3] : [0, 0, 'felt', 0, 0][(i + h) % 5]
  const over = bath ? 0 : woman ? ['mantle', 0][(i >> 1) % 2] : ['apron', 0, 'strap', 0, 'mantle', 0][(i * 5 + (h >>> 3)) % 6]
  return [STYLE[cover === 'cloth' ? 'cap' : hair], STYLE[beard] || 0, STYLE[cover] || 0, (STYLE[over] || 0) + 0.05 + 0.9 * (((h >>> 5) % 11) / 11)]
}
function figure(dress, near) {
  return streetOn() ? dressed(dress, near) : figureOnce(dress, near)
}
function dressed(dress, near) {
  const m = maker(), n = near ? 8 : 5, a = near ? 6 : 3, towel = dress === 'towel', long = dress === 'long', DARK = 0x2c1a16, LEATHER = 0x6b3d24
  figureOnce(dress, near, m, true)
  m.on('head')
  const face = (f) => { for (const s of [-1, 1]) f(s) }
  if (near) {
    m.lathe([[0.12, 1.555, 2, 0.86], [0.215, 1.63, 2, 0.95], [0.262, 1.76, 2, 1], [0.256, 1.9, 2, 1], [0.19, 2.0, 2, 1.03], [0, 2.045]], 8, { sz: 0.95, turn: Math.PI / 8 })
    m.box(0, 1.755, 0.262, 0.06, 0.1, 0.075, 2, 0.92); m.box(0, 1.672, 0.234, 0.1, 0.022, 0.02, 0, 1, 0x8a4a38)
    face((s) => { m.box(s * 0.095, 1.82, 0.247, 0.05, 0.068, 0.02, 0, 1, DARK); m.box(s * 0.095, 1.878, 0.252, 0.09, 0.022, 0.025, 3, 0.75); m.box(s * 0.268, 1.77, 0, 0.05, 0.1, 0.08, 2, 0.9) })
  } else m.lathe([[0.14, 1.56, 2, 0.95], [0.262, 1.72, 2, 1], [0.24, 1.92, 2, 1], [0, 2.04]], 5)
  const wear = (k, f) => { m.worn(STYLE[k]); f(); m.worn(0) }, N = near ? 8 : 5
  const back = (y, h, k = 1) => m.box(0, y, -0.18, 0.46 * k, h, 0.17, 3, 0.86)
  const cap = (low = 1.875, r = 0.286) => m.lathe([[r, low, 3, 0.92], [r - 0.01, 1.97, 3, 1], [0.17, 2.075, 3, 1.08], [0, 2.105]], N, { z: -0.035, turn: 0.2 })
  {
    wear('cap', () => { cap(); back(1.8, 0.2) })
    wear('curls', () => { cap(1.9, 0.29); back(1.8, 0.24); if (near) for (let i = 0; i < 10; i++) { const u = i * 0.6283, k = i % 2, x = Math.sin(u), z = Math.cos(u), y = 1.91 + k * 0.05 + (z > 0.6 ? 0.03 : 0), r = 0.065, m1 = [x * 0.3, y, z * 0.29 - 0.03], w = [z * r, 0, -x * r], up = [x * 0.24, y + r, z * 0.24 - 0.03], lo = [x * 0.25, y - r, z * 0.25 - 0.03], L = [x * 0.24 - w[0] * 1.3, y, z * 0.24 - 0.03 - w[2] * 1.3], R = [x * 0.24 + w[0] * 1.3, y, z * 0.24 - 0.03 + w[2] * 1.3]; m.tri(m1, R, up, 3, 1.1); m.tri(m1, up, L, 3, 1.02); m.tri(m1, L, lo, 3, 0.86); m.tri(m1, lo, R, 3, 0.92) } })
    wear('bald', () => { m.lathe([[0.275, 1.75, 3, 0.88], [0.283, 1.86, 3, 1], [0.24, 1.91]], N, { z: -0.055, sz: 0.9, turn: 0.2 }) })
    wear('fringe', () => { cap(1.93); back(1.82, 0.22); m.box(0, 1.945, 0.225, 0.4, 0.075, 0.09, 3, 0.96) })
    wear('long', () => { cap(1.88); back(1.72, 0.4, 1.06); if (near) face((s) => m.box(s * 0.262, 1.79, -0.05, 0.07, 0.24, 0.16, 3, 0.94)) })
  }
  if (long) {
    wear('bun', () => { cap(1.9); back(1.8, 0.2); m.lathe([[0.07, 1.8, 3, 0.9], [0.13, 1.88, 3, 1], [0, 1.98]], near ? 6 : 4, { z: -0.31 }) })
    wear('crown', () => { cap(1.9); back(1.78, 0.22); m.lathe([[0.27, 1.95, 3, 1.1], [0.29, 2.02, 3, 1], [0.21, 2.075, 3, 0.94], [0.17, 2.04]], N, { z: -0.03 }) })
    wear('tail', () => { cap(1.89); back(1.8, 0.2); m.lathe([[0.02, 1.36, 3, 0.86], [0.065, 1.5, 3, 0.95], [0.07, 1.8]], near ? 5 : 3, { z: -0.3 }) })
    wear('cloth', () => { m.lathe([[0.315, 1.86, 0, 0.94, 0xf3e6c4], [0.31, 1.98, 0, 1, 0xf3e6c4], [0.19, 2.1, 0, 1.03, 0xf3e6c4], [0, 2.14]], N, { z: -0.04, turn: 0.2 }); m.box(0, 1.76, -0.23, 0.42, 0.3, 0.16, 0, 0.88, 0xf3e6c4) })
  }
  wear('short', () => { m.lathe([[0.13, 1.575, 3, 0.8], [0.225, 1.625, 3, 0.92], [0.27, 1.7]], N, { z: 0.012, sz: 0.97, turn: Math.PI / 8 }); if (near) m.box(0, 1.705, 0.258, 0.15, 0.026, 0.03, 3, 0.9) })
  wear('full', () => { m.lathe([[0.05, 1.44, 3, 0.8], [0.17, 1.53, 3, 0.9], [0.245, 1.63, 3, 1], [0.276, 1.73]], N, { z: 0.03, sz: 0.97, turn: Math.PI / 8 }); if (near) m.box(0, 1.707, 0.27, 0.19, 0.034, 0.035, 3, 0.9) })
  if (!towel) wear('felt', () => m.lathe([[0.325, 1.9, 0, 0.86, 0x8a6a4c], [0.315, 1.98, 0, 0.97, 0x9c7a58], [0.2, 2.11, 0, 1, 0x9c7a58], [0, 2.17]], N, { z: -0.03, turn: 0.2 }))
  if (!towel) {
    m.on('skirt')
    const hem = long ? 0.3 : 0.56
    wear('apron', () => { m.quad([-0.25, hem, 0.335], [0.25, hem, 0.335], [0.2, 0.99, 0.262], [-0.2, 0.99, 0.262], 0, 1, 0xcdb68c); m.quad([-0.25, hem, 0.335], [-0.2, 0.99, 0.262], [-0.27, 0.97, 0.15], [-0.34, hem, 0.2], 0, 0.9, 0xcdb68c); m.quad([0.25, hem, 0.335], [0.34, hem, 0.2], [0.27, 0.97, 0.15], [0.2, 0.99, 0.262], 0, 0.95, 0xcdb68c) })
    wear('mantle', () => m.lathe([[0.415, hem + 0.12, 1, 0.66], [0.345, 1.0]], near ? 10 : 6, { sz: 0.83 }))
    m.on('body')
    // (a band from his right hip over his left shoulder, before and behind: [upper edge, lower edge] at three places)
    const across = (list, slot, shade, hex) => { for (const z of [1, -1]) for (let i = 0; i < 2; i++) { const [a, b, c, d, e, f] = list[i], [A, B, C, D, E, F] = list[i + 1], q = [[a, b, c * z], [d, e, f * z], [D, E, F * z], [A, B, C * z]]; m.quad(...(z > 0 ? q : q.reverse()), slot, shade * (z > 0 ? 1 : 0.93), hex) } }
    wear('mantle', () => { m.lathe([[0.345, 0.98, 1, 0.7], [0.365, 1.12, 1, 0.76], [0.3, 1.13]], n, { sz: 0.79 }); across([[-0.34, 1.04, 0.13, -0.1, 1.0, 0.285], [-0.13, 1.3, 0.27, 0.12, 1.2, 0.29], [0.1, 1.54, 0.19, 0.31, 1.49, 0.13]], 1, 0.74); m.quad([0.1, 1.54, 0.19], [0.31, 1.49, 0.13], [0.31, 1.49, -0.13], [0.1, 1.54, -0.19], 1, 0.8) })
    wear('strap', () => { across([[-0.32, 1.02, 0.18, -0.22, 0.98, 0.25], [-0.08, 1.28, 0.285, 0.0, 1.21, 0.29], [0.15, 1.5, 0.2, 0.24, 1.46, 0.19]], 0, 1, LEATHER); m.quad([0.15, 1.5, 0.2], [0.24, 1.46, 0.19], [0.24, 1.46, -0.19], [0.15, 1.5, -0.2], 0, 1, LEATHER); m.box(-0.36, 0.86, 0.02, 0.1, 0.2, 0.22, 0, 1, 0x9a5a30) })
  }
  return m.done()
}
// (headless: without his head, for dressed() above)
function figureOnce(dress, near, m = maker(), headless = false) {
  const n = near ? 8 : 5, a = near ? 6 : 3, towel = dress === 'towel', long = dress === 'long', DARK = 0x33211c, LEATHER = 0x6b3d24
  m.on('body')
  if (towel) { // the towel is wound round his hips, one end over the shoulder
    m.lathe([[0.3, 0.9, 1, 0.95], [0.3, 1.06, 2, 0.96], [0.335, 1.3, 2, 1], [0.32, 1.44, 2, 1], [0.13, 1.56]], n, { sz: 0.72 })
    if (near) m.lathe([[0.325, 1.0, 1, 1.02], [0.33, 1.08, 1, 0.9], [0.3, 1.09]], n, { sz: 0.74 })
    m.quad([0.27, 1.05, 0.2], [0.12, 1.05, 0.255], [0.09, 1.52, 0.17], [0.26, 1.5, 0.12], 1, 1); m.quad([0.12, 1.12, -0.255], [0.27, 1.12, -0.2], [0.26, 1.5, -0.12], [0.09, 1.52, -0.17], 1, 0.92); m.quad([0.26, 1.5, 0.12], [0.09, 1.52, 0.17], [0.09, 1.52, -0.17], [0.26, 1.5, -0.12], 1, 1.0)
  } else {
    m.lathe([[0.33, 0.88, 1, 0.92], [0.29, 1.0, 1, 1], [0.35, 1.3, 1, 1], [0.33, 1.45, 1, 1], [0.14, 1.56]], n, { sz: 0.74 })
    m.lathe([[0.315, 0.96, 0, 1, LEATHER], [0.315, 1.04, 0, 1, LEATHER], [0.28, 1.05]], n, { sz: 0.76 })
  }
  m.lathe([[0.12, 1.5, 2, 0.88], [0.12, 1.62]], a)
  m.on('skirt')
  const hem = long ? 0.14 : towel ? 0.46 : 0.52
  m.lathe([[0.4, hem, 1, 0.86], [0.37, (hem + 0.95) / 2, 1, 0.95], [0.3, 0.98]], near ? 10 : 6, { sz: 0.8 })
  if (near && !towel) m.lathe([[0.405, hem, 0, 1, long ? 0xf2dfae : 0xe8c98a], [0.398, hem + 0.06]], 10, { sz: 0.8 })
  m.on('head')
  if (headless) ;
  else if (near) {
    m.lathe([[0.13, 1.56, 2, 0.88], [0.235, 1.64, 2, 0.97], [0.265, 1.78, 2, 1], [0.25, 1.92, 2, 1], [0.12, 2.03]], 8, { sz: 0.95, turn: Math.PI / 8 })
    m.lathe([[0.285, 1.86, 3, 0.92], [0.275, 1.97, 3, 1], [0.17, 2.07, 3, 1.08], [0, 2.1]], 8, { z: -0.035, turn: 0.2 })
    m.box(0, 1.76, -0.18, 0.44, 0.24, 0.17, 3, 0.86)
    m.box(0, 1.755, 0.26, 0.065, 0.1, 0.075, 2, 0.92)
    for (const s of [-1, 1]) { m.box(s * 0.095, 1.82, 0.245, 0.055, 0.06, 0.02, 0, 1, DARK); m.box(s * 0.095, 1.875, 0.25, 0.085, 0.022, 0.025, 3, 0.7); m.box(s * 0.265, 1.77, 0, 0.05, 0.1, 0.08, 2, 0.9) }
    m.box(0, 1.675, 0.232, 0.1, 0.022, 0.02, 0, 1, 0x8a4a38)
    if (long) m.lathe([[0.1, 1.86, 3, 1], [0.13, 1.93, 3, 1], [0, 2.02]], 6, { z: -0.27 })
  } else { m.lathe([[0.14, 1.56, 2, 0.95], [0.27, 1.72, 2, 1], [0.24, 1.9]], 5); m.lathe([[0.3, 1.84, 3, 0.95], [0.27, 1.98, 3, 1], [0, 2.1]], 5, { z: -0.04 }) }
  for (const [s, k] of [[-1, 'R'], [1, 'L']]) {
    m.on('arm' + k)
    m.lathe([[0.075, B.elbow - 0.02, 2, 0.96], [0.092, 1.34, towel ? 2 : 1, 1], [0.11, 1.44, towel ? 2 : 1, 1], [0.05, 1.54]], a, { x: s * B.arm })
    m.on('fore' + k)
    m.lathe([[0.055, 0.93, 2, 0.95], [0.08, 1.12, 2, 1], [0.074, 1.215]], a, { x: s * B.arm })
    if (near) m.box(s * B.arm, 0.88, 0.01, 0.075, 0.12, 0.1, 2, 0.98)
    m.on('thigh' + k)
    m.lathe([[0.09, B.knee - 0.02, 2, 0.95], [0.125, 0.76, 2, 0.92], [0.12, 0.98]], a, { x: s * B.leg })
    m.on('shin' + k)
    m.lathe([[0.06, 0.08, 2, 0.95], [0.092, 0.34, 2, 1], [0.082, 0.52]], a, { x: s * B.leg })
    m.box(s * B.leg, 0.04, 0.055, 0.13, 0.08, 0.3, 0, 1, LEATHER)
  }
  return headless ? m : m.done()
}
// The limbs' turning points and angles are routines.js's own (handOf there is the same sum).
class Bodies extends T.MeshStandardMaterial {
  constructor() {
    super({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide })
    this.defines = { STANDARD: '', RIGID_BODY: 1 }
  }
  onBeforeCompile(shader, renderer) {
    T.Material.prototype.onBeforeCompile.call(this, shader, renderer)
    shader.uniforms.lift = peopleLift
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float lift;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vec3(.8,.92,1.3)*lift;')
    const f = (v) => v.toFixed(3)
    shader.vertexShader = (`attribute vec4 part;attribute vec4 armsAt,legsAt,trunkAt,style;attribute vec3 cloth,skin,hair;
      vec3 bendX(vec3 q,float y,float a){float c=cos(a),s=sin(a);q.y-=y;return vec3(q.x,q.y*c-q.z*s+y,q.y*s+q.z*c);}
      vec3 limb(vec3 q){
        int k=int(part.x+.5),w=int(part.z+.5);
        if(w>0&&w!=int(style.x+.5)&&w!=int(style.y+.5)&&w!=int(style.z+.5)&&w!=int(floor(style.w)))return vec3(0.,1.7,0.); // (he hasn't got this: no area, nothing drawn)
        if(k==0||k==10){float g=fract(style.w);q.xz*=1.+(g-.35)*.34*smoothstep(1.52,1.1,q.y);if(q.z>0.)q.z*=1.+max(0.,g-.6)*.8*smoothstep(1.4,1.1,q.y)*smoothstep(.55,.9,q.y);}
        if(k>=1&&k<=4){
          bool right=k<=2;float side=right?-1.:1.;
          if(k==2||k==4)q=bendX(q,${f(B.elbow)},right?armsAt.z:armsAt.w);
          q=bendX(q,${f(B.shoulder)},right?armsAt.x:armsAt.y);
          float o=side*(right?trunkAt.y:trunkAt.z),c=cos(o),s=sin(o);
          q.x-=side*${f(B.arm)};q.y-=${f(B.shoulder)};
          q.xy=vec2(q.x*c-q.y*s,q.x*s+q.y*c);
          q.x+=side*${f(B.arm)};q.y+=${f(B.shoulder)};
        }else if(k>=5&&k<=8){
          bool right=k<=6;
          if(k==6||k==8)q=bendX(q,${f(B.knee)},right?legsAt.z:legsAt.w);
          q=bendX(q,${f(B.hip)},right?legsAt.x:legsAt.y);
        }else if(k==10){
          float a=mix(max(legsAt.x,legsAt.y),min(legsAt.x,legsAt.y),smoothstep(-.12,.12,q.z));
          q=bendX(q,${f(B.hip)},a*smoothstep(${f(B.hip)}+.03,${f(B.hip)}-.12,q.y));
          q.y=mix(q.y,max(q.y,${f(B.hip)}-.09),smoothstep(1.1,1.4,-a)*(1.-smoothstep(1.6,1.8,-a))); // (on a seat the cloth lies under his thighs, no open pipe)
        }else if(k==9){float c=cos(trunkAt.w),s=sin(trunkAt.w);q.xz=vec2(q.x*c+q.z*s,q.z*c-q.x*s);}
        if(k<=4||k==9)if(q.y>${f(B.hip)}-.1)q=bendX(q,${f(B.hip)},trunkAt.x);
        return q;
      }\n` + shader.vertexShader)
      .replace('#include <color_vertex>', '#include <color_vertex>\n{int own=int(part.y+.5);vColor.rgb*=own==1?cloth:own==2?skin:own==3?hair:vec3(1.);}')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=limb(transformed);')
  }
}
// What they hold and throw.
function things() {
  const W = 0x844128, BRONZE = 0xb07a34, out = {}
  const one = (k, f) => { const m = maker(); m.on('body'); f(m); const g = m.done(); g.deleteAttribute('part'); out[k] = g }
  one('ball', (m) => { m.lathe([[0, -0.17, 0, 0.85, 0xc24a2a], [0.12, -0.12, 0, 1, 0xf2dfae], [0.17, 0, 0, 1, 0xc24a2a], [0.12, 0.12, 0, 1.05, 0xf2dfae], [0, 0.17]], 8) })
  one('weight', (m) => { m.box(0, 0, 0, 0.07, 0.07, 0.34, 0, 1, BRONZE); for (const s of [-1, 1]) m.box(0, 0, s * 0.18, 0.17, 0.17, 0.11, 0, 0.85, BRONZE) })
  one('scraper', (m) => { m.box(0, 0, 0.02, 0.05, 0.05, 0.16, 0, 1, W); m.box(0, 0.02, 0.18, 0.05, 0.025, 0.18, 0, 1.1, BRONZE); m.box(0, -0.05, 0.28, 0.05, 0.14, 0.025, 0, 1, BRONZE) })
  one('broom', (m) => { m.lathe([[0.025, -0.75, 0, 1, W], [0.025, 0.75]], 4); m.lathe([[0.17, -1.12, 0, 0.9, 0xb98a48], [0.05, -0.72, 0, 0.7, W], [0, -0.7]], 6) })
  one('board', (m) => { m.box(0, 0, 0, 0.72, 0.06, 0.72, 0, 1, W); m.box(0, 0.035, 0, 0.6, 0.02, 0.6, 0, 1, 0xe8c98a) })
  one('die', (m) => m.box(0, 0, 0, 0.085, 0.085, 0.085, 0, 1, 0xfff1ce))
  // The tools and goods of living.js. Held things: the grip at the origin, the long way to +z. Lying things: their middle there.
  const PALE = 0xcfa067, HEMP = 0xd9bd8a, IRON = 0x6d7478, PITCH = 0x1c1614, WAX = 0x7c2320, CREAM = 0xfff1ce
  one('mallet', (m) => { m.box(0, 0, 0.13, 0.045, 0.045, 0.36, 0, 1, PALE); m.box(0, 0, 0.3, 0.15, 0.26, 0.15, 0, 1, W) }) // (struck with its faces up and down)
  one('iron', (m) => { m.box(0, 0, 0.04, 0.05, 0.05, 0.22, 0, 1, IRON); m.box(0, 0, 0.2, 0.11, 0.022, 0.1, 0, 1.25, IRON); m.box(0, 0, -0.08, 0.075, 0.075, 0.035, 0, 0.8, IRON) })
  one('saw', (m) => { m.box(0, 0, 0, 0.02, 0.17, 1.5, 0, 1.2, 0x9aa3a6); for (const s of [-1, 1]) m.box(0, 0.06, s * 0.78, 0.05, 0.36, 0.06, 0, 1, W); m.box(0, 0.2, 0, 0.04, 0.045, 1.56, 0, 1, PALE) }) // (its middle at the origin; two men)
  one('plank', (m) => m.box(0, 0, 0, 0.32, 0.08, 3, 0, 1, PALE))
  one('trestle', (m) => { m.box(0, 0.6, 0, 0.7, 0.09, 0.12, 0, 1, W); for (const x of [-1, 1]) for (const z of [-1, 1]) m.quad([x * 0.27, 0.6, z * 0.03], [x * 0.35, 0.6, z * 0.03], [x * 0.35, 0, z * 0.26], [x * 0.27, 0, z * 0.26], 0, 0.8, W) })
  one('bar', (m) => { m.box(0, 0, 0.55, 0.07, 0.07, 1.1, 0, 1, PALE); m.box(0, 0, 1.06, 0.09, 0.09, 0.1, 0, 1, W) })
  one('rope', (m) => { for (let i = 0; i < 4; i++) m.box(0, 0, -0.375 + i * 0.25, 0.06, 0.06, 0.25, 0, i % 2 ? 0.82 : 1, HEMP) })
  one('tablet', (m) => { m.box(0, 0, 0, 0.3, 0.05, 0.4, 0, 1, PALE); m.box(0, 0.027, 0, 0.23, 0.01, 0.32, 0, 1, WAX) })
  one('stylus', (m) => m.box(0, 0, 0.06, 0.02, 0.02, 0.2, 0, 1, CREAM))
  one('basket', (m) => { m.lathe([[0, 0.02, 0, 0.7, W], [0.22, 0, 0, 0.8, HEMP], [0.29, 0.25, 0, 1, HEMP], [0.27, 0.5, 0, 1, W]], 7); m.lathe([[0.27, 0.44, 0, 0.55, W], [0, 0.42]], 7) })
  one('pitch', (m) => { m.lathe([[0.17, 0, 0, 0.9, 0x3a3533], [0.23, 0.18, 0, 1, 0x4a4340], [0.19, 0.34]], 7); m.lathe([[0.19, 0.31, 0, 1, PITCH], [0, 0.31]], 7); m.quad([-0.02, 0.32, 0.2], [0.02, 0.32, 0.2], [0.02, 0.55, 0], [-0.02, 0.55, 0], 0, 1, IRON); m.quad([-0.02, 0.55, 0], [0.02, 0.55, 0], [0.02, 0.32, -0.2], [-0.02, 0.32, -0.2], 0, 1, IRON) })
  one('brush', (m) => { m.box(0, 0, 0.1, 0.04, 0.04, 0.36, 0, 1, PALE); m.box(0, 0, 0.33, 0.12, 0.06, 0.13, 0, 1, PITCH) })
  one('tar', (m) => m.box(0, 0, 0, 0.05, 0.08, 0.5, 0, 1, PITCH)) // (half of it in the planks)
  // (a lyre stands: its foot at the origin, 0.7 m high, the strings towards +z)
  one('lyre', (m) => { m.box(0, 0.1, 0, 0.34, 0.2, 0.09, 0, 1, W); m.box(0, 0.1, 0.05, 0.24, 0.12, 0.02, 0, 1, HEMP); for (const s of [-1, 1]) { m.box(s * 0.19, 0.3, 0, 0.05, 0.26, 0.06, 0, 1, 0xe8a938); m.box(s * 0.155, 0.53, 0, 0.05, 0.24, 0.06, 0, 1, 0xe8a938) } m.box(0, 0.62, 0, 0.5, 0.045, 0.06, 0, 1, 0xe8a938); for (const x of [-0.08, 0, 0.08]) m.box(x, 0.4, 0.03, 0.012, 0.42, 0.012, 0, 1.1, CREAM) })
  for (const f of THINGS) f(one, { W, BRONZE, PALE, HEMP, IRON, PITCH, WAX, CREAM }) // (living.js)
  return out
}
const soft = (draw) => { const el = document.createElement('canvas'); el.width = el.height = 64; draw(el.getContext('2d')); const t = new T.CanvasTexture(el); return t }
const DRESS = ['towel', 'tunic', 'long']

export function peopleView(root) {
  const skin = new Bodies(), flat = Object.assign(kit.rigid.clone(), {}), lots = new Map(), sets = {}, props = {}, all = []
  flat.defines = { ...kit.rigid.defines, RIGID_BODY: 1 }
  const instanced = (g, m, n, name) => { const q = new T.InstancedMesh(g, m, n); q.instanceMatrix.setUsage(T.DynamicDrawUsage); q.frustumCulled = false; q.count = 0; q.visible = false; q.name = 'people ' + name; root.add(q); all.push(q); return q }
  for (const d of DRESS) sets[d] = [true, false].map((near) => {
    const g = figure(d, near), max = near ? Math.ceil(LIMITS.near * 1.5) : LIMITS.all * 2, own = {}
    for (const [k, n] of [['armsAt', 4], ['legsAt', 4], ['trunkAt', 4], ['style', 4], ['cloth', 3], ['skin', 3], ['hair', 3]]) (own[k] = new T.InstancedBufferAttribute(new Float32Array(max * n), n)).setUsage(T.DynamicDrawUsage), g.setAttribute(k, own[k])
    return { m: instanced(g, skin, max, d + (near ? '' : ' far')), own, max, n: 0, each: g.attributes.position.count / 3 }
  })
  for (const [k, g] of Object.entries(things())) props[k] = { m: instanced(g, flat, 48, k), n: 0, max: 48, each: g.attributes.position.count / 3 }
  const contact = spot(new T.Group(), 0, 0, 1, 1), dark = contact.material.clone()
  dark.defines = { ...contact.material.defines, RIGID_BODY: 1 }
  const shade = { m: instanced(contact.geometry, dark, LIMITS.all * 2, 'shade'), n: 0, max: LIMITS.all * 2, each: 2 }
  const ringOn = new T.MeshBasicMaterial({ map: soft((c) => { c.strokeStyle = '#fff'; c.lineWidth = 3; c.filter = 'none'; for (const [r, a] of [[29, 0.5], [26, 1], [16, 0.35]]) (c.globalAlpha = a), c.beginPath(), c.arc(32, 32, r, 0, 7), c.stroke() }), transparent: true, depthWrite: false, blending: T.AdditiveBlending })
  ringOn.defines = { RIGID_BODY: 1 }
  const ripple = { m: instanced(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), ringOn, 72, 'ripple'), n: 0, max: 72, each: 2 }
  ripple.m.renderOrder = 4
  const o = new T.Object3D(), C = new T.Color(), look = new Map(), frustum = new T.Frustum(), M = new T.Matrix4(), ball = new T.Sphere(new T.Vector3(), 1.6)
  o.rotation.order = 'YXZ'
  const rgb = (hex) => look.get(hex) || (look.set(hex, new T.Color(hex)), look.get(hex))
  const list = []
  let drawn = 0, full = 0, ms = 0, mist = null

  function wake(l) {
    if (l.ground) Object.assign(l, l.ground(), { ground: null }) // (worked out when somebody first comes near)
    l.sim = createRoutines(l.list, { open: l.open, floor: l.floor, reach: l.reach, seed: l.seed })
    for (const q of l.sim.people) q.size *= 0.93
  }
  const world = (l, x, z) => [l.x + x * l.c + z * l.s, l.z + z * l.c - x * l.s]
  const local = (l, x, z) => [(x - l.x) * l.c - (z - l.z) * l.s, (x - l.x) * l.s + (z - l.z) * l.c]
  function thing(l) {
    return (kind, x, y, z, yaw = 0, pitch = 0, size = 1, roll = 0) => {
      const s = props[kind]
      if (!s || s.n >= s.max) return
      const [X, Z] = world(l, x, z)
      o.position.set(X, l.base + y, Z); o.rotation.set(pitch, l.yaw + yaw, roll, 'YXZ'); o.scale.setScalar(size); o.updateMatrix()
      s.m.setMatrixAt(s.n++, o.matrix)
    }
  }
  function ring(x, y, z, size, bright) {
    if (ripple.n >= ripple.max) return
    o.position.set(x, y, z); o.rotation.set(0, 0, 0); o.scale.set(size, 1, size); o.updateMatrix()
    ripple.m.setMatrixAt(ripple.n, o.matrix); ripple.m.setColorAt(ripple.n++, C.setRGB(bright, bright, bright))
  }
  function person(set, l, q, X, Z, size) {
    const p = q.pose, n = set.n++, h = B.hip * size, { own } = set, yaw = l.yaw + p.yaw
    // (tipped forwards about his hips)
    const back = Math.sin(p.pitch) * h
    o.position.set(X - Math.sin(yaw) * back, l.base + p.y + h * (1 - Math.cos(p.pitch)), Z - Math.cos(yaw) * back)
    o.rotation.set(p.pitch, yaw, 0, 'YXZ'); o.scale.setScalar(size); o.updateMatrix()
    set.m.setMatrixAt(n, o.matrix)
    own.armsAt.setXYZW(n, p.armR, p.armL, p.elbR, p.elbL); own.legsAt.setXYZW(n, p.hipR, p.hipL, p.kneeR, p.kneeL); own.trunkAt.setXYZW(n, p.lean, p.outR, p.outL, p.head)
    own.style.setXYZW(n, ...(q.style ||= styleOf(q)))
    for (const k of ['cloth', 'skin', 'hair']) { const c = rgb(q[k]); own[k].setXYZ(n, c.r, c.g, c.b) }
  }
  function steam(t, p, day) {
    const l = [...lots.values()].find((l) => l.steam && l.sim)
    const near = l && l.steam.some(([x, , z]) => { const [X, Z] = world(l, x, z); return Math.hypot(X - p.x, Z - p.z) < 34 })
    if (!near) { if (mist) mist.visible = false; return }
    const N = l.steam.length * 5
    if (!mist) {
      const g = new T.BufferGeometry(), m = new T.PointsMaterial({ size: 4.6, map: soft((c) => { const f = c.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, '#fff'); f.addColorStop(0.5, '#666'); f.addColorStop(1, '#000'); c.fillStyle = f; c.fillRect(0, 0, 64, 64) }), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })
      m.defines = { RIGID_BODY: 1 }
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage))
      mist = new T.Points(g, m); mist.frustumCulled = false; mist.renderOrder = 8; mist.name = 'people steam'
      root.add(mist)
    }
    mist.visible = true
    const { position: a, color: b } = mist.geometry.attributes
    for (let i = 0; i < N; i++) {
      const [x, y, z] = l.steam[i % l.steam.length], u = (t * 0.07 + i * 0.381) % 1, w = i * 2.4
      const [X, Z] = world(l, x + Math.sin(w + u * 2) * 1.6, z + Math.cos(w * 1.7 + u) * 1.6), k = 0.085 * Math.sin(Math.PI * u) * (0.6 + 0.4 * day)
      a.setXYZ(i, X, l.base + y + 0.4 + u * 4.4, Z); b.setXYZ(i, k, k * 0.98, k * 0.94)
    }
    a.needsUpdate = b.needsUpdate = true
  }

  function update(p, t, dt, { camera = null, clear = () => false, still = false, day = 1 } = {}) {
    const began = performance.now()
    list.length = 0
    for (const s of [...Object.values(sets).flat(), ...Object.values(props), shade, ripple]) s.n = 0
    if (camera) camera.updateMatrixWorld(), frustum.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    const reach = LIMITS.reach * sight.folk
    for (const l of lots.values()) {
      const [u, v] = local(l, p.x, p.z), off = Math.hypot(Math.max(0, Math.abs(u) - l.reach), Math.max(0, Math.abs(v) - l.reach))
      if (off > LIMITS.gone) { l.sim = null; continue }
      if (off > LIMITS.awake) continue
      if (!l.sim) wake(l)
      l.sim.step(still ? 0 : Math.min(dt, 0.1), { him: { x: u, z: v }, clap: began - view.clap < 4000 })
      const keep = new Map()
      for (const q of l.sim.people) {
        const d = Math.hypot(q.x - u, q.z - v)
        if (d > reach || q.gone || l.hidden?.(q.x, q.z)) continue
        const [X, Z] = world(l, q.x, q.z)
        if (camera) { ball.center.set(X, l.base + q.y + 1, Z); if (!frustum.intersectsSphere(ball)) continue }
        // Those in one game come or stay away together; who is marked `first` comes before the rest.
        const g = q.settled && q.place.group, key = g || q, had = keep.get(key), rank = d * (q.first || q.puppet ? 0.4 : 1)
        const r = had ? (had.rank = Math.min(had.rank, rank), had) : { rank }
        keep.set(key, r)
        list.push({ l, q, d, r })
      }
    }
    list.sort((a, b) => a.r.rank - b.r.rank || a.d - b.d)
    list.length = Math.min(list.length, Math.round(LIMITS.all * Math.min(1.5, sight.crowd)))
    list.sort((a, b) => a.d - b.d)
    full = drawn = 0
    const most = Math.round(LIMITS.near * Math.min(1.5, sight.crowd))
    for (const { l, q, d } of list) {
      const e = l.sim.poseOf(q), [X, Z] = world(l, e.X, e.Z)
      q.drawn = false
      if (camera && !q.puppet && Math.hypot(X - camera.position.x, Z - camera.position.z) < 1.5 && Math.abs(l.base + q.y + 1 - camera.position.y) < 1.6) continue // (right before the lens: a back that fills the picture)
      if (!q.puppet && !q.place.group?.mates && clear(X, Z)) continue // (between the lens and him; mates: they work with him, and stay)
      const near = d < LIMITS.close && full < most, set = (sets[q.dress] || sets.tunic)[near ? 0 : 1], size = q.size * Math.min(1, (reach - d) / 6)
      if (set.n >= set.max) continue
      if (near) full++
      person(set, l, q, X, Z, size)
      q.drawn = true
      drawn++
      if (q.settled ? q.place.R.wet : q.deep > 0.5) { // rings on the water, and a wake
        const y = l.base + (q.settled ? q.place.y : q.y) + 0.025, u = still ? 0.4 : (t * 0.45 + q.seed) % 1
        if (d < 40) ring(X, y, Z, 0.9 + 1.9 * u, 0.3 * (1 - u)), q.lap && ring(X, y, Z, 0.9 + 1.9 * ((u + 0.5) % 1), 0.3 * (1 - ((u + 0.5) % 1)))
      } else if (shade.n < shade.max && d < 45 && !e.pitch && e.hipR > -1.4) {
        o.position.set(X, l.base + q.y + 0.025, Z); o.rotation.set(-Math.PI / 2, 0, 0); o.scale.set(1.5 * size, 1.2 * size, 1); o.updateMatrix()
        shade.m.setMatrixAt(shade.n++, o.matrix)
      }
    }
    for (const l of lots.values()) if (l.sim) {
      const put = thing(l)
      for (const q of l.sim.people) if (q.drawn && q.gone !== true) l.sim.hold(q, put)
      for (const g of l.sim.groups) if (g.R.always || (g.R.works ? g.places.some((b) => b.who?.drawn) : g.places.every((b) => b.who?.drawn))) l.sim.props(g, put) // (a saw stays in the plank, whoever is hidden before the lens)
      l.extra?.(put, (x, y, z, size, k) => { const [X, Z] = world(l, x, z); ring(X, l.base + y, Z, size, k) })
      for (const q of l.sim.people) q.drawn = false
    }
    for (const s of [...Object.values(sets).flat(), ...Object.values(props), shade, ripple]) {
      s.m.count = s.n
      s.m.visible = s.n > 0
      if (!s.n) continue
      s.m.instanceMatrix.clearUpdateRanges(); s.m.instanceMatrix.addUpdateRange(0, s.n * 16); s.m.instanceMatrix.needsUpdate = true
      if (s.own) for (const a of Object.values(s.own)) a.clearUpdateRanges(), a.addUpdateRange(0, s.n * a.itemSize), (a.needsUpdate = true)
      if (s.m.instanceColor) s.m.instanceColor.needsUpdate = true
    }
    steam(still ? 3 : t, p, day)
    ms += (performance.now() - began - ms) * 0.05
  }
  const view = {
    limits: LIMITS,
    clap: -1e9, // performance.now() when Lucius last clapped: those on the seats join in
    add({ id, list, x = 0, z = 0, yaw = 0, base = 0, ...more }) { lots.set(id, { id, list, x, z, yaw, base, c: Math.cos(yaw), s: Math.sin(yaw), reach: 130, seed: 1 + lots.size, ...more, sim: null }) },
    remove: (id) => lots.delete(id),
    lot: (id) => { const l = lots.get(id); return l?.sim ? l : null },
    world: (id, x, z) => { const [X, Z] = world(lots.get(id), x, z); return { x: X, z: Z } },
    update,
    // Meshes for ready.js: their shaders are made before anybody is near.
    kinds: () => [sets.towel[0].m, props.ball.m, shade.m, ripple.m].map((m) => [m, false]),
    stats: () => ({ out: [...lots.values()].reduce((n, l) => n + (l.sim?.people.length || 0), 0), drawn, full, triangles: [...Object.values(sets).flat(), ...Object.values(props), shade, ripple].reduce((n, s) => n + s.n * s.each, 0), draws: all.filter((m) => m.visible).length + (mist?.visible ? 1 : 0), ms: +ms.toFixed(2), each: Object.fromEntries(DRESS.map((d) => [d, sets[d].map((s) => s.each)])) }),
  }
  return view
}
