// Round 13: any-angle walking. Pure helpers (no DOM, no three) so they can be
// unit tested; roads.js smooths routes and main.js drives the joystick.

// Can Lucius walk straight from a to b? open(x, z) tests an integer metre
// cell. Samples the centre line and two lines either side (his shoulders),
// with the same corner rule as step(): crossing into a diagonal cell needs
// both side cells open.
export function lineClear(a, b, open, half = 0.28) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    length = Math.hypot(dx, dz)
  if (length < 1e-6) return open(Math.round(a.x), Math.round(a.z))
  const nx = -dz / length,
    nz = dx / length
  const n = Math.ceil(length / 0.2)
  for (const side of half ? [0, -half, half] : [0]) {
    let cx = Math.round(a.x + nx * side),
      cz = Math.round(a.z + nz * side)
    if (!open(cx, cz)) return false
    for (let i = 1; i <= n; i++) {
      const t = i / n
      const x = Math.round(a.x + dx * t + nx * side),
        z = Math.round(a.z + dz * t + nz * side)
      if (x === cx && z === cz) continue
      if (!open(x, z)) return false
      if (x !== cx && z !== cz && (!open(x, cz) || !open(cx, z))) return false
      cx = x
      cz = z
    }
  }
  return true
}

// String-pull a grid route into straight legs. start is where Lucius stands;
// the last point (the arrival cell) is always kept, so reach and talk
// destinations are unchanged. Legs are capped so long routes stay cheap.
export function smooth(start, path, open, maxLeg = 48) {
  if (path.length < 2) return path.slice()
  const out = []
  let anchor = start,
    i = 0
  while (i < path.length - 1) {
    let j = i
    while (
      j + 1 < path.length &&
      Math.hypot(path[j + 1].x - anchor.x, path[j + 1].z - anchor.z) <= maxLeg &&
      lineClear(anchor, path[j + 1], open)
    )
      j++
    // When even the next grid step fails the shoulder test (a one-cell lane),
    // j stays at i: keep the grid step, which route() already checked.
    out.push(path[j])
    anchor = path[j]
    i = j + 1
  }
  if (out.at(-1) !== path.at(-1)) out.push(path.at(-1))
  // Second pass: drop any corner whose neighbours can see each other.
  for (let changed = true; changed; ) {
    changed = false
    for (let k = 0; k < out.length - 1; k++) {
      const before = k ? out[k - 1] : start
      if (
        Math.hypot(out[k + 1].x - before.x, out[k + 1].z - before.z) <= maxLeg &&
        lineClear(before, out[k + 1], open)
      ) {
        out.splice(k, 1)
        changed = true
        k--
      }
    }
  }
  return out
}

// Count heading changes (> 3 degrees) along a polyline, for tests and checks.
export function turns(points) {
  let n = 0
  for (let i = 1; i < points.length - 1; i++) {
    const a = Math.atan2(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z),
      b = Math.atan2(points[i + 1].x - points[i].x, points[i + 1].z - points[i].z)
    if (Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))) > 0.05) n++
  }
  return n
}

// A point `ahead` metres along the path from p, so Lucius turns into a bend
// before he reaches it rather than snapping at each waypoint.
export function lookAhead(p, path, ahead = 1.6) {
  let from = p,
    left = ahead
  for (const q of path) {
    const d = Math.hypot(q.x - from.x, q.z - from.z)
    if (d >= left) return { x: from.x + ((q.x - from.x) * left) / d, z: from.z + ((q.z - from.z) * left) / d }
    left -= d
    from = q
  }
  return path.at(-1) || p
}

// Virtual joystick: thumb offset (px, screen y down) to a stick reading.
// Returns null inside the dead zone, else a unit direction on screen and a
// magnitude 0..1; past `run` it counts as running.
export function stick(dx, dy, radius, dead = 0.16, run = 0.86) {
  const r = Math.hypot(dx, dy) / radius
  if (r < dead) return null
  const m = Math.min(1, r)
  const len = Math.hypot(dx, dy)
  return { x: dx / len, y: dy / len, magnitude: m, running: m >= run }
}

// Camera-relative heading from a stick reading, matching heading() for WASD:
// pushing up walks away from the camera.
export function stickHeading(reading, yaw) {
  if (!reading) return null
  const f = -reading.y,
    r = reading.x
  const x = f * -Math.sin(yaw) + r * Math.cos(yaw),
    z = f * -Math.cos(yaw) + r * -Math.sin(yaw)
  const n = Math.hypot(x, z) || 1
  return { x: x / n, z: z / n }
}
