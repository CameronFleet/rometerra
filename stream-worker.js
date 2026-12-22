// Streaming spike: makes squares of ground away from the page's own thread. It is given the heights and the plan, once.
import { make, setGround } from './stream-make.js'
const plan = new Map()
const lag = Number(new URLSearchParams(self.location.search).get('lag') || 0) // tests: a slow phone's worker
self.onmessage = async ({ data }) => {
  if (data.ground) {
    setGround(data.ground)
    for (const a of data.areas) plan.set(a.id, a)
    return self.postMessage({ ready: true })
  }
  if (lag) await new Promise((r) => setTimeout(r, lag))
  const t = performance.now()
  if (data.far) {
    // Every square's distant version, in one go.
    const list = [...plan.values()].map((a) => ({ id: a.id, ...make(a, true) }))
    return self.postMessage({ far: list, ms: performance.now() - t }, list.flatMap((a) => a.pages.map((p) => p.buffer)))
  }
  const made = make(plan.get(data.id))
  self.postMessage({ id: data.id, turn: data.turn, ...made, ms: performance.now() - t }, made.pages.map((p) => p.buffer))
}
