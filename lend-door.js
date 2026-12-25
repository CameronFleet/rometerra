// The door to lend.js: nothing of it is fetched until Lucius first comes near one of the places where he can lend a hand.
import { districts } from './world.js'
const spots = districts.filter((o) => ['navalia', 'diribitorium', 'northvote', 'odeum', 'balbus'].includes(o.id))
export function lendDoor(ctx) {
  let stage = null, asked = 0
  const near = () => !ctx.view.region && spots.some((o) => Math.hypot(ctx.p.x - o.x, ctx.p.z - o.z) < Math.max(o.w, o.d) / 2 + 60)
  return {
    frame(dt) {
      if (stage) return stage.frame(dt)
      if (asked > performance.now() || !near()) return
      asked = performance.now() + 20000 // (no connection: he tries again later)
      import('./lend.js').then((m) => (stage = m.lendStage(ctx))).catch(() => {})
    },
    active: () => !!stage?.active(),
    key: (k) => !!stage?.key(k),
    end: () => stage?.end(),
    get stage() { return stage },
  }
}
