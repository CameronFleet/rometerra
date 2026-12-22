// Draws the bigger city's stairs, terrace walls, cliffs and greenery (hill-kit.js says what stands where) through
// town-batch.js, in arrays of their own beside the houses'. Everything stands at its true height. A wall, a cliff, a stair or a plant that
// comes before Lucius fades by itself, as a house does (view.js). The near versions are fetched once the game is running.
import * as T from 'three'
import { PLAN } from './city-plan.js'
import { plan, take } from './hills-far.js'
import { room } from './town-mesh.js'
import { Town } from './town-batch.js'
import { paintGround, TILE } from './ground.js'
import { grain } from './look.js'
import { stairThings, wallThings, plantThings } from './hill-kit.js'
const flat = { visible: true }
let town = null,
  waiting = null
export function buildTerraces(scene, cut) {
  town = waiting = null
  if (!PLAN) return
  const { things: walls, banks, rims } = wallThings(), flights = stairThings(), plants = plantThings(), things = [...flights, ...walls, ...plants, ...rims]
  if (!things.length) return
  const kit = room(plan), first = take()
  kit.fill('far', first.far)
  kit.fill('mid', first.mid)
  cut.terraces = []
  for (const o of [...walls, ...flights, ...plants]) {
    if (!o.box) continue
    const { id, x, z, w, d, h, boxes } = o.box, g = new T.Group()
    g.name = id
    o.group = g
    o.entry = {
      g, k: 'terrace', shell: true, terrace: true, shade: flat, x, z, w, d, h, yaw: 0, boxes,
      mesh: { material: { opacity: 1 } },
      wake: () => {
        if (!g.parent) scene.add(g)
        town.wake(o)
      },
    }
    cut.terraces.push(o.entry)
  }
  town = new Town({ root: scene, kit, things, near: { most: 60, reach: 34 }, mid: { reach: 95 }, triangles: 60000, name: 'hills', rigid: true })
  strips(scene, banks)
}
// The narrow strips of ground behind the walls' caps, one mesh to each 96 m square.
function strips(scene, banks) {
  const squares = new Map()
  for (const q of banks) {
    const k = Math.floor(q[0][0] / 96) + ',' + Math.floor(q[0][1] / 96)
    if (!squares.has(k)) squares.set(k, [])
    squares.get(k).push(q)
  }
  const material = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1, side: T.DoubleSide }) // (as the ground is: landscape.js)
  grain(material, 3)
  material.defines = { ...material.defines, RIGID_BODY: 1 }
  for (const list of squares.values()) {
    const pos = []
    for (const q of list) {
      const [a, b, c, d] = q.map(([x, z, y]) => [x, y + 0.02, z])
      pos.push(...a, ...b, ...c, ...a, ...c, ...d)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    const uv = new Float32Array((pos.length / 3) * 2)
    for (let i = 0; i < pos.length / 3; i++) (uv[i * 2] = pos[i * 3] / TILE), (uv[i * 2 + 1] = pos[i * 3 + 2] / TILE)
    g.setAttribute('uv', new T.BufferAttribute(uv, 2))
    paintGround(g)
    g.computeVertexNormals()
    const m = new T.Mesh(g, material)
    m.name = 'terrace'
    m.receiveShadow = true
    scene.add(m)
  }
}
// Once a frame, just before the city is drawn.
export function updateHills(camera, now, dt, lamp, still, haze = 400) {
  if (!town) return
  waiting ??= setTimeout(() =>
    import('./hills-near.js')
      .then((m) => {
        const packed = m.take()
        if (packed) town.fill('near', packed)
      })
      .catch(() => setTimeout(() => (waiting = null), 20000)), 400)
  town.out = Math.min(haze, 400)
  for (const o of town.squares.near(camera.position.x, camera.position.z, 120, 'close')) if (o.entry) o.faded = (o.entry.ghost ?? 1) < 0.999
  town.update(camera, now, dt, lamp, still)
}
export const hillsState = () => town && { ...town.drawn, all: town.things.length, parts: town.things.reduce((a, o) => a + o.parts.length, 0), full: town.ready === 2 }
