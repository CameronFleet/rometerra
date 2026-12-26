// Round 12: keyboard, mouse and UI scale for laptops and desktops.
// Pure helpers (no DOM) so they can be unit tested; main.js wires them up.

// A wide window with a real mouse or trackpad. Phones and tablets never match.
export const deskQuery = '(min-width: 900px) and (min-height: 560px) and (hover: hover) and (pointer: fine)'

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
// Phone UI was laid out for ~390 x 844. On a laptop it reads small, so grow it
// with the window height (and width on short, wide screens), never shrink it.
export function autoScale(w, h) {
  return Math.round(100 * clamp(Math.min(w / 1180, h / 760), 1, 1.6)) / 100
}
// pct is the Settings slider: 100 means Auto, 90-150 nudges the auto value.
export function uiScale(w, h, pct = 100) {
  const p = clamp(Number(pct) || 100, 90, 150)
  return Math.round(100 * clamp((autoScale(w, h) * p) / 100, 0.9, 2.2)) / 100
}

// Camera-relative heading for WASD. The camera sits at p + (sin yaw, cos yaw) * d,
// so "forward" (W) points away from it.
export function heading(held, yaw) {
  const f = (held.has('w') ? 1 : 0) - (held.has('s') ? 1 : 0),
    r = (held.has('d') ? 1 : 0) - (held.has('a') ? 1 : 0)
  if (!f && !r) return null
  const x = f * -Math.sin(yaw) + r * Math.cos(yaw),
    z = f * -Math.cos(yaw) + r * -Math.sin(yaw)
  const n = Math.hypot(x, z)
  return { x: x / n, z: z / n }
}

// Move up to d along dir, sliding along walls. open(x, z) tests a walkable
// cell (integer metres). Returns the new point or null when fully blocked.
// Round 13: against a wall, glide along it (the larger free component first,
// at no less than ~60% pace) instead of crawling or sticking at corners.
export function step(p, dir, d, open) {
  const ok = (x, z) => open(Math.round(x), Math.round(z))
  const n = Math.max(1, Math.ceil(d / 0.25))
  const len = d / n
  let x = p.x,
    z = p.z,
    moved = false
  const glide = (c) => Math.sign(c) * Math.max(Math.abs(c), 0.6) * len
  for (let i = 0; i < n; i++) {
    const u = dir.x * len,
      v = dir.z * len
    // Crossing into a diagonal cell needs both side cells open (as route() does).
    const corner = Math.round(x + u) !== Math.round(x) && Math.round(z + v) !== Math.round(z)
    if (ok(x + u, z + v) && (!corner || (ok(x + u, z) && ok(x, z + v)))) {
      x += u
      z += v
    } else {
      // Slide along the wall; a nearly head-on push (under ~10 degrees off) stops.
      const axes = Math.abs(dir.x) >= Math.abs(dir.z) ? ['x', 'z'] : ['z', 'x']
      let slid = false
      for (const axis of axes) {
        const c = axis === 'x' ? dir.x : dir.z
        if (Math.abs(c) < 0.17) continue
        const g = glide(c)
        if (axis === 'x' && ok(x + g, z)) x += g
        else if (axis === 'z' && ok(x, z + g)) z += g
        else continue
        slid = true
        break
      }
      if (!slid) break
    }
    moved = true
  }
  return moved ? { x, z } : null
}

// Panel shortcuts. S is now "walk back", so Skills moved to K.
export const panelKeys = {
  i: 'Inventory',
  c: 'Equipment',
  p: 'Equipment',
  k: 'Skills',
  j: 'Journal',
  l: 'Journal',
  u: 'Music',
  m: 'Map',
  o: 'Settings',
}
export const moveKeys = { w: 'w', a: 'a', s: 's', d: 'd' }
export const lookKeys = { arrowleft: 1, arrowright: 1, arrowup: 1, arrowdown: 1 }
// Arrow keys as camera input. turn is the orbit dx sign per second: Right looks
// right, so what is ahead moves left in the picture (Cameron, 26 Dec; reverses
// 18 Dec). tilt is unchanged: Up is positive.
export const lookAxes = (held) => ({
  turn: (held.has('arrowright') ? 1 : 0) - (held.has('arrowleft') ? 1 : 0),
  tilt: (held.has('arrowup') ? 1 : 0) - (held.has('arrowdown') ? 1 : 0),
})
// Never steal keys from a text box, slider or select.
export const typing = (el) =>
  !!el?.closest?.('input:not([type=button]):not([type=checkbox]), textarea, select, [contenteditable=""], [contenteditable="true"]')

export const hints = {
  Inventory: 'I',
  Equipment: 'C',
  Skills: 'K',
  Journal: 'J',
  Music: 'U',
  Map: 'M',
  Settings: 'Esc',
}
export const keyRows = [
  ['Move', 'W A S D'],
  ['Run (hold)', 'Shift'],
  ['Turn camera', '← →  · drag'],
  ['Tilt camera', '↑ ↓  · drag'],
  ['Zoom', 'Scroll wheel'],
  ['Centre camera', 'R'],
  ['Talk · interact', 'E  or  Space'],
  ['Next line', 'Enter  or  Space'],
  ['Answer', '1 – 4'],
  ['Target nearest rival', 'Tab'],
  ['Eat in a fight', '1'],
  ['Inventory', 'I'],
  ['Equipment', 'C  or  P'],
  ['Skills', 'K'],
  ['Quests', 'J  or  L'],
  ['Music', 'U'],
  ['City map', 'M'],
  ['Close · Settings', 'Esc'],
  ['These keys', 'H  or  ?'],
]
