// Long work in steps. A generator does the work and says `yield` wherever it could stop; one of these two runs it.
// The city is built this way (view.js, art.js): the same steps in the same order either way, so the same city.
export function atOnce(steps) {
  let q
  while (!(q = steps.next()).done);
  return q.value
}
// Lets the page be drawn (or a fifth of a second, for one that is drawn rarely or not at all just then).
const turn = () => new Promise((done) => {
  if (document.hidden) return setTimeout(done)
  requestAnimationFrame(() => setTimeout(done))
  setTimeout(done, 200)
})
// A step that is only there to let the page breathe says `yield 'pause'`: it is not counted (the hub and sunrise.js go by the number of steps).
// ms: how long it works before the page gets a turn; a step that is longer than that is not cut.
export async function inTurns(steps, ms = 40) {
  let q, from = performance.now()
  while (!(q = steps.next()).done) {
    if (q.value !== 'pause' && globalThis.rome) rome.steps = (rome.steps || 0) + 1 // (how far it is: sunrise.js looks)
    if (performance.now() - from >= ms) {
      await turn()
      from = performance.now()
    }
  }
  return q.value
}
