  // The lens in a great building's room: on its boom, short of the first wall or column behind him (their boxes, not
  // the model's many triangles), never under the floor or through a low vault.
  const roomWalls = new Map()
  let boomIn = 0
  const lean = { turn: 0, up: 0, over: 0 }
  const LEANS = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, 1.9, -1.9, 2.5, -2.5].flatMap((turn) => [0, 0.3, 0.6].map((up) => ({ turn, up })))
  // How far the lens can stand back from him in there, turned and raised so much from where it would like to be.
  function roomBehind(o, origin, turn, up, length, at = new T.Vector3()) {
    if (!roomWalls.has(o)) roomWalls.set(o, solids(cameraBoxes(o, o), () => 0))
    const walls = roomWalls.get(o)
    const stand = (q) => at.set(Math.sin(turn + q.turn) * Math.cos(up + q.up), Math.sin(up + q.up), Math.cos(turn + q.turn) * Math.cos(up + q.up)).multiplyScalar(length).add(origin)
    const room = (q) => reachIn(o, walls, blockers, origin, stand(q), length)
    return { stand, room }
  }
  // A forum lies open to the sky. Where its lens would have to come close (under a colonnade, in a gate), it stays where it is in
  // the street instead, and what stands between fades: he never fills the picture.
  const NEAR = 5, ROOMY = 7.5, // metres
    SLIDE = 2.2 // by what share of its distance the lens may come in or go out in a second (e to the power of it)
  // Under a roof it always does; and it comes back in once he has walked out into the open, also if he stops there, but never
  // because the view was swung round.
  const ASIDE = LEANS.filter((q) => Math.abs(q.turn) < 1.1 && q.up < 0.5)
  let through = false, waited = 0, came = false
  const trod = { x: 0, z: 0 }
  let lastCourt
  function closeIn(o, p, dt, now) {
    const origin = { x: p.x, y: feetAt(p.x, p.z) + 1.55, z: p.z }, { room } = roomBehind(o, origin, yaw, Math.max(0.17, pitch), ROOMY + 1)
    const best = Math.max(...ASIDE.map(room)) // (a column right behind him: it looks past it, from one side or a little higher up)
    const [u, v] = within(o, p.x, p.z), roof = o.ceiling(u, v) < 14
    came = !roof && (came || Math.hypot(p.x - trod.x, p.z - trod.z) > 0.005)
    Object.assign(trod, { x: p.x, z: p.z })
    const out = came && best >= NEAR + 0.6, close = roof || best < NEAR
    waited = through ? (out ? waited + dt : 0) : close ? waited + dt : 0
    if (now ? close !== through : waited > (through ? 0.3 : 0.05)) {
      through = !through
      waited = 0
      came = false
    }
  }
  // On the paving before the Curia (the Comitium) Concord and the Arch of Severus stand close behind him: there the lens comes to
  // his side of them, sliding in over the first few metres, so that he walks up to the Senate house and not to a faded column.
  const senate = PLAN && greats.curia
  function beforeSenate(p, origin, eye) {
    if (!senate) return 1
    const [u, v] = within(senate, p.x, p.z), step = T.MathUtils.smoothstep
    const k = Math.min(step(v, 10, 16), 1 - step(v, 30, 36), 1 - step(Math.abs(u), 12, 18))
    if (k <= 0) return 1
    const length = eye.distanceTo(origin)
    return 1 - k * (1 - Math.min(1, Math.max(firstWall(blockers, origin, eye) - 0.4 / length, 9 / length)))
  }
  function indoorEye(o, origin, eye, ease) {
    const length = eye.distanceTo(origin), at = new T.Vector3()
    const turn = Math.atan2(eye.x - origin.x, eye.z - origin.z), up = Math.asin((eye.y - origin.y) / length)
    const { stand, room } = roomBehind(o, origin, turn, up, length, at)
    // His back to a wall: look past his shoulder, or from higher up, where there is room to stand back.
    const enough = Math.min(length, o.set ? NEAR : 3)
    let to = LEANS[0], best = room(to)
    if (best < enough) {
      best = Math.min(best, enough) + (lean.at === to ? 0.2 : 0)
      for (const q of LEANS) {
        if (up + q.up > 1.2) continue
        const worth = Math.min(room(q), enough) - 0.3 * Math.abs(q.turn) - 0.5 * q.up + (lean.at === q ? 0.2 : 0) // (what it did last it goes on doing, all else equal)
        if (worth > best) (best = worth), (to = q)
      }
    }
    lean.at = to
    lean.turn += (to.turn - lean.turn) * ease
    lean.up += (to.up - lean.up) * ease
    // Swinging round past a wall close behind him it goes over his head, where the roof is high enough, and not through the gap.
    // (Where there is no room to stand back anywhere, in a narrow room, it stays close.)
    let rise = 0
    const rest = Math.min(length, room(to))
    if (!o.set && rest >= CLEAR) {
      const tops = o.ceiling(...within(o, origin.x, origin.z)) + o.base - 0.4
      rise = overHead((more) => room({ turn: lean.turn, up: lean.up + more }), up + lean.up, tops - origin.y, Math.min(rest - 0.05, CLEAR + 0.7)) // (a little sooner than it must)
    }
    lean.over += (rise - lean.over) * (ease === 1 ? 1 : 1 - (1 - ease) ** (rise > lean.over ? 8 : 3))
    const from = { turn: lean.turn, up: lean.up + lean.over }
    // (In a forum a column may pass between them as the lens swings round: that is a moment, his head filling the picture is worse.)
    const reach = Math.max(o.set ? Math.min(length, NEAR) : 1.15, Math.min(length, room(from)))
    boomIn = !boomIn || ease === 1 ? reach : boomIn + (reach - boomIn) * (reach < boomIn && !o.set ? Math.min(1, ease * 3) : ease)
    // Easing in never leaves it behind a wall. (In a forum a column that passes as the view swings round must not make it jump.)
    eye.copy(stand(from)).sub(origin).multiplyScalar((o.set ? Math.min(boomIn, length) : Math.min(boomIn, reach + 0.3)) / length).add(origin)
    const [u, v] = within(o, eye.x, eye.z)
    eye.y = Math.min(Math.max(eye.y, feetAt(eye.x, eye.z) + 0.4), o.base + o.ceiling(u, v) - 0.4)
  }
  // Looking up out of doors (boom.js lookUp): how far past level he has dragged it, eased; how far off the lens stands then; and how
  // long ago his hand was last on it. It stays as he leaves it while he stands, and comes back down as he walks on.
  let upward = 0, lowReach = 0, handled = 9
  const stood = { x: 0, z: 0 }, level = new T.Quaternion(), raisedTo = new T.Euler(0, 0, 0, 'YXZ')
  const underfoot = (x, z) => Math.max((slope.low ? bareGround : groundTop)(x, z), feetAt(x, z))
  function lookingUp(p, origin, eye, sx, sz, dt, still) {
    const { share, view, boom } = lookUp(upward)
    if (!share) return (lowReach = 0), false
    const length = eye.distanceTo(origin) * (1 - (1 - LOOK.near) * share), from = Math.asin(T.MathUtils.clamp((eye.y - origin.y) / eye.distanceTo(origin), -1, 1)), angle = from + (boom - from) * share
    let free = lowBoom(underfoot, origin, sx, sz, angle, length)
    const c = Math.cos(angle), at = (d) => ({ x: origin.x + sx * c * d, y: origin.y + Math.sin(angle) * d, z: origin.z + sz * c * d })
    // (From far off it may stand beyond a wall, which fades, like the usual lens; near him it stays on his side of it.)
    const stop = at(free)
    free = Math.max(LOOK.least, free * (free > 9 ? underVaults(blockers, vaultsOver, origin, stop, reach(blockers, origin, stop)) : Math.min(firstWall(blockers, origin, stop), firstWall(vaultsOver, origin, stop))))
    // (A low terrace he stands beside or on: the arm's rule leaves out what holds him, and the lens would stand in it.)
    for (let d = free; d >= 0.7; d -= 0.25) {
      const q = at(d)
      q.y = Math.max(q.y, underfoot(q.x, q.z) + LOOK.clear * 0.8)
      if (!solidAt(blockers, q.x, q.y, q.z, 0.15) || solidAt(blockers, origin.x, origin.y, origin.z, 0)) { free = d; break }
    }
    lowReach = still || !lowReach ? free : lowReach + (free - lowReach) * (1 - Math.exp(-dt * (free < lowReach ? 16 : 4)))
    const spot = at(lowReach), aside = LOOK.aside * share * T.MathUtils.smoothstep(6 - lowReach, 0, 4)
    if (aside) {
      const left = { x: spot.x - sz * aside, y: spot.y, z: spot.z + sx * aside }
      if (!solidAt(blockers, left.x, left.y, left.z, 0.2)) Object.assign(spot, left)
    }
    eye.set(spot.x, Math.max(spot.y, underfoot(spot.x, spot.z) + LOOK.clear * 0.8), spot.z)
    level.copy(camera.quaternion)
    camera.quaternion.setFromEuler(raisedTo.set(view, bearing, 0)).slerp(level, 1 - share)
    return true
  }
  // From the one kind of lens to the other: where it was as he saw it last (from him), how far the change has come.
  const GLIDE = 0.95, shown = { off: new T.Vector3(), quat: new T.Quaternion(), fov: 34 }
  let passage = null, indoors = false
  // First person: height of his eyes, field of view upright and lying, near plane (nearer than any wall can come: he is kept 0.3 m
  // off), how far up and down he looks, how much more zooming in takes him there.
  const EYES = { height: 1.62, tall: 78, wide: 62, near: 0.12, most: 1.45, press: 0.6 }, NEAREST = 3
  let eyes = false, sawBefore = false, pressed = 0, pushed = -1e4, reached = -1e4, gaze = 0, eyeLevel = 0, turning = 0, aloof = 1
  const held = new Set() // fingers on the picture
  canvas.addEventListener('pointerdown', (e) => held.add(e.pointerId))
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, (e) => held.delete(e.pointerId))
  // What the lens may swing round him in a second at most (radians), and where it was last.
  const SWING = 2.4, LEVEL = new T.Quaternion(), turnTo = new T.Quaternion(), C = new T.Vector3(), lastOff = new T.Vector3()
  let lastBearing = 0, lastBoom = 0
  // Between two places round him: the direction turns evenly, the distance changes by equal shares.
  const A = new T.Vector3(), B = new T.Vector3(), Z = new T.Quaternion()
  function glide(from, to, k, out) {
    const a = Math.max(0.3, from.length()), b = Math.max(0.3, to.length())
    Z.setFromUnitVectors(A.copy(from).normalize(), B.copy(to).normalize())
    return out.copy(A).applyQuaternion(Z.slerp(new T.Quaternion(), 1 - k)).multiplyScalar(a * (b / a) ** k)
  }
  // Is he on this great building's own ground?
  const isIn = (o, p) => greatAt(p.x, p.z) === o || (([u, v]) => Math.abs(u) < (o.w / 2) * o.scale && Math.abs(v - (o.mid || 0)) < (o.d / 2) * o.scale)(onLot(o, p.x, p.z))
  let skyDistance = atGate() ? 54 : horizon[sight.draw]
  let airing = 0 // how far the haze is drawn back (0 to 1)
  let climb = 0 // how far the eye is lifted over the ground between it and him, on the bigger map
  const FIGHT_PITCH = 0.82 // a quest fight's camera, in radians above the ground
  let fightLens = false, // a quest fight (arena-view.js): look down on the ground he can step to
    down = 0,
    lifted = 0,
    stared = null, // games: the one of the last frame
    aimed = null // games: { yaw, pitch, zoom, fov, quick }: where a bout wants the lens (a turn of his own wins for three seconds)
  const indoorPose = { pos: new T.Vector3(), quat: new T.Quaternion() } // under a roof, before the picture is shifted for the bars
  const lastPose = { pos: new T.Vector3(), quat: new T.Quaternion() }
