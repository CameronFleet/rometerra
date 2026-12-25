import * as THREE from 'three'

// Coordinates are viewport CSS pixels. Include the subtitle itself, even
// if a skin lets pointers through it. Return an identifier fit for a test log.
export function coveredBy(point, doc = globalThis.document) {
  const [x, y] = Array.isArray(point) ? point : [point.x, point.y]
  if (!Number.isFinite(x) || !Number.isFinite(y)) return 'offscreen'
  if (!doc?.elementFromPoint) return null
  const caption = doc.querySelector('#storyCaption')?.getBoundingClientRect()
  if (caption && x >= caption.left && x < caption.right && y >= caption.top && y < caption.bottom) return '#storyCaption'
  const node = doc.elementFromPoint(x, y)
  if (!node) return 'offscreen'
  if (node.id === 'world' || node === doc.body || node === doc.documentElement) return null
  return node.id ? '#' + node.id : node.tagName.toLowerCase()
}

// A world may retain the evidence it entered with. Never hand out live save objects.
function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value)
    for (const v of Object.values(value)) freeze(v)
  }
  return value
}

export function context({ s, p, view, sound, notify, floor, data, act, checkpoint, prompt, say, camera, fight, play, clearing }) {
  return {
    THREE, scene: new THREE.Group(), camera,
    hero: {
      get x() { return p.x },
      get z() { return p.z },
      get yaw() { return view.faces },
      at(x, z) {
        if (floor(x, z) == null) return false
        Object.assign(p, { x, z })
        return true
      },
    },
    floor,
    coveredBy(point) {
      if (!Number.isFinite(point.z)) return coveredBy(point)
      const lens = view.drawnCamera || view.camera
      const at = new THREE.Vector3().copy(point).project(lens)
      if (Math.abs(at.z) > 1 || Math.abs(at.x) > 1 || Math.abs(at.y) > 1) return 'offscreen'
      const canvas = view.renderer.domElement
      const box = canvas.getBoundingClientRect?.() || { left: 0, top: 0, width: canvas.clientWidth, height: canvas.clientHeight }
      return coveredBy([box.left + (at.x + 1) * box.width / 2, box.top + (1 - at.y) * box.height / 2])
    },
    get still() { return !!globalThis.document?.body.classList.contains('still') },
    get phone() { return view.renderer.domElement.clientWidth <= 600 },
    say: say || ((who, line) => notify([who, line].filter(Boolean).join(' · '))),
    prompt, sound, s: freeze(structuredClone(s)), data: structuredClone(data || {}),
    act, checkpoint, fight, play, clearing,
  }
}

// Close-ups use the city's renderer and clock. The renderer restores its GPU
// buffers from these same CPU objects when WebGL returns.
export function closeUp(renderer, ctx, world) {
  const scene = world.scene?.isScene ? world.scene : new THREE.Scene()
  if (scene !== world.scene) {
    scene.background = new THREE.Color(0x252030)
    scene.add(ctx.scene)
  }
  const canvas = renderer.domElement
  let width, height, disposed = false
  function resize() {
    if (width === canvas.clientWidth && height === canvas.clientHeight) return
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (width && height) world.resize(width, height)
  }
  resize()
  return {
    frame(dt) {
      if (disposed || renderer.getContext().isContextLost()) return
      resize()
      if (!width || !height) return
      world.tick(dt)
      if (!disposed) renderer.render(scene, world.camera)
    },
    dispose() {
      if (disposed) return
      disposed = true
      world.dispose()
      ctx.scene.removeFromParent()
    },
  }
}

// Both close-ups borrow the city's frame. Even a failing cleanup must
// give the next frame back to the street.
export function stageFrame(draw, leave) {
  try {
    draw()
  } catch (error) {
    console.warn(error)
    try { leave() } catch (cleanup) { console.warn(cleanup) }
  }
}
