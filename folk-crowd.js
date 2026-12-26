// The people of folk-street.js as the city draws them: passers-by as one piece each, bent on the graphics card, one draw a kind however many
// of them there are; keepers in the five pieces art.js moves (body, arms, legs), their shapes shared by all who look alike.
import * as T from 'three'
import { bench, coarse } from './folk-bench.js'
import { SLOT } from './folk-kit.js'
import { STREET, KEEPERS, GUESTS, SHARE } from './folk-street.js'

// ---- Shapes: corners shared between the triangles of one colour (every face is lit by its own slope, so none needs a normal of its own).
const byte = (v) => Math.min(255, Math.max(0, Math.round(v * 255))), C = new T.Color()
export const BRIGHT = 1.3 // the lightest shade a slot's colour can have
function sheet() {
  const seen = new Map(), at = [], tone = [], part = [], index = []
  return {
    at, tone, part, index,
    corner(x, y, z, r, g, b, limb, slot, pivot, swing) {
      const key = [Math.round(x * 2000), Math.round(y * 2000), Math.round(z * 2000), r, g, b, limb, slot].join()
      if (!seen.has(key)) seen.set(key, at.length / 3), at.push(x, y, z), tone.push(r, g, b, 0), part.push(limb, slot, pivot, swing)
      index.push(seen.get(key))
    },
  }
}
const colourOf = (col) => (typeof col === 'object' ? [byte(col.k / BRIGHT), byte(col.k / BRIGHT), byte(col.k / BRIGHT), SLOT[col.slot]] : (C.set(col), [byte(C.r), byte(C.g), byte(C.b), 0]))
// d's pieces in turn: f(limb, draw) with limb 0 body, 1 right arm, 2 left arm, 3 right leg, 4 left leg
function pieces(d, f, load) {
  f(0, (b) => { d.body(b); d.head(b); if (load) d.load?.(b), d.crown?.(b) })
  for (const s of [-1, 1]) {
    f(s < 0 ? 1 : 2, (b, elbow) => { b.lean(s * (d.lean || 0)); d.upper(b, s); elbow?.(true); d.fore(b, s); if (load) d.carry?.hand?.[s < 0 ? 'R' : 'L']?.(b); elbow?.(false); b.lean(0) }, s)
    f(s < 0 ? 3 : 4, (b) => { d.thigh(b, s); d.shin(b, s) }, s)
  }
}
const HIP = 0.66
// far: for a distance; load: with what he carries; own: this design's own shape, for a walk of another crowd (ostia-crowd.js)
export function passerShape(d, { far = false, load = true } = {}) {
  const o = sheet(), M = new T.Matrix4(), v = new T.Vector3(), size = d.scale / 0.92
  let limb = 0, pivot = 0, swing = 0, bend = null
  const full = bench((p, q, r, col) => { const [R, G, B, slot] = colourOf(col); for (const c of [p, q, r]) { v.set(...c); if (bend) v.applyMatrix4(bend); v.multiplyScalar(size); o.corner(v.x, v.y, v.z, R, G, B, limb, slot, pivot, swing) } })
  const b = far ? coarse(full) : full
  pieces(d, (k, draw, s) => {
    limb = k
    const side = s < 0 ? 'R' : 'L', arm = k === 1 || k === 2, pose = (arm && load && d.carry?.pose?.[side]) || [0, 0, 0]
    pivot = k ? Math.round((arm ? d.shoulder : HIP) * size * 100) : 0
    swing = k ? byte(arm ? (load ? d.carry?.swing?.[side] : 1) ?? 1 : d.step || 1) : 0
    const whole = !k ? null : arm ? new T.Matrix4().makeTranslation(s * d.arm, d.shoulder, 0).multiply(M.makeRotationFromEuler(new T.Euler(pose[0], 0, s * pose[1], 'ZXY'))) : new T.Matrix4().makeTranslation(s * d.leg, HIP, 0)
    const fore = arm && whole.clone().multiply(new T.Matrix4().makeTranslation(0, -0.345, 0)).multiply(new T.Matrix4().makeRotationX(pose[2])).multiply(new T.Matrix4().makeTranslation(0, 0.345, 0))
    bend = whole
    draw(b, arm ? (on) => (bend = on ? fore : whole) : null)
    bend = null
  }, load)
  const g = new T.InstancedBufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(o.at), 3))
  g.setAttribute('color', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Uint8Array(o.tone), 4), 3, 0, true))
  g.setAttribute('part', new T.BufferAttribute(new Uint8Array(o.part), 4))
  g.setIndex(new T.BufferAttribute(new Uint16Array(o.index), 1))
  return g
}
// act: legs, bob, right arm, left arm; lean: forward, turned; look: four colours, each one number.
class Passers extends T.MeshStandardMaterial {
  constructor(base, lift, level) {
    super({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide })
    this.defines = { STANDARD: '', ...base, ...(level && { RIGID_BODY: 1 }) } // (level: whoever sets them down gives them the ground's height)
    this.lift = lift
  }
  onBeforeCompile(shader, renderer) {
    T.Material.prototype.onBeforeCompile.call(this, shader, renderer)
    shader.uniforms.lift = this.lift
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float lift;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vec3(.8,.92,1.3)*lift;')
    shader.vertexShader = (`attribute vec4 part,act,look;attribute vec2 leaning;
      vec3 bendX(vec3 q,float y,float a){float c=cos(a),s=sin(a);q.y-=y;return vec3(q.x,q.y*c-q.z*s+y,q.y*s+q.z*c);}
      vec3 ownColour(float n){vec3 c=vec3(floor(n/65536.),floor(mod(n,65536.)/256.),mod(n,256.))/255.;return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
      vec3 limb(vec3 q){
        int k=int(part.x+.5);float y=part.z*.01,w=part.w/255.;
        if(k==1)q=bendX(q,y,act.z*w);
        else if(k==2)q=bendX(q,y,act.w*w);
        else if(k==3)q=bendX(q,y,act.x*w-.05);
        else if(k==4)q=bendX(q,y,-act.x*w-.05);
        if(k<3){
          if(leaning.x!=0.||leaning.y!=0.){float c=cos(leaning.y),s=sin(leaning.y);q.xz=vec2(q.x*c+q.z*s,q.z*c-q.x*s);q=bendX(q,0.,leaning.x);}
          q.y+=act.y;
        }
        return q;
      }\n` + shader.vertexShader)
      .replace('#include <color_vertex>', `#include <color_vertex>\n{int own=int(part.y+.5);if(own>0)vColor.rgb*=${BRIGHT.toFixed(2)}*ownColour(own==1?look.x:own==2?look.y:own==3?look.z:look.w);}`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=limb(transformed);')
  }
}
// ---- Who goes by: every kind as often as SHARE has it, its looks in turn, so mixed that no two alike are near each other in the list.
export function sequence() {
  const all = []
  for (const [kind, n] of Object.entries(SHARE)) for (let i = 0; i < n; i++) all.push({ kind, look: i % STREET[kind].looks.length, at: (i + 0.5) / n + ((Object.keys(SHARE).indexOf(kind) * 0.618) % 1) / n })
  return all.sort((a, b) => a.at - b.at)
}
// kinds in one set of draws. sellers: behind the market stalls (yards.js), drawn the same way.
// bare: every kind also without what it carries ('smith bare'), for those at work.
export function passersBy(scene, { defines = {}, lift = { value: 0 }, most = 72, sellers = 12, level = true, bare = false, skin = new Passers(defines, lift, level) } = {}) {
  const kinds = {}
  const add = (name, d, max, how = {}) => {
    let own = null
    // (its shape is made while the game loads, one at a step (ready), or else the first time one of them is about)
    const make = () => {
      const g = passerShape(d, how), m = new T.InstancedMesh(g, skin, max)
      own = {}
      for (const [k, n] of [['act', 4], ['look', 4], ['leaning', 2]]) (own[k] = new T.InstancedBufferAttribute(new Float32Array(max * n), n)).setUsage(T.DynamicDrawUsage), g.setAttribute(k, own[k])
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      m.frustumCulled = false
      m.receiveShadow = true
      m.name = 'passers ' + name
      scene.add(m)
      return m
    }
    kinds[name] = {
      name, d, n: 0, max, m: null,
      ready() {
        if (this.m) return
        this.m = make()
        this.m.count = 0
        this.m.visible = false
      },
      put(matrix, look, legs, bob, armR, armL, lean = 0, turned = 0) {
        if (this.n >= max) return
        this.m ||= make()
        const i = this.n++, L = d.looks[look % d.looks.length]
        this.m.setMatrixAt(i, matrix)
        own.act.setXYZW(i, legs, bob, armR, armL); own.look.setXYZW(i, L[0], L[1], L[2], L[3]); own.leaning.setXY(i, lean, turned)
      },
      end() {
        if (!this.m) return
        this.m.count = this.n
        this.m.visible = this.n > 0
        if (this.n) for (const a of [this.m.instanceMatrix, own.act, own.look, own.leaning]) (a.clearUpdateRanges(), a.addUpdateRange(0, this.n * a.itemSize), (a.needsUpdate = true))
      },
    }
  }
  // (each kind near and, with fewer sides, far; a dozen metres off one can't tell)
  for (const [name, d] of Object.entries(STREET)) add(name, d, Math.ceil(most / 2)), add(name + ' far', d, most, { far: true })
  if (bare) for (const [name, d] of Object.entries(STREET)) add(name + ' bare', d, 24, { load: false }), add(name + ' bare far', d, 24, { load: false, far: true })
  KEEPERS.stall.forEach((d, i) => { add('stall' + i, d, sellers); add('stall' + i + ' far', d, sellers, { far: true }) })
  // Asked for every figure in every frame: the far one's name is put together once, not each time.
  const far = {}
  for (const k in kinds) if (kinds[k + ' far']) far[k] = kinds[k + ' far']
  return { kinds, kindOf: (kind, away) => (away ? far : kinds)[kind], sequence: sequence(), begin() { for (const k in kinds) kinds[k].n = 0 }, end() { for (const k in kinds) kinds[k].end() }, get drawn() { let n = 0; for (const k in kinds) n += kinds[k].n; return n } }
}

// ---- Keepers and guests: five shapes each, one set for all who look alike.
const sets = new Map(), looks = new Map()
export const castOf = (room, guest) => (guest ? GUESTS : KEEPERS)[room] || KEEPERS.stall
function keeperSet(room, guest, i) {
  const key = [room, guest ? 'guest' : '', i].join()
  if (sets.has(key)) return sets.get(key)
  const d = castOf(room, guest)[i], list = []
  pieces(d, (k, draw) => {
    const o = sheet()
    draw(bench((p, q, r, col) => { const [R, G, B, slot] = colourOf(col); for (const c of [p, q, r]) o.corner(...c, R, G, B, 0, slot, 0, 0) }))
    const up = new Int8Array(o.at.length / 3 * 4); for (let n = 1; n < up.length; n += 4) up[n] = 127
    list[k] = { at: new T.BufferAttribute(new Float32Array(o.at), 3), up: new T.InterleavedBufferAttribute(new T.InterleavedBuffer(up, 4), 3, 0, true), index: new T.BufferAttribute(new Uint16Array(o.index), 1), tone: o.tone, slot: o.part }
  }, false)
  sets.set(key, { d, list })
  return sets.get(key)
}
const ORDER = [1, 3, 2, 4] // art.js limbs: right arm, right leg, left arm, left leg
// { d, shapes: [body, right arm, right leg, left arm, left leg], key }
export function keeperLook(room, guest, n) {
  const cast = castOf(room, guest), wide = Math.max(...cast.map((d) => d.looks.length)), i = n % cast.length, look = Math.floor(n / cast.length) % cast[i].looks.length, key = [room, guest ? 'guest' : '', i, look].join()
  if (looks.has(key)) return looks.get(key)
  const { d, list } = keeperSet(room, guest, i), own = d.looks[look].map((hex) => (C.set(hex), [C.r, C.g, C.b]))
  const shapes = [0, ...ORDER].map((k) => {
    const p = list[k], g = new T.BufferGeometry(), tone = new Uint8Array(p.tone)
    for (let j = 0; j < p.slot.length; j += 4) { const s = p.slot[j + 1]; if (s) for (let c = 0; c < 3; c++) tone[j + c] = byte((p.tone[j + c] / 255) * BRIGHT * own[s - 1][c]) }
    g.setAttribute('position', p.at); g.setAttribute('normal', p.up); g.setAttribute('color', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(tone, 4), 3, 0, true)); g.setIndex(p.index)
    return g
  })
  const out = { d, shapes, key, wide }
  looks.set(key, out)
  return out
}
export const manyOf = (room, guest) => castOf(room, guest).reduce((n, d) => n + d.looks.length, 0)
// Which of a trade's people stands in this shop: nobody who stands in another shop of the trade within `near` metres, while there are enough of them.
export function castShops(shops, near = 60) {
  const by = new Map(), out = new Map()
  for (const s of shops) {
    const list = by.get(s.name) || by.set(s.name, []).get(s.name), n = manyOf(s.name), first = Math.abs(Math.round(s.x * 7 + s.z * 13)) % n, used = new Map()
    for (const q of list) { const d = Math.hypot(q.s.x - s.x, q.s.z - s.z); if (d < near) used.set(q.n, Math.min(d, used.get(q.n) ?? 1e9)) }
    let best = first, far = -1
    for (let i = 0; i < n && far < near; i++) { const k = (first + i) % n, d = used.get(k) ?? near; if (d > far) (best = k), (far = d) }
    list.push({ s, n: best }); out.set(s, best)
  }
  return out
}

// ---- Ostia's crowd (ostia-crowd.js) in the same figures. A figure's old name there -> who it may be now.
const THERE = { porter: ['carrier', 'jarman'], vendor: ['marketwife', 'laundress'], fuller: ['smith', 'carrier'], runner: ['messenger', 'boy'], nia: ['laundress', 'watergirl'], eques: ['knight', 'african'], veteran: ['traveller', 'smith'], gaius: ['farmer', 'smith'] }
// (a harbour's people, and few enough kinds that the crowd stays cheap to draw)
const HARBOUR = new Set([...Object.values(THERE).flat(), 'matron', 'gaul', 'greek'])
let kept = null // its material stays from trip to trip: a shader is slow to build again
export function harbourFolk(root, lift) {
  if (!kept) (kept = new Passers({}, lift, false)), (kept.dispose = () => {})
  const folk = passersBy(root, { skin: kept, most: 40, sellers: 1, bare: true }), line = folk.sequence.filter((w) => HARBOUR.has(w.kind)), m = new T.Object3D()
  return {
    folk, begin: () => folk.begin(), end: () => folk.end(),
    // one who walks, and one at his place
    walker: (i) => line[(i * 7) % line.length], placed: (id, i) => { const list = THERE[id] || THERE.porter, kind = list[i % list.length]; return { kind, look: Math.floor(i / list.length) } },
    put(who, x, y, z, yaw, size, phase, swing, pose, seed, t, far) {
      const busy = pose === 1 || pose === 2 || pose === 4, legs = Math.sin(phase) * swing
      m.position.set(x, y, z); m.rotation.set(0, yaw, 0); m.scale.setScalar(size); m.updateMatrix()
      const arm = (k) => (pose === 2 ? -0.95 + 0.42 * Math.sin(t * 3.1 + seed + k * 1.4) : pose === 3 ? 0.06 * Math.sin(t * 1.3 + seed) : pose === 4 ? -1.35 + 0.2 * Math.sin(t * 2 + seed) : k ? legs : -legs)
      folk.kinds[who.kind + (busy ? ' bare' : '') + (far ? ' far' : '')].put(m.matrix, who.look, legs, 0.012 * Math.sin(t * 2.2 + seed) + 0.05 * Math.abs(legs), arm(0), pose === 1 ? -2.75 : arm(1), pose === 2 ? 0.1 + 0.07 * Math.sin(t * 3.1 + seed) : pose === 4 ? 0.16 : 0)
    },
  }
}
