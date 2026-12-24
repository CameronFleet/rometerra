// What the net man (rules: bout-net.js) looks like: the trident, and the net in his hand, in the air, on the sand and round Lucius's
// feet. bout-view.js makes one for his bouts, tells it each 'net' event and calls frame(). No lines: a woven sheet with holes in it.
import * as T from 'three'

const { sin, min, max, PI } = Math
const R = 1.9
let cloth = null
function weave() {
  if (cloth) return cloth
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  g.strokeStyle = '#f3e4bd'
  g.lineWidth = 7
  for (let i = -256; i < 512; i += 32) for (const k of [1, -1]) g.beginPath(), g.moveTo(i, k > 0 ? 0 : 256), g.lineTo(i + 256, k > 0 ? 256 : 0), g.stroke()
  cloth = new T.CanvasTexture(c)
  cloth.colorSpace = T.SRGBColorSpace
  cloth.wrapS = cloth.wrapT = T.RepeatWrapping
  return cloth
}
// A trident along +z, as a sword lies in the hand; the grip at 0. Coloured by corner, like every blade.
export function trident() {
  const pos = [], col = [], c = new T.Color()
  const box = (x, z, w, h, d, turn, tint) => {
    const g = new T.BoxGeometry(w, h, d).toNonIndexed()
    g.applyMatrix4(new T.Matrix4().makeRotationY(turn).setPosition(x, 0, z))
    pos.push(...g.attributes.position.array)
    c.set(tint)
    for (let i = 0; i < 36; i++) col.push(c.r, c.g, c.b)
    g.dispose()
  }
  box(0, 0.35, 0.09, 0.09, 2.5, 0, 0x8a5a34)
  box(0, 1.62, 0.52, 0.08, 0.09, 0, 0xb1ccdb)
  for (const x of [-0.23, 0, 0.23]) box(x, 1.88 + (x ? 0 : 0.08), 0.07, 0.06, 0.5, 0, 0xd2e2ec), box(x, 2.16 + (x ? 0 : 0.08), 0.12, 0.05, 0.09, PI / 4, 0xe6f1f7)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.computeVertexNormals()
  return g
}
// ground(x, z); parent: what the bout takes away again when it is over.
export function netStage({ parent, ground, still }) {
  const own = [], tex = weave()
  const mat = new T.MeshStandardMaterial({ map: tex, alphaTest: 0.4, side: T.DoubleSide, roughness: 1, emissive: 0xf3e4bd, emissiveMap: tex, emissiveIntensity: 0.25 })
  const rope = new T.MeshStandardMaterial({ color: 0xc79a56, roughness: 1, flatShading: true })
  const sheet = (geo, u, v) => {
    const a = geo.attributes.uv
    for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v)
    own.push(geo)
    return new T.Mesh(geo, mat)
  }
  // Spread: a wide disc, a little uneven, with a rope round it.
  const wide = new T.Group(), disc = sheet(new T.CircleGeometry(R, 28), 3, 3), rim = new T.Mesh(new T.TorusGeometry(R, 0.055, 5, 28), rope)
  disc.rotation.x = rim.rotation.x = -PI / 2
  wide.add(disc, rim)
  // Round a man: a bell over him.
  const over = new T.Group(), bell = sheet(new T.CylinderGeometry(0.42, 0.98, 1.9, 14, 1, true), 4, 1.6), hem = new T.Mesh(new T.TorusGeometry(0.98, 0.05, 5, 20), rope)
  bell.position.y = 0.95
  hem.rotation.x = -PI / 2
  hem.position.y = 0.05
  over.add(bell, hem)
  // In his left hand: gathered.
  const held = new T.Group(), fold = sheet(new T.ConeGeometry(0.34, 1.05, 7, 1, true), 1.6, 1.4), knot = new T.Mesh(new T.IcosahedronGeometry(0.12, 0), rope)
  fold.position.y = -0.5
  held.add(fold, knot)
  own.push(rim.geometry, hem.geometry, knot.geometry)
  for (const g of [wide, over, held]) (g.visible = false), g.traverse((m) => ((m.frustumCulled = false), (m.userData.kept = true)))
  parent.add(wide, over)
  let warm = 6, at = 'hand', t = 0, secs = 1, from = null, to = null
  const v = new T.Vector3()
  return {
    hold(rig) {
      rig.joints[2]?.add(held)
      held.position.set(0, -0.36, 0)
    },
    // e: { at, x, z, ms }; f: where he stands.
    on(e, f) {
      if (e.at === 'air') {
        held.getWorldPosition(v)
        from = [v.x, v.y, v.z]
        to = [e.x, e.z]
        secs = e.ms / 1000
      } else if (e.at === 'gone' && at === 'hand') to = [f.x + 0.9, f.z + 0.5]
      else if (e.x !== undefined) to = [e.x, e.z]
      at = e.at
      t = 0
    },
    // Lets go of him before his figure is thrown away.
    drop: () => held.removeFromParent(),
    frame(dt, p) {
      // Behind the dark, once, all of it: nothing is fetched for the first time in the middle of a bout.
      if (warm > 0) return warm--, (held.visible = over.visible = wide.visible = true), over.position.set(p.x, ground(p.x, p.z), p.z), void wide.position.copy(over.position)
      t += dt
      held.visible = at === 'hand'
      over.visible = at === 'you'
      wide.visible = at === 'air' || at === 'sand' || at === 'gone'
      if (at === 'you') {
        const k = still() ? 1 : 1 + 0.05 * sin(t * 19) * max(0, 1 - t / 2)
        over.position.set(p.x, ground(p.x, p.z) + 0.04, p.z)
        over.scale.set(k, 1, 2 - k)
      } else if (wide.visible && to) {
        const u = at === 'air' ? min(1, t / secs) : 1, y = ground(to[0], to[1]) + 0.1
        const [x0, y0, z0] = from || [to[0], y, to[1]]
        wide.position.set(x0 + (to[0] - x0) * u, y0 + (y - y0) * u + 9 * u * (1 - u), z0 + (to[1] - z0) * u)
        wide.scale.setScalar(0.25 + 0.75 * min(1, u * 1.5))
        wide.rotation.set(0.5 * sin(u * PI), u < 1 && !still() ? u * 5 : 0, 0)
      }
    },
    free() {
      held.removeFromParent()
      wide.removeFromParent()
      over.removeFromParent()
      for (const g of own) g.dispose()
      mat.dispose()
      rope.dispose()
    },
  }
}
