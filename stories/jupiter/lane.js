import { InstancedMesh, BoxGeometry, MeshStandardMaterial, Mesh, MeshBasicMaterial, PlaneGeometry, PerspectiveCamera, TorusGeometry, RingGeometry, CircleGeometry, ConeGeometry, Object3D, Color } from 'three'
import { neighbourhood, obstruction } from '../parts/sight.js'
import { free, hold, project, viewport, V } from '../parts/props.js'
import { c, box, group, shape, someone } from './props.js'

// Lucius on foot, led by the thumb. A tap on the ground is where he walks to.
// The paving is a level strip laid on the city's own ground, seen from behind and
// above him, near enough that he and what goes before him fill the picture.
export function lane(ctx,at,{ half,long }) {
  let top = -Infinity
  const yaw = at.yaw||0, s = Math.sin(yaw), k = Math.cos(yaw)
  for (let v=-long/2;v<=long/2;v+=1.5) for (const u of [-half,0,half]) top = Math.max(top,ctx.floor(at.x+u*k+v*s,at.z-u*s+v*k) ?? -Infinity)
  if (!Number.isFinite(top)) top = ctx.floor(at.x,at.z) ?? 0
  const root = group(ctx.scene,at.x,top+.07,at.z)
  root.rotation.y = yaw
  root.userData.stage = true
  const stop = ctx.clearing(at,long/2+1.5) || undefined
  const lens = new PerspectiveCamera(56,1,.3,470)
  box(root,c.joint,0,-.25,0,half*2+.2,.46,long+.2)
  // Flagstones, each a little different, so that every step can be seen.
  const size = .92, cols = Math.round(half*2/size), rows = Math.round(long/size)
  const slabs = new InstancedMesh(new BoxGeometry(half*2/cols-.045,.05,long/rows-.045),new MeshStandardMaterial({ roughness:.9 }),cols*rows)
  slabs.material.defines = { RIGID_BODY:1 }
  slabs.name = 'paving'
  slabs.frustumCulled = false
  const dummy = new Object3D(), tone = new Color()
  for (let i=0;i<cols;i++) for (let j=0;j<rows;j++) {
    dummy.position.set(-half+(i+.5)*half*2/cols,-.022,-long/2+(j+.5)*long/rows)
    dummy.updateMatrix()
    slabs.setMatrixAt(i*rows+j,dummy.matrix)
    slabs.setColorAt(i*rows+j,tone.setHex(c.stone).multiplyScalar(.9+.13*Math.abs(Math.sin(i*12.99+j*78.23))))
  }
  root.add(slabs)
  // Every tap in the picture finds ground, also beside the strip.
  const ground = new Mesh(new PlaneGeometry(80,80),new MeshBasicMaterial({ visible:false }))
  ground.rotation.x = -Math.PI/2
  ground.position.y = -.01
  ground.name = 'ground'
  root.add(ground)
  const hero = someone(root,'hero',0,0,Math.PI)
  hero.g.name = 'Lucius'
  const goal = shape(root,new TorusGeometry(.27,.045,8,28),c.gold,0,.03,0)
  goal.rotation.x = Math.PI/2
  goal.material.emissive.setHex(0xb06a10)
  goal.visible = false
  // Two soles in a bright ring: stand here. Drawn over everything, so neither
  // his head nor the city's own paving can hide where to go next.
  const soles = group(root,0,.05,0)
  shape(soles,new RingGeometry(.4,.52,36),0xffd23c,0,0,0).rotation.x = -Math.PI/2
  shape(soles,new CircleGeometry(.4,36),0xfff0b8,0,0,0).rotation.x = -Math.PI/2
  for (const u of [-.13,.13]) for (const [w,l,d] of [[.13,.21,.09],[.1,.13,-.12]]) box(soles,0x9a3b1c,u,0,d+(u>0?.1:0),w,.012,l).material.emissive.setHex(0x5a1c08)
  soles.children.forEach((m,i)=>{
    m.renderOrder = i<2 ? 4 : 5
    Object.assign(m.material,{ depthTest:false,depthWrite:false,transparent:true,opacity:i===1?.45:.95 })
    if (i<2) m.material.emissive.setHex(i?0x6b5a20:0xc08a10)
  })
  soles.visible = false
  // A gold arrow over whoever or whatever he is making for.
  const arrow = shape(root,new ConeGeometry(.24,.5,4),0xffd23c,0,3,0)
  arrow.rotation.x = Math.PI
  arrow.material.emissive.setHex(0xb87a10)
  arrow.visible = false
  let look, sent = 0, t = 0, side = 1, off = 1.25, back = 1, ahead = 0, beside = 0, clock = 0
  function place(me,other) {
    const [w,h] = viewport()
    const z = Math.max(me.z,(other?.z ?? me.z)-1.1), x = me.x+Math.max(-1.05,Math.min(1.05,((other?.x ?? me.x)-me.x)*.5))
    const next = [Math.max(-half+.5,Math.min(half-.5,x)),z]
    const ease = look && !ctx.still ? 1-Math.exp(-t*4.5) : 1
    look = look ? look.map((v,i)=>v+(next[i]-v)*ease) : next
    // He walks straight behind her, so the eye stands a step to one side:
    // the side of the yard's middle, and only changes over near a wall.
    if (Math.abs(look[0])>1) side = look[0]>0 ? -1 : 1
    off += ((other ? side*1.25 : 0)-off)*ease
    // Low and close on a phone. On a wide screen the bar takes the top.
    const tall = h>w, eye = V(look[0]*.75+off,tall?6.6:5.6,look[1]+3.7), to = V(look[0],tall?.95:.8,look[1]-(tall?1.3:1.15))
    // The two of them far apart on a narrow phone: stand back a little.
    const apart = tall && other ? Math.min(1.45,1+Math.max(0,Math.abs(other.x-me.x)-1.1)*.32) : 1
    back += (apart-back)*ease
    eye.sub(to).multiplyScalar(back).add(to)
    // At the start a look along the whole strip, to whoever waits at its end.
    if (ahead>0) { const e = ahead*ahead*(3-2*ahead); eye.lerp(V(look[0]*.5+off*.7,4.4,look[1]+5.2),e); to.lerp(V(0,.9,look[1]-6),e) }
    // Two people hand something over: seen from the side, so both have a face.
    if (beside>0) { const e = beside*beside*(3-2*beside); eye.lerp(V(me.x*.5+(tall?4.6:4.2),3.2,me.z+2.3),e); to.lerp(V(me.x*.5,tall?1.35:1.1,me.z-.8),e) }
    root.updateMatrixWorld(true)
    hold(ctx,lens,root.localToWorld(eye),root.localToWorld(to),tall?42:46)
    return to
  }
  // Which end is open to the lens? The strip can be walked either way round.
  function settle(me,other) {
    const blocked = neighbourhood(ctx.scene.parent?.parent || ctx.scene.parent,ctx.scene,root.position)
    let best = yaw, least = Infinity
    for (const turn of [0,Math.PI]) {
      root.rotation.y = yaw+turn
      let n = 0
      for (const at of [long/2-1,0,2-long/2]) {
        look = undefined
        const to = place({ x:me.x,z:at },other && { x:other.x,z:at-2 })
        n += obstruction(lens,root.localToWorld(to),root.position.y,[root.localToWorld(V(0,1.6,at)),root.localToWorld(V(0,.5,at-3))],blocked)
      }
      if (n<least) { least = n; best = root.rotation.y }
      if (!n) break
    }
    root.rotation.y = best
    root.updateMatrixWorld(true)
    look = undefined
  }
  const world = p=>root.localToWorld(V(p.x,p.y||0,p.z))
  const view = { root,lens,hero,soles,
    project:p=>project(lens,world(p)),
    settle,
    draw(me,other,dt) { t = dt; clock += dt; for (const m of soles.children) m.material.depthTest = Math.hypot(soles.position.x-me.x,soles.position.z-me.z)<.9; const beat = ctx.still?0:Math.sin(clock*4); soles.children[0].scale.setScalar(1+.1*beat); arrow.position.y = (arrow.userData.y||2.75)+.12*beat; sent = Math.max(0,sent-dt); goal.visible = sent>0; goal.scale.setScalar(.7+.5*sent); place(me,other) },
    // Where a tap meets the paving, however high the thing it touched.
    ground(hit) {
      const eye = root.worldToLocal(lens.position.clone()), p = root.worldToLocal(hit.point.clone())
      if (eye.y<=p.y+.01) return null
      const q = eye.clone().lerp(p,eye.y/(eye.y-p.y))
      return { x:q.x,z:q.z }
    },
    // Point at something: its place and the height the arrow hangs at.
    aim(p,y) { arrow.visible = !!p; if (p) { arrow.position.x = p.x; arrow.position.z = p.z; arrow.userData.y = y } },
    ahead(k) { ahead = k },
    beside(k) { beside = k },
    mark(p) { goal.position.set(p.x,.03,p.z); sent = .9 },
    // The city's own Lucius goes along, so that leaving finds him where he stood.
    follow(me) { const p = world(me); ctx.hero.at(p.x,p.z) },
    dispose() { stop?.(); ctx.camera.release(); slabs.dispose(); free(root) } }
  return view
}
