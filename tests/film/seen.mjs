// Is a head really to be seen? For storyrun.mjs: at every spoken line, and every second of a fight.
// Nothing here goes by the game's own boxes. The head is drawn again, as the game draws it, in a few small pictures nobody sees: once pale
// and once black. Where the two differ it shows; where they are the same something solid stands before it; and by how much less they differ
// than with him alone in the world, something see-through does. So whatever is drawn counts, with or without a box, in a group or not.
// The game knows nothing of it: three.js itself tells about its scene and its renderer (__THREE_DEVTOOLS__).

// Before the page's own scripts (page.addInitScript).
export function watch() {
  const made = [], drawn = { by: null }
  globalThis.__THREE_DEVTOOLS__ = new EventTarget()
  globalThis.__THREE_DEVTOOLS__.addEventListener('observe', ({ detail: r }) => {
    if (!r.isWebGLRenderer) return
    made.push(r)
    queueMicrotask(() => { // (its draw function is there once it is made)
      const draw = r.render
      r.render = function (scene, camera) {
        if (!drawn.busy && r.domElement.id === 'world' && !r.getRenderTarget()) Object.assign(drawn, { by: r, scene, camera })
        return draw.call(r, scene, camera)
      }
    })
  })

  const N = 64, HUD = ['#profile', '#health', '#radar', '#veil section', '#notice', '#trail', '#fieldEat', '#progress', '#log', '#stamp', '#ottoTag', '#labels > :first-child', '#labels > :nth-child(2)', '#labels > :nth-child(3)'], BARS = ['#profile', '#health', '#radar']
  const twins = new WeakMap()
  let T, rt, buffer, ids = 0
  const frame = () => new Promise((r) => requestAnimationFrame(r))
  const rect = (q) => {
    const e = document.querySelector(q), r = e?.getBoundingClientRect(), c = e && getComputedStyle(e)
    return r && r.width && r.height && c.visibility !== 'hidden' && +c.opacity > 0.3 && (e.innerText?.trim() || e.querySelector('canvas,img')) ? { q, x: r.left, y: r.top, r: r.right, b: r.bottom } : null
  }
  // Whose piece is this? The outermost figure it hangs in: a gladiator of a story is drawn from Lucius's own rig, inside the person who
  // wears it (stories/wall/street.js armed), so the first one on the way up may be the wrong one.
  const owner = (o) => { let fig = null; for (let q = o; q; q = q.parent) if (q.userData.who !== undefined) fig = q; return fig }
  // His name: Lucius, or the story's own name for whoever stands there, with the look he is made from.
  function nameOf(fig) {
    if (fig.userData.who === 'hero') return 'Lucius'
    const m = fig.matrixWorld.elements, off = (a) => Math.hypot(a.x - m[12], a.z - m[14])
    const own = [...(globalThis.__story?.()?.cast ?? [])].sort((a, b) => off(a) - off(b))[0]
    return 'person ' + (own && off(own) < 0.3 ? own.key + ' (' + fig.userData.who + ')' : fig.userData.who)
  }
  globalThis.__whose = (o) => { const fig = owner(o); return fig && nameOf(fig) }
  // The figures that stand there, the nearest first: of the people the game makes (art.js person), those in the scene just now.
  function figures(scene, at, reach) {
    const list = []
    scene.traverseVisible((o) => {
      if (o.userData.who === undefined || (at.who === 'hero') !== (o.userData.who === 'hero') || owner(o) !== o) return
      const m = o.matrixWorld.elements, d = Math.hypot(m[12] - at.x, m[14] - at.z)
      if (d < reach) list.push([d, o])
    })
    return list.sort((a, b) => a[0] - b[0]).slice(0, 5).map((q) => q[1])
  }
  const headed = (fig) => { let y = false; fig.traverseVisible((o) => (y ||= o.name === 'head' && o.isMesh)); return y }
  function headBox(fig) {
    const box = new T.Box3(), one = new T.Box3()
    fig.updateWorldMatrix(true, true)
    fig.traverseVisible((o) => {
      if (o.name !== 'head' || !o.isMesh) return
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
      box.union(one.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld))
    })
    return box.isEmpty() ? box.set(new T.Vector3(-0.3, 1.5, -0.3), new T.Vector3(0.3, 2.1, 0.3)).applyMatrix4(fig.matrixWorld) : box // (a figure in one piece)
  }
  function onScreen(box, camera) {
    const v = new T.Vector3(), q = { x: Infinity, y: Infinity, r: -Infinity, b: -Infinity }
    for (let i = 0; i < 8; i++) {
      v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(camera.matrixWorldInverse)
      if (v.z > -camera.near) return null // behind the lens
      v.applyMatrix4(camera.projectionMatrix)
      const x = ((v.x + 1) / 2) * innerWidth, y = ((1 - v.y) / 2) * innerHeight
      q.x = Math.min(q.x, x), q.r = Math.max(q.r, x), q.y = Math.min(q.y, y), q.b = Math.max(q.b, y)
    }
    return q
  }
  // The same lens, but only this piece of its picture.
  function piece(camera, q) {
    const lens = new T.PerspectiveCamera(), half = (Math.max(q.r - q.x, q.b - q.y) / 2) * 1.02, hx = (2 * half) / innerWidth, hy = (2 * half) / innerHeight, cx = (q.x + q.r) / innerWidth - 1, cy = 1 - (q.y + q.b) / innerHeight
    lens.near = camera.near, lens.far = camera.far, lens.layers.mask = camera.layers.mask
    lens.matrixAutoUpdate = lens.matrixWorldAutoUpdate = false
    lens.matrixWorld.copy(camera.matrixWorld), lens.matrixWorldInverse.copy(camera.matrixWorldInverse)
    lens.projectionMatrix.set(1 / hx, 0, 0, -cx / hx, 0, 1 / hy, 0, -cy / hy, 0, 0, 1, 0, 0, 0, 0, 1).multiply(camera.projectionMatrix)
    lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert()
    return lens
  }
  function look(fig, camera, scene, r, q) {
    const lens = piece(camera, q), out = {}, undo = []
    if (!rt) {
      rt = new T.WebGLRenderTarget(N, N, { depthBuffer: true })
      rt.texture.colorSpace = r.outputColorSpace
      rt.isXRRenderTarget = true // (three.js then draws into it with the very shaders of the screen: nothing has to be made for it)
    }
    // Pale or black: for the moment he wears a double of his own material (same shaders, its own colour), as others may be of the same stuff.
    const worn = []
    fig.traverse((o) => {
      if (!o.isMesh || Array.isArray(o.material) || !o.material.color) return
      const own = o.material
      let twin = twins.get(own)
      if (!twin) twins.set(own, (twin = Object.create(own, { id: { value: --ids } }))), (twin.userData = { ...own.userData }), (twin.color = own.color.clone())
      worn.push([own, twin])
      o.material = twin
      undo.push(() => (o.material = own))
    })
    const shadows = r.shadowMap.needsUpdate, target = r.getRenderTarget()
    const draw = (k) => {
      for (const [own, twin] of worn) twin.color.copy(own.color).multiplyScalar(k)
      r.setRenderTarget(rt)
      r.render(scene, lens)
      r.readRenderTargetPixels(rt, 0, 0, N, N, (buffer = new Uint8Array(N * N * 4)))
      return buffer
    }
    const pair = () => { const pale = draw(4), black = draw(0), d = new Float32Array(N * N); for (let i = 0; i < d.length; i++) d[i] = pale[4 * i] - black[4 * i] + pale[4 * i + 1] - black[4 * i + 1] + pale[4 * i + 2] - black[4 * i + 2]; return d }
    r.shadowMap.needsUpdate = false
    drawn.busy = true
    try {
      // Alone in the world, with its lamps: what there is to be seen of him.
      const hidden = []
      for (let o = fig; o.parent; o = o.parent) for (const s of o.parent.children) if (s !== o && s.visible && !s.isLight) {
        let lamp = false
        if (s.children.length && s.children.length < 40) s.traverse((l) => (lamp ||= l.isLight))
        if (!lamp) hidden.push(s), (s.visible = false)
      }
      const body = []
      fig.traverseVisible((o) => { if (o.isMesh && o.name !== 'head') body.push(o) })
      const alone = pair()
      if (!headed(fig)) body.length = 0
      // Which of it is his head: the rest of him left out (his veil may hide it, that is his own affair).
      for (const o of body) o.layers.mask0 = o.layers.mask, (o.layers.mask = 0)
      const head = body.length ? pair() : alone
      for (const o of body) o.layers.mask = o.layers.mask0, delete o.layers.mask0
      for (const s of hidden) s.visible = true
      const at = []
      for (let i = 0; i < alone.length; i++) if (head[i] > 40 && alone[i] > 40) at.push(i)
      out.points = at.length
      if (at.length) { // where he really is: the box round the head is a good deal larger
        const half = (Math.max(q.r - q.x, q.b - q.y) / 2) * 1.02, mx = (q.x + q.r) / 2, my = (q.y + q.b) / 2, xs = at.map((i) => i % N), ys = at.map((i) => Math.floor(i / N)), px = (2 * half) / N
        out.box = { x: mx - half + Math.min(...xs) * px, r: mx - half + (Math.max(...xs) + 1) * px, y: my + half - (Math.max(...ys) + 1) * px, b: my + half - Math.min(...ys) * px }
      }
      const through = () => { // what comes through, point by point: 1 all of it, 0 nothing
        const d = pair()
        return at.map((i) => Math.max(0, Math.min(1, d[i] / alone[i])))
      }
      const mean = (l) => l.reduce((a, b) => a + b, 0) / (l.length || 1)
      if (at.length) {
        const t = through()
        out.solid = +(t.filter((v) => v < 0.12).length / t.length).toFixed(2)
        out.faded = +(t.filter((v) => v >= 0.12 && v < 0.85).length / t.length).toFixed(2)
        out.clear = +mean(t).toFixed(2)
        // The face by itself, brow to chin: with only his hair to be seen above somebody's head he is hidden. (Rows count from below.)
        const low = Math.min(...at.map((i) => Math.floor(i / N))), high = Math.max(...at.map((i) => Math.floor(i / N))), face = t.filter((_, k) => Math.floor(at[k] / N) < low + (high - low) * 0.55)
        out.facing = +(face.filter((v) => v < 0.12).length / (face.length || 1)).toFixed(2)
        if (out.solid > 0.2 || out.facing > 0.3 || out.faded > 0.25) { // what is it? Leave out more and more of what is drawn until he comes out from behind it.
          const list = [], own = new Set()
          fig.traverse((o) => own.add(o))
          scene.traverseVisible((o) => (o.isMesh || o.isSprite || o.isPoints || o.isLine) && !own.has(o) && o.layers.mask && list.push(o))
          const without = (n) => { const m = list.slice(0, n).map((o) => [o, o.layers.mask]); for (const [o] of m) o.layers.mask = 0; const v = mean(through()); for (const [o, k] of m) o.layers.mask = k; return v }
          const all = without(list.length), want = (out.clear + all) / 2
          if (all > out.clear + 0.05) {
            let low = 0, high = list.length
            while (high - low > 1) { const mid = (low + high) >> 1; if (without(mid) > want) high = mid; else low = mid }
            const o = list[high - 1], whose = globalThis.__whose(o), names = whose ? [whose] : []
            for (let p = whose ? null : o; p && p !== scene; p = p.parent) {
              for (const n of [p.name, p.userData.landmark?.id]) if (n && n !== 'rome' && !names.includes(n)) names.push(n)
            }
            const c = headBox(fig).getCenter(new T.Vector3()), e = new T.Vector3().setFromMatrixPosition(camera.matrixWorld), ray = new T.Raycaster(e, c.clone().sub(e).normalize(), 0.05, e.distanceTo(c) - 0.2)
            let hit
            try { ray.layers.mask = -1; hit = ray.intersectObject(o, false)[0]?.point } catch {}
            const m = o.matrixWorld.elements
            out.by = (names.join(' < ') || o.type + ' without a name') + (o.isInstancedMesh ? ' (one of ' + o.count + ')' : '') + (hit ? ' at ' + hit.x.toFixed(1) + ',' + hit.z.toFixed(1) + ', ' + (e.distanceTo(hit)).toFixed(1) + ' m from the lens' : ' (its own place ' + m[12].toFixed(1) + ',' + m[14].toFixed(1) + ')')
          }
        }
      }
    } finally {
      drawn.busy = false
      for (const f of undo) f()
      r.setRenderTarget(target)
      r.shadowMap.needsUpdate = shadows
    }
    return out
  }
  // at: { x, z, who?: 'hero' }. rest: wait (1.5 s at most) until the lens stands still.
  globalThis.__seen = async (list, { rest = false, reach = 0.9 } = {}) => {
    T ||= await import('three')
    if (!drawn.by) return null
    let waited = 0
    if (rest) for (let was = null, still = 0, t0 = performance.now(); still < 4 && (waited = performance.now() - t0) < 1500; ) {
      await frame()
      const m = drawn.camera.matrixWorld.elements.slice()
      still = was && m.every((v, i) => Math.abs(v - was[i]) < 0.004) ? still + 1 : 0
      was = m
    }
    await frame()
    const { by: r, scene, camera } = drawn, t0 = performance.now(), W = innerWidth, H = innerHeight
    const bars = HUD.map(rect).filter(Boolean), low = Math.max(0, ...bars.filter((q) => BARS.includes(q.q)).map((q) => q.b)), panel = bars.find((q) => q.q === '#veil section')
    const heads = list.map((at) => {
      const near = figures(scene, at, reach)
      if (!near.length) return { there: false }
      // (Two in one place, of whom one is not drawn at all: a passer-by out of sight, or somebody of the city whom the story replaces.)
      let fig, seen = {}, e, behind = false
      for (const f of near) {
        const box = onScreen(headBox(f), camera)
        if (!box) { behind = true; continue }
        const v = box.r > 0 && box.x < W && box.b > 0 && box.y < H ? look(f, camera, scene, r, box) : { points: -1 }
        if (!fig || v.points > 0) (fig = f), (seen = v), (e = v.box || box)
        if (v.points) break
      }
      if (!fig) return { there: true, behind }
      if (!seen.points) return { there: false, near: near.map((o) => o.userData.who) }
      delete seen.box
      const area = (e.r - e.x) * (e.b - e.y), over = bars.map((b) => [b.q, (Math.max(0, Math.min(e.r, b.r) - Math.max(e.x, b.x)) * Math.max(0, Math.min(e.b, b.b) - Math.max(e.y, b.y))) / area]).sort((a, b) => b[1] - a[1])[0]
      const out = { there: true, x: Math.round((e.x + e.r) / 2), y: Math.round((e.y + e.b) / 2), left: Math.round(e.x), right: Math.round(W - e.r), top: Math.round(e.y), bottom: Math.round(e.b), face: Math.round(e.b - e.y), far: +Math.hypot(camera.matrixWorld.elements[12] - fig.matrixWorld.elements[12], camera.matrixWorld.elements[14] - fig.matrixWorld.elements[14]).toFixed(1), ...seen }
      if (over?.[1] > 0.05) out.under = [over[0], +over[1].toFixed(2)]
      return out
    })
    return { heads, bars: Math.round(low), panel: panel ? [Math.round(panel.x), Math.round(panel.y)] : null, W, H, waited: Math.round(waited), ms: Math.round(performance.now() - t0) }
  }
}

// What is wrong with a head in the picture; nothing: []. Lucius is seen from behind as a rule: only a good part of him outside the picture counts.
export function faults(q, view, { small = 26, lucius = false } = {}) {
  if (!q?.there) return ['nobody drawn there' + (q?.near ? ' (' + q.near.join(', ') + ')' : '')]
  const pct = (v) => Math.round(v * 100) + ' %', wrong = [], side = Math.min(q.left, q.right)
  if (q.behind) return ['behind the lens']
  if (q.x < 0 || q.x > view.W || q.y < 0 || q.y > view.H) return ['out of the picture (' + q.x + ',' + q.y + ')']
  if (side < (lucius ? -0.25 * q.face : 15)) wrong.push('at the edge (' + side + ' px from the side)')
  if (q.under?.[1] > (q.under?.[0] === '#ottoTag' ? 0.3 : 0.12)) // (the dog's name tag wanders about; it may brush somebody's hair)
    wrong.push(pct(q.under[1]) + ' under ' + q.under[0])
  else if (q.y < view.bars && q.y < view.H * 0.25) wrong.push('up beside the bars (y ' + q.y + ')')
  if (q.face < small) wrong.push('small face (' + q.face + ' px)')
  const veiled = q.faded > 0.25 && q.clear < 0.7 // (a thin faded pole across him is no matter)
  if (q.solid > 0.2 || q.facing > 0.3) wrong.push(pct(Math.max(q.solid, q.facing)) + ' covered' + (q.by ? ' by ' + q.by : ''))
  else if (veiled) wrong.push(pct(q.faded) + ' behind something faded' + (q.by ? ', ' + q.by : ''))
  return wrong
}
