import { Object3D, PerspectiveCamera, TorusGeometry } from 'three'
import { V, group, person, box, shape, hold, project, viewport, free } from '../parts/props.js'
import { ease, halo, mix } from './set.js'

// The shared door's moves and checkpoint, staged for this story. Lucius waits
// on the hinge side, so the bronze ring is bare, and he leaves the door ajar
// behind him: he is in every picture, with Reduce motion as well.
export function door(ctx,id,at) {
  const root = group(ctx.scene,at.x,ctx.floor(at.x,at.z) ?? 0,at.z)
  root.rotation.y = at.yaw || 0
  const stop = ctx.clearing(at,4) || undefined
  const lens = new PerspectiveCamera(49,1,1,470)
  const hero = person(root,'hero',.72,1.15)
  const wing = (at.width-1.9)/2
  for (const s of [-1,1]) {
    box(root,0x623223,s*(.95+wing/2),1.72,0,wing,3.44,.19)
    for (const y of [.45,1.68,2.95]) box(root,0xae6337,s*(.95+wing/2),y,.12,wing,.13,.1)
  }
  box(root,0x583328,0,3.13,0,1.91,.62,.21)
  const leaf = group(root,.95,0,0)
  leaf.name = 'door'
  for (let i=0;i<6;i++) box(leaf,i%2?0x975433:0xa45a32,-(i+.5)*1.9/6,1.43,0,.319,2.79,.13)
  for (const y of [.37,2.46]) {
    box(leaf,0x472a24,-.94,y,.08,1.87,.15,.07)
    for (const x of [-1.7,-1,-.23]) box(leaf,0xd8a757,x,y,.13,.08,.08,.04)
  }
  const latch = shape(leaf,new TorusGeometry(.15,.041,6,20),0xffc459,-1.45,1.35,.16)
  const sill = box(root,0xffdf96,0,.09,0,1.9,.08,.53)
  const pull = box(root,0xf0ba57,1.07,1.34,.21,.13,.62,.15)
  const inside = root.localToWorld(V(0,0,-1.28))
  const names = ['latch','sill','pull'], lines = ['Lift the bronze ring.','Step over the sill.','Pull the door to behind you.']
  const pieces = [latch,sill,pull], spots = [V(0,0,.06),V(-.35,.06,.2),V(0,0,.1)], mark = halo(root)
  let stage = ctx.data.door===id ? ctx.data.stage : 0
  let t = stage, ready = true, closed = false
  const spot = () => pieces[stage].localToWorld(spots[stage].clone())
  function pose(dt) {
    const open = ease(t), step = ease(t-1), shut = ease(t-2)
    leaf.rotation.y = -1.52*open+.8*shut
    // In past the free edge, then round to look back through the gap.
    hero.g.position.set(mix(.72,0,step)-.6*shut,.08,mix(1.15,-1.28,step)+.62*shut)
    hero.g.rotation.y = mix(3.5,0,step)
    hero.move(ctx.still?0:t,dt,!ctx.still && t>1 && t<2)
    hero.limbs[0].rotation.x = -1.35*(1-step)
    hero.limbs[2].rotation.x = -.5-.8*shut
    pieces.forEach((m,i)=>m.material.emissive.setHex(stage===i && !closed?0xc67314:0))
    const [w,h] = viewport(), span = Math.max(4.5,3.65*h/w)
    hold(ctx,lens,root.localToWorld(V(0,2.16,5.9)),root.localToWorld(V(0,1.35,0)),360/Math.PI*Math.atan(span/11.8))
    root.updateMatrixWorld(true)
    mark.visible = ready && !closed
    mark.position.copy(root.worldToLocal(spot()))
    mark.quaternion.copy(root.quaternion).invert().multiply(lens.quaternion)
  }
  const aim = () => project(lens,spot())
  // The open doorway has no backing mesh above the thin sill.
  const pad = new Object3D()
  root.add(pad)
  const hits = p => { const a = aim(); return Math.hypot(p.x-a.x,p.y-a.y)<=28 }
  pad.raycast = ({ray},list) => {
    if (!ready || closed) return
    const point = ray.at(2,V())
    if (hits(project(lens,point))) list.push({ point,object:pad,distance:2 })
  }
  const hint = () => ctx.prompt('Hint',null,{ text:lines[stage] })
  pose(0)
  hint()
  return {
    hands:true,root,get expected() { return names[stage] },
    get targets() { return ready && !closed ? { [names[stage]]:aim() } : {} },
    hitTest:(name,p)=>ready && !closed && name===names[stage] && hits(p),
    tick(dt) {
      if (closed) return
      t = Math.min(stage,t+(ctx.still?1:dt*(stage===2?.8:1.6)))
      if (!ready && t===stage) {
        ready = true
        if (stage===2) ctx.hero.at(inside.x,inside.z)
        hint()
      }
      pose(dt)
    },
    tap(hit) {
      if (!ready || closed) return
      if (hit.object!==pieces[stage] && !hits(project(lens,hit.point))) return
      ctx.sound('door')
      if (stage===2) {
        if (!ctx.hero.at(inside.x,inside.z)) return
        closed = true
        const result = ctx.commit(id,{ through:true,checkpoint:{} },{
          seconds:.8,lines:[],run(_,s) { t = ctx.still ? 3 : 2+Math.min(1,s/.65); pose(0) }
        })
        if (!result?.ok) closed = false
      } else if (ctx.checkpoint({ ...ctx.data,door:id,stage:stage+1 })) {
        stage++
        ready = false
      }
    },
    dispose() { closed = true; stop?.(); ctx.camera.release(); free(root) }
  }
}
