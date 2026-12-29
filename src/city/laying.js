// What is laid square by square on the bigger map: the ground (landscape.js) and the paving (paving.js). Each hands over
//   squares: [{ key, x, z, half }]; make(key): a generator that lays one, a little at each step, and
//   returns { bytes, meshes }: in the scene, but hidden until reveal(mesh); drop(key): takes it up, safe at any time, half made too; load, gone: metres from a square's edge
//   within which it should be there, and beyond which it may go.
// Whoever loads the city calls those. This is the plain way, for when nobody else does.
export const drain = (work) => {
  for (;;) {
    const r = work.next()
    if (r.done) return r.value
  }
}
const JUMP = 40 // metres in one frame: a trip, not a walk
// Shows a mesh that was made hidden. It is drawn once wherever it is, so that it goes to the graphics chip in the frame the
// caller chose; after that it is shown and culled like any other. (paving.js leaves alone what has not been drawn yet.)
export function reveal(m) {
  m.visible = true
  m.frustumCulled = false
  m.onAfterRender = () => {
    m.frustumCulled = true
    m.userData.out = true
    delete m.onAfterRender
  }
}
const showAll = ({ meshes = [] } = {}) => { for (const m of meshes) m.visible = m.userData.out = true }
// What is within `sight` of a place, a little at each step: for behind a curtain. took(square, { bytes, meshes }) after each.
export function* bring(l, p, sight, took = () => {}) {
  for (const q of l.squares) {
    if (l.made.has(q.key) || l.away(q, p) >= sight) continue
    if (l.now && l.now.q !== q) l.drop(l.now.q.key), (l.now = null)
    l.now ||= { q, work: l.make(q.key) }
    let r
    while (!(r = l.now.work.next()).done) yield
    l.now = null
    l.made.add(q.key)
    showAll(r.value)
    took(q, r.value)
    yield
  }
  l.last = { x: p.x, z: p.z }
}
export class Laying {
  constructor({ squares, make, drop, load, gone }) {
    Object.assign(this, { squares, load, gone, made: new Set(), now: null, last: null })
    // (One guard for both: work that was dropped half way does nothing more, whoever goes on with it.)
    const alive = new Map()
    this.make = function* (key) {
      const me = {}, work = make(key)
      alive.set(key, me)
      for (;;) {
        const r = work.next()
        if (r.done) return r.value
        yield
        if (alive.get(key) !== me) return { bytes: 0, meshes: [] }
      }
    }
    this.drop = (key) => {
      alive.delete(key)
      drop(key)
    }
  }
  away(q, p) {
    return Math.hypot(Math.max(0, Math.abs(q.x - p.x) - q.half), Math.max(0, Math.abs(q.z - p.z) - q.half))
  }
  finish(q) {
    if (this.now?.q === q) showAll(drain(this.now.work)), (this.now = null)
    else showAll(drain(this.make(q.key)))
    this.made.add(q.key)
  }
  // Everything within `radius` of a place, at once: behind a loading screen or a trip's fade.
  ready(p, radius) {
    for (const q of this.squares) if (!this.made.has(q.key) && this.away(q, p) < radius) this.finish(q)
  }
  // Once a frame: a little of the nearest one still to come. After a jump, what is in sight at once.
  step(p, sight, ms = 2) {
    if (!this.last || Math.hypot(p.x - this.last.x, p.z - this.last.z) > JUMP) this.ready(p, sight)
    this.last = { x: p.x, z: p.z }
    const end = performance.now() + ms
    let next = null, least = this.load
    for (const q of this.squares) {
      const d = this.away(q, p)
      if (this.made.has(q.key)) d > this.gone && (this.drop(q.key), this.made.delete(q.key))
      else if (d < least) (least = d), (next = q)
    }
    if (!this.now && next) this.now = { q: next, work: this.make(next.key) }
    while (this.now && performance.now() < end) {
      const r = this.now.work.next()
      if (r.done) showAll(r.value), this.made.add(this.now.q.key), (this.now = null)
    }
  }
}
