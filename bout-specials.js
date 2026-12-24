// What a special leaves in the air and on the sand, so that the marked place and the man tell one story. (gladiator-poses.js moves
// the man; how far and when is bout.js's alone.) One small mesh for each kind, made once for a bout.
import * as T from 'three'
const { PI, max, min, sin, cos } = Math
const WHITE = [1, 1, 0.96], EDGE = [0.86, 0.36, 0.1] // white by itself is lost on pale sand: the far side is the red's own colour

function ribbon(parent, count, index) {
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 4), geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.BufferAttribute(col, 4))
  geo.setIndex(index)
  const mat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }), mesh = new T.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.renderOrder = 12
  mesh.visible = false
  parent.add(mesh)
  return {
    mesh, mat,
    put: (i, x, y, z, c, a) => (pos.set([x, y, z], i * 3), col.set(c, i * 4), (col[i * 4 + 3] = a)),
    sent: () => (geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true),
    // Full while he swings; gone a quarter of a second after.
    fade: (on, dt) => ((mat.opacity = on ? 1 : max(0, mat.opacity - dt * 4)), (mesh.visible = mat.opacity > 0)),
    free: () => (geo.dispose(), mat.dispose(), mesh.removeFromParent()),
  }
}

// The blade's sweep, out to the very edge of the red: a scythe of air, thin and bright along the edge, open in the middle, its point
// the way the sword points, and as long as he has come. The edge itself stays, all the way round, till he has been there.
export function sweepArc(parent, ground) {
  const N = 30, RIM = 48, index = [], strip = (from, n) => { for (let i = 0; i < n; i++) for (const o of [0, 1]) { const a = from + i * 3 + o; index.push(a, a + 1, a + 3, a + 1, a + 4, a + 3) } }
  strip(0, N), strip((N + 1) * 3, RIM)
  const R = ribbon(parent, (N + 1 + RIM + 1) * 3, index)
  return {
    mesh: R.mesh,
    // red: the blow; angle: where the blade points, in the world; come: how far round it has come (radians); whole: a full circle
    frame(red, x, z, angle, come, whole, dt = 0.016) {
      R.fade(!!red, dt)
      if (!red) return
      const { r, r2 = 0 } = red, back = max(0.02, min(whole ? 4.6 : 9, come))
      for (let i = 0; i <= N; i++) {
        const k = i / N, a = -back * k, d = i ? r * min(0.985, 0.66 + 0.33 * k ** 0.7) : max(1.1, r2), s = sin(a), c = cos(a), v = (1 - k) ** 0.8
        R.put(i * 3, s * d, i ? 0.55 - 0.35 * k : 1.15, c * d, WHITE, i ? 0.05 : 0.6)
        R.put(i * 3 + 1, s * r * 0.95, 0.46 - 0.3 * k, c * r * 0.95, WHITE, 0.95 * v)
        R.put(i * 3 + 2, s * r, 0.4 - 0.3 * k, c * r, EDGE, 0.9 * v)
      }
      for (let i = 0; i <= RIM; i++) {
        const a = (2 * PI * i) / RIM, on = whole ? 0.75 : 0
        for (const [j, d] of [[0, r - 0.13], [1, r - 0.06], [2, r]]) R.put((N + 1 + i) * 3 + j, sin(a) * d, 0.09, cos(a) * d, j === 1 ? WHITE : EDGE, on)
      }
      R.sent()
      R.mesh.position.set(x, ground(x, z), z)
      R.mesh.rotation.y = angle
    },
    free: R.free,
  }
}

// A line run, leapt or cut: the sand thrown up in front of him, and a furrow down both edges of the red as far as he has got.
export function lineWake(parent, ground) {
  const N = 10, BOW = 8, index = [], strip = (from, n) => { for (let i = 0; i < n; i++) { const a = from + i * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } }
  strip(0, N), strip((N + 1) * 2, N), strip((N + 1) * 4, BOW)
  const R = ribbon(parent, (N + 1) * 4 + (BOW + 1) * 2, index)
  return {
    mesh: R.mesh,
    // got: 0 to 1, how much of the line is behind him; air: he is off the ground (no bow wave till he lands)
    frame(red, got, air, dt = 0.016) {
      R.fade(!!red, dt)
      if (!red) return
      const { r, w = 1.7 } = red, end = max(0.05, r * got), h = w / 2
      for (const [j, s] of [[0, -1], [1, 1]]) for (let i = 0; i <= N; i++) {
        const k = i / N, zed = end * (1 - k), a = 0.9 * (1 - k * 0.75), at = ((N + 1) * j + i) * 2
        R.put(at, s * h, 0.09, zed, EDGE, a), R.put(at + 1, s * (h - 0.16 - 0.14 * (1 - k)), 0.12, zed, WHITE, a * 0.85)
      }
      for (let i = 0; i <= BOW; i++) {
        const a = PI * (i / BOW), at = (N + 1) * 4 + i * 2, y = air ? 0.1 : 0.12 + 0.35 * sin(a), v = air ? 0.2 : 0.9
        R.put(at, -cos(a) * h, y, end + sin(a) * 0.45, WHITE, v), R.put(at + 1, -cos(a) * h * 0.7, 0.08, end - 0.35 + sin(a) * 0.4, WHITE, 0)
      }
      R.sent()
      R.mesh.position.set(red.x, ground(red.x, red.z), red.z)
      R.mesh.rotation.y = red.a || 0
    },
    free: R.free,
  }
}
// How fast the lens may go round while they fight: never more than TURN radians a second, into it softly and out of it softly.
// v: how fast it goes now; off: how far it still has to go; rate: how eagerly. Gives the new speed.
export const TURN = 3.5, SOFT = 12
export function lensSpeed(v, off, rate, dt) {
  const want = Math.max(-TURN, Math.min(TURN, (off * (1 - Math.exp(-dt * rate))) / dt)), from = v * want > 0 ? v : 0
  return Math.abs(want) <= Math.abs(from) ? want : from + Math.sign(want) * Math.min(Math.abs(want - from), SOFT * dt)
}
