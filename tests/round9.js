import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { fresh, saveKey } from '../src/game/game.js'
import { venues, sites, turf } from '../src/city/world.js'
import { equip } from '../src/player/kit.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const browser = await webkit.launch()
const out = process.env.OUT || 'screenshots/round9'
await mkdir(out, { recursive: true })
const page = await browser.newPage({
  ...devices['iPhone 13'],
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
})
const errors = []
page.on('pageerror', (e) => {
  console.error(e)
  errors.push(e.message)
})
page.on('console', (m) => {
  if (m.type() === 'error') console.error(m.text().slice(0, 300))
})
page.setDefaultTimeout(12000)
const shot = async (name, ms = 360) => {
  await page.waitForTimeout(ms)
  console.log(name, await page.locator('#district').textContent())
  const png = await page.screenshot({ path: out + '/' + name + '.png' })
  if (name === 'arena-up') {
    // Check the rendered phone crop, excluding the map and the action bar.
    const coverage = await page.evaluate(async (uri) => {
      const image = new Image()
      image.src = 'data:image/png;base64,' + uri
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = 100
      canvas.height = 200
      const ctx = canvas.getContext('2d')
      ctx.drawImage(image, 0, 0, 100, 200)
      const pixels = ctx.getImageData(0, 0, 100, 200).data
      let sky = 0,
        rim = 0,
        stands = 0
      for (let y = 35; y < 155; y++)
        for (let x = 0; x < 100; x++) {
          const i = (y * 100 + x) * 4
          const r = pixels[i],
            g = pixels[i + 1],
            b = pixels[i + 2]
          if (b > 190 && g > 186 && b > r + 25) sky++
          if (r > 92 && r > 1.23 * g && r > 1.34 * b) {
            if (y > 118) stands++
            else rim++
          }
        }
      return { sky, rim, stands }
    }, png.toString('base64'))
    console.log('Arena crop', coverage)
    assert.ok(
      coverage.sky > 1500 && coverage.rim > 1500 && coverage.stands > 820,
      'Sky, velarium and seating should share the frame',
    )
  }
}
const drag = async (dx, dy) => {
  const x = dx > 0 ? 45 : 345,
    y = dy < 0 ? 595 : 238
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + dx, y + dy, { steps: 5 })
  await page.mouse.up()
}
let slot = 0
const load = async ({ x, z }, items = [], overrides = {}) => {
  const s = { ...fresh(), x, z, tips: 15, motion: 'on', ...overrides }
  for (const k of items) {
    s.kit.owned.push(k)
    assert.ok(equip(s.kit, k), k)
  }
  console.log('Starting at', x, z, items)
  await start(s)
}
async function start(s) {
  slot++
  await page.addInitScript(
    ([k, s, i]) => {
      if (location.search === '?slot=' + i) localStorage.setItem(k, JSON.stringify(s))
    },
    [saveKey, s, slot],
  )
  await page.goto('http://127.0.0.1:' + server.address().port + '/?slot=' + slot)
  await page.tap('#seasoned, body:not(:has(#seasoned)) #begin')
  await page.waitForTimeout(300)
}
// Test-only taps into the renderer. The production bundle has no debug controls.
// Sweeps invoke the normal camera path up to (but excluding) the GPU draw.
// Fight captures pause on a rendered pose, without setting actor transforms.
await page.route('**/view.js', async (r) => {
  const response = await r.fetch()
  const body = (await response.text())
    .replace('const onDais =', 'if (window.sweep) return; const onDais =')
    .replace(
      'stage: street.stage,',
      `pose(){return {heroVisible:hero.g.visible,arc:hero.weapon?.arc?.visible,airborne:hero.missile?.visible,
       gap:hero.g.position.distanceTo(locals[1].g.position),
       posts:cut.filter(o=>o.k==='bollard'&&o.mesh.material.opacity<.1).length}},
      framing(){return {yaw,pitch,leak:cut.some(o=>o.door&&!o.plan&&room?.x===o.x&&room?.z===o.z&&o.g.children.some(m=>m!==o.mesh&&m.visible))}},
      outfit(){return {model:hero.g,kit:state.kit,gold:state.gold}},sample(p,yawIn,pitchIn,zoomIn){
      window.sweep=true
      initial=true
      yaw=yawIn
      pitch=pitchIn
      zoom=zoomIn
      state.bath.inside=Math.abs(p.x-85)<12.6 && p.z<=40 && p.z>=10
      render(p,[],null,null,0,.016,null,null)
      return {camera,rig,room}
    },stage: street.stage,`,
    )
    .replace(
      'renderer.render(scene, camera)',
      `
    renderer.render(scene,camera)
    if(window.wanted==='stride' && path.length && hero.speed>window.when && Math.abs(Math.sin(hero.phase))>.76 && Math.max(hero.joints[1].rotation.x,hero.joints[3].rotation.x)>.21)window.frozen=true
    if(window.wanted && ((window.wanted==='down' && locals.some(a=>a.g.visible&&a.down>.92))||
      (hero.action===window.wanted && hero.elapsed>=window.when))) window.frozen=true`,
    )
  await r.fulfill({ response, body })
})
await page.route('**/main.js', async (r) => {
  const response = await r.fetch()
  const body = (await response.text())
    .replace('view = await inTurns(createView(canvas, s))', 'view = window.viewer = await inTurns(createView(canvas, s))')
    .replace('function loop(t) {', 'function loop(t){ if(window.frozen){requestAnimationFrame(loop);return}')
  await r.fulfill({ response, body })
})
// Catch gear silently inheriting the default mesh. Hold the headgear constant
// for other slots so the character's random curls cannot affect the result.
async function checkRigs() {
  const results = await page.evaluate(async () => {
    const { person, fighter } = await import('./art.js')
    const { equipment, slots } = await import('./kit.js')
    const { animate, strikePose, turn } = await import('./animation.js')
    const actions = new Set()
    let pieces = 0,
      frames = 0
    for (const slot of Object.keys(slots)) {
      const seen = new Map()
      for (const id of ['', ...Object.keys(equipment).filter((k) => equipment[k].slot === slot)]) {
        const a = person('hero', false, { head: 'galea', [slot]: id })
        let hash = 0
        a.g.traverse((m) => {
          if (!m.isMesh) return
          for (const name of ['position', 'color']) {
            const v = m.geometry.attributes[name].array
            if (slot === 'head' && !id && name === 'position') continue
            for (const value of v) hash = Math.imul(hash ^ Math.round(value * 1e4), 16777619)
          }
        })
        if (seen.has(hash)) throw Error('Same appearance for ' + id + ' and ' + seen.get(hash))
        seen.set(hash, id)
        if (id) pieces++
      }
    }
    for (const weapon of ['linen', 'gladius', 'pugio', 'sling', 'pilum', 'hasta', 'trident']) {
      const a = person('hero', false, { weapon, shield: 'scutum' })
      const b = fighter('clodian')
      b.g.position.set(1, 0, 0)
      let airborne = false
      for (let step = 0; step < 4; step++) {
        if (step < 3) strikePose(a, b, step, false)
        else strikePose(b, a, 4, true)
        actions.add(a.action)
        let fell = false
        for (let j = 0; j < 105; j++) {
          animate(a, j / 60, 1 / 60, false, false, true)
          a.g.updateMatrixWorld(true)
          a.g.traverse((m) => {
            if (!m.matrixWorld.elements.every(Number.isFinite)) throw Error('Nonfinite transform ' + weapon)
          })
          airborne ||= !!a.missile?.visible
          fell ||= a.down > 0.95
          frames++
        }
        if (step === 3 && (!fell || a.down > 0.01)) throw Error('Incomplete fall and recovery')
      }
      if (['sling', 'pilum'].includes(weapon) && !airborne) throw Error('No projectile ' + weapon)
    }
    const T = await import('three')
    const point = new T.Vector3(),
      relative = new T.Matrix4(),
      inverse = new T.Matrix4()
    let strides = 0
    // Test in the animated chest frame, including the length between the
    // ends of a long shaft. A clear butt and tip alone can straddle the face.
    function clearance(a, mesh, name, pole = false) {
      if (!mesh?.visible) return
      relative.multiplyMatrices(inverse, mesh.matrixWorld)
      function check() {
        const { x, y, z } = point.applyMatrix4(relative)
        const r = y > 1.5 && y < 2.44 ? 0.5 : y > 0.57 && y <= 1.5 ? 0.422 : 0
        if (x * x + z * z < r * r) throw Error([name, a.held, a.action, a.elapsed, x, y, z].join(' '))
      }
      if (pole) {
        for (let i = -9; i <= 21; i++) {
          point.set(0, 0, i / 10)
          check()
        }
      }
      const v = mesh.geometry.attributes.position
      for (let i = 0; i < v.count; i++) {
        point.fromBufferAttribute(v, i)
        check()
      }
    }
    for (const weapon of ['gladius', 'pilum', 'hasta']) {
      const a = person('hero', false, { head: 'galea', armour: 'mail', weapon, shield: 'scutum' })
      const sheath = a.body.getObjectByName('scabbard')
      if (weapon === 'gladius' && !sheath) throw Error('Missing scabbard')
      const b = fighter('clodian')
      for (let i = 0; i < 240; i++) {
        if (i < 120) a.g.position.z += (i < 60 ? 4 : 9) / 60
        if (i === 150) {
          b.g.position.set(0, 0, a.g.position.z + 3)
          strikePose(a, b, 2, false)
        }
        animate(a, i / 60, 1 / 60, i < 120, false, i >= 150)
        a.g.updateMatrixWorld(true)
        inverse.copy(a.body.matrixWorld).invert()
        clearance(a, a.weapon, 'weapon', weapon !== 'gladius')
        clearance(a, a.missile, 'release', true)
        clearance(a, sheath, 'sheath')
        clearance(a, a.buckler, 'shield')
        strides++
      }
    }
    const runner = person('hero', false, { cape: 'sagum' })
    const ranges = [[], [], [], []]
    for (let i = 0; i < 120; i++) {
      runner.g.position.z += (i < 60 ? 4 : 9) / 60
      turn(runner, i < 60 ? 0 : 1.25, 1 / 60)
      animate(runner, i / 60, 1 / 60, true)
      ;[
        runner.joints[0].rotation.x,
        runner.joints[1].rotation.x,
        runner.mantle.rotation.z,
        runner.head.rotation.y,
      ].forEach((angle, index) => ranges[index].push(angle))
    }
    const swing = ranges.map((v) => Math.max(...v) - Math.min(...v))
    if (swing.some((v, i) => !(v > [0.68, 1, 0.28, 0.29][i]))) throw Error('Stride articulation ' + swing)
    return { pieces, frames, strides, swing, actions: [...actions].filter(Boolean).sort() }
  })
  console.log('Equipment and animation', results)
  assert.deepEqual(results.actions, ['bash', 'pilum', 'punch', 'slash', 'sling', 'thrust'])
}

async function audit() {
  const report = await page.evaluate(async () => {
    const T = await import('three')
    const { shops, venues, sites, walkable } = await import('./world.js')
    const { elevation } = await import('./geography.js')
    const ray = new T.Raycaster(),
      mat = new T.MeshBasicMaterial({ side: T.DoubleSide })
    const pts = new T.Vector3(),
      dir = new T.Vector3(),
      up = new T.Vector3(0.001, 1, 0.00023).normalize()
    let count = 0,
      visits = 0
    const errors = []
    const { arrival, roomAt } = await import('./camera.js')
    const structures = [...Object.entries(venues), ...shops.map((s, i) => ['shop' + i, s])]
    for (const [id, center] of structures) {
      const meshes = new Map()
      const y = sites[id]?.yaw || 0
      const [bearing, tilt, range] = arrival(roomAt(center))
      const poses = [
        [bearing - y, tilt, center, range],
        [bearing - y, tilt - 1.04, center, range],
        [0.14, 0.275],
        [2.15, 0.75],
        [-1.2, -1.05],
      ]
      if (!center.sign) poses.push([Math.PI, 0.24], [0, 1.22], [1.5, -0.16])
      if (id === 'baths')
        for (const z of [35, 28, 21, 14])
          for (const yaw of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2])
            poses.push([yaw, 0.23, { x: 85, z }], [yaw, -1.22, { x: 85, z }])
      if (id === 'colosseum') {
        // Include the earlier save location and an orbit from just inside the sand rail.
        for (const q of [
          { x: 273, z: 111 },
          { x: 276, z: 99 },
          { x: 299, z: 105 },
        ])
          for (let i = 0; i < 16; i++) poses.push([(i * Math.PI) / 8, 0.275, q], [(i * Math.PI) / 8, -0.3, q])
      }
      // Back up to a side wall and the doorway, including the arena tunnel.
      if (center.sign) {
        poses.push([Math.PI / 2, 0.28, { x: center.x + Math.floor(center.w / 2) - 1, z: center.z }])
        poses.push([0, 1.05, { x: center.x, z: center.z + Math.floor(center.d / 2) - 1 }])
      } else {
        const { objects } = await import('./world.js')
        const o = objects.find((o) => o.kind === id)
        for (const [a, b, angle] of [
          [0, 1, 0],
          [1, 0, Math.PI / 2],
          [0, -1, Math.PI],
        ]) {
          for (let d = Math.floor((a ? o.width : o.depth) / 2) - 1; d > 0; d--) {
            const x = Math.round(o.x + d * (a * Math.cos(y) + b * Math.sin(y)))
            const z = Math.round(o.z + d * (b * Math.cos(y) - a * Math.sin(y)))
            if (walkable(x, z)) {
              poses.push([angle, 0.2, { x, z }])
              break
            }
          }
        }
      }
      for (const [yaw, pitch, q = center, zoom = 23] of poses) {
        const { camera, rig, room } = window.viewer.sample(q, yaw + y, pitch, zoom)
        const eye = camera.position
        count++
        if (!room || (center.sign ? room !== center : room.kind !== id)) errors.push([id, 'room', room?.kind])
        if (
          !walkable(q.x, q.z) ||
          eye.y < elevation(eye.x, eye.z) + 0.2 ||
          (eye.y - elevation(eye.x, eye.z) <= 2.35 && !walkable(Math.round(eye.x), Math.round(eye.z)))
        )
          errors.push([id, 'floor'])
        // Independent Three.js raycaster over terrain-displaced world triangles.
        // A ray escaping a solid crosses more outward than inward faces.
        for (const o of rig.buildings) {
          if (Math.abs(q.x - o.x) > o.w / 2 + 22 || Math.abs(q.z - o.z) > o.d / 2 + 22) continue
          if (!meshes.has(o)) {
            const a = o.mesh.geometry.attributes.position
            const v = new T.BufferAttribute(new Float32Array(a.count * 3), 3)
            o.mesh.updateWorldMatrix(true, false)
            for (let i = 0; i < a.count; i++) {
              pts.fromBufferAttribute(a, i).applyMatrix4(o.mesh.matrixWorld)
              v.setXYZ(i, pts.x, pts.y + elevation(pts.x, pts.z), pts.z)
            }
            const g = new T.BufferGeometry()
            g.setAttribute('position', v)
            g.setIndex(o.mesh.geometry.index) // (the city's meshes share corners)
            meshes.set(o, new T.Mesh(g, mat))
          }
          const mesh = meshes.get(o)
          const clipped = (h) => o.mesh.material.clippingPlanes?.every((p) => p.distanceToPoint(h.point) < 0)
          ray.set(eye, up)
          ray.far = Infinity
          const crosses = ray.intersectObject(mesh, false)
          let winding = 0
          for (const h of crosses) winding += Math.sign(h.face.normal.dot(up))
          if (winding > 0) errors.push([id, yaw, pitch, 'inside', o.k, winding, eye.toArray()])
          for (const height of [1.45, 2.1]) {
            pts.set(q.x, elevation(q.x, q.z) + height, q.z)
            ray.set(eye, dir.subVectors(pts, eye).normalize())
            ray.far = eye.distanceTo(pts) - 0.02
            const opaque = ray.intersectObject(mesh, false).find((h) => !clipped(h))
            if (opaque) errors.push([id, yaw, pitch, 'blocked', o.k, height, opaque.distance])
          }
        }
      }
      visits++
    }
    window.sweep = false
    return { visits, count, bad: errors.length, errors: errors.slice(0, 16) }
  })
  console.log('Camera inspection', JSON.stringify(report))
  assert.equal(report.bad, 0)
}
// Spread two fingers apart on the street. Playwright WebKit exposes a
// single-touch tap, so dispatch the overlapping pointer pair on the canvas.
async function pinch(distance) {
  await page.evaluate((distance) => {
    const canvas = document.querySelector('#world')
    const old = canvas.setPointerCapture
    canvas.setPointerCapture = () => {}
    const send = (type, id, x) =>
      canvas.dispatchEvent(
        new PointerEvent(type, { pointerType: 'touch', pointerId: id, clientX: x, clientY: 472 }),
      )
    const gap = (310 * distance) / 25
    send('pointerdown', 1, 40)
    send('pointerdown', 2, 40 + gap)
    send('pointermove', 2, 350)
    send('pointerup', 2, 350)
    send('pointerup', 1, 40)
    canvas.setPointerCapture = old
  }, distance)
  await page.waitForTimeout(280)
}
// Fixture generated with fresh() and equip() in an archive of ceac67b.
// Inject the original record unchanged, before the current restore() runs.
async function tour() {
  const legacy = JSON.parse(await readFile(new URL('./fixtures/ceac67b.json', import.meta.url), 'utf8'))
  assert.ok(!('masonry' in legacy))
  await start(legacy)
  const worn = await page.evaluate(async (expected) => {
    const { person } = await import('./art.js')
    function digest(root) {
      let hash = 0
      root.traverseVisible((m) => {
        if (!m.isMesh) return
        for (const id of ['position', 'color'])
          for (const v of m.geometry.attributes[id].array)
            hash = Math.imul(hash ^ Math.round(v * 10000), 16777619)
      })
      return hash
    }
    const { model, kit, gold } = window.viewer.outfit()
    const actual = digest(model)
    if (actual !== digest(person('hero', false, expected).g))
      throw Error('Restored mesh differs from the fully dressed model')
    for (const slot of ['head', 'weapon', 'shield', 'armour', 'legs', 'cape']) {
      if (actual === digest(person('hero', false, { ...expected, [slot]: '' }).g))
        throw Error('Invisible ' + slot)
    }
    return { kit, gold }
  }, legacy.kit)
  assert.deepEqual(worn, { kit: legacy.kit, gold: legacy.gold })
  await pinch(7)
  await shot('gear-ceac67b')
  for (const id of ['colosseum', 'pantheon', 'diocletian', 'curia', 'aemilia', 'caracalla', 'saturn']) {
    await page.tap('#expand')
    await page.tap('#mapHandle')
    await page.tap('[data-act="go ' + id + '"]')
    await page.waitForSelector('body:not(.moving) #radar', { timeout: 240000 })
    await page.waitForFunction(
      ([key, pos]) => {
        const s = JSON.parse(localStorage.getItem(key))
        return s.x === pos.x && s.z === pos.z
      },
      [saveKey, venues[id]],
    )
    const name =
      {
        colosseum: 'arena-level',
        pantheon: 'interior-rotunda',
        diocletian: 'interior-tepidarium',
        saturn: 'interior-temple',
      }[id] || 'interior-' + id
    await page.waitForFunction(
      () =>
        getComputedStyle(document.querySelector('#notice')).opacity === '0' &&
        document.querySelector('#stamp').hidden,
    )
    await shot(name)
    const before = await page.evaluate(() => window.viewer.framing())
    assert.equal(before.leak, false, id + ' exterior visible on arrival')
    await drag(0, -260)
    await shot(
      {
        colosseum: 'arena-up',
        pantheon: 'interior-pantheon',
        aemilia: 'interior-basilica',
        caracalla: 'interior-baths',
      }[id] || name + '-up',
    )
    const up = await page.evaluate(() => window.viewer.framing())
    if (id === 'colosseum') assert.equal((await page.evaluate(() => window.viewer.pose())).heroVisible, false)
    assert.ok(up.pitch < before.pitch - 0.99 && !up.leak, id + ' upward view')
    await drag(0, 260)
    await page.waitForTimeout(125)
    if (id === 'colosseum') assert.equal((await page.evaluate(() => window.viewer.pose())).heroVisible, true)
    const back = await page.evaluate(() => window.viewer.framing())
    assert.ok(Math.abs(back.pitch - before.pitch) < 0.001 && back.yaw === before.yaw, id + ' drag back')
  }
}
async function capture() {
  // Stand by the river at the salt quay. Zoom in and turn to the sword side.
  for (const [name, items] of [
    ['gladius', ['gladius', 'scutum']],
    ['pilum', ['pilum']],
    ['hasta', ['hasta']],
    ['sling', ['sling']],
    ['armour', ['galea', 'cingulum', 'mail', 'greaves', 'boots', 'guards', 'gladius', 'scutum', 'signet']],
  ]) {
    await load({ x: -160, z: 86 }, items)
    await pinch(6.8)
    await drag(name === 'gladius' ? 25 : -27, -25)
    await shot('gear-' + name)
  }
  // Head inland from the quay. Freeze during swing phase at both paces.
  for (const running of [false, true]) {
    await load({ x: -160, z: 86 }, ['sagum', 'boots'], { running })
    await pinch(11)
    await drag(-80, 16)
    await page.waitForTimeout(320)
    await page.evaluate(
      (speed) => {
        window.wanted = 'stride'
        window.when = speed
      },
      running ? 6.8 : 3.1,
    )
    await page.touchscreen.tap(350, 594)
    await page.waitForFunction(() => window.frozen)
    await shot(running ? 'anim-run' : 'anim-walk', 30)
  }
  // Approach the second pickpocket at the salt quay from the west. Tap his
  // label to fight. Pause the frame clock when the requested action arrives.
  const e = turf[1]
  for (const [item, action, when, gap] of [
    ['gladius', 'thrust', 0.24, 1],
    ['pilum', 'pilum', 0.195, 3],
    ['sling', 'sling', 0.216, 3],
  ]) {
    const xp = fresh().xp
    xp.Brawling = 9800
    await load({ x: e.x - gap, z: e.z + (gap === 1 ? 1 : 0) }, [item, ...(gap === 1 ? ['scutum'] : [])], {
      xp,
      motion: 'off',
      bag: { glandes: 10 },
    })
    await pinch(gap === 1 ? 14.3 : 17.8)
    await drag(
      gap === 1 ? -143 : item === 'pilum' ? -24 : 81,
      item === 'gladius' ? -24 : item === 'pilum' ? -60 : -50,
    )
    await page.waitForTimeout(350)
    const box = await page.locator('#turf>div:nth-child(2)').boundingBox()
    assert.ok(box, 'Target on screen')
    await page.evaluate(([wanted, when]) => Object.assign(window, { wanted, when }) && true, [action, when])
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height - 14)
    await page.waitForFunction(() => window.frozen)
    await shot('anim-' + action, 30)
    const pose = await page.evaluate(() => window.viewer.pose())
    if (gap === 1) {
      assert.ok(pose.gap > 2, 'shield and torso clearance')
      assert.ok(pose.posts, 'the foreground mooring post should fade')
    }
    if (item === 'sling') assert.ok(pose.arc && !pose.airborne, 'wind-up before release')
    if (item === 'pilum' || item === 'sling') {
      await page.evaluate(() => {
        window.when = window.wanted === 'sling' ? 0.41 : 0.37
        window.frozen = false
      })
      await page.waitForFunction(() => window.frozen)
      const released = await page.evaluate(() => window.viewer.pose())
      assert.ok(released.airborne && !released.arc, 'flight after release')
      await shot(item === 'sling' ? 'anim-sling-release' : 'anim-release', 30)
    }
    if (gap === 1) {
      await page.evaluate(() => {
        window.wanted = 'down'
        window.frozen = false
      })
      await page.waitForFunction(() => window.frozen, null, { timeout: 32000 })
      await shot('anim-knockdown', 30)
    }
  }
}
try {
  if (!process.env.AUDIT) await tour()
  if (!process.env.AUDIT && !process.env.TOUR) await capture()
  if (!process.env.TOUR) {
    await load(sites.colosseum)
    await checkRigs()
    await audit()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.close()
}
