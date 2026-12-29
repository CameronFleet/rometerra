// Draws the great buildings (great.js). Each comes in pieces: a distant version, there from the start; the full outside,
// fetched as the lens comes near; and the room, fetched a little before he can reach its doors. Until the room is there
// the doors are shut, drawn and solid. Everything but the distant version is let go again when he is far away.
//
// Nothing here may hold up a frame: a piece is unpacked a few milliseconds at a time, and its parts go to the graphics
// card one a frame, drawn once with every dot left out, before any of them shows. At most two buildings are near at once.
import * as T from 'three'
import { GLOW } from './landmarks.js'
import { greats, shut, within, uAt, vAt, without, sunlit, floorAt, screened } from './great.js'
import { far } from '../../models/great-far.js'
import { Stone, four, haloMap, LAMP } from './landmark-view.js'
import { crowd } from '../../tools/street/kit/crowd.js'
import { crowdMood } from '../people/crowd-mood.js'
import { localTiles, atGate, sight } from '../graphics/detail.js'
import { partsOf } from '../streaming/packed.js'
export { partsOf }
const files = {
  'pantheon-outside': (q) => import('../../models/great-pantheon-outside.js' + q),
  'pantheon-within': (q) => import('../../models/great-pantheon-within.js' + q),
  'pantheon-shut': (q) => import('../../models/great-pantheon-shut.js' + q),
  'pantheon-sunlight': (q) => import('../../models/great-pantheon-sunlight.js' + q),
  'pantheon-shaft': (q) => import('../../models/great-pantheon-shaft.js' + q),
  'colosseum-outside': (q) => import('../../models/great-colosseum-outside.js' + q),
  'colosseum-inside': (q) => import('../../models/great-colosseum-inside.js' + q),
  'colosseum-awning': (q) => import('../../models/great-colosseum-awning.js' + q),
  'colosseum-crowd': (q) => import('../../models/great-colosseum-crowd.js' + q),
  'colosseum-shut': (q) => import('../../models/great-colosseum-shut.js' + q),
  ...Object.fromEntries(['temple', 'court', 'cliff', 'wall-caesar', 'wall-trajan', 'wall-nerva', 'halls', 'colossus', 'cella', 'shut'].map((k) => ['forumaugustus-' + k, (q) => import('../../models/great-forumaugustus-' + k + '.js' + q)])),
  ...Object.fromEntries(['colonnade', 'temple', 'ends', 'wall-peace', 'halls', 'cella', 'shut'].map((k) => ['nerva-' + k, (q) => import('../../models/great-nerva-' + k + '.js' + q)])),
  ...Object.fromEntries(['temple', 'court', 'side', 'wall-trajan', 'halls', 'cella', 'shut'].map((k) => ['caesarforum-' + k, (q) => import('../../models/great-caesarforum-' + k + '.js' + q)])),
  ...Object.fromEntries(['garden', 'walks', 'front', 'hall', 'plan', 'shut'].map((k) => ['peace-' + k, (q) => import('../../models/great-peace-' + k + '.js' + q)])),
  ...Object.fromEntries(['body', 'front', 'roof', 'lictors', 'shut', 'hall', 'hallfront', 'ceiling', 'sunlight', 'shafts', 'crowd'].map((k) => ['curia-' + k, (q) => import('../../models/great-curia-' + k + '.js' + q)])),
  ...Object.fromEntries(['front', 'shops', 'terrace', 'body', 'roof', 'scaffold', 'stair-shut', 'shut', 'hall', 'galleries', 'works', 'sunlight', 'shafts'].map((k) => ['aemilia-' + k, (q) => import('../../models/great-aemilia-' + k + '.js' + q)])),
  ...Object.fromEntries(['outside', 'panels'].map((k) => ['arch-titus-' + k, (q) => import('../../models/great-arch-titus-' + k + '.js' + q)])),
  ...Object.fromEntries(['podium', 'temple', 'roof', 'tablets', 'things', 'people', 'shut', 'cella'].map((k) => ['saturn-' + k, (q) => import('../../models/great-saturn-' + k + '.js' + q)])),
  ...Object.fromEntries(['steps', 'front', 'upper', 'roof', 'shops', 'scaffold', 'shut', 'hall', 'galleries', 'courts', 'sunlight', 'shafts', 'crowd'].map((k) => ['works-' + k, (q) => import('../../models/great-works-' + k + '.js' + q)])),
  ...Object.fromEntries(['podium', 'temple', 'roof', 'people'].map((k) => ['divi-' + k, (q) => import('../../models/great-divi-' + k + '.js' + q)])),
  ...Object.fromEntries(['temple', 'yard'].map((k) => ['moneta-' + k, (q) => import('../../models/great-moneta-' + k + '.js' + q)])),
  ...Object.fromEntries(['house', 'columns', 'gods', 'court'].map((k) => ['consentes-' + k, (q) => import('../../models/great-consentes-' + k + '.js' + q)])),
  ...Object.fromEntries(['basin', 'twins', 'shrine', 'people'].map((k) => ['juturna-' + k, (q) => import('../../models/great-juturna-' + k + '.js' + q)])),
  ...Object.fromEntries(['podium', 'temple', 'roof', 'riders', 'vaults', 'people', 'cella'].map((k) => ['castor-' + k, (q) => import('../../models/great-castor-' + k + '.js' + q)])),
  ...Object.fromEntries(['arch', 'statues', 'beside'].map((k) => ['mark4-' + k, (q) => import('../../models/great-mark4-' + k + '.js' + q)])),
  ...Object.fromEntries(['gate', 'spring', 'portico', 'people'].map((k) => ['mark138-' + k, (q) => import('../../models/great-mark138-' + k + '.js' + q)])),
  ...Object.fromEntries(['gate', 'water', 'people'].map((k) => ['mark129-' + k, (q) => import('../../models/great-mark129-' + k + '.js' + q)])),
  ...Object.fromEntries(['house', 'garden', 'people'].map((k) => ['villa-' + k, (q) => import('../../models/great-villa-' + k + '.js' + q)])),
  ...Object.fromEntries(['arch', 'bronzes'].map((k) => ['mark3-' + k, (q) => import('../../models/great-mark3-' + k + '.js' + q)])),
  ...Object.fromEntries(['podium', 'temple', 'roof', 'things'].map((k) => ['mark1-' + k, (q) => import('../../models/great-mark1-' + k + '.js' + q)])),
  ...Object.fromEntries(['round', 'front', 'halls', 'things'].map((k) => ['mark2-' + k, (q) => import('../../models/great-mark2-' + k + '.js' + q)])),
  ...Object.fromEntries(['podium', 'temple', 'roof', 'crowning', 'guards', 'people', 'cella'].map((k) => ['concord-' + k, (q) => import('../../models/great-concord-' + k + '.js' + q)])),
  ...Object.fromEntries(['podium', 'temple', 'frieze', 'roof', 'people', 'cella'].map((k) => ['vespasian-' + k, (q) => import('../../models/great-vespasian-' + k + '.js' + q)])),
  'lapisniger-stone': (q) => import('../../models/great-lapisniger-stone.js' + q),
  'mensae-tables': (q) => import('../../models/great-mensae-tables.js' + q),
  'vesta-shrine': (q) => import('../../models/great-vesta-shrine.js' + q),
  ...Object.fromEntries(['atrium', 'regia', 'publica'].map((k) => [k + '-house', (q) => import('../../models/great-' + k + '-house.js' + q)])),
  ...Object.fromEntries(['platform', 'bronzes', 'things'].map((k) => ['rostra-' + k, (q) => import('../../models/great-rostra-' + k + '.js' + q)])),
  ...Object.fromEntries(['outside', 'reliefs'].map((k) => ['arch-severus-' + k, (q) => import('../../models/great-arch-severus-' + k + '.js' + q)])),
  ...Object.fromEntries(['square', 'walks', 'front', 'edge', 'courts', 'vestibule', 'shut'].map((k) => ['forumtrajan-' + k, (q) => import('../../models/great-forumtrajan-' + k + '.js' + q)])),
  ...Object.fromEntries(['temple', 'terrace', 'wallFront', 'wallRight', 'wallBack', 'wallLeft', 'rooms', 'shut'].map((k) => ['capitol-' + k, (q) => import('../../models/great-capitol-' + k + '.js' + q)])),
  ...Object.fromEntries(['house', 'court', 'terrace', 'hall', 'study', 'dining', 'service', 'shut'].map((k) => ['house-cicero-' + k, (q) => import('../../models/great-house-cicero-' + k + '.js' + q)])),
  ...Object.fromEntries(['house', 'garden', 'hall', 'plants', 'quiet', 'dining', 'kitchen', 'guests', 'shut'].map((k) => ['house-clodia-' + k, (q) => import('../../models/great-house-clodia-' + k + '.js' + q)])),
  ...Object.fromEntries(['house', 'garden', 'hall', 'left', 'right', 'shut'].map((k) => ['house-scaurus-' + k, (q) => import('../../models/great-house-scaurus-' + k + '.js' + q)])),
  ...Object.fromEntries(['house', 'garden', 'courts', 'hall', 'chamber', 'dining', 'kitchen', 'poets', 'shut'].map((k) => ['house-catulus-' + k, (q) => import('../../models/great-house-catulus-' + k + '.js' + q)])),
  ...Object.fromEntries([...['stand', 'under', 'shut'].flatMap((k) => ['west', 'midwest', 'middle', 'mideast', 'bend'].map((s) => k + '-' + s)), 'gates', 'barrier-west', 'barrier-east', 'sand', 'shut-gates', 'crowd'].map((k) => ['circus-' + k, (q) => import('../../models/great-circus-' + k + '.js' + q)])),
  ...Object.fromEntries(['house', 'garden', 'shut', 'hall', 'court'].map((k) => ['house-hortensius-' + k, (q) => import('../../models/great-house-hortensius-' + k + '.js' + q)])),
  ...Object.fromEntries(['house', 'shut', 'hall', 'mended', 'sunlight', 'shafts'].map((k) => ['house-quintus-' + k, (q) => import('../../models/great-house-quintus-' + k + '.js' + q)])),
  ...Object.fromEntries(['house', 'shut', 'hall', 'party'].map((k) => ['house-caelius-' + k, (q) => import('../../models/great-house-caelius-' + k + '.js' + q)])),
  ...Object.fromEntries(['house', 'court', 'hall', 'kitchen', 'ways', 'griffins', 'columns', 'yellow', 'cubes', 'shut'].map((k) => ['house-griffins-' + k, (q) => import('../../models/great-house-griffins-' + k + '.js' + q)])),
  ...Object.fromEntries(['theatre', 'portico', 'seats', 'garden', 'curia', 'crowd', 'shut', 'shutCuria'].map((k) => ['theatre-' + k, (q) => import('../../models/great-theatre-' + k + '.js' + q)])),
  ...Object.fromEntries(['shell', 'porches', 'column', 'court', 'hall', 'ends', 'library-greek', 'library-latin', 'shut', 'sunlight', 'shafts'].map((k) => ['ulpia-' + k, (q) => import('../../models/great-ulpia-' + k + '.js' + q)])),
  ...Object.fromEntries(['outside', 'panels'].map((k) => ['arch-constantine-' + k, (q) => import('../../models/great-arch-constantine-' + k + '.js' + q)])),
  ...Object.fromEntries(['block', 'range', 'garden', 'back', 'pool', 'cold', 'yards', 'hot', 'library', 'shut', 'shutlib', 'sunlight', 'shafts'].map((k) => ['caracalla-' + k, (q) => import('../../models/great-caracalla-' + k + '.js' + q)])),
  ...Object.fromEntries(['outside', 'shut', 'nave', 'sunlight', 'shafts'].map((k) => ['basilicaconstantine-' + k, (q) => import('../../models/great-basilicaconstantine-' + k + '.js' + q)])),
  ...Object.fromEntries(['block', 'front', 'sides', 'back', 'garden', 'shut', 'pool', 'cold', 'round', 'sunlight', 'shafts'].map((k) => ['diocletian-' + k, (q) => import('../../models/great-diocletian-' + k + '.js' + q)])),
  ...Object.fromEntries(['outer', 'house', 'seats', 'show'].map((k) => ['marcellus-' + k, (q) => import('../../models/great-marcellus-' + k + '.js' + q)])),
  ...Object.fromEntries(['janus', 'juno', 'spes'].flatMap((id) => ['temple', 'roof', 'market'].map((k) => [id + '-' + k, (q) => import('../../models/great-' + id + '-' + k + '.js' + q)]))),
  ...Object.fromEntries(['temple', 'roof', 'relief', 'people'].map((k) => ['apollo-' + k, (q) => import('../../models/great-apollo-' + k + '.js' + q)])),
  'mark48-arch': (q) => import('../../models/great-mark48-arch.js' + q),
  'maxima-altar': (q) => import('../../models/great-maxima-altar.js' + q),
  'southmarket-market': (q) => import('../../models/great-southmarket-market.js' + q),
  'divusclaudius-terrace': (q) => import('../../models/great-divusclaudius-terrace.js' + q),
  'divusclaudius-temple': (q) => import('../../models/great-divusclaudius-temple.js' + q),
  'divusclaudius-garden': (q) => import('../../models/great-divusclaudius-garden.js' + q),
  ...Object.fromEntries(['tomb', 'fence', 'shut', 'rooms', 'ramp', 'urns', 'mass', 'sunlight', 'shafts'].map((k) => ['hadrian-' + k, (q) => import('../../models/great-hadrian-' + k + '.js' + q)])),
  ...Object.fromEntries(['yard', 'walks', 'temple', 'roof', 'life'].map((k) => ['roma-' + k, (q) => import('../../models/great-roma-' + k + '.js' + q)])),
  ...Object.fromEntries(['gate', 'portico', 'temples', 'court'].map((k) => ['octavia-' + k, (q) => import('../../models/great-octavia-' + k + '.js' + q)])),
  ...Object.fromEntries(['front', 'terrace', 'block'].map((k) => ['tituspool-' + k, (q) => import('../../models/great-tituspool-' + k + '.js' + q)])),
}
const SLICE = 4 // milliseconds of unpacking a frame
// What the full versions of all of them may hold together. When that is used up, the farthest go back to their distant version to
// make room for one that is nearer by YIELD metres or more, and none comes back before he has gone as far: so nothing comes and
// goes while he walks up and down on one spot.
// 80 MB (it was 56 until 23 December 2026): with 58 buildings he needs 54 on his walk through the Forum and 55.98 at the doors, so nobody gives way
// yet, and the buildings still to come have some 24 MB before one must. It is a ceiling, not a need: what is held is only what stands around him.
// To go back, if a phone runs short: this one number. tests/great-room.test.js and tests/great-doors.test.js read it from here (greatState().limit)
// and go with it by themselves; where it is too small for all there are, the first test of great-room says so.
// (The quality slider goes with it: detail.js `greats`, 80 in the middle.)
const HELD = () => (globalThis.process?.env?.GREAT_HELD || sight.greats) * 1048576, YIELD = 40 // (GREAT_HELD: a smaller one, for tests/great-room.test.js)
const sizes = new Map() // what each piece holds, once it has been read

// landmark-view.js `unpack`, in steps: yields often, so it can be spread over frames.
function* unpacking(m) {
  const n = m.corners, bytes = new Uint8Array(Math.floor((m.data.length * 3) / 4))
  for (let i = 0, o = 0; i < m.data.length; i += 32768) {
    const text = atob(m.data.slice(i, i + 32768))
    for (let k = 0; k < text.length; k++) bytes[o++] = text.charCodeAt(k)
    yield
  }
  const pos = new Int16Array(n * 4), tint = new Uint8Array(n * 4), normal = new Int8Array(n * 4), index = new Uint16Array(m.count)
  let o = 0
  for (let k = 0; k < 3; k++, o += 2 * n) {
    for (let i = 0, v = 0; i < n; i++) pos[i * 4 + k] = v += bytes[o + i] | (bytes[o + n + i] << 8)
    yield
  }
  for (let k = 0; k < 4; k++, o += n) for (let i = 0; i < n; i++) tint[i * 4 + k] = bytes[o + i]
  yield
  for (let i = 0, top = -1; i < m.count; i++) {
    let back = 0, shift = 0, b
    do {
      b = bytes[o++]
      back |= (b & 127) << shift
      shift += 7
    } while (b & 128)
    const v = top + 1 - back
    if (v > top) top = v
    index[i] = v
    if (!(i & 8191)) yield
  }
  for (let i = 0; i < m.count; i += 3) {
    const a = index[i] * 4, b = index[i + 1] * 4, c = index[i + 2] * 4
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2]
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2]
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = 127 / (Math.hypot(x, y, z) || 1)
    normal[a] = normal[b] = normal[c] = Math.round(x * l)
    normal[a + 1] = normal[b + 1] = normal[c + 1] = Math.round(y * l)
    normal[a + 2] = normal[b + 2] = normal[c + 2] = Math.round(z * l)
    if (!(i % 6144)) yield
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', four(pos, 3, 0, false))
  g.setAttribute('normal', four(normal, 3, 0, true))
  g.setAttribute('color', four(tint, 3, 0, true))
  g.setAttribute('glow', four(tint, 1, 3, true))
  g.setIndex(new T.BufferAttribute(index, 1))
  const side = [0, 1, 2].map((k) => [(m.low[k] - m.mid[k]) / m.unit, (m.high[k] - m.mid[k]) / m.unit])
  g.boundingBox = new T.Box3(new T.Vector3(...side.map((q) => q[0])), new T.Vector3(...side.map((q) => q[1])))
  g.boundingSphere = g.boundingBox.getBoundingSphere(new T.Sphere())
  g.userData.held = n * 16 + m.count * 2
  return g
}
const whole = (m) => { const it = unpacking(m); for (;;) { const q = it.next(); if (q.done) return q.value } }

// Painted sunlight. The walls' own material again (a new one would hold up the frame it is first drawn in), made up to
// full brightness by lamplight of its own; the shaft is added to the picture.
const SUNNED = { value: new T.Color(0.4, 0.4, 0.4) }
function sunlight(shaft, share) {
  const m = new Stone({ lamplight: SUNNED, share })
  if (shaft) Object.assign(m, { transparent: true, depthWrite: false, blending: T.AdditiveBlending })
  return m
}
// What is not in the scene until a building is near, for ready.js: [mesh, does its building fade with it].
export function greatKinds() {
  if (!greats.length) return []
  const g = new T.BufferGeometry(), at = { x: 0, y: 0, z: 0, yaw: 0 }
  for (const [k, n] of [['position', 3], ['normal', 3], ['color', 3], ['glow', 1]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(3 * n), n))
  const one = { ...at, cloth: 0, mark: 0, skin: 0, hair: 0, phase: 0, lean: 0, arms: 0, size: 1, round: 0, knee: 1, glow: 0, when: 0 }
  const list = [true, false].map((shaft) => new T.Mesh(g, sunlight(shaft, { value: 1 })))
  if (greats.some((o) => o.plan.crowd)) {
    const c = crowd(T, [2, 1, 0, 2, 2].map((grade) => ({ ...one, grade })).concat({ ...one, grade: 2, stand: true }), { fine: 1, paths: [[[0, 0, 0], [9, 0, 0]]], ready: [{ ...one, width: 1, heads: 1, rgb: [0, 0, 0], top: [0, 0, 0], other: [0, 0, 0] }] })
    c.group.traverse((m) => m.material && list.push(m))
  }
  list.push(new T.Points(g, haloMaterial()))
  const words = board({ w: 1, h: 0.1, text: '' })
  words.material.userData.passing = true
  list.push(words)
  for (const m of list) m.material.defines.RIGID_BODY = 1
  return list.map((m) => [m, false])
}
const haloMaterial = (size = 1) => {
  const m = new T.PointsMaterial({ map: haloMap(), size, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })
  m.defines = { RIGID_BODY: 1 }
  return m
}
const all = [], jobs = []
let clock = 0
let day = 1 // 1 by day, 0 when the lamps are lit
// Gives each building's group for people, for art.js to fill.
export function buildGreats(scene, cut, picks, spot) {
  all.length = jobs.length = 0
  shut.clear()
  for (const o of greats) {
    if (o.kit) { // (a garden: garden-view.js draws it. The roof over each of its gates is what one taps; it is not drawn itself.)
      for (const p of o.laid.pieces) {
        if (p.k !== 'gate') continue
        const m = new T.Mesh(new T.BoxGeometry(7.2, 1.9, 2.2), new T.MeshBasicMaterial()), at = without(o, p.x, p.z)
        m.position.set(at.x, o.base + p.y + 3.5, at.z), (m.rotation.y = o.yaw + p.yaw), (m.userData.landmark = o), m.updateMatrixWorld(), (m.matrixAutoUpdate = false), (m.fades = null), picks.push(m)
      }
      continue
    }
    const g = new T.Group()
    g.position.set(o.x, o.base, o.z)
    g.rotation.y = o.yaw
    g.name = o.id
    scene.add(g)
    const q = { o, g, near: {}, low: {}, mix: {}, stands: {}, asked: {}, halos: {}, away: Infinity, opens: { value: 0 }, lamp: { value: new T.Color(0, 0, 0) }, roomLamp: { value: new T.Color(0, 0, 0) } }
    for (const [name, parts] of Object.entries(far[o.id].far))
      q.low[name] = parts.map((m) => {
        const mesh = put(q, name, m, whole(m))
        mesh.castShadow = true
        // A shadow is cast from a little behind its faces, or the full version's floors catch the distant one's in stripes.
        mesh.customDepthMaterial = new T.MeshDepthMaterial({ side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 3.5, polygonOffsetUnits: 8 })
        mesh.customDepthMaterial.defines = { RIGID_BODY: 1 }
        picks.push(mesh)
        return mesh
      })
    const across = Math.abs(o.c), along = Math.abs(o.s)
    q.entry = { opens: q.opens, g, mesh: q.low[o.outer][0], k: o.id, landmark: o, x: o.x, z: o.z, w: o.w * across + o.d * along, d: o.d * across + o.w * along, h: o.h, shade: spot(scene, o.x, o.z, 99, 99) }
    cut.push(q.entry)
    for (const m of Object.values(q.low).flat()) m.fades = q.entry
    // The few who are always in there (art.js puts them in): seen only while the room is.
    q.people = new T.Group()
    q.people.visible = false
    g.add(q.people)
    q.full = o.ordinary ?? o.plan.crowd?.ordinary ?? 0 // how full the seats are, and how loud: 0 to 1
    q.cheer = 0
    all.push(q)
    shut.add(o.id)
  }
  return all
}
function put(q, name, m, geometry) {
  const { sun } = q.o.plan.inside, light = sun && (name === sun.patch || name === sun.shaft)
  const share = { value: 1 }
  const material = light ? sunlight(name === sun.shaft, share) : new Stone({ lamplight: q.o.inners.includes(name) ? q.roomLamp : q.lamp, share, opens: q.opens, foot: { value: q.o.base } })
  material.defines.RIGID_BODY = 1
  const mesh = new T.Mesh(geometry, material)
  mesh.scale.setScalar(m.unit)
  mesh.position.fromArray(m.mid)
  const at = q.o.set?.[name]
  if (at) (mesh.rotation.y = at.yaw), mesh.position.applyAxisAngle(mesh.up, at.yaw), (mesh.position.x += at.x), (mesh.position.z += at.z)
  mesh.receiveShadow = !light
  mesh.name = q.o.id
  mesh.userData.landmark = q.o
  mesh.userData.share = share
  if (light) (mesh.userData.depthTwin = true), (mesh.renderOrder = name === sun.shaft ? 9 : 1) // (never faded or doubled with the walls)
  q.g.add(mesh)
  return mesh
}
// ---- Fetching ----
let doing = '' // (what was last done, for the tests)
// What the crowds' own files make of it (tools/landmarks/great.mjs `take`; tests/city-memory.test.js holds the two together).
export const seated = ({ people, clumps }) => ({
  people: people.map(([x, y, z, yaw, stand, grade, cloth, mark, skin, hair, phase, lean, arms, size, round, knee, glow], i) => ({ x, y, z, yaw, stand: !!stand, grade, cloth, mark, skin, hair, phase, lean, arms, size, round, knee, glow, when: (i + 1) / people.length })),
  clumps: clumps.map(([x, y, z, yaw, width, heads, rgb, top, other, when, phase, round, glow]) => ({ x, y, z, yaw, width, heads, rgb, top, other, when, phase, round, glow })),
})
function fetchPiece(q, name) {
  const asked = (q.asked[name] = {}) // a new one each time: what arrives for an old one is dropped
  const wanted = () => q.asked[name] === asked
  // A module is never let go once it is read, so none of them is one: they are read as text, from the same address, which the
  // browser may keep, and what is parsed goes when its arrays are made. (The crowds were modules, under a new name at each
  // visit: each visit left another copy behind, 0.6 MB of text for the Circus.)
  const got = name === 'crowd' ? partsOf(`great-${q.o.id}-crowd.js`, 'all').then((m) => () => seated(m)) : partsOf(`great-${q.o.id}-${name}.js`)
  got.then((m) => {
    if (!wanted()) return
    if (name === 'crowd') return jobs.push(seat(q, m))
    sizes.set(q.o.id + '-' + name, m.reduce((n, a) => n + a.corners * 16 + a.count * 2, 0))
    // Larger than what is left: it waits until there is room (updateGreats sees to that).
    if (!q.close && spare() < 0) return void delete q.asked[name]
    jobs.push(arrive(q, name, m, wanted))
  })
    .catch(() => setTimeout(() => wanted() && delete q.asked[name], 8000)) // no connection: tried again while he is near
}
function* arrive(q, name, parts, wanted) {
  const made = []
  while (parts.length) {
    const it = unpacking(parts[0])
    let step
    while (!(step = it.next()).done) {
      yield
      if (!wanted()) return
    }
    q.o.carve?.(name, parts[0], step.value.attributes.position.data.array, step.value.index.array) // (still figures whose place living people have taken: great-baths.js)
    made.push([parts.shift(), step.value])
    doing = 'unpacked ' + name
  }
  const meshes = []
  for (const [m, geometry] of made) {
    if (name === q.o.plan.inside.sun?.patch) { // (all of it lit by that lamplight: coded as town-mesh and the bakers do, a square root)
      const { array } = geometry.attributes.glow.data
      for (let i = 3; i < array.length; i += 4) array[i] = Math.round(Math.sqrt(1 / GLOW) * 255)
    }
    const mesh = put(q, name, m, geometry)
    mesh.userData.share.value = 0
    mesh.frustumCulled = false
    meshes.push(mesh)
    doing = 'sent ' + name
    yield 'frame'
    if (!wanted()) return meshes.forEach(drop)
  }
  for (const s of q.o.plan.signs?.[name] || []) meshes.push(sign(q, name, s))
  for (const mesh of meshes) (mesh.frustumCulled = true), (mesh.visible = false)
  q.near[name] = meshes
  q.mix[name] = 0
  sizes.set(q.o.id + '-' + name, meshes.reduce((n, m) => n + m.geometry.userData.held, 0)) // (with its painted words)
}
// Words carved or painted on a piece (plan.signs).
function board(s) {
  const el = document.createElement('canvas')
  // 180 dots to a metre, and never less than 72 to a line, however small it is written: he can stand close to some.
  el.width = Math.min(1024, Math.max(128, Math.round(s.w * 180), Math.round((72 * s.text.split('\n').length * s.w) / s.h)))
  el.height = Math.max(16, Math.round((el.width * s.h) / s.w))
  const c = el.getContext('2d'), map = new T.CanvasTexture(el)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const write = () => {
    c.clearRect(0, 0, el.width, el.height)
    c.fillStyle = s.ink || '#8f2018'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const lines = s.text.split('\n'), step = el.height / lines.length
    c.font = `600 ${step * 0.72}px Cinzel, Georgia, serif`
    lines.forEach((t, i) => c.fillText(t, el.width / 2, step * (i + 0.54), el.width * 0.957))
    map.needsUpdate = true
  }
  write()
  document.fonts?.load('600 40px Cinzel').then(write, () => {})
  const m = new T.Mesh(new T.PlaneGeometry(s.w, s.h), new T.MeshStandardMaterial({ map, roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
  m.material.defines.RIGID_BODY = 1
  m.receiveShadow = true
  return m
}
function sign(q, name, s) {
  const m = board(s), el = m.material.map.image
  m.position.set(s.x, s.y, s.z)
  m.rotation.y = s.yaw || 0
  m.userData = { sign: name, share: { value: 1 } }
  m.geometry.userData.held = el.width * el.height * 4
  q.g.add(m)
  return m
}
const FINE = 96 // how many of the nearest on the seats are whole people (tools/street/kit/crowd.js)
function* seat(q, take) {
  const { people: all, clumps } = take(), people = q.o.vacant && q.full <= (q.o.ordinary ?? 0) ? all.filter((p) => !q.o.vacant(p)) : all // (vacant: places that living people have taken: living-halls.js; not on the evening a story fills the house)
  q.thinned = people !== all
  yield 'frame'
  const c = (q.crowd = crowd(T, people, { ready: clumps, paths: q.o.plan.crowd.paths?.(), fine: FINE }))
  c.group.traverse((m) => { if (m.material) m.material.defines.RIGID_BODY = 1 })
  c.group.userData.depthTwin = true // (never faded or doubled with the walls)
  c.share(q.full)
  c.version('none')
  q.g.add(c.group)
  q.near.crowd = []
}
function pump(slice) {
  const end = performance.now() + slice
  while (jobs.length && performance.now() < end) {
    const step = jobs[0].next()
    if (step.done) jobs.shift()
    else if (step.value === 'frame') return
  }
}
function drop(mesh) {
  mesh.removeFromParent()
  mesh.geometry.dispose()
  mesh.material.map?.dispose()
  mesh.material.dispose()
  mesh.userData.twin = null
}
// Everything of a building near by, or only its rooms.
const roomy = (o, k) => !(k in o.draw) || o.inners.includes(k)
function release(q, which = null) {
  for (const k of Object.keys(q.asked)) if (!which || which(k)) {
    q.near[k]?.forEach(drop)
    for (const part of [q.near, q.mix, q.asked]) delete part[k]
    if (q.halos[k]) q.halos[k].removeFromParent(), q.halos[k].geometry.dispose(), q.halos[k].material.dispose(), delete q.halos[k]
  }
  if (!q.near.crowd) q.crowd?.group.removeFromParent(), q.crowd?.dispose(), (q.crowd = null)
  shut.add(q.o.id)
}
const sizeOf = (q, k) => sizes.get(q.o.id + '-' + k) || 0
// (Mostly nothing is lacking: then the same empty list serves.)
const NONE = []
function lacksOf(q, lacks) { let out = NONE; for (const k of outsides(q)) if (lacks(k)) (out === NONE ? (out = []) : out).push(k); return out }
// What is left of it, with all that is on its way counted as here.
const spare = () => {
  let n = HELD()
  for (const q of all) {
    let m = 0
    for (const k in q.asked) m += q.near[k] ? 0 : sizeOf(q, k)
    n = n - heldBy(q) - m
  }
  return n
}
const heldBy = (q) => {
  let n = 0
  for (const k in q.near) { const part = q.near[k]; if (Array.isArray(part)) for (const m of part) n += m.geometry.userData.held; else n += part.geometry.userData.held }
  return n + (q.crowd?.cost().bytes || 0)
}
// Everything it is drawn in now: its distant pieces, then what else is here in full. (One list for each building, filled again every frame.)
function namesOf(q) {
  const l = (q.names ??= [])
  let n = 0
  for (const k in q.low) l[n++] = k
  for (const k in q.near) if (!Object.hasOwn(q.low, k)) l[n++] = k
  l.length = n
  return l
}

// ---- Once a frame ----
const apart = (o, x, y, z) => {
  return Math.hypot(Math.max(0, Math.abs(uAt(o, x, z)) - o.w / 2), Math.max(0, Math.abs(vAt(o, x, z) - o.mid) - o.d / 2), Math.max(0, y - o.base - o.h))
}
// The outsides change to the full version this far from the lens at least, the widest from farthest (beyond 300 m the haze has
// nearly all of them), and slowly: a building must not change under his eyes. Every one in reach is drawn in full, however many
// there are (but `fine` pieces, close up only); only their rooms are kept to the two nearest. ?outside=110 for another distance (tests/crowd-cost.js).
const OUTSIDE = +new URLSearchParams(globalThis.location?.search || '').get('outside') || 0, SLOWLY = 1.2
const offing = (o) => OUTSIDE || sight.full * Math.min(300, Math.max(220, 140 + 1.2 * Math.max(o.w, o.d)))
const deepIn = (o, p) => Math.min(o.w / 2 - Math.abs(uAt(o, p.x, p.z)), o.d / 2 - Math.abs(vAt(o, p.x, p.z) - o.mid)) // metres from the edge of its plot
const outdoor = (o) => o.arch || o.airy // (nothing to be shut in: from its porch he sees the whole square, and it takes no other building's turn)
const originalFrom = (o, k) => (o.inners.includes(k) || o.fine?.includes(k) ? o.draw[k] : Math.max(o.draw[k], offing(o)))
const from = (o, k) => localTiles ? Math.min(originalFrom(o, k), atGate() ? 20 : 120) : originalFrom(o, k)
const stay = (o, k) => (o.inners.includes(k) ? 0.25 * from(o, k) : Math.max(22, 0.25 * from(o, k))) // so much farther off it still stands in full: more than his steps to and fro and the camera's swing
// (What a building is drawn in never changes: its lists are made once, not for every building in every frame.)
const kept = new Map()
const listsOf = (o) => { let l = kept.get(o); if (!l) kept.set(o, (l = { all: Object.keys(o.draw), outer: Object.keys(o.draw).filter((k) => !o.inners.includes(k)) })); return l }
const outsides = (q) => listsOf(q.o).outer
const farthest = (o) => { let m = -Infinity; for (const k of listsOf(o).all) m = Math.max(m, from(o, k)); return m }
const lacking = (q) => q.lacks.reduce((n, k) => n + sizeOf(q, k), 0)
// Lets the farthest go, one after another, while one that is nearer by YIELD waits for its outside, or more is held than may be.
// First its distant version comes back as slowly as always (`gives`), then what it held is dropped. It returns when all of it fits.
function makeRoom(order, eye) {
  for (const q of order) if (q.gives) {
    if (q.close) q.gives = false
    else if (Object.keys(q.asked).every((k) => q.near[k]) && outsides(q).every((k) => !q.mix[k])) release(q), (q.gives = false), (q.gave = [eye.x, eye.z])
  }
  const room = spare(), coming = order.reduce((n, q) => n + (q.gives ? heldBy(q) : 0), room)
  const first = coming < 0 ? order[0] : order.find((q) => !q.close && !q.gives && q.lacks.length && (coming <= 0 || coming < lacking(q)))
  const last = first && order.findLast((q) => !q.close && !q.gives && q.rank >= first.rank + YIELD && outsides(q).some((k) => q.near[k]))
  if (last) last.gives = true
  return room
}
// eye: the lens; p: Lucius (or what the lens looks at); lamp: 0 by day to 1 and more when the lamps are lit.
// Is any of its plot between the left and right edges of the picture? lens: the camera; none: yes.
const V = new T.Vector3()
function shows(o, lens) {
  if (!lens) return true
  lens.getWorldDirection(V)
  const half = Math.atan(Math.tan((lens.fov * Math.PI) / 360) * lens.aspect) + 0.03, l = Math.hypot(V.x, V.z) || 1, fx = V.x / l, fz = V.z / l, { x: X, z: Z } = lens.position
  if (Math.abs(uAt(o, X, Z)) < o.w / 2 && Math.abs(vAt(o, X, Z)) < o.d / 2) return true
  let least = Infinity, most = -Infinity // (the corners, the middles of its sides and its own middle: how far to the side of the lens)
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const u = (i * o.w) / 2, v = (j * o.d) / 2, x = o.x + u * o.c + v * o.s - X, z = o.z + v * o.c - u * o.s - Z, a = Math.atan2(z * fx - x * fz, x * fx + z * fz)
    if (Math.abs(a) < 1.5) (least = Math.min(least, a)), (most = Math.max(most, a))
  }
  return least < half && most > -half
}
// lens: the camera, if it is his own. opening: a new journey's first moments, or the title page. What the picture shows is
// sent for all at once and unpacked faster (nobody is walking), 'unseen' while a sky still stands before it; then the two nearest; the rest once he is on his way.
export function updateGreats(eye, p, dt, lamp = 0, still = false, lens = null, opening = false) {
  if (!all.length || held) return // (held: chariot race hook)
  pump(opening ? 3 * SLICE : SLICE)
  day = Math.max(0, 1 - lamp)
  for (const q of all) {
    q.away = apart(q.o, eye.x, eye.y, eye.z)
    q.his = p ? apart(q.o, p.x, 0, p.z) : Infinity
    q.rank = Math.min(q.away, q.his)
    q.ahead = shows(q.o, lens)
  }
  // Nearest first. The two nearest buildings, and whichever arches are near, may have their rooms too.
  // (Who is one of them stays it until another is 20 m nearer, or he stands before the other's door: or two would take turns where he walks to and fro between them.)
  const order = [...all].sort((a, b) => a.rank - b.rank), turn = (q) => (q.room ? Math.max(Math.min(q.rank, 3), q.rank - 20) : q.rank)
  const rooms = new Set(order.filter((q) => !outdoor(q.o)).sort((a, b) => turn(a) - turn(b)).slice(0, 2).concat(order.filter((q) => outdoor(q.o) && q.rank < (q.room ? 240 : 200))))
  for (const q of all) q.room = rooms.has(q)
  // Behind the walls of one of them the others can hardly be seen: there it is the two nearest again.
  // Only once he is well inside himself, and until he is well outside again; and what he has before his eyes stays as it is. (It was
  // enough that the camera dipped over a wall: walking to and fro in a gateway he changed all the buildings around at every step.)
  for (const q of order) if (!outdoor(q.o)) q.within = p ? (q.within ? q.his < 8 : q.away === 0 && deepIn(q.o, p) > Math.min(6, 0.3 * Math.min(q.o.w, q.o.d))) : q.away === 0
  const walled = order.some((q) => q.within)
  // close: he may be about to enter (until he is 20 m farther off again). It gets all it asks for, whatever is left, and never gives way.
  for (const q of order) (q.close = q.o.arch ? q.his < 20 : q.rank < q.o.draw[q.o.inners[0]] + q.o.sooner + (q.close ? 20 : 0) && (q.close || rooms.has(q))), (q.lacks = lacksOf(q, (k) => !q.asked[k] && (q.away < from(q.o, k) + q.o.sooner || q.his < 20)))
  for (const q of order) if (q.gave) q.close || Math.hypot(eye.x - q.gave[0], eye.z - q.gave[1]) > YIELD ? (q.gave = null) : (q.lacks = NONE)
  let room = makeRoom(order, eye)
  for (const q of order) {
    if (!atGate() && opening && q.ahead) for (const k of listsOf(q.o).all) if (q.lacks.includes(k) && !q.asked[k] && q.away < from(q.o, k) && (q.close || (!q.gives && room >= sizeOf(q, k)))) (room -= sizeOf(q, k)), fetchPiece(q, k)
    const { o } = q, sun = o.plan.inside.sun, reach = farthest(o)
    if (q.rank > reach + o.sooner + 60 && Object.keys(q.asked).length) release(q)
    // (brief: a house's rooms go again as soon as he has left it well behind, not only when two others are nearer.)
    else if ((!rooms.has(q) || (o.brief && q.rank > o.draw[o.inners[0]] + o.sooner + 20)) && Object.keys(q.asked).some((k) => roomy(o, k))) release(q, (k) => roomy(o, k))
    const inner = o.draw[o.inners[0]] + o.sooner, doors = o.doors || { shut: o.inners[0] }
    const hu = p ? uAt(o, p.x, p.z) : 0, hv = p ? vAt(o, p.x, p.z) : 0, sees = (name) => !o.sees || !p || o.sees(name, hu, hv, q.his < 1 ? floorAt(o, hu, hv) : 0)
    // Outside and doors first, then the room and its sunlight; one piece at a time.
    // (Whichever he may be about to enter gets its rooms however much the others' outsides hold: its doors stay shut until they are here, and he would wait there for good.)
    if (!atGate() && (!opening || (rooms.has(q) && greatsReady())) && !jobs.length && Object.keys(q.asked).every((k) => q.near[k]) && (q.close || (!q.gives && !q.gave && room > 0 && room >= lacking(q)))) {
      const next = [
        ...Object.keys(o.draw).filter((k) => !o.inners.includes(k)).map((k) => [k, q.away < from(o, k) + o.sooner || q.his < 20]),
        ...(o.arch ? [] : Object.keys(doors)).map((k) => [k, rooms.has(q) && q.rank < inner]),
        ...o.inners.map((k) => [k, rooms.has(q) && q.rank < inner]),
        ...(o.plan.crowd ? [['crowd', rooms.has(q) && q.rank < inner]] : []),
        ...(sun ? [[sun.patch, rooms.has(q) && q.rank < inner], [sun.shaft, rooms.has(q) && q.rank < inner]] : []),
      ].find(([k, want]) => want && !q.asked[k])
      if (next) (room -= sizeOf(q, next[0])), fetchPiece(q, next[0])
    }
    if (!q.close && !q.gives && q.lacks.length && room < lacking(q)) room = 0 // what is left is kept for this one: nobody farther off takes it, to give it back at once
    // The doors open once the room can be drawn.
    const ready = o.inners.every((k) => q.near[k]), main = o.inners[0]
    if (ready) shut.delete(o.id)
    const faded = (q.entry.ghost ?? 1) < 0.999
    const beams = Math.max(0, (q.entry.ghost ?? 1) * 2 - 1) // (they add light: over the bright square, through a faded wall, they were one white sheet)
    const open = ready && (q.away < o.draw[main] || q.his < 12)
    for (const name of namesOf(q)) {
      const high = q.near[name], low = q.low[name]
      if (doors[name]) {
        // (some doors have a distant version too: it goes with the walls', and holds the place until the full one is here)
        const mix = q.mix[o.outer] || 0
        for (const m of low || []) (m.visible = mix < 1 || (!high && !open)), (m.userData.share.value = mix > 0 && mix < 1 ? -mix : 1)
      }
      if (doors[name]) { for (const m of high || []) (m.visible = !(q.low[doors[name]] ? q.mix[doors[name]] > 0 : open && sees(doors[name])) && q.mix[o.outer] > 0), (m.userData.share.value = 1); continue }
      if (sun && (name === sun.patch || name === sun.shaft)) { for (const m of high) (m.visible = open && day > 0.01 && !(name === sun.shaft && beams < 0.01)), (m.userData.share.value = name === sun.shaft ? 1 : day), (m.material.opacity = name === sun.shaft ? day * beams : 1); continue }
      if (!low) { for (const m of high) (m.visible = open && sees(name)), (m.userData.share.value = 1); continue }
      // (was it to stand in full until now? then it does for a while longer; once it fades it goes all the way.)
      const stood = q.stands[name]
      const want = high && !q.gives && sees(name) && (!walled || rooms.has(q) || (stood && q.ahead)) && (q.away < from(o, name) + (stood ? stay(o, name) : 0) || q.his < 3) ? 1 : 0
      q.stands[name] = want
      const was = q.mix[name] || 0, slow = o.inners.includes(name) ? 0.35 : SLOWLY
      const mix = want === was ? was : still || !q.ahead || opening === 'unseen' || faded || q.away > 300 ? want : want ? Math.min(1, was + dt / slow) : Math.max(0, was - dt / slow)
      if (high) q.mix[name] = mix
      for (const m of low) (m.visible = mix < 1), (m.userData.share.value = mix > 0 ? -mix : 1)
      for (const m of high || []) (m.visible = mix > (m.userData.sign ? 0.5 : 0)), (m.userData.share.value = mix)
    }
    q.people.visible = !q.cleared && (o.court ? q.mix[o.outer] > 0 : q.low[main] ? q.mix[main] > 0 : open || (q.mix[o.outer] > 0 && !!o.set))
    if (q.crowd) {
      // In full from inside or from above the walls; from outside a gate shows only a little of them.
      // (`callers`: some stand before the house; within so many metres they are whole people, not flat cards.)
      const [u, v] = within(o, eye.x, eye.z), [cu, cv] = o.crowdAt || [0, 0], off = Math.hypot(u - cu, v - cv), { far, none } = o.plan.crowd
      q.crowd.version(faded || off > none ? 'none' : off < far && sees(main) && (q.away <= (o.callers || 0) || eye.y > o.base + o.h * 0.75) ? 'near' : 'far')
      q.crowd.share(q.full)
      q.crowd.eye(u, eye.y - o.base, v)
      q.crowd.cheer(q.cheer)
      q.crowd.lamp?.(Math.min(1, lamp))
      // A show (setCrowd) says where it is; else they look at him, if he is down there where shows are given.
      const his = p && SHOWS.has(o.id) ? within(o, p.x, p.z) : null, down = his && Math.hypot(his[0] / o.plot[0], his[1] / o.plot[1]) < 1
      ;(q.mood ??= crowdMood()).frame(dt, q.crowd, { at: q.show || (down ? his : null), gaze: q.show ? 1 : 0.6, hot: q.show ? 0.25 : 0, reach: 30, quiet: !q.show && q.cheer < 0.2, still })
      if (!still) q.crowd.time((clock += dt) % 3600) // (nobody stirs for a player who asked for less movement)
    }
    // Lamps: the outside's with the city's, the room's by its own light.
    q.lamp.value.setRGB(LAMP[0] * lamp, LAMP[1] * lamp, LAMP[2] * lamp)
    const own = o.plan.inside.light, by = own.day.lamp ?? 0, inLamp = by + ((own.dusk.lamp ?? 1) - by) * Math.min(1, lamp)
    q.roomLamp.value.setRGB(LAMP[0] * inLamp, LAMP[1] * inLamp, LAMP[2] * inLamp)
    for (const [name, list] of Object.entries(far[o.id].lamps)) {
      const on = q.near[name] && (!q.low[name] ? open : q.mix[name] > 0.5) ? (o.inners.includes(name) ? inLamp : lamp) : 0
      if (on > 0.02 && !q.halos[name]) {
        const geo = new T.BufferGeometry()
        geo.setAttribute('position', new T.Float32BufferAttribute(list.flatMap((l) => l.slice(0, 3)), 3))
        const h = (q.halos[name] = new T.Points(geo, haloMaterial(2.6 * (list[0][4] || 1))))
        h.userData.depthTwin = true
        q.g.add(h)
      }
      const h = q.halos[name]
      if (h) (h.visible = on > 0.02), (h.material.opacity = Math.min(1, on) * (q.entry.ghost ?? 1))
    }
  }
}
// ---- Chariot race hook (chariot-view.js): one building kept whole for as long as a race lasts, whatever the lens's distance, and
// nothing else of them: a lap crosses it from end to end every half a minute, and nothing may be fetched or let go meanwhile.
let held = null, toFetch = [], needs = [], alone = 0
const PATIENCE = 6000 // ms: if only the spectators are missing then, it goes on without them (they come when it is over)
export function holdGreat(id, skip = () => false) {
  held = id ? all.find((q) => q.o.id === id) : null
  if (!held) return
  jobs.length = 0
  for (const q of all) {
    if (q !== held) { release(q); for (const m of Object.values(q.low).flat()) (m.visible = true), (m.userData.share.value = 1); continue }
    for (const k of Object.keys(q.asked)) if (!q.near[k] || skip(k)) { const all = q.near[k]; all?.forEach(drop); for (const part of [q.near, q.mix, q.asked]) delete part[k] } // (what was on its way is asked for again)
    q.close = true
    needs = [...new Set([...Object.keys(q.o.draw), ...Object.keys(q.o.doors || {}), 'crowd'])].filter((k) => !skip(k))
    toFetch = needs.filter((k) => !q.asked[k])
    alone = 0
  }
}
// A few milliseconds of unpacking a frame; the share that is here, 1 when all of it is, and then it is shown.
export function heldGreat(ms = 8) {
  if (!held) return 0
  pump(ms)
  const here = Object.keys(held.asked).filter((k) => held.near[k]).length
  for (const k of needs) if (!held.asked[k] && !toFetch.includes(k)) toFetch.push(k) // (it did not come: once more)
  while (toFetch.length && Object.keys(held.asked).length - here < 2) fetchPiece(held, toFetch.shift()) // (two at a time: each is text first, and all of them at once would lie in memory together)
  const late = needs.filter((k) => !held.near[k])
  if (late.length || jobs.length) {
    if (jobs.length || late.some((k) => k !== 'crowd')) alone = 0
    else alone ||= performance.now()
    if (!alone || performance.now() - alone < PATIENCE) return Math.min(0.99, here / (here + late.length))
  }
  const want = Object.keys(held.near)
  for (const k of want) for (const m of held.near[k]) (m.visible = true), (m.userData.share.value = 1)
  for (const [k, low] of Object.entries(held.low)) { const on = !held.near[k]; for (const m of low) (m.visible = on), (m.userData.share.value = 1); if (!on) held.mix[k] = 1 }
  held.crowd?.version('near')
  return 1
}
// Presses flat what of a piece lies in a box (the egg and dolphin counters, which move while a race runs); returns the way back.
export function flatten(name, inside, to) {
  const back = []
  for (const m of held?.near[name] || []) {
    const { data } = m.geometry.attributes.position, a = data?.array
    if (!a) continue
    for (let i = 0; i < a.length; i += 4) if (inside(a[i] * m.scale.x + m.position.x, a[i + 1] * m.scale.y + m.position.y, a[i + 2] * m.scale.z + m.position.z)) back.push([a, i + 1, a[i + 1]]), (a[i + 1] = Math.round((to - m.position.y) / m.scale.y))
    data.needsUpdate = true; back.push(data)
  }
  return () => { for (const q of back) Array.isArray(q) ? (q[0][q[1]] = q[2]) : (q.needsUpdate = true) }
}
// Chariot race hook: people of the held building who stand at these spots go below ground; returns the way back.
export function clearMen(spots) {
  const back = []
  held?.crowd?.group.traverse((m) => {
    const at = m.geometry?.attributes.place, a = at?.array
    if (!a) return
    for (let i = 0; i < a.length; i += 4) if (spots.some(([x, z]) => Math.hypot(a[i] - x, a[i + 2] - z) < 0.6)) back.push([a, i + 1, a[i + 1], at]), (a[i + 1] -= 60)
    at.needsUpdate = true
  })
  return () => { for (const [a, i, y, at] of back) (a[i] = y), (at.needsUpdate = true) }
}
// show: { at: [x, z] in the building's metres, hot, reach, jump, jeer }: the wave that goes round with the teams
let moved = 0
export function crowdMoves(full, cheer, t, show) {
  if (!held?.crowd) return
  held.crowd.share((held.full = full)); held.crowd.cheer(cheer)
  const m = (held.mood ??= crowdMood())
  if (show?.eye) held.crowd.eye(...show.eye)
  if (show?.jump) m.jump(show.jump)
  if (show?.jeer) m.jeer(show.jeer)
  m.frame(t === null ? 0 : Math.min(0.1, Math.max(0, t - moved)), held.crowd, { ...show, still: t === null })
  if (t !== null) held.crowd.time((moved = t) % 3600)
}
// Is every outside in the picture here in full?
export const greatsReady = () => all.every((q) => !q.ahead || outsides(q).every((k) => q.away >= from(q.o, k) || q.near[k] || (!q.asked[k] && sizes.has(q.o.id + '-' + k)))) // (or it waits for room)
// The same, and he stands in no room that is still being fetched: a jump may set him down behind the doors that would have made him wait.
export const roomsReady = (p) => greatsReady() && all.every((q) => {
  const [u, v] = within(q.o, p.x, p.z)
  return !q.o.inners.length || !shut.has(q.o.id) || Math.abs(u) > q.o.w / 2 || Math.abs(v - q.o.mid) > q.o.d / 2
})
// While the city's shadows are drawn, the distant versions stand for all.
export function castGreats(on) {
  for (const q of all)
    for (const m of Object.values(q.low).flat())
      if (on) (m.userData.was = m.visible), (m.visible = true)
      else m.visible = m.userData.was
}
// How far into a room he is, and its light; how much sun falls on him there.
export function roomLight(p) {
  for (const q of all) {
    const k = q.o.into(...within(q.o, p.x, p.z))
    const looks = q.o.plan.inside.light
    if (k > 0 && looks.day.sun) return { looks, k, sun: day * k * sunlit(q.o, p.x, p.z) }
  }
  return null
}
// How full the seats of a building are, and how loud, each from 0 to 1.
const SHOWS = new Set(['colosseum', 'circus', 'theatre'])
// at: [x, z] in the city, where the show is now, or null when it is over; jump, jeer: 0 to 1, once
export function setCrowd(id, { full, cheer, cleared, at, jump, jeer }) { // (cleared: the few on the floor leave it to a bout)
  const q = all.find((q) => q.o.id === id)
  if (!q) return
  q.full = full ?? q.full
  // A full house after a thin one: the seats are filled anew, the kept places too.
  if (q.crowd && q.thinned && q.full > (q.o.ordinary ?? 0)) {
    const closed = shut.has(id)
    release(q, (k) => k === 'crowd')
    if (!closed) shut.delete(id)
  }
  q.cheer = cheer ?? q.cheer
  q.cleared = cleared ?? q.cleared
  if (at !== undefined) q.show = at && within(q.o, at[0], at[1])
  if (jump) (q.mood ??= crowdMood()).jump(jump)
  if (jeer) (q.mood ??= crowdMood()).jeer(jeer)
}
// What the forum round the lens hides (great.js), but for a building that is faded.
export const hiddenFrom = (eye) => screened(eye, (o) => { const q = all.find((q) => q.o === o); return (q?.entry.ghost ?? 1) > 0.999 && !q?.opens.value })
export const greatState = () => ({
  held: all.reduce((n, q) => n + heldBy(q), 0),
  close: all.reduce((n, q) => n + (q.close ? heldBy(q) : 0), 0), // of that, those he may be about to enter
  limit: HELD(),
  gives: all.filter((q) => q.gives).length,
  jobs: jobs.length,
  step: doing,
  buildings: all.map((q) => ({ id: q.o.id, shut: shut.has(q.o.id), near: Object.keys(q.near), mix: { ...q.mix }, whole: Object.values(q.mix).every((k) => k === 0 || k === 1) && (q.entry.ghost ?? 1) > 0.999, crowd: q.crowd?.cost(), away: Math.round(q.away), ahead: q.ahead, triangles: q.g.children.filter((m) => m.isMesh && m.visible).reduce((n, m) => n + m.geometry.index.count / 3, 0) })),
})
