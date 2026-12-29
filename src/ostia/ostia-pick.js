// Which of Ostia's things are drawn near and which far (ostia-view.js): the nearest near, as far as the triangles go. Pure.
// Steady, so that nothing changes to and fro while he stands or strolls: what is near stays near until it is a good deal
// further off or its triangles are plainly needed, nothing changes back at once, and passers-by coming and
// going do not move the limit.
export const REST = 10, // seconds a thing stays near, unless that costs more than OVER triangles beyond the limit
  OVER = 30000,
  WAIT = 2, // ... and stays far
  STAY = 0.6, // ... how far off a near thing counts, beside one that would become it
  BACK = 0.7, // what has gone far comes near again only when this much nearer than it was then, or after AGAIN seconds
  AGAIN = 14,
  SPARE = 6000 // triangles that must be left over before another thing comes near
const FARTHEST = 230
// What to set aside for the crowd: about what they take, and the same until they are plainly more or fewer.
export const forCrowd = (held, now) => (Math.abs(now - held) > 5000 ? now : held)
// list: what is in sight, each { key: how far off it counts, extra: triangles more when near, want: near now?, since }.
// left: triangles left once everything is drawn far. Sets want, and since when it changes. first: what was chosen before does not count.
export function choose(list, left, t, first) {
  for (const q of list) q.rank = q.want && !first ? q.key * STAY : q.key
  list.sort((a, b) => a.rank - b.rank)
  for (const q of list) {
    const been = t - (q.since ?? -99), held = !first && (q.want ? been < REST && q.extra <= left + OVER : been < WAIT)
    const again = !q.want && !first && q.farAt && t - q.since < AGAIN && q.key > q.farAt * BACK
    const near = held ? q.want : !again && q.rank < FARTHEST && q.extra <= left - (q.want && !first ? 0 : SPARE)
    if (near) left -= q.extra
    if (near !== !!q.want) (q.want = near), (q.since = t), (q.farAt = near ? 0 : q.key)
  }
  return left
}
