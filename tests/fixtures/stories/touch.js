import { PerspectiveCamera } from 'three'
import assert from 'node:assert/strict'

export function markObject(r, view) {
  const { eye, aim, fov, pov } = r.shot
  assert.equal(pov, true)
  const camera = view.drawnCamera = new PerspectiveCamera(fov, 390 / 844, 1, 470)
  camera.position.fromArray(eye)
  camera.lookAt(...aim)
  camera.updateMatrixWorld()
  view.renderer = { domElement: { clientWidth: 390, clientHeight: 844 } }
  assert.ok(r.tap(195, 422))
}
