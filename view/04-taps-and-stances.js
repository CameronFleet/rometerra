  // On the bigger map's hills and stairs: where the line under his finger first meets the ground.
  const spotOf = (q) => q && { x: q.x, z: q.z }
  function struck(level) {
    const { origin: o, direction: d } = ray.ray, under = (t) => o.y + d.y * t < level(o.x + d.x * t, o.z + d.z * t)
    let far = 0
    while (far < 30 && under(far)) far += 0.5 // (the eye may be over the foot of a cliff, or among its rocks)
    while (far < 400 && !under(far)) far += 0.5
    if (far >= 400) return null
    let near = Math.max(0, far - 0.5)
    for (let i = 0; i < 8; i++) under((near + far) / 2) ? (far = (near + far) / 2) : (near = (near + far) / 2)
    return { x: o.x + d.x * far, z: o.z + d.z * far, away: far }
  }
  // `ground(shop, u, v)`: where a tap on the building goes if it doesn't mean the shop itself (main.js; taps.js).
  function pick(x, y, ground) {
    ray.setFromCamera(new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), camera)
    const hall = roomAt(hero.g.position)?.landmark?.great // in there the floor is what he taps, not the walls or roof
    const hit = picks
      .flatMap((o) => {
        if (hall && o.userData.landmark) return []
        if (room && o.userData.shop === room && !o.material.visible) return [] // (the box that stands for his shop from outside: he is in it, and the room's own walls and goods count)
        if ((!o.visible && !o.userData.landmark) || o.parent?.visible === false || o.material.opacity < 0.15) return []
        if (o.fades === undefined) o.fades = cut.find((e) => e.mesh === o || (e.g && (e.g === o.parent || (o.parent?.userData.world && !e.g.userData.world && e.g.position.x === o.position.x && e.g.position.z === o.position.z)))) || null
        if ((o.fades?.ghost ?? 1) < 0.6 || o.fades?.opens?.value > 0.6) return [] // (a building he sees through: the tap is for what is behind it)
        // (The bigger map's shops are boxes in no group, already at their own height: houses-view.js.)
        const { x, z } = !o.parent || o.parent.userData.world ? o.position : o.parent.position
        if (Math.abs(x - hero.g.position.x) > 330 || Math.abs(z - hero.g.position.z) > 330) return []
        const h = o.parent && o.userData.landmark?.base === undefined ? elevation(x, z) : 0
        ray.ray.origin.y -= h
        const hits = ray.intersectObject(o, false)
        const plane = o.material.clippingPlanes?.[0]
        if (plane)
          for (let i = hits.length - 1; i >= 0; i--) {
            if (hits[i].point.y > 0.42 && plane.distanceToPoint(hits[i].point) + plane.normal.y * h < 0)
              hits.splice(i, 1)
          }
        ray.ray.origin.y += h
        return hits
      })
      .sort((a, b) => a.distance - b.distance)
      .find((h) => h.object.parent?.visible !== false && !(state.bath.inside && h.object.name === 'baths'))
    const into = gateway.tapped(ray.ray.origin, ray.ray.direction) // the gate on the way home, while it stands open
    if (into && !(hit && hit.distance < into.away)) return { x: into.x, z: into.z }
    if (hall && !hit) return paving(x, y, feetAt)
    // On the bigger map a hill or a stair may stand before what the line meets further on: then he touched the ground.
    if (PLAN && hit && !hall) {
      const ground = struck(feetAt)
      if (ground && ground.away < hit.distance - 1.5) return { x: ground.x, z: ground.z }
    }
    if (hit?.object.userData.shop) {
      const q = hit.object.userData.shop
      const [u, v] = toLocal(q, hero.g.position.x, hero.g.position.z)
      if (Math.abs(u) > q.w / 2 || Math.abs(v) > q.d / 2) return ground?.(q, ...toLocal(q, hit.point.x, hit.point.z)) || q
      // (In the shop: the floor under his finger; on the counter, a shelf or a wall the free spot before it, not the garden behind.)
      return before(q, hit.point) || paving(x, y)
    }
    // The hall floor belongs to the building mesh. Inside, the exact tile wins.
    if (hit?.object.userData.hall) {
      const { x: u, z: v, width, depth } = hit.object.userData.hall
      const o = hit.object.userData.hall
      const pos = hero.g.position
      const [a, b] = o.style ? local(o, pos.x, pos.z) : [pos.x - u, pos.z - v]
      if (Math.abs(a) < width / 2 && Math.abs(b) < depth / 2) return paving(x, y)
    }
    // A landmark's steps and porch are ground to walk on; anywhere else on it means the building itself.
    if (hit?.object.userData.landmark) {
      const o = hit.object.userData.landmark,
        q = { x: hit.point.x, z: hit.point.z },
        { x: a, z: b } = hero.g.position
      if (o.id === 'home-gate') return gateway.within(a, b)[1] > 0 ? gateway.before(q) : q // (shut: he goes and stands before it)
      if (landmarkAt(a, b) === o || (walkable(Math.round(q.x), Math.round(q.z)) && Math.abs(hit.point.y - feetAt(q.x, q.z)) < 0.5)) return q
      return sites[o.id] || shrines.find((m) => m.landmark === o)
    }
    if (hit) return hit.object.userData.mark || sites[hit.object.name]
    if (PLAN) return spotOf(struck(feetAt))
    let pt
    floor.constant = -elevation(hero.g.position.x, hero.g.position.z)
    for (let i = 0; i < 5; i++) {
      pt = ray.ray.intersectPlane(floor, new T.Vector3())
      if (!pt) break
      floor.constant = -elevation(pt.x, pt.z)
    }
    return pt && { x: pt.x, z: pt.z }
  }
  const stances = new Map()
  function screen(q, y = 0) {
    const { x, z } = stances.get(q) || q
    const v = new T.Vector3(x, y + feetAt(x, z), z).project(camera)
    return [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2, v.z]
  }
  // The person who offered a street mission may be standing between the crews.
  // Step aside along clear paving, then return to the same conversation spot.
  let currentBout = null, gathering = null
  // Room in the crowd (a street story's fight): { x, z, r }. Nobody vanishes: whoever would walk through goes round it, close
  // to the edge, and everybody up to twice as far out makes a little way, so that nobody jumps either.
  let roomy = null
  const aside = (x, z) => {
    const d = Math.hypot(x - roomy.x, z - roomy.z)
    if (d >= roomy.r * 2 || roomy.r < 0.05) return null
    const k = (roomy.r + d / 2) / Math.max(d, 0.05)
    return { x: roomy.x + (x - roomy.x) * k, z: roomy.z + (z - roomy.z) * k }
  }
  // Where someone belongs: their place in world.js, or (M3) someone of a region with none there, where they were put.
  const home = (id, a) => (sites[id] && inWorld(sites[id]) ? sites[id] : (a.home ??= { x: a.g.position.x, z: a.g.position.z }))
  function clearStreet(fight, p) {
    currentBout = fight
    for (const [id, a] of Object.entries(actors)) {
      const s = home(id, a)
      a.stand = s
      if (!fight) continue
      const clearance = (q) => Math.min(...[p, ...fight.foes].map((e) => Math.hypot(q.x - e.x, q.z - e.z)))
      if (clearance(s) > 4) continue
      for (const [x, z] of [
        [0, -1],
        [1, 0],
        [-1, 0],
        [0, 1],
      ]) {
        for (let i = 1; i <= 4; i++) {
          const q = { x: s.x + i * x, z: s.z + i * z }
          if (!walkable(q.x, q.z)) break
          if (clearance(q) > clearance(a.stand)) a.stand = q
        }
      }
    }
  }
  let finishFrame = null
  // M1 (F4): a talk indoors frames Lucius and the person he talks to (a two-shot):
  // the boom swings off the line between them, towards the room's open side, looks at the
  // midpoint from a little higher, and stays short enough to keep the eye in the room.
  // Cleared when Lucius moves or leaves the room.
  let talkShot = null, parlour = null // parlour: a story's talk under a roof, and the view he had before
