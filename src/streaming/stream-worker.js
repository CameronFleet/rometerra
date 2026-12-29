// Streaming spike: makes squares of ground away from the page's own thread. It is given the heights and the plan, once.
// (The bigger map's plan is a file of its own, which the page's own index.html reads first; here nobody has.)
const at = new URLSearchParams(self.location.search)
const ready = import('../map/extent.js').then(({ MAP }) => MAP.version === 2 && import('../../models/city-data.js')).then(() => import('./stream-make.js'))
const plan = new Map()
const lag = Number(at.get('lag') || 0) // tests: a slow phone's worker
self.onmessage = async ({ data }) => {
  const { make, setGround } = await ready
  if (data.ground) {
    const { planSign } = await import('./stream-plan.js'), mine = planSign()
    if (mine !== data.sign) return self.postMessage({ wrong: 'the worker has plan "' + mine + '", the page has "' + data.sign + '"' })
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
