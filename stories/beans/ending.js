import { SphereGeometry } from 'three'
import { box, shape, group, free, person } from '../parts/props.js'
import { lamp, pool } from './set.js'
import { word } from './linen.js'

export function mask(parent,x,y,z,s=1) {
  const g = group(parent,x,y,z)
  const face = shape(g,new SphereGeometry(.2,16,12),0xf6ead0,0,0,0)
  face.scale.set(.9,1.2,.35)
  for (const u of [-1,1]) box(g,0x241824,u*.075,.045,.062,.06,.05,.03).rotation.z = u*.3
  box(g,0x241824,0,-.1,.06,.1,.035,.03)
  box(g,0xb8443a,0,.17,.05,.2,.035,.03)
  g.scale.setScalar(s)
  return g
}
// What the shrine keeps: three masks under the boy's own carved name, or a
// tenth light beside the mourners' nine.
export function dressing(parent,choice) {
  const root = group(parent,.36,0,-.62)
  box(root,0xaaa6ba,0,.17,0,1.75,.34,.62)
  box(root,0xcfcada,0,.42,-.12,1.5,.17,.38)
  if (choice==='masks') {
    const stone = group(root,.12,.5,-.12)
    box(stone,0xeee2c8,0,.27,0,1.12,.54,.14)
    box(stone,0xcdbb9b,0,.56,0,1.2,.06,.2)
    const name = word(stone,'SEXTVS',.25,0x7c2f22)
    name.position.set(0,.3,.075)
    for (const [i,x] of [-.55,0,.55].entries()) mask(root,x,.42,.33,.95).rotation.set(-.35,0,(i-1)*-.12)
    return { root,flicker() {} }
  }
  const lights = Array.from({length:9},(_,i)=>lamp(root,-.72+i*.17,.51,-.1+.06*(i%2),1.25))
  const tenth = group(root,.05,.34,.2)
  tenth.name = 'tenth light'
  lights.push(lamp(tenth,0,0,0,2.7))
  return { root,tenth,flicker(t) { lights.forEach((l,i)=>l.flame.scale.y = 1.9+.3*Math.sin(t*6+i*1.7)) } }
}

// Passive. Whoever comes back to the pits' shrine finds it as they left it.
export function remains(ctx,at) {
  const q = ctx.s.quests?.['st-beans'], choice = q?.done && q.flags?.choice
  if (!['masks','lamp'].includes(choice)) return
  const root = group(ctx.scene,at.x,(ctx.floor(at.x,at.z)??0)+.05,at.z)
  box(root,0xb99c7a,.2,-.2,-.5,2.7,.44,1.7)
  dressing(root,choice)
  if (choice==='lamp') pool(root,.1,.05,.7,.05)
  const boy = person(root,'runner:beansboy',-.85,.05)
  boy.g.scale.setScalar(.64)
  boy.g.rotation.y = 2.2
  return { dispose:()=>free(root) }
}
