import * as T from 'three'
import { person } from '../../art.js'
import { animate } from './animation.js'
import { elevation } from '../map/geography.js'

// A single, small portrait context. Never reparent the player in the street scene.
let portrait
export function showKit(host, s) {
  portrait ??= turntable()
  portrait(host, s)
}
function turntable() {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  const canvas = renderer.domElement,
    scene = new T.Scene(),
    camera = new T.OrthographicCamera()
  const sun = new T.DirectionalLight(0xffefcd, 2.6)
  sun.position.set(-4, 7, 4)
  scene.add(sun, new T.HemisphereLight(0xe5f5ff, 0xffd2bf, 1.84))
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  const home = -0.32
  let actor,
    yaw = home,
    vel = 0,
    drag,
    lastTap = 0,
    frame,
    prev = 0
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    drag = { start: e.clientX, x: e.clientX, t: e.timeStamp, id: e.pointerId }
    vel = 0
  }
  canvas.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    const dx = ((e.clientX - drag.x) * Math.PI) / (canvas.clientWidth * 0.7)
    if (Math.abs(e.clientX - drag.start) > 4) canvas.parentElement.classList.remove('teachTurn')
    yaw += dx
    vel = T.MathUtils.clamp((dx * 1000) / Math.max(10, e.timeStamp - drag.t), -5, 5)
    drag.x = e.clientX
    drag.t = e.timeStamp
  }
  canvas.onlostpointercapture = (e) => {
    if (!drag) return
    if (Math.abs(drag.x - drag.start) < 5) {
      if (e.timeStamp - lastTap < 340) yaw = home
      lastTap = e.timeStamp
      vel = 0
    } else if (e.timeStamp - drag.t > 80 || document.body.classList.contains('still')) vel = 0
    drag = null
  }
  function paint(t) {
    if (!canvas.isConnected || canvas.closest('[hidden]')) return
    frame = requestAnimationFrame(paint)
    if (!drag && t - prev < 33) return
    const dt = Math.min(0.06, (t - prev) / 1000)
    prev = t
    if (!drag) {
      yaw += vel * dt
      vel *= Math.exp(-dt * 7)
    }
    actor.g.rotation.y = yaw
    animate(actor, t / 1000, dt, false)
    renderer.render(scene, camera)
  }
  return (host, s) => {
    cancelAnimationFrame(frame)
    if (actor) {
      scene.remove(actor.g)
      actor.g.traverse((o) => o.geometry?.dispose())
    }
    actor = person('hero', s.gear.includes('cloak'), s.kit)
    scene.add(actor.g)
    const w = host.clientWidth,
      h = host.clientHeight
    renderer.setSize(w, h)
    const pole = ['pilum', 'hasta', 'trident'].includes(s.kit.weapon)
    const half = Math.max(pole ? 1.93 : 1.58, ((pole ? 1.63 : 1.37) * h) / w),
      y = elevation(0, 0) + (pole ? 1.55 : 1.33)
    Object.assign(camera, {
      left: (-half * w) / h,
      right: (half * w) / h,
      top: half,
      bottom: -half,
      near: 0.1,
      far: 25,
    })
    camera.position.set(0, y + 1.48, 8)
    camera.lookAt(0, y, 0)
    camera.updateProjectionMatrix()
    host.append(canvas)
    vel = prev = 0
    drag = null
    paint(performance.now())
  }
}
