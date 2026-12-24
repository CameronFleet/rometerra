// What a special leaves in the air and on the sand, so that the marked place and the man tell one story. (gladiator-poses.js moves
// the man; how far and when is bout.js's alone.) One mesh, made once for each bout and turned; the dust is the bout's own.
import * as T from 'three'
const { PI, max, min } = Math

// The blade's sweep, out to the very edge of the red: a scythe of air, thin and bright along the edge, open in the middle, its
// point the way the sword points. The edge itself stays, a thin pale line, till he has been all the way round.
export function sweepArc(parent, ground) {
  const N = 30, BACK = 3.5, RIM = 48, pos = new Float32Array((N + 1 + RIM + 1) * 6), col = new Float32Array((N + 1 + RIM + 1) * 8), index = []
  const strip = (from, n) => { for (let i = 0; i < n; i++) { const a = (from + i) * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } }
  strip(0, N), strip(N + 1, RIM)
  for (let i = 0; i <= N; i++) {
    const k = i / N // (0 at the blade)
    col.set([1, 1, 0.94, i ? 0.05 : 0.5], i * 8)
    col.set([1, 0.98 - 0.08 * k, 0.9 - 0.3 * k, 0.95 * (1 - k) ** 1.1], i * 8 + 4)
  }
  for (let i = 0; i <= RIM; i++) for (const j of [0, 4]) col.set([1, 0.93, 0.72, 0.45], (N + 1 + i) * 8 + j)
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
      const k = i / N, a = -BACK * k, d = i ? r * min(0.985, 0.7 + 0.3 * k ** 0.6) : max(1.1, r2) // (the first two make the point of the scythe, from his sword to the edge)
      pos.set([Math.sin(a) * d, i ? 0.55 - 0.35 * k : 1.15, Math.cos(a) * d, Math.sin(a) * r, 0.42 - 0.3 * k, Math.cos(a) * r], i * 6)
    }
    for (let i = 0; i <= RIM; i++) { const a = (2 * PI * i) / RIM; pos.set([Math.sin(a) * (r - 0.09), 0.09, Math.cos(a) * (r - 0.09), Math.sin(a) * r, 0.09, Math.cos(a) * r], (N + 1 + i) * 6) }
    geo.attributes.position.needsUpdate = true
  }
  return {
    mesh, // (a still picture of it: tests)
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
