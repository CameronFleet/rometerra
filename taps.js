// While he follows a story, a tap meant for the ground or for the people of the story opens nothing that sells, makes or hires: not because
// a finger came down near it, and not because the wall of a shop was behind the place he meant. A tap on the thing itself always does. No DOM here.
// How near the goal of the step something must stand to be that goal: a trader exactly (Titus stands three metres from the Cutpurse), a
// workplace as near as the story's own hand reaches (stories/street.js).
const NEAR = { trade: 1.6, orders: 1.6, craft: 5.5, gather: 5.5 }
export const isGoal = (n, goal) => !!goal && Math.hypot(n.x - goal.x, n.z - goal.z) < (NEAR[n.type] ?? 1.6)
// Is this left alone by a finger that only came near it? `goal`: the story's, or null; `serves`: the step wants something of it.
export const passedBy = (n, goal, serves = false) => !!goal && n.type in NEAR && !serves && !isGoal(n, goal)
// A tap on a shop's building at (u, v) in its own frame (v towards the street): the front, with counter, door and sign, is the shop (null); a
// wall or the roof is the ground beside it on that side: [u, v] outside.
const FRONT = 0.38
export function besideShop(shop, u, v, off = 1.2) {
  if (v >= shop.d * FRONT) return null
  const a = u / (shop.w / 2), b = v / (shop.d / 2)
  return Math.abs(a) > Math.abs(b) ? [Math.sign(a) * (shop.w / 2 + off), v] : [u, Math.sign(b || -1) * (shop.d / 2 + off)]
}
// The first of these spots that is out of the shop (in a row its neighbours' walls stand close): beside it there, before its front, behind it.
export function groundBy(shop, u, v, toWorld, inside) {
  const first = besideShop(shop, u, v)
  if (!first) return null
  for (const [a, b] of [first, [0, shop.d / 2 + 1.6], [0, -shop.d / 2 - 1.6]]) {
    const [x, z] = toWorld(shop, a, b)
    if (!inside({ x, z })) return { x, z }
  }
  return null
}
// E and the space bar: whoever the story wants, if he is as near as E reaches at all. Else the nearest, as ever.
export const REACH = 9
export const wantsE = (p, goal) => !!goal && Math.hypot(p.x - goal.x, p.z - goal.z) < REACH

// A tap in the city, or on the map, can open a page under the finger (somebody he stands beside talks at once), and the browser sends
// the click that belongs to the same tap a moment later, to whatever lies there by then: the talk went on to its second line unread.
// Such a click is the tap's rest and presses nothing. (A key's click, or one from the code, has detail 0.)
export const leftover = (e, began) => began?.tagName === 'CANVAS' && e.detail > 0 && e.target !== began
