import { Vector3 } from 'three'
import { tie, tag, part, group, sack, gold, oak, red, rope, teal, ink } from './kit.js'
import { person, cart, tablet, waiting } from './props.js'

export function tracks({root,frame,mark,walk,feet}) {
  // The four altars share one podium. Keep to the open ground south of them.
  // The sweeper waits at the court's west entrance. Pass on the altar
  // side of her so she can turn towards Lucius without covering a print.
  const stops=[[-14,0],[-12,-1.8],[-4,-2.15],[4,-2],[12,0]]
  const keys=['heel','toe','print','rut']
  for (let i=0;i<4;i++) {
    const [x,z]=stops[i+1]
    const pair=group(root,x,0.05,z)
    for (const s of [-1,1]) {
      const g=group(pair,0.34*s,0,0.31*s)
      g.scale.setScalar(1.48)
      part(g,'pot',teal,0,0,0,0.52,0.09,0.26)
      part(g,'pot',ink,-0.33,0,0,0.22,0.08,0.22)
      for (let j=-1;j<=1;j++) part(g,'pot',teal,0.32,0,0.075*j,0.11,0.07,0.065)
    }
    if (i===3) for (const s of [-1,1]) part(pair,'block',oak,0.23,0,s*0.59,1.94,0.035,0.065)
    mark(keys[i],pair,'Lucius',['Wet heels by the first altar.','There’s another pair at the next altar.','He turned here. Look, by the third porch.','Those wheel marks lead to the cart.'][i])
    if (i===3) continue
    for (let j=1;j<9;j++) part(root,'pot',0x406766,x+j*0.89,0.029,z+(stops[i+2][1]-z)*j/9+(-1)**j*0.14,0.45,0.049,0.21)
  }
  const c=cart(root)
  c.g.position.set(13.46,0,-2.05)
  return k=>{
    walk(stops,k)
    // Look along the prints. Keep the heels and Lucius in the same
    // shot, even when he approaches the first altar from the east.
    const [x,z]=feet(), [tx,tz]=stops[Math.min(4,Math.floor(k)+1)]
    const gap=Math.abs(tx-x)
    const width=Math.max(5.25,Math.abs(tz-z)+3.2,gap*0.47+2.6)
    frame((x+tx)/2-gap*0.104,0.46,(z+tz)/2-Math.max(0,k-3),width,0.82,Math.max(7.1,gap*1.79+5.25),-Math.PI/2)
  }
}
export function board({root,mark}) {
  const c=cart(root)
  const carter=person(root,'porter:carter',1.56,-0.91)
  const cord=part(root,'wire',red,0.24,1.15,1,0.51,0.58,0.7)
  mark('cord',cord,'Carter','Pull that red loop.')
  mark('corner',c.cloth,'Lucius','Lift the corner. I can see sacks.',2.47,0.03,0.77)
  mark('cart',c.g,'Carter','Climb in before they see you.',0,1,0.74)
  return k=>{
    cord.position.y=1.15-Math.min(1,k)*0.66
    c.cloth.rotation.z=Math.min(1,Math.max(0,k-1))*0.96
    carter.limbs[0].rotation.x=-0.36-0.46*k
    c.g.position.x=Math.max(0,k-2)*0.5
  }
}
export function haul({root,mark,thumb,frame}) {
  frame(0,0.44,0,4.88,0.82,8.2)
  // At the cove ship's tide line, leave the two working ropes on bare sand.
  const empty=cart(root)
  empty.g.position.set(-1.96,0,-1.82)
  empty.g.rotation.y=-2.09
  empty.cloth.rotation.z=0.32
  empty.g.scale.setScalar(0.84)
  const hook=group(root,2.12,0.12,0.23)
  hook.rotation.y=-0.41
  part(hook,'post',oak,0,0,0,0.12,2.27,0.12,0,Math.PI/2)
  part(hook,'wire',0x667480,0,0,-1.21,0.59,0.71,0.54,0,Math.PI/2)
  for(let i=0;i<4;i++){
    part(root,'wire',rope,1.88,0.07+i*0.085,1.95,1.06,0.86,0.75,0,Math.PI/2)
    part(root,'pot',red,1.36+i*0.3,0.14,2.33+0.13*Math.sin(i*2),0.27,0.26,0.3)
  }
  const load=group(root,0,0,-2.35)
  for (const x of [-0.45,0.45]) sack(load,x,0.52,0)
  const p=person(root,'porter',1.39,-2.71)
  const roll=tablet(load,0,1,0.3)
  mark('roll',roll,'Philippus','There’s a list under the lashing.')
  const ties=[-1,1].map((s,i)=>{
    const g=part(root,'wire',i?0xfff2c6:red,s*0.66,0.29,1.9,0.7,0.74,0.82,0,-1)
    mark(i?'white':'red',g,'Philippus',i?'Now the other line’s tight.':'Pull the straight line. Leave the slack one.')
    const line=Array.from({length:9},()=>part(root,'post',rope,0,0,0,0.09,1,0.09))
    thumb(g,line[4])
    return {g,line,s}
  })
  return k=>{
    const u=Math.min(k,2)
    load.position.z=-2.35+u*1.43
    load.rotation.z=Math.sin(k*Math.PI)*0.12
    p.limbs[0].rotation.x=-0.91-Math.abs(Math.sin(k*Math.PI))
    ties.forEach(({g,line,s},i)=>{
      const slack=0.5+(i?1:-1)*0.5*Math.cos(u*Math.PI)
      g.position.z=2.25-0.55*slack
      const end=load.position.z, span=g.position.z-end
      const x=j=>s*(0.66+slack*0.41*Math.sin(j*Math.PI/3))
      line.forEach((o,j)=>{
        const dx=x(j+1)-x(j)
        o.position.set((x(j)+x(j+1))/2,0.27,end+(j+0.5)*span/9)
        o.rotation.set(Math.PI/2,Math.atan2(dx,span/9),0,'YXZ')
        o.scale.y=Math.hypot(dx,span/9)+0.04
      })
    })
    roll.position.y=1+Math.max(0,k-2)*0.79
  }
}
export function load({root,mark,thumb,frame}) {
  frame(0,0.69,0,4.9,0.86,6.7)
  const dry=sack(root,-0.72,0.58,1.45)
  // Only the gangplank. The barge at this landing belongs to barge.js.
  const plank=group(root)
  for (let i=-3;i<=3;i++) part(plank,'block',i%2?oak:rope,0,0.36-0.1*i,i*0.39,1.63,0.19,0.38)
  const man=person(root,'porter:weigher',0.41,-1.11)
  man.g.position.y=0.76
  const line=part(root,'wire',rope,-0.83,1.34,-1.04,0.8,0.89,0.88,0,-0.52)
  thumb(line,part(line,'post',rope,0,-0.66,0,0.09,0.81,0.09))
  const fast=part(root,'post',oak,1.36,0.77,-0.87,0.29,1.54,0.29)
  tag(fast,'fast')
  thumb(fast)
  for(const y of [0.32,0.46]) part(fast,'post',rope,0,y,0,0.4,0.14,0.4)
  mark('deck',line,'Nonius','Throw me the loose end. I’ll stop the sack.')

  mark('dry',dry,'Nonius','Mind the dry sack.')
  mark('plank',plank,'Nonius','Up the plank, now.')
  return k=>{
    dry.position.set(-0.72+Math.min(1,k)*0.72,0.58+0.19*k,1.45-Math.max(0,k-1)*1.13)
    dry.rotation.x=-k*3
    line.position.x=-0.83+0.71*Math.max(0,k-2)
    line.rotation.z=-Math.max(0,k-2)*1.5
    man.limbs[1].rotation.x=-0.85*Math.max(0,k-2)
  }
}
export function crane({root,mark,frame,walk}) {
  frame(0,1.53,0,5.37,0.43,6.25)
  // Leave the quay open between the sling and the waiting bargeman.
  for(const [x,y,z] of [[-2.61,.5,-1.56],[-1.8,.5,-1.5],[-2.2,1.31,-1.51],[-2.3,.5,-.67]])
    sack(root,x,y,z,false,teal)
  for(const [x,z] of [[2.33,-.68],[2.98,-.88],[2.72,-.17],[-3.12,-.47]]){
    const jar=group(root,x,0,z)
    part(jar,'pot',0xac4a2c,0,.54,0,.69,1.15,.69)
    part(jar,'post',0xd37342,0,1.1,0,.28,.38,.28)
    part(jar,'post',oak,0,1.29,0,.37,.09,.37)
    for(const s of [-1,1])part(jar,'wire',0xb55730,s*.23,.97,0,.25,.42,.6)
  }
  const post=part(root,'post',oak,-1.41,0.42,0.88,0.52,0.84,0.52)
  part(post,'post',gold,0,0.39,0,0.71,0.22,0.71)
  part(root,'block',oak,1.82,2,-1.48,0.31,4,0.32)
  const boom=part(root,'block',rope,0,0,0,0.27,1,0.27)
  const brace=part(root,'block',oak,0,0,0,0.16,1,0.16)
  const hub=new Vector3(1.82,3.66,-1.48), pulley=new Vector3()
  const wheel=part(root,'wire',gold,0,0,0,.42,.42,.85)
  const g=group(root)
  const hook=part(g,'wire',gold,0,1.63,0,0.51,0.58,0.83)
  const line=part(root,'post',rope,0,0,0,0.08,1,0.08)
  const sling=part(g,'wire',red,0,0.86,0.34,1.29,1.42,0.65)
  const dry=sack(g,0,0.59,0)
  mark('bollard',post,'Nonius','Get behind that post until the load’s down.')
  mark('hook',hook,'Nonius','Lift the hook out.')
  mark('sling',sling,'Nonius','Now pull the red sling clear.',0.6,0,0)
  mark('dry',dry,'Lucius','That sack’s for Prima.')
  return k=>{
    walk([[0,1.68],[-1.47,1.6]],Math.min(k,1))
    const u=Math.min(1,k), w=Math.min(1,Math.max(0,k-1))
    g.position.set(-0.79+1.35*u,1.25*(1-u),-0.69+0.74*u)
    hook.position.y=1.63+w*0.8
    pulley.copy(g.position)
    pulley.y=3.66
    wheel.position.copy(pulley)
    tie(boom,hub,pulley)
    tie(brace,new Vector3(1.82,2.33,-1.48),hub.clone().lerp(pulley,.62))
    tie(line,pulley,hook.position.clone().add(g.position))
    sling.position.x=Math.min(1,Math.max(0,k-2))*1.11
    dry.position.z=Math.max(0,k-3)*1.11
  }
}
export function settle({root,mark,frame}) {
  frame(0,1,0,4.79,0.44,5.36)
  waiting(root)
  const a=person(root,'flavia',-1.32,-0.65,0.22)
  const b=person(root,'rufus',1.12,-0.65,-0.22)
  const board=tablet(root,-1.25,1,0.05)
  const purse=part(root,'pot',0xb54e22,1,1,0.06,0.56,0.63,0.46)
  for (const y of [0.27,0.33]) part(purse,'post',gold,0,y,0,0.24,0.067,0.24)
  const roll=tablet(root,-0.45,0.67,1.18)
  roll.scale.setScalar(1.31)
  const stylus=part(root,'post',gold,0.81,0.66,1.31,0.13,1,0.13,-0.43)
  part(root,'block',oak,0,0.17,1.19,2.19,0.34,0.89)
  mark('roll',roll,'Flavia','Forty-five denarii. Read it loud enough for the back of the queue.')
  mark('stylus',stylus,'Prima','Give me that stylus. I’ll cross him off.')
  mark('flavia',board,'Flavia','My board makes the list public.')
  mark('rufus',purse,'Rufus','Seventy-five if you let me do the talking.')
  return (k,t,path)=>{
    a.limbs[2].rotation.x=-1.37
    b.limbs[0].rotation.x=-1.31
    stylus.visible=k<1.84
    roll.position.y=0.87+0.46*Math.min(1,k)
    roll.position.z=1.18-0.78*Math.max(0,k-2)
    roll.position.x=-0.26+0.26*Math.min(1,k)+(path.at(-1)==='rufus'?1:-1)*Math.max(0,k-2)
  }
}
