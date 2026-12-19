// M2 (W3): Athletics training courses (spec §7.3): a timed lap of the Circus Maximus round the
// spina, and the Campus Martius course (a run, a hurdle to jump, a swim at the Tiber bathing
// place, and back). Short and repeatable; XP by time against par (TUNE.courses), best times
// kept in s.athletics.best (seconds, one decimal). Pure: no DOM.
import { TUNE } from './tuning.js'
import { level } from './xp.js'

// The Circus Maximus lies on a skew (world.js object 'circus', yaw -0.61): its long axis runs
// north-west to south-east. Track points are (along, across) in its own frame.
const C = { x: 18, z: 338, yaw: -0.6108652381980153 }
const track = (u, v) => ({
  x: Math.round(C.x + u * Math.cos(C.yaw) + v * Math.sin(C.yaw)),
  z: Math.round(C.z - u * Math.sin(C.yaw) + v * Math.cos(C.yaw)),
})
export const courses = {
  circus: {
    id: 'circus',
    name: 'Circus Maximus lap',
    sub: 'Athletics course · one lap round the spina',
    start: track(-110, 13),
    // Down the near side, round the turning post (meta), back up the far side, round, home.
    gates: [[-40, 13], [40, 13], [110, 13], [128, 0], [110, -13], [40, -13], [-40, -13], [-110, -13], [-128, 0], [-110, 13]].map(([u, v]) => track(u, v)),
  },
  campus: {
    id: 'campus',
    name: 'Campus Martius course',
    sub: 'Athletics course · run, jump, swim',
    start: { x: -280, z: -600 },
    gates: [
      { x: -340, z: -640 },
      { x: -372, z: -658, jump: true }, // the hurdle
      // The bathing place: in at the bank, down the river, out downstream.
      { x: -400, z: -656, swim: [[-400, -656], [-422, -652], [-448, -612], [-432, -594]] },
      { x: -400, z: -560 },
      { x: -340, z: -556 },
      { x: -280, z: -600 },
    ],
  },
}
for (const c of Object.values(courses)) Object.assign(c, TUNE.courses[c.id])
export const GATE = 4.5 // metres: close enough to a gate to pass it
export function blocked(s, id) {
  const c = courses[id]
  if (!c) return 'No such course'
  const lv = level(s.xp?.Athletics || 0)
  return lv < c.level ? 'Athletics ' + c.level : ''
}
// A new run, timed from t (seconds). Returns the run or a reason (string).
export function start(s, id, t) {
  const why = blocked(s, id)
  if (why) return why
  return { id, t0: t, at: 0, n: courses[id].gates.length }
}
// One frame: p is where Lucius stands. Returns null, or { gate, i, jump?, swim?, done? }.
export function step(run, p, t) {
  const c = courses[run.id]
  const g = c.gates[run.at]
  if (!g || Math.hypot(p.x - g.x, p.z - g.z) > GATE) return null
  const i = run.at++
  return { gate: g, i, jump: !!g.jump, swim: g.swim || null, done: run.at >= c.gates.length, t }
}
export const elapsed = (run, t) => Math.max(0, t - run.t0)
export const best = (s, id) => s.athletics?.best?.[id] ?? null
// XP for a finish in `secs`: par pays the course's xp; faster up to fast x, slower down to slow x.
export function courseXp(id, secs, first = false) {
  const c = courses[id]
  const k = Math.max(TUNE.courses.slow, Math.min(TUNE.courses.fast, c.par / Math.max(1, secs)))
  return Math.round(c.xp * k * (first ? TUNE.courses.firstClear : 1))
}
// A finished run: pays XP, keeps the best. Returns { secs, xp, best, record, first }.
export function finish(s, run, t) {
  const secs = Math.round(elapsed(run, t) * 10) / 10
  const prev = best(s, run.id)
  const first = prev === null
  const xp = courseXp(run.id, secs, first)
  s.xp.Athletics = (s.xp.Athletics || 0) + xp
  const a = (s.athletics ??= {})
  const b = (a.best ??= {})
  const record = first || secs < prev
  if (record) b[run.id] = secs
  a.runs = (a.runs || 0) + 1
  return { secs, xp, best: b[run.id], record, first }
}
export const clock = (secs) => Math.floor(secs / 60) + ':' + (secs % 60).toFixed(1).padStart(4, '0')
