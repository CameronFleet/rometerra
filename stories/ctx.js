import * as THREE from 'three'

// A world may retain the evidence it entered with. Never hand out live save objects.
function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value)
    for (const v of Object.values(value)) freeze(v)
  }
  return value
}

export function context({ s, p, view, sound, notify, floor, data, act, checkpoint, prompt, say, camera, fight, play }) {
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
    get still() { return !!globalThis.document?.body.classList.contains('still') },
    get phone() { return view.renderer.domElement.clientWidth <= 600 },
    say: say || ((who, line) => notify([who, line].filter(Boolean).join(' · '))),
    prompt, sound, s: freeze(structuredClone(s)), data: structuredClone(data || {}),
    act, checkpoint, fight, play,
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
