// What a special leaves in the air and on the sand, so that the marked place and the man tell one story. (gladiator-poses.js moves
// the man; how far and when is bout.js's alone.) One mesh, made once for each bout and turned; the dust is the bout's own.
import * as T from 'three'
const { PI, max, min } = Math

// The blade's sweep, out to the very edge of the red: a pale blade of air that trails it round.
export function sweepArc(parent, ground) {
  const N = 26, BACK = 2.1, pos = new Float32Array((N + 1) * 9), col = new Float32Array((N + 1) * 12), index = []
  for (let i = 0; i <= N; i++) {
    const k = i / N, lead = (1 - k) ** 1.7 // (i = 0 is at the blade)
    for (const [j, v] of [[0, 0.1], [1, 0.75], [2, 0.95]]) col.set([1, 0.97 - 0.1 * k, 0.86 - 0.3 * k, v * lead], (i * 3 + j) * 4)
    if (i < N) for (const j of [0, 1]) { const a = i * 3 + j; index.push(a, a + 1, a + 3, a + 1, a + 4, a + 3) }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.BufferAttribute(col, 4))
  geo.setIndex(index)
  const mat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }), mesh = new T.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.renderOrder = 12
  mesh.visible = false
  parent.add(mesh)
  let size = ''
  const shape = (r, r2) => {
    if (size === (size = r + '/' + r2)) return
    for (let i = 0; i <= N; i++) {
      const a = (-BACK * i) / N
      // High by the hand, low at the edge: over the head of a man who has stepped right in, across the knees of one who has not.
      for (const [j, d, y] of [[0, max(0.7, r2), 1.25], [1, r * 0.72, 0.8], [2, r, 0.3]]) pos.set([Math.sin(a) * d, y, Math.cos(a) * d], (i * 3 + j) * 3)
    }
    geo.attributes.position.needsUpdate = true
  }
  return {
    // red: the blow; angle: where the blade points, in the world; k: 0 to 1, how far through the swing he is
    frame(red, x, z, angle, k) {
      mesh.visible = !!red
      if (!red) return
      shape(red.r, red.r2 || 0)
      mesh.position.set(x, ground(x, z), z)
      mesh.rotation.y = angle
      mat.opacity = min(1, k * 12) * min(1, (1 - k) * 3)
    },
    free: () => (geo.dispose(), mat.dispose(), mesh.removeFromParent()),
  }
}
