// The listeners on the rows of the Odeum and the Theatre of Balbus: a few dozen of the cheap people of the Colosseum's stands (tools/street/kit/crowd.js),
// behind the living ones of living.js. They look at the stage, clap when a piece ends and when Lucius claps. Made when he comes near, let go when he is far.
import { crowd, fill } from '../../tools/street/kit/crowd.js'
import { crowdMood } from './crowd-mood.js'
import { seat, living } from '../activities/living.js'
import { SHOW, SONG } from './routines.js'
const { hypot, atan2 } = Math
const NEAR = 110, GONE = 200, SEEN = 46, STAGE = [0, 11]
// Where Lucius may sit (lend.js SEATS): the rows behind stay clear, so that the lens can look over his shoulder at the stage.
export const FREE = { odeum: [0.55, 0.3, 0.78], balbus: [0.5, 0.27, 0.76] }
export const theatres = ['odeum', 'balbus']
// Rows two to seven: the stairs, the places of the living ones and the row before Lucius stay free.
export function listeners(id) {
  const taken = living.find((o) => o.id === id)?.list.filter((q) => q.does === 'sit') || []
  const rows = [1, 2, 3, 4, 5, 6].map((row) => ({
    line: Array.from({ length: 41 }, (_, i) => { const q = seat(id, row, 0.97 - (i / 40) * 0.94); return [q.x, q.z] }), y: seat(id, row, 0.5).y, rank: 'citizen', first: row / 6, full: 0.46, mix: 0.5,
    free: (x, z) => !FREE[id].some((at) => { const s = seat(id, row, at); return hypot(s.x - x, s.z - z) < 1.9 }) && !taken.some((q) => hypot(q.x - x, q.z - z) < 0.95) && [0, 1, 2, 3, 4, 5].every((j) => { const s = seat(id, row, (j + 0.5) / 6); return hypot(s.x - x, s.z - z) > 1.05 }),
  }))
  const list = fill(rows, { seed: id === 'odeum' ? 21 : 34, triangles: 9000 })
  for (const q of list) q.yaw = atan2(STAGE[0] - q.x, STAGE[1] - q.z) + ((q.phase * 7) % 1 - 0.5) * 0.4
  return list
}
export function seatedView(T, scene, folk) {
  const lots = theatres.flatMap((id) => { const o = living.find((q) => q.id === id); return o ? [{ o, id, c: null }] : [] })
  let clock = 0
  return {
    update(p, dt, { still = false, lamp = 0 } = {}) {
      clock += still ? 0 : dt
      for (const l of lots) {
        const { o } = l, away = hypot(p.x - o.x, p.z - o.z)
        if (l.c && away > GONE) l.c.group.removeFromParent(), l.c.dispose(), (l.c = null)
        if (!l.c && away < NEAR) {
          l.c = crowd(T, listeners(l.id), { far: 0 }); l.mood = crowdMood()
          l.c.group.traverse((m) => { if (m.material) m.material.defines.RIGID_BODY = 1 })
          l.c.group.userData.depthTwin = true
          l.c.group.position.set(o.x, o.base, o.z); l.c.group.rotation.y = o.yaw; l.c.group.name = 'listeners'; scene.add(l.c.group)
        }
        if (!l.c) continue
        if (!(l.c.group.visible = away < SEEN)) continue
        const t = (folk.lot(l.id)?.sim?.people.find((q) => q.place.id === l.id + '-rehearse-1')?.t ?? 0) % SHOW, claps = !still && ((t > SONG + 0.3 && t < SHOW - 1) || performance.now() - folk.clap < 4000)
        l.k = (l.k || 0) + ((claps ? 0.5 : 0) - (l.k || 0)) * Math.min(1, dt * 3)
        l.c.cheer(l.k < 0.02 ? 0 : l.k); l.c.lamp(Math.min(1, lamp)); l.mood.frame(dt, l.c, { at: STAGE, gaze: 0.8, still })
        if (!still) l.c.time(clock % 3600)
      }
    },
    get stats() { return lots.map((l) => [l.id, l.c ? l.c.cost() : null]) },
  }
}
