import * as T from 'three'
import { group, batches, part, actor, gold, oak, red, teal, ink, rope, sack } from './kit.js'
export function person(root,id,x,z,yaw=0) {
  const p=actor(root,id,x,z,{},true)
  p.g.rotation.y=yaw
  if (id==='hero') p.g.userData.lucius=true
  p.g.userData.speaker=p.head
  p.limbs[0].rotation.x=-0.59
  p.limbs[2].rotation.x=-0.49
  p.joints[2].rotation.x=-0.45
  part(p.g,'pot',0x755043,0,0.014,0,1,0.035,0.6)
  return p
}
export function waiting(root) {
  for (const [id,x,z] of [['livia:goodwife',-2.24,-3.03],['porter',-0.59,-4.16],['nia',0.74,-3.61]]) {
    const p=person(root,id,x,z,Math.atan2(-x,-z))
    p.limbs[0].rotation.x=-1.13
    p.limbs[2].rotation.x=-1.16
  }
}
export function desk(root,z=0) {
  const g=group(root,0,0,z), b=batches(g)
  for (let i=-3;i<=3;i++) b.add('block',i%2?0x975332:0xa76037,0,0.87,i*0.23,4.15,0.16,0.22)
  for (const x of [-1.72,1.72]) for (const z of [-0.57,0.57]) {
    b.add('block',oak,x,0.43,z,0.19,0.86,0.2)
    b.add('post',gold,x,0.69,z,0.28,0.09,0.28)
  }
  b.add('block',teal,0,0.69,0.67,3.98,0.27,0.08)
  for (const x of [-1.65,-0.83,0,0.83,1.65]) b.add('block',gold,x,0.69,0.73,0.15,0.15,0.05,Math.PI/4)
  b.build()
  return g
}
export function seal(root,x,y,z,double=false) {
  const g=group(root,x,y,z), b=batches(g)
  b.add('seal',red,0,0,0,0.68,0.12,0.68,0,Math.PI/2)
  b.add('wire',gold,0,0,0.067,0.66,0.66,0.24)
  b.add('pot',0xffdc89,-0.07,0.02,0.09,0.36,0.16,0.08,0.14)
  b.add('pot',ink,-0.136,0.041,0.14,0.054,0.054,0.04)
  b.add('cone',gold,-0.06,0.127,0.09,0.1,0.13,0.06,-0.45)
  for (const d of double?[-1,1]:[0]) {
    b.add('pot',gold,0.136,d*0.064,0.09,0.19,0.062,0.08,d*0.69)
    b.add('cone',0xffefae,0.213,d*0.137,0.094,0.16,0.15,0.067,1.57+d*0.63)
  }
  b.build()
  return g
}
export function tablet(root,x,y,z) {
  const g=group(root,x,y,z), b=batches(g)
  b.add('block',gold,0,0,0,0.93,1.02,0.1)
  b.add('block',0x5f3225,0,0,0.05,0.82,0.92,0.04)
  for (let i=0;i<6;i++) {
    b.add('block',i===2||i===4?0xffb460:0xf9e2c1,-0.06,0.32-i*0.13,0.078,0.48,0.029,0.02)
    b.add('block',0xe87646,0.27,0.32-i*0.13,0.079,0.08,0.046,0.02)
  }
  b.build()
  g.rotation.x=-0.72
  return g
}
export function lamp(root,x,y,z) {
  const g=group(root,x,y,z)
  part(g,'pot',0xb45027,0,0,0,0.58,0.32,0.56)
  part(g,'wire',gold,-0.26,0.09,0,0.32,0.3,0.49)
  part(g,'cone',0xe09349,0.21,0.075,0,0.25,0.33,0.26,-0.88)
  const wick=part(g,'pot',0xffac32,0.31,0.33,0,0.22,0.47,0.19,-0.12,0,0,true)
  part(wick,'pot',0xfff6af,0,-0.04,0.08,0.125,0.34,0.14,0,0,0,true)
  const light=new T.PointLight(0xff9025,3.2,4.1)
  wick.add(light)
  return { g,wick }
}
export function cart(root) {
  const g=group(root), wheels=[]
  part(g,'block',oak,0,0.63,0,2.8,0.21,1.48)
  for (const s of [-1,1]) {
    part(g,'block',0xa95832,0,0.94,s*0.74,2.86,0.45,0.1)
    part(g,'block',gold,0,1.16,s*0.74,2.91,0.06,0.15)
    part(g,'post',oak,2,0.77,s*0.48,0.125,2.3,0.125,Math.PI/2)
    const w=part(g,'wire',ink,0,0.59,s*0.9,1.18,1.18,1.1)
    for (let i=0;i<4;i++) part(w,'block',rope,0,0,0,0.075,1.02,0.09,i*Math.PI/4)
    part(w,'post',gold,0,0,0,0.25,0.28,0.25,0,Math.PI/2)
    wheels.push(w)
  }
  for (let i=0;i<3;i++) sack(g,0.64-i*0.69,1.02,0).scale.y=0.35
  const cloth=group(g,-1.41,1.22,0)
  part(cloth,'block',teal,1.42,0,0,2.84,0.13,1.88)
  for (const x of [0.19,2.65]) part(cloth,'block',gold,x,0,0,0.095,0.16,1.91)
  return { g,cloth,wheels }
}
