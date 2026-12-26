// A place he has marked, on the map or with any button that names one: the pin, the arrow and the line over the bottom bar show it until he
// gets there or puts it away. Nobody walks him: he taps the street or uses the stick (Cameron, 26 Dec 2026: "just put a pin on the map").
// The quest he follows is not touched; the line is its own again afterwards.
export const THERE = 4 // (metres)
// goal: where the followed quest leads. Marked by him, that is the quest's own pin already, and its line says more.
export function pickedPlace(n, goal, name = 'Open ground') {
  if (!n || n.key === 'goal' || (goal && Math.hypot(n.x - goal.x, n.z - goal.z) < 3)) return null
  return { x: n.x, z: n.z, name: n.name || name }
}
export function walkCard() {
  let to = null
  return {
    pick: (place) => void (to = place),
    clear: () => void (to = null),
    now: (p) => (to && Math.hypot(to.x - p.x, to.z - p.z) < THERE ? (to = null) : to),
  }
}
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => '&#' + c.charCodeAt(0) + ';')
export const walkHtml = (to) => '<strong>' + esc(to.name) + '</strong><span>Marked on the map</span><small id="range"></small>'
export const walkRange = (metres) => Math.round(metres) + ' m'
