import { PerspectiveCamera } from 'three'
import { V, person, box, group, free, viewport, project, hold } from './props.js'
import { neighbourhood, obstruction } from './sight.js'

// The work surface faces local +Z. Rotate the pair together so even the
// reverse view still shows the written side and both of Lucius's hands.
export function close(ctx, kind = 'table', at = ctx.hero) {
  const root = group(ctx.scene, at.x, ctx.floor(at.x, at.z) ?? 0, at.z)
  const yaw = at.yaw || 0
  const stop = ctx.clearing(at, 3.6) || undefined
  const lens = new PerspectiveCamera(49,1,1,470)
  const table = kind === 'table', held = kind === 'hands'
  const hero = person(root, 'hero', table || held ? 0 : -.68, table || held ? -.49 : .14)
  hero.g.rotation.y = table || held ? 0 : 1
  hero.head.rotation.x = .27
  for (const i of [0,2]) {
    hero.limbs[i].rotation.set(-.97, 0, (1-i)*.16)
    hero.joints[i].rotation.x = -.62
  }
  const work = group(root, table || held ? 0 : .35, table ? 1.17 : 1.27, table ? .51 : .24)
  work.rotation.x = table ? -1.18 : held ? -.22 : 0
  if (table) {
    box(root,0x754533,0,.88,.51,1.92,.14,1.08)
    for (const x of [-.8,.8]) for (const z of [.1,.92]) box(root,0x4c2c22,x,.42,z,.12,.84,.12)
  }
  if (kind === 'wall' || kind === 'peg') {
    box(work,0x7f4531,0,0,-.14,1.52,1.42,.16)
    if (kind === 'peg') box(work,0xeeb650,0,.51,.05,.1,.1,.24)
  }
  const cloth = box(work,0x952f32,0,0,-.035,held ? 1 : 1.42,.97,.045)
  cloth.name = 'cloth'
  const paper = box(work,0xffdfa1,0,0,0,held ? .84 : 1.26,.82,.023)
  paper.name = 'paper'
  for (const y of [-.27,-.21,.25]) box(work,0x976039,-.04,y,.013,.65,.012,.004)
  let size, disposed = false, recheck = .45
  function frame() {
    const [w,h] = viewport()
    size = w + '/' + h
    const aspect = w/h
    const city = ctx.scene.parent?.parent || ctx.scene.parent
    const blocked = neighbourhood(city, ctx.scene, root.position)
    const span = Math.max(3.54, (held ? 1.91 : 2.65)/aspect)
    let best, least = Infinity
    for (const tilt of table ? [.56,.79] : [.16,.36]) {
      for (const range of [span*1.17, span*.82, Math.max(2.65,span*.57)]) {
        lens.aspect = aspect
        lens.fov = 360/Math.PI*Math.atan(span/(2*range))
        lens.updateProjectionMatrix()
        for (const turn of [0,1,-1,2,-2,3,-3,4]) {
          root.rotation.y = yaw + turn*Math.PI/4
          const aim = root.localToWorld(V(0,1.24,.12))
          const eye = V(0,range*Math.sin(tilt),range*Math.cos(tilt)).applyQuaternion(root.quaternion).add(aim)
          lens.position.copy(eye)
          lens.lookAt(aim)
          lens.updateMatrixWorld()
          const targets = [hero.head.getWorldPosition(V()), hero.g.localToWorld(V(0,1.2,0)), work.getWorldPosition(V())]
          for (const i of [0,2]) targets.push(hero.joints[i].getWorldPosition(V()))
          for (const x of [-.62,.62]) for (const y of [-.4,.4]) targets.push(work.localToWorld(V(x,y,.03)))
          const score = obstruction(lens,aim,root.position.y,targets,blocked,least)
          if (score < least) {
            best = { eye, aim, yaw:root.rotation.y, fov:lens.fov }
            least = score
          }
          if (!score) break
        }
        if (!least) break
      }
      if (!least) break
    }
    root.rotation.y = best.yaw
    hold(ctx,lens,best.eye,best.aim,best.fov)
  }
  frame()
  return { root, hero, work, cloth, paper, lens, project:p => project(lens,p),
    tick(dt) {
      // A streamed shop or sign can arrive after the first frame.
      const late = recheck > 0 && (recheck -= dt) <= 0
      if (!disposed && (late || size !== viewport().join('/'))) frame()
    },
    dispose() {
      if (disposed) return
      disposed = true
      stop?.()
      ctx.camera.release()
      free(root)
    }
  }
}
