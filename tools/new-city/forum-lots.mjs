// The Forum's lots for the buildings still to come: what a new model has to fit, and what stands in its way.
//   ROME_MAP=2 node tools/new-city/forum-lots.mjs [id …]
// To put one in: its model's entry in great.js under the id below (as `curia` or `aemilia`; the two arches as `arch-severus`,
// with arch: true), its files in files.js. All the rest goes by itself: the middle, the turn, the size and the floor come from
// the plan (never write them down again); the plain building of today, its solid blocks, its fade and the old mark go the
// moment the id is in great.js (world.js, monuments.js). Metres here are the lot's own: u along its width, v towards its front.
const W = await import('../../src/city/world.js'), { PLAN } = await import('../../src/city/city-plan.js'), { elevation } = await import('../../src/map/geography.js')
const { great } = await import('../../src/landmarks/great.js'), { listPlaces } = await import('../check-places.mjs')
export const LOTS = ['saturn', 'works', 'rostra', 'juturna', 'mark3', 'mark4', 'vesta', 'regia', 'atrium', 'publica', 'castor', 'concord']
export const lotOf = (id) => PLAN.landmarks.find((q) => q.id === id) || PLAN.small.find((q) => q.id === id)
export function about(id) {
  const q = lotOf(id), c = Math.cos(q.yaw), s = Math.sin(q.yaw), own = (x, z) => [(x - q.x) * c - (z - q.z) * s, (x - q.x) * s + (z - q.z) * c].map((n) => +n.toFixed(1))
  let low = Infinity, high = -Infinity
  for (let u = -q.w / 2 - 1; u <= q.w / 2 + 1; u++) for (let v = -q.d / 2 - 1; v <= q.d / 2 + 1; v++) { const e = elevation(q.x + u * c + v * s, q.z + v * c - u * s); low = Math.min(low, e); high = Math.max(high, e) }
  const near = (x, z, r) => { const [u, v] = own(x, z); return Math.abs(u) < q.w / 2 + r && Math.abs(v) < q.d / 2 + r }
  return {
    id, name: q.name, in: !!great[id], middle: [q.x, q.z], yaw: q.yaw, w: q.w, d: q.d, h: q.h, floor: q.floor ?? 0, ground: [low, high].map((n) => +n.toFixed(2)),
    doors: (q.ways || []).map(([x, z, a]) => ({ at: own(x, z), looks: +Math.atan2(Math.sin(a - q.yaw), Math.cos(a - q.yaw)).toFixed(2) })), // looks: 0 is the front, +-1.57 a side, 3.14 the back
    // Where a quest, a job or a person stands on the lot or within 3 m of it: free ground, please, or tell the city's builder.
    clear: listPlaces().filter((p) => p.key !== 'site:' + id && near(p.x, p.z, 3)).map((p) => p.key + ' ' + own(p.x, p.z)),
  }
}
if (process.argv[1]?.endsWith('forum-lots.mjs')) for (const id of process.argv.length > 2 ? process.argv.slice(2) : LOTS) console.log(JSON.stringify(about(id)))
