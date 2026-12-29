import * as T from 'three'
import { person, kit } from '../../art.js'
import { animate } from '../../src/graphics/animation.js'
import { streetOn } from '../../src/people/folk.js'

export const { box, cyl, rock, colours } = kit
const { wood, gold, ivory, dark, brick, trim } = colours

// All positions here are in metres on a local floor. The game normally adds
// city elevation inside person.updateMatrix. The scene root supplies it here.
export function figure(parent, id, x, z, yaw = 0, scale = 1) {
  const a = person(id, false, id === 'hero' ? { shield: 'parma' } : {}, true)
  a.g.updateMatrix = T.Object3D.prototype.updateMatrix
  a.g.scale.multiplyScalar(scale)
  a.g.position.set(x, 0, z)
  a.g.rotation.y = yaw
  a.g.traverse(m => { if (m.isMesh) m.castShadow = true })
  if (a.buckler) a.buckler.visible = false
  // Silhouettes and colours survive the reverse angle when the family
  // turns towards the shelter. Keep accessories on the animated pivots.
  if (id === 'livia') {
    a.g.scale.multiplyScalar(.9)
    prop(a.head, () => {
      for (const side of [-1, 1]) {
        rock(side * .35, .39, -.25, .15, .21, .19, 0xe4cbac)
        box(side * .34, .18, -.34, .12, .47, .09, 0xb02d4b, side * .15)
      }
    }).name = 'Prima’s ribbons'
  }
  if (id === 'nia') {
    if (!streetOn()) prop(a.head, () => {
      rock(0, .53, -.39, .29, .27, .25, 0x36312f)
      cyl(0, .64, 0, .482, .125, 0xf9a637, 14)
    }).name = 'Nysa’s headband'
    prop(a.body, () => {
      for (const i of [-1,0,1]) {
        cyl(.21 + i * .067, .84, .39, .025, .24, gold)
        box(.24 + i * .067, .72, .39, .08, .061, .05, gold)
      }
    }).name = 'shelter keys'
  }
  if (id === 'vendor') {
    prop(a.head, () => {
      rock(0, .62, -.14, .49, .32, .43, 0x89807a)
      rock(0, .43, -.42, .32, .23, .26, 0x98918e)
    }).name = 'tenant’s grey bun'
    prop(a.body, () => box(0, 1.14, -.37, .77, .61, .18, 0xa45121)).name = 'ochre shawl'
  }
  if (id === 'flavia') {
    prop(a.body, () => {
      box(0, 1.06, -.39, .17, 1.23, .09, 0x8e2540, .72)
      box(.24, .77, -.435, .46, .42, .18, 0x89472f)
      cyl(.24, .83, -.55, .064, .049, gold, 10, 1, 0, 0, Math.PI / 2)
    }).name = 'Flavia’s purse'
  }
  a.g.userData.postActor = id.split(':')[0]
  parent.add(a.g)
  const shadow = new T.Mesh(new T.CircleGeometry(.59, 18), new T.MeshBasicMaterial({ color: 0x573325, transparent: true, opacity: .22, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = .018
  a.g.add(shadow)
  a.move = (t, dt, walk, work, guard) => animate(a, t, dt, walk, work, guard)
  return a
}
export function free(group) {
  const geom = new Set(), mats = new Set(), textures = new Set()
  group.traverse(o => {
    if (o.geometry) geom.add(o.geometry)
    for (const m of [o.material].flat()) {
      if (!m || m === kit.rigid || m === kit.material) continue
      mats.add(m)
      for (const value of Object.values(m)) if (value?.isTexture) textures.add(value)
    }
  })
  for (const g of geom) g.dispose()
  for (const texture of textures) texture.dispose()
  for (const m of mats) m.dispose()
  group.removeFromParent()
  group.clear()
}
export function prop(parent, draw, x = 0, y = 0, z = 0) {
  draw()
  // Like the actors, props inherit the height of the local floor.
  return kit.batch(parent, x, y, z, kit.rigid)
}
export function bag() {
  // The folded letter sticks out of the flap. Keep the seal facing the camera.
  box(-.07, .36, .04, .56, .36, .055, ivory, .13)
  box(-.08, .46, .074, .39, .024, .014, wood, .13)
  rock(.06, .37, .087, .085, .085, .036, 0xa62e28)
  box(0, 0, 0, .76, .53, .29, 0x922f23)
  box(0, .1, .15, .8, .31, .09, 0xc54a29)
  box(0, .22, 0, .13, .47, .41, 0x602321)
  cyl(0, -.04, .23, .102, .065, gold, 10, 1, 0, 0, Math.PI / 2)
  for (const s of [-1, 1]) box(.2 * s, .49, 0, .055, .74, .06, wood, s * .47)
}
export function basket() {
  cyl(0, .45, 0, .54, .85, 0xa0602b, 12, 1.28)
  for (let i = 0; i < 6; i++) cyl(0, .09 + .15 * i, 0, .58 + i * .027, .065, i % 2 ? 0xc6893c : 0xe8ac54)
  for (let i = 0; i < 9; i++) rock(.47 * Math.sin(i * .71), .92, .47 * Math.cos(i * .71), .19, .16, .19, i % 3 ? 0xf5b237 : 0xc64e2e)
  rock(0, .99, 0, .39, .25, .35, 0xffd883)
}

export function sleeve(actor) {
  prop(actor.head, () => {
    cyl(0, .64, -.04, .508, .23, 0x951679, 12, .92)
    rock(-.13, .83, -.12, .39, .246, .4, 0xae1b88)
    rock(-.35, 1, -.14, .15, .15, .16, 0xfbba49)
  }).name = 'plum cap'
  prop(actor.body, () => {
    rock(0, 1.45, -.04, .58, .22, .51, 0x921a79)
    box(-.21, 1.07, -.43, .31, .91, .11, 0xac237c, -.23)
  }).name = 'plum scarf'
  return prop(actor.limbs[2], () => {
    cyl(0, -.13, 0, .19, .36, 0x14735a, 9, 1.13)
    cyl(0, -.3, 0, .202, .056, 0x9add8c, 9)
  })
}
