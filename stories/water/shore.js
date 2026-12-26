import { tag, group, part, sack, bowl, gold, oak, red, teal, rope, ink } from './kit.js'
import { person, desk, lamp, seal, tablet } from './props.js'

export function queue({root,mark}) {
  const prima=person(root,'vendor:prima',-1.27,0.12,0.48)
  const coat=person(root,'eques',0.29,-0.62,-0.12)
  const brother=person(root,'porter:brother',1.42,-3.69)
  sack(brother.g,0.49,1.42,0,true)
  const wet=part(root,'pot',teal,1.49,0.04,-3.1,0.77,0.065,1.24)
  mark('prima',prima.g,'Prima','Come here. Listen to the names.',0,1.04,0.22)
  mark('coat',coat.g,'Prima','Look who’s answering to Aulus.',0,1.04,0.21)
  const first=bowl(root,-0.31,1.11,0.07)
  tag(first,'first')
  const second=bowl(root,1.01,1.27,0.19)
  seal(second,0,0,0.34,true).scale.setScalar(0.62)
  mark('second',second,'Prima','Grab the bowl with the red seal.')
  const loaves=[-1,1].map(s=>part(prima.g,'pot',gold,s*0.45,0.91,0.47,0.44,0.21,0.37))
  return (k,t)=>{
    coat.limbs[0].rotation.x=-1.18
    coat.limbs[2].rotation.x=-1.35-Math.sin(t*2)*0.09
    second.position.y=1.26+Math.min(k,1)*0.28+0.07*Math.sin(2*t)
    second.position.z=0.19+Math.max(0,k-2)*0.9
    first.rotation.z=0.06*Math.sin(3*t)
    wet.scale.x=0.88+0.12*Math.sin(t)
    loaves.forEach((o,i)=>o.visible=k>1+i*0.8)
  }
}
export function wax({root,mark,frame}) {
  frame(0,1.36,0,3.66,0.63,3.9)
  desk(root)
  person(root,'flavia',0,-1.55)
  const clean=bowl(root,-1.15,1.16,-0.21)
  const rim=bowl(root,0,1.19,0.08)
  clean.scale.setScalar(1.28)
  rim.scale.setScalar(1.42)
  const smooth=seal(clean,0,0.04,0.36,false)
  tag(smooth,'smooth')
  const stamp=seal(root,0,1.25,0.64,true)
  stamp.rotation.y=-0.62
  part(stamp,'block',0xffb06d,0.31,-0.045,0.11,0.22,0.19,0.12,0.46)
  const pick=part(root,'block',0xffdc99,-0.65,1.01,0.63,0.13,0.1,0.64,0,0,0.68)
  const list=tablet(root,1.11,1.36,-0.06)
  mark('wax',stamp,'Prima','Find the wax that’s curling up.')
  mark('tail',pick,'Clerk','Slip the bone point under the tail.')
  mark('tablet',list,'Prima','Keep that seal. Here, take the names as well.')
  return k=>{
    stamp.rotation.z=Math.min(k,1)*0.26
    stamp.position.y=1.25+Math.max(0,Math.min(k-1,1))*0.63
    pick.position.x=-0.65+Math.max(0,Math.min(k-1,1))*0.61
    list.position.y=1.36+Math.max(0,k-2)*0.52
  }
}
function post(root,x,z) {
  const g=group(root,x,0,z)
  part(g,'post',oak,0,0.62,0,0.37,1.24,0.35)
  part(g,'post',gold,0,1.19,0,0.65,0.15,0.65)
  for (const h of [0.8,0.93]) part(g,'post',rope,0,h,0,0.41,0.11,0.41)
  return g
}
export function lamps({root,mark}) {
  const nysa=person(root,'nia',0,-1.22)
  nysa.limbs[0].rotation.x=-1.6
  const fixed=post(root,1.05,0.12)
  const lower=lamp(root,-1.17,0.7,0.51)
  const upper=lamp(root,-0.23,0.85,-0.51)
  part(root,'block',oak,-1.09,0.28,0.51,0.88,0.57,0.74)
  lower.wick.visible=false
  mark('lamp',lower.g,'Nysa','Take the cold lamp off the box.')
  mark('post',fixed,'Nysa','Set it on that post.',0,1.08)
  mark('wick',upper.wick,'Nysa','Now touch my flame to the wick.')
  return k=>{
    const a=Math.min(k,1), b=Math.min(1,Math.max(0,k-1))
    lower.g.position.set(-1.17+2.22*b,0.7+1.12*a-0.4*b,0.51-0.39*b)
    upper.g.position.x=-0.23+Math.max(0,k-2)*0.96
    upper.g.position.y=0.85+Math.max(0,k-2)*0.72
    lower.wick.visible=k>2.75
  }
}
export function guide({root,mark,thumb,frame,walk}) {
  const fixed=post(root,0.94,2.1)
  lamp(fixed,0,1.4,0)
  const flame=lamp(root,-0.15,1.06,1.3)
  const nysa=person(root,'nia',1,-4.6)
  nysa.limbs[0].rotation.x=-2.73
  // A little rowing skiff on the shoal, separate from Nonius's shared passage.
  const skiff=group(root,-5.1,0,-3.8)
  part(skiff,'pot',oak,0,0.1,0,1.28,0.66,3.8)
  part(skiff,'pot',teal,0,0.27,0,1.31,0.42,3.81)
  part(skiff,'post',rope,0,0.89,0,0.09,3,0.09,1.32)
  person(skiff,'porter:brother',0,0).g.scale.setScalar(0.79)
  const stone=part(root,'pot',0xc49c71,0.09,0.14,-0.19,0.95,0.28,0.85)
  const reeds=group(root,-0.69,0,-2.46)
  for (const i of [-1,0,1]) part(reeds,'cone',0xa49b45,i*0.19,0.53,0,0.14,1.04,0.13,-i*0.3)
  mark('flame',flame.g,'Nysa','Bring that lamp up here. From his boat they look like one.')
  mark('stone',stone,'Nysa','Stand on the pale rock.')
  mark('reed',reeds,'Nysa','A bit further. By the reeds.',0,0.52)
  // Both iron hoops can hold the river light. Only the high one
  // separates it from the lower lamp as seen from the barge.
  const high=part(root,'wire',gold,0.36,2,-4.23,0.88,1.07,1.11,0,-0.5)
  const low=part(root,'wire',gold,-1.69,0.74,-3.89,0.88,1.07,1.11,0,-0.5)
  thumb(low,part(root,'post',oak,-1.69,0.43,-4.01,0.15,0.86,0.15))
  tag(low,'low')
  thumb(low,low,undefined,0.55)
  mark('nysa',high,'Nysa','Which hoop can the bargeman see over the reeds?')
  const stops=[[-0.16,1.31],[-0.16,1.31],[0.09,-0.19],[-0.42,-2.46],[0.44,-4.29]]
  return k=>{
    const [x,z]=walk(stops,k)
    flame.g.position.set(x,1.06+Math.min(k,1)*0.94,z)
    skiff.position.set(-4.66+k*0.28,0,-4.5+k*1.33)
    skiff.rotation.y=0.26-0.09*k
    frame(-1.78,0.65,-0.96,8.46,0.79,11.55)
  }
}
export function scales({root,mark}) {
  const p=person(root,'porter',-0.3,-0.42)
  p.limbs[2].rotation.x=-1.34
  const dry=sack(root,0.65,1.07,0.31)
  dry.scale.setScalar(0.73)
  const cargo=sack(root,-1.25,0.5,0)
  tag(sack(root,1.33,0.52,-0.52,false,teal),'other')
  mark('philippus',p.g,'Philippus','Come and see what they pay for.',0,1.09,0.19)
  mark('sample',dry,'Philippus','Feel this one. Dry as dust. See the red band?')
  mark('ship',cargo,'Philippus','Which sack by my feet has the same band?')
  return k=>{
    dry.position.y=1.07+0.37*Math.min(k,1)
    p.limbs[0].rotation.z=0.9*Math.max(0,k-1)
    cargo.rotation.z=0.22*Math.max(0,k-2)
  }
}
export function shoulder({root,mark}) {
  const p=person(root,'hero',1.09,-0.27,-0.38)
  const bottom=sack(root,-0.85,0.52,0.6,true)
  for (const [x,y,z] of [[-1.27,0.5,-0.5],[-0.42,0.5,-0.45],[-0.93,1.38,-0.45]]) tag(sack(root,x,y,z,false,teal),'other')
  const tie=part(root,'wire',gold,-0.85,1.04,0.71,0.43,0.46,0.59)
  mark('bottom',bottom,'Philippus','Look for the red band. See that wet patch?',0,-0.08)
  mark('knot',tie,'Lucius','I can lift it by the loop.')
  mark('shoulder',p.g,'Lucius','Up on my shoulder, then.',-0.42,1.42)
  return k=>{
    const u=Math.min(1,Math.max(0,k-1)), w=Math.max(0,k-2)
    bottom.position.set(-0.85+0.42*u+w*0.87,0.52+u*0.82+w*0.28,0.6-w*0.67)
    bottom.rotation.z=-w*0.88
    tie.position.copy(bottom.position)
    tie.position.y+=0.58
    tie.visible=k<2.15
    p.limbs[0].rotation.x=-0.55-u*1.41
  }
}
export function weigh({root,mark,thumb,frame}) {
  frame(0,1.85,0.38,5.46,0.39,6.34)
  // Suspend the wet load in front of the city's bronze weights.
  const beam=group(root,0,3.55,0.22)
  const pin=part(beam,'cone',red,0,-0.6,0.14,0.26,1.28,0.23,Math.PI)
  part(beam,'seal',gold,0,0,0.14,0.38,0.17,0.38,0,Math.PI/2)
  const pan=group(root,1.63,1.63,0.93)
  part(pan,'post',gold,0,0,0,1.26,0.12,1.14)
  for (const s of [-1,1]) thumb(pan,part(pan,'post',rope,s*0.24,0.96,-0.42,0.045,2.16,0.045,s*0.24,-0.4))
  const load=sack(root,-0.64,0.57,0.99,true)
  const wet=part(root,'pot',teal,1.09,0.047,1.45,1.74,0.077,0.99)
  const drops=Array.from({length:7},(_,i)=>part(root,'pot',0x5bc9d7,1.12+i*0.084,0,1.29,0.072,0.17,0.073))
  mark('load',load,'Lucius','Take the sack by the neck.')
  mark('pan',pan,'Philippus','Tip it onto the empty pan.')
  mark('pin',pin,'Philippus','Free the red pointer.',0,0.17)
  mark('spill',wet,'Lucius','What’s that running between my toes?')
  return (k,t)=>{
    const a=Math.min(1,k),u=Math.min(1,Math.max(0,k-1)),v=Math.min(1,Math.max(0,k-2))
    beam.rotation.z=0.14-0.53*v
    pan.position.y=1.63-0.29*v
    pan.scale.y=1+v*0.15
    load.position.set(-0.64+2.27*u,0.57+a*1.62+(pan.position.y-1.63)*u,1.23-0.27*u)
    load.rotation.z=-u*1.49
    wet.visible=v>0
    wet.scale.setScalar(v+0.22*Math.max(0,k-3))
    drops.forEach((o,i)=>{ o.visible=v>0; o.position.y=0.07+((i/7+t*1.67)%1)*pan.position.y })
  }
}
export function copy({root,mark,frame}) {
  frame(0,0.94,1.38,4.31,0.59,4.4)
  const sill=part(root,'block',0xd1ab83,1.07,0.38,0.62,1.34,0.76,0.77)
  const dry=sack(root,-0.98,0.51,1.08)
  const wax=seal(root,0,0.91,1.04,true)
  for (const x of [-1.17,0,1.17]) {
    const g=seal(root,x,2.21,-0.16,x===0)
    if (x!==0) tag(g,'single')
    else mark('double',g,'Philippus','Which one has two tails?')
  }
  mark('dry',dry,'Philippus','Keep the dry sample off the ground.')
  mark('sill',sill,'Philippus','Put it on the stone sill.')
  mark('impression',wax,'Lucius','Let’s see that bowl seal again.')
  return k=>{
    const a=Math.min(1,Math.max(0,k-1))
    dry.position.set(-0.98+2.04*a,0.51+Math.min(k,1)-0.23*a,1.08-0.46*a)
    wax.position.y=0.91+Math.max(0,k-2)*0.51
    wax.position.x=-0.69*Math.max(0,k-3)
  }
}
