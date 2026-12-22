// Which of Ostia's things are drawn near and which far (ostia-view.js): the nearest near, as far as the triangles go. Pure.
// Steady, so that nothing changes to and fro while he stands or strolls: what is near stays near until it is a good deal
// further off or its triangles are plainly needed, nothing changes back before REST seconds, and passers-by coming and
// going do not move the limit.
export const REST = 4, // seconds
  STAY = 0.6, // ... how far off a near thing counts, beside one that would become it
  SPARE = 3000 // triangles that must be left over before another thing comes near
const FARTHEST = 230
// What to set aside for the crowd: about what they take, and the same until they are plainly more or fewer.
export const forCrowd = (held, now) => (Math.abs(now - held) > 5000 ? now : held)
// list: what is in sight, each { key: how far off it counts, extra: triangles more when near, want: near now?, since }.
// left: triangles left once everything is drawn far. Sets want, and since when it changes. first: nothing is on the screen yet.
export function choose(list, left, t, first) {
  for (const q of list) q.rank = q.want && !first ? q.key * STAY : q.key
  list.sort((a, b) => a.rank - b.rank)
  for (const q of list) {
    const held = !first && t - (q.since ?? -99) < REST
    const near = held ? q.want : q.rank < FARTHEST && q.extra <= left - (q.want && !first ? 0 : SPARE)
    if (near) left -= q.extra
    if (near !== !!q.want) (q.want = near), (q.since = t)
  }
  return left
}
