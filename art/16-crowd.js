// Residents share articulated models. Each visible limb goes into a single
// instanced draw for its costume rather than one draw per pedestrian.
const LANES = 5483 // people's lanes on map 1, up to here (tests/people.test.js counts them)
const BUSY = [[0, 0, 200], [150, -80, 130], [-110, 140, 110], [-150, 80, 90], [-450, 600, 130]] // Forum, Subura, Cattle market, quay, Emporium, in map 1's metres
let counted = 0
export const laneCount = () => counted
export function thinned(outer, over) {
  const quiet = outer.filter(([x, z]) => !BUSY.some(([a, b, r]) => Math.hypot(plain(x) - a, plain(z) - b) < r) && !nearStair(x, z, 45)) // (nor by the hills' stairs)
  const n = Math.max(0, Math.min(over, quiet.length))
  return Array.from({ length: n }, (_, i) => quiet[Math.floor((i * quiet.length) / n)])
}
const CULL_TODAY = false // on the first map, are walkers outside the picture left out as well?
function* streetLife(scene, lanes) {
  const crowd0 = answers('street'), street = (x, z) => crowd0.next(() => crowdGround(x, z)) === 1 // (while loading: written.js; what comes after the last written answer is worked out)
  const carts = [],
    dogs = [],
    smoke = [],
    birds = [],
    calls = []
  const outer = []
  for (let a = bounds[0] + 2; a < bounds[1] - 4; a += 31)
    for (let b = bounds[2] + 3; b < bounds[3] - 6; b += 31) {
      if (b === bounds[2] + 3) yield
      if (Math.abs(plain(a)) < 130 && Math.abs(plain(b)) < 194) continue
      if (walkable(a, b) && Array.from({ length: 10 }, (_, i) => street(a + i, b)).every(Boolean))
        outer.push([a, b, a + 9, b])
    }
  yield
  lanes.push(...outer)
  for (let a = metre(-116); a < metre(118); a += 12)
    for (let b = metre(-155); b < metre(204); b += 12) {
      if (b === metre(-155)) yield
      for (let n = 0; n < 14; n++) {
        const x = a + Math.floor(rand() * 12),
          z = b + Math.floor(rand() * 12),
          dx = n % 2,
          dz = 1 - dx
        if (!street(x, z)) continue
        let lo = 0,
          hi = 0
        while (lo > -10 && street(x + (lo - 1) * dx, z + (lo - 1) * dz)) lo--
        while (hi < 10 && street(x + (hi + 1) * dx, z + (hi + 1) * dz)) hi++
        if (hi - lo < 6) continue
        const lane = [x + lo * dx, z + lo * dz, x + hi * dx, z + hi * dz]
        lanes.push(lane)
        if (
          hi - lo >= 16 &&
          rand() < 0.13 &&
          Array.from({ length: hi - lo + 1 }, (_, j) => j + lo).every((i) =>
            [-1, 1].every((s) => street(x + i * dx + s * dz, z + i * dz + s * dx)),
          )
        ) {
          if (!(PLAN && Math.hypot(x, z) < 60)) carts.push(lane) // (none in the bigger city's Forum, where a new player starts)
        } else if (rand() < 0.14) dogs.push(lane)
        break
      }
    }
  // On a bigger map as many people as on map 1, not more: the busy quarters keep one lane every 31 m, the rest thin out.
  if (SCALE !== 1) {
    const gone = new Set(thinned(outer, lanes.length - LANES))
    lanes.splice(0, lanes.length, ...lanes.filter((q) => !gone.has(q)))
  }
  counted = lanes.length
  const voices = {
    bread: 'Bread from the oven!',
    fish: 'Tiber fish! Two left!',
    herbs: 'Mint for the road!',
    olives: 'Olives from the hills!',
  }
  yield
  for (const q of objects) {
    const { x, z, shop } = q
    if (q.style || q.draw || q.kind === 'porticus') {
      const j = z + Math.ceil(q.depth / 2) + 3
      for (let i = -4; i <= 4; i++) {
        const u = x + i * 2,
          v = j + ((i * i) % 5)
        if (Array.from({ length: 11 }, (_, k) => street(u + k - 5, v)).every(Boolean))
          lanes.push([u - 5, v, u + 5, v])
      }
    }
    if (shop?.item || shop?.name === 'Tavern') {
      calls.push({ x, z: z + shop.d / 2 + 1, text: voices[shop.item] || 'Stew by the bowl!' })
      const end = z + Math.floor(shop.d / 2) + 3
      if (walkable(x, end)) lanes.push([x, z, x, end])
      if (Math.abs(plain(x)) > 125 || Math.abs(plain(z)) > 200) {
        for (let j = 0; j < 4; j++) {
          const a = x + j - 2,
            b = end + j
          if (Array.from({ length: 10 }, (_, i) => street(a + i, b)).every(Boolean)) {
            const lane = [a, b, a + 9, b]
            lanes.push(lane)
            if (j === 0 && rand() < 0.18) dogs.push(lane)
            else if (j === 1 && rand() < 0.11 && !(PLAN && Math.hypot(a, b) < 60)) carts.push(lane)
          }
        }
      }
      if (!shop.item || shop.item === 'bread') smoke.push([x, 14, z])
    }
    if (q.kind === 'stall') {
      const vendor = streetOn() ? keeper('stall', false, stallsSet++, 'vendor') : local('vendor')
      const sells = kitOf({ id: 'stall' }) && stallAt(x, z)
      vendor.g.position.set(x + (sells ? KEEPER[0] : 0.83), 0.067, z + (sells ? KEEPER[1] : 1.69))
      vendor.g.rotation.y = sells ? 0 : -0.54
      scene.add(vendor.g)
      workers.push({ a: vendor, x, z, job: 'vendor' })
      calls.push({
        x,
        z: z + 1.45,
        text: sells ? sells[3] : ['Fresh figs!', 'Sweet dates!', 'Try the pears!'][calls.length % 3],
      })
    }
    if (['oven', 'kiln', 'still', 'forge'].includes(q.kind)) smoke.push([x, 3.1, z]) // M2: the forge smokes
  }
  yield
  // Each walk ends with an independent decision, biased towards side streets and home.
  const routes = lanes.map(([x, z, X, Z]) => ({
    x,
    z,
    X,
    Z,
    homeX: x,
    homeZ: z,
    angle: Math.atan2(X - x, Z - z),
    walk: Math.hypot(X - x, Z - z) / (1.15 + rand() * 1.38),
    height: 0.78 + rand() * 0.18,
    phase: rand() * 6,
    progress: rand(),
  }))
  function wander(q, dt) {
    q.progress += dt / q.walk
    const f = Math.min(1, q.progress)
    q.px = q.x + (q.X - q.x) * f
    q.pz = q.z + (q.Z - q.z) * f
    q.speed = Math.min(1, Math.min(f, 1 - f) * q.walk * 4)
    q.yaw ??= q.angle
    q.yaw += Math.atan2(Math.sin(q.angle - q.yaw), Math.cos(q.angle - q.yaw)) * Math.min(1, dt * 6)
    if (f < 1) return
    if (q.rest === undefined) q.rest = 0.28 + Math.random() ** 2 * 6
    q.rest -= dt
    if (q.rest > 0) return
    q.rest = undefined
    const options = []
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      let n = 0,
        limit = 4 + Math.floor(Math.random() * 15)
      while (n < limit) {
        const x = q.X + dx * (n + 1),
          z = q.Z + dz * (n + 1)
        if (!crowdGround(x, z) || (q.cart && (!crowdGround(x + dz, z + dx) || !crowdGround(x - dz, z - dx)))) break
        n++
      }
      if (n) {
        const x = q.X + n * dx,
          z = q.Z + n * dz
        const score =
          Math.random() * 15 +
          n * 0.4 -
          0.27 * Math.hypot(x - q.homeX, z - q.homeZ) -
          ((q.X - q.x) * dx + (q.Z - q.z) * dz < 0 ? 12 : 0)
        options.push({ x, z, score })
      }
    }
    const best = options.sort((a, b) => b.score - a.score)[0] || { x: q.x, z: q.z }
    q.x = q.X
    q.z = q.Z
    q.X = best.x
    q.Z = best.z
    q.angle = Math.atan2(q.X - q.x, q.Z - q.z)
    q.walk = Math.max(0.5, Math.hypot(q.X - q.x, q.Z - q.z) / (1 + Math.random() * 1.53))
    q.progress = 0
  }
  function instances(m, n) {
    const inst = new T.InstancedMesh(m.geometry, m.material, n)
    inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
    inst.frustumCulled = false
    inst.receiveShadow = m.receiveShadow
    scene.add(inst)
    return inst
  }
  // The market stalls between the houses (yards.js) have their keepers too: drawn with the crowd's own figures, so they add no mesh.
  const STALLS = ['stall0', 'stall1', 'stall2', 'stall3']
  const SELLERS = 8, selling = !PLAN ? [] : yards.filter((y) => y.kind === 'stall').map((y) => {
    const n = Math.abs(Math.round(y.x * 7 + y.z * 13)), v = -0.32 // (between his board and the shelf; nobody with a tray or a bun, and all a little short, or their heads go through the awning)
    return { x: y.x + v * Math.sin(y.yaw), z: y.z + v * Math.cos(y.yaw), yaw: y.yaw, who: [5, 0, 6][n % 3], phase: n % 7 }
  })
  selling.forEach((q, j) => (q.cast = j % 12))
  const FULL = 26 // metres: a passer-by with every fold and curl, and beyond it with fewer
  const lively = streetOn() && passersBy(scene, { defines: rigid.defines, lift: peopleLift })
  if (lively) { // (as many chances as eight plain figures took)
    for (let i = 0; i < 8 * 14 + 2; i++) rand()
    routes.forEach((q, j) => (q.who = lively.sequence[j % lively.sequence.length]))
  }
  const crowd = lively ? [{ a: { g: stand(new T.Group()) }, lively, pieces: [], batchList: [...routes], sellers: selling }] : ['citizen', 'vendor', 'runner', 'porter', 'nia', 'fuller', 'veteran', 'eques'].map(
    (id, i) => {
      const a = person(id),
        pieces = [],
        batchList = routes.filter((_, j) => j % 8 === i),
        sellers = selling.filter((q) => q.who === i)
      a.g.traverse((m) => {
        if (m.isMesh) pieces.push([m, instances(m, Math.min(380, batchList.length) + Math.min(SELLERS, sellers.length))])
      })
      return { a, pieces, batchList, sellers }
    },
  )
  yield
  const pool = PLAN && poolSize() ? yield* poolSteps({ viae: paved, open: street, squares: strolls(walkable), gates: [...gateSites, ...shrines.filter((m) => /^Porta /.test(m.name) && !m.gone)], size: poolSize() }) : null
  if (pool) crowd0.end()
  let around = 0 // the crowd's own, near him, when last drawn
  if (pool && lively) pool.list.forEach((q, j) => (q.who = lively.sequence[(j * 1 + 57) % lively.sequence.length], crowd[0].batchList.unshift(q)))
  else if (pool) pool.list.forEach((q, j) => crowd[j % 8].batchList.unshift(q)) // (first, or the 380 of a kind might be full)
  const contact = spot(new T.Group(), 0, 0, 1, 1)
  const shadows = instances(contact, 3040)
  const animals = [],
    beasts = new Map() // a kind and coat -> what is drawn: [the piece of an animal, all of them at once, which of its pieces]
  // Street dogs travel alone. Pack asses pull the grain carts.
  for (const [kind, rows] of [
    [0, [[1, 6, 8, 6], ...dogs]],
    [1, carts],
  ]) {
    for (const [x, z, X, Z] of rows) {
      yield
      const g = new T.Group(),
        coat = kind ? 0x956950 : pick([0xb36936, ivory, 0x59392d])
      const feet = [],
        wheels = []
      const pale = kind ? 0xc6ac89 : coat === ivory ? 0xe2cfae : 0xd8b48a
      if (kind) { // a pack ass before its cart
        loft([[0.98, -0.82, 0.12, 0.14], [0.95, -0.72, 0.25, 0.28], [0.91, -0.25, 0.31, 0.33], [0.92, 0.25, 0.3, 0.34], [0.98, 0.52, 0.23, 0.3], [1.16, 0.68, 0.15, 0.24, 0.7], [1.4, 0.76, 0.12, 0.17, 0.9]], coat)
        loft([[1.58, 0.66, 0.08, 0.08], [1.58, 0.76, 0.13, 0.145, -0.3], [1.48, 0.93, 0.11, 0.12, -0.5], [1.36, 1.09, 0.09, 0.09, -0.5], [1.32, 1.16, 0.07, 0.065, -0.4]], [coat, coat, 0xa5876a, pale])
        for (const s of [-1, 1]) {
          cyl(s * 0.1, 1.85, 0.68, 0.055, 0.38, coat, 5, 0.3, -s * 0.26, 0, -0.16)
          box(s * 0.118, 1.6, 0.86, 0.025, 0.045, 0.06, dark)
          box(s * 0.31, 1.05, 0.1, 0.045, 0.3, 0.1, wood, s * 0.2)
        }
        for (let j = 0; j < 4; j++) box(0, 1.28 + j * 0.105, 0.47 + j * 0.055, 0.045, 0.15, 0.11, dark, 0, 0, 0.5)
        box(0, 1.27, 0.1, 0.44, 0.07, 0.42, wine)
        box(0, 1, 0.74, 0.44, 0.08, 0.05, dark)
        box(0, 0.76, -0.84, 0.05, 0.5, 0.05, coat, 0, 0, 0.3)
        box(0, 0.5, -0.92, 0.09, 0.18, 0.09, dark, 0, 0, 0.3)
      } else { // a street dog: lean, tail up, one ear down
        loft([[0.95, -0.72, 0.11, 0.13], [0.94, -0.62, 0.2, 0.22], [0.92, -0.2, 0.2, 0.21], [0.89, 0.25, 0.25, 0.29], [0.95, 0.52, 0.21, 0.26], [1.15, 0.66, 0.15, 0.2, 0.6], [1.33, 0.74, 0.14, 0.17, 0.7]], coat)
        loft([[1.47, 0.62, 0.12, 0.11], [1.47, 0.74, 0.2, 0.19], [1.44, 0.92, 0.17, 0.16], [1.36, 1.03, 0.095, 0.095], [1.33, 1.24, 0.075, 0.07], [1.34, 1.28, 0.04, 0.035]], [coat, coat, coat, pale, dark])
        tri([-0.17, 0.96, 0.62], [0.17, 0.96, 0.62], [0, 0.7, 0.5], pale)
        for (const s of [-1, 1]) {
          cyl(s * 0.13, 1.7, 0.7, 0.075, 0.24, coat, 4, 0.1, -s * 0.2)
          box(s * 0.13, 1.49, 0.93, 0.045, 0.05, 0.04, dark)
        }
        cyl(0, 1.13, -0.83, 0.06, 0.42, coat, 5, 0.75, 0, 0, -0.75)
        cyl(0, 1.39, -0.9, 0.05, 0.26, pale, 5, 0.3, 0, 0, 0.35)
      }
      if (kind) {
        for (let j = 0; j < 5; j++) box((j - 2) * 0.33, 0.87, -2.28, 0.315, 0.1, 1.86, j % 2 ? wood : 0x8a4a30)
        box(0, 0.62, -2.28, 1.8, 0.14, 0.14, wood)
        for (const s of [-1, 1]) {
          box(s * 0.5, 0.92, -0.62, 0.07, 0.07, 2.7, wood)
          for (const y of [1.02, 1.24]) box(s * 0.8, y, -2.28, 0.05, 0.13, 1.86, y > 1.1 ? 0xc98a2c : brick)
          for (const z of [-0.84, 0, 0.84]) box(s * 0.835, 1.12, -2.28 + z, 0.05, 0.48, 0.08, wood)
          box(0, 1.1, -2.28 + s * 0.9, 1.56, 0.32, 0.05, brick)
        }
        for (let j = -1; j <= 1; j++) for (const z of [-1.86, -2.66]) {
          cyl(j * 0.45, 1.15, z, 0.09, 0.46, j ? brick : 0xd08a5a, 7, 2)
          cyl(j * 0.45, 1.47, z, 0.18, 0.18, j ? brick : 0xd08a5a, 7, 0.4)
          cyl(j * 0.45, 1.63, z, 0.07, 0.15, j ? brick : 0xd08a5a, 7, 1.25)
        }
        for (const x of [-0.4, 0.35]) rock(x, 1.08, -2.27, 0.33, 0.18, 0.24, 0xd9c08d, 0, x)
      }
      batch(g)
      for (const side of [-1, 1]) {
        for (const end of [-1, 1]) {
          cyl(0, -0.2, 0, kind ? 0.075 : 0.07, 0.42, coat, 5, 1.5)
          cyl(0, -0.54, 0.01, kind ? 0.06 : 0.055, 0.34, coat, 5, 1.2)
          if (kind) box(0, -0.75, 0.01, 0.13, 0.09, 0.16, dark)
          else rock(0, -0.755, 0.035, 0.068, 0.05, 0.095, coat)
          feet.push(batch(g, side * 0.2, 0.81, end * 0.49))
        }
        if (kind) {
          wheel(0.58, 0.05, 8, 0.09, 0.11)
          wheels.push(batch(g, side * 0.92, 0.6, -2.28))
        }
      }
      g.scale.setScalar(kind ? 1 : 0.47)
      const look = kind + ' ' + coat
      if (!beasts.has(look)) beasts.set(look, { list: [], parts: [g.children[0], feet[0], wheels[0]].filter(Boolean) })
      else for (const m of g.children) m.geometry.dispose()
      const kin = beasts.get(look)
      kin.list.push(animals.length)
      animals.push({
        limbs: [[g.children[0]], feet, wheels],
        x,
        z,
        X,
        Z,
        g,
        feet,
        wheels,
        shade: kind ? [3, 3] : [1.3, 0.83],
        angle: Math.atan2(X - x, Z - z),
        homeX: x,
        homeZ: z,
        progress: rand(),
        cart: !!kind,
        walk: Math.hypot(X - x, Z - z) / (kind ? 1.31 : 2.4),
        rest: kind ? 3 : 1.6,
        phase: 0,
      })
    }
  }
