// The walk to a place picked on the map: while it lasts, the quest card in the street and the arrow name that place and the
// way still to go. The quest itself is not touched; the card is its own again as soon as the walk is over.
export const metresLeft = (p, path) => path.reduce(([sum, a], b) => [sum + Math.hypot(b.x - a.x, b.z - a.z), b], [0, p])[0]
// goal: where the followed quest leads. Picked on the map, that is the quest's own walk, and its card says more.
export function pickedPlace(n, goal, name = 'Open ground') {
  if (!n || n.key === 'goal' || (goal && Math.hypot(n.x - goal.x, n.z - goal.z) < 3)) return null
  return { x: n.x, z: n.z, name: n.name || name }
}
export function walkCard() {
  let to = null
  return {
    pick: (place) => void (to = place),
    clear: () => void (to = null), // Stop, the stick, a new walk, a conversation: whatever ends a walk (main.js stop)
    // The place, while he is on his way there; arrived is over, too.
    now: (path) => (path.length ? to : (to = null)),
  }
}
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => '&#' + c.charCodeAt(0) + ';')
export const walkHtml = (to) => '<strong>' + esc(to.name) + '</strong><span>On the way there</span><small id="range"></small>'
export const walkRange = (metres) => Math.round(metres) + ' m to go'
