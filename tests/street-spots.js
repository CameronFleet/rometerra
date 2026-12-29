// Where tests/street-shots.js stands: [x, z, yaw, pitch, zoom, light]. In front of a few shops of the Subura and the
// Forum, down their streets, and above. Worked out from the lots, so they hold in any checkout.
import { shops } from '../src/city/world.js'
const N = Math.PI
// Before shop nearest (x, z): `out` metres from its front, the lens beyond him, turned by `turn` from straight on.
const before = (x, z, turn = 0.3, pitch = 0.16, zoom = 15, light = 'day', out = 2.2) => {
  const q = shops.reduce((a, b) => (Math.hypot(a.x - x, a.z - z) <= Math.hypot(b.x - x, b.z - z) ? a : b)),
    v = q.d / 2 + out
  return [q.x + Math.sin(q.yaw) * v, q.z + Math.cos(q.yaw) * v, q.yaw + turn, pitch, zoom, light]
}
export const SPOTS = {
  'dense-a': [154, 4, N / 2, 0.275, 25],
  'dense-b': [202, 82, N / 2, 0.275, 25],
  'dense-c': [130, -8, N / 2, 0.275, 25],
  'dense-d': [88, -86, N, 0.275, 25],
  'shop-a': before(150, -180),
  'shop-b': before(196, 20, -0.35),
  'shop-c': before(135, -100, 0.2),
  'shop-d': before(80, 100, -0.3),
  'street-a': before(150, -180, 1.1, 0.2, 26),
  'street-b': before(196, 20, -1.1, 0.2, 26),
  'street-c': before(226, -110, 1.2, 0.2, 28),
  'street-d': before(75, 100, 1.1, 0.25, 28),
  'wide-a': before(150, -180, 0.8, 0.55, 70),
  'wide-b': before(80, 100, 0.5, 0.55, 75),
  'bridge-a': before(202, 27, 0.55, 0.12, 24, 'day', 5),
  'inside-a': [148, -181, 0.1, 0.12, 26],
  'bridge-b': before(149, -181, -0.6, 0.1, 26, 'day', 6),
  'bridge-c': before(-80, 175, 0.6, 0.1, 26, 'day', 5),
  'shallow-a': before(-62, -131, 0.4, 0.3, 24),
  'shallow-b': before(-20, 120, 0.4, 0.3, 26),
  velabrum: [-76, 104, 1.0, 0.5, 40],
  'back-a': before(150, -180, N - 0.4, 0.25, 26, 'day', -15),
  'line-east': [290, -130, -1.4, 0.35, 50],
  'line-north': [225, -200, 0.1, 0.35, 50],
  'down-a': before(226, -110, 1.45, 0.1, 14),
  'down-b': before(150, -180, -1.45, 0.1, 14),
  // The change-over: each pair from one lens, where the versions change.
  'swap-near': [232, -150, -0.2, 0.3, 62, 'day', [200, 220]],
  'swap-mid': [232, -150, -0.2, 0.3, 62, 'day', [0, 220]],
  'swap-mid2': [232, -150, -0.2, 0.42, 120, 'day', [0, 400]],
  'swap-far2': [232, -150, -0.2, 0.42, 120, 'day', [0, 0]],
  'forum-edge': [32, 8, -2.05, 0.3, 40],
  'dusk-a': before(150, -180, 0.3, 0.16, 15, 'dusk'),
  'dusk-b': before(196, 20, -1.1, 0.2, 26, 'dusk'),
  'night-a': before(196, 20, -0.35, 0.16, 15, 'night'),
}
