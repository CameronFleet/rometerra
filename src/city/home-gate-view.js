// Draws the gate on the way home (home-gate.js): the arch, and its two leaves as long as it is shut. Open, the leaves are not drawn at all:
// behind the opening the page around the game shows its own hall. Everything near the opening's edge is flat stone; only the ring stands out,
// by 0.1 m (its keystone 0.16).
import * as T from 'three'
import { homeGate, isOpen } from './home-gate.js'
import { Stone, unpack } from '../landmarks/landmark-view.js'
import { stone, wood } from '../../models/home-gate-mesh.js'

let leaves = null
export function buildHomeGate(scene, cut, picks, spot) {
  const o = homeGate, g = new T.Group(), opens = { value: 0 }, lamplight = { value: new T.Color(0, 0, 0) }
  g.position.set(o.x, o.base, o.z)
  g.rotation.y = o.yaw
  g.name = o.id
  scene.add(g)
  const part = (packed) => {
    const m = new T.Mesh(unpack(packed), new Stone({ lamplight, share: { value: 1 }, opens }))
    m.material.defines.RIGID_BODY = 1 // (it stands level: landmark-view.js)
    m.customDepthMaterial = new T.MeshDepthMaterial({ side: T.DoubleSide })
    m.customDepthMaterial.defines = { RIGID_BODY: 1 }
    m.scale.setScalar(packed.unit)
    m.position.fromArray(packed.mid)
    m.castShadow = m.receiveShadow = true
    m.name = o.id
    m.userData.landmark = o
    g.add(m)
    picks.push(m)
    return m
  }
  const arch = part(stone)
  leaves = part(wood)
  showHomeGate(isOpen())
  const across = Math.abs(o.c), along = Math.abs(o.s)
  const entry = { opens, g, mesh: arch, k: o.id, landmark: o, x: o.x, z: o.z, w: o.w * across + o.d * along, d: o.d * across + o.w * along, h: o.h, shade: spot(scene, o.x, o.z, 99, 99) }
  cut.push(entry)
  arch.fades = leaves.fades = entry
}
const untouched = () => {}
export function showHomeGate(open) {
  if (!leaves) return
  leaves.visible = !open
  leaves.raycast = open ? untouched : T.Mesh.prototype.raycast // (nor does a tap meet them)
}
