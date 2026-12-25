import { CylinderGeometry, TorusGeometry, SphereGeometry } from 'three'
import { box, shape, group, V } from '../parts/props.js'
import { close } from '../parts/close.js'
import { touch } from '../parts/touch.js'
import { paths } from './rules.js'
import { large } from './story.js'
import { opening } from './ending.js'

const red=0xb72920, green=0x087849, blue=0x1b476a, gold=0xf6b647, linen=0xffe2ab, oak=0x794431
const bar = (p,c,x,y,w,h,z=.03)=>box(p,c,x,y,z,w,h,.035)
const ring = (p,c,x=0,y=0,r=.08)=>shape(p,new TorusGeometry(r,.023,8,20),c,x,y,.03)
function stitch(p,c=green) {
  for (const a of [-.68,.92]) bar(p,c,0,0,.045,.22).rotation.z=a
}
function key(p) {
  ring(p,gold,-.075,0,.067)
  bar(p,gold,.085,0,.21,.042)
  bar(p,gold,.16,-.038,.04,.095)
}
function scrap(p,c) {
  bar(p,linen,0,0,.32,.42)
  for (let i=-1;i<=1;i++) bar(p,c,-.02,i*.095,.2,.021,.058)
}
function coins(p) {
  for (let i=-1;i<=1;i++) {
    const x=i*.08,y=i%2*.049
    shape(p,new CylinderGeometry(.084,.084,.025,14),gold,x,y,.04+i*.03).rotation.x=Math.PI/2
    ring(p,0x99521a,x,y,.044).position.z=.06+i*.03
  }
}
export function tunic(p,c) {
  bar(p,c,0,0,.42,.64)
  for (const s of [-1,1]) bar(p,c,s*.24,.18,.18,.24).rotation.z=s*.42
  bar(p,oak,0,.28,.14,.09,.055)
  bar(p,red,0,-.24,.42,.04,.055)
}
function purse(p) {
  shape(p,new SphereGeometry(.141,12,8),oak,0,-.02,0).material.emissiveIntensity=.09
  bar(p,gold,0,.09,.2,.051,.13)
  ring(p,gold,0,.16,.048)
}
function peg(p) {
  bar(p,oak,0,0,.3,.32).material.emissiveIntensity=.08
  bar(p,linen,0,0,.24,.23,.054).material.emissiveIntensity=.14
  ring(p,gold,0,.135,.05).position.z=.09
  for (const y of [-.05,.03]) bar(p,red,0,y,.18,.017,.09).material.emissiveIntensity=0
}
function towel(p) {
  box(p,red,0,0,0,.43,.45,.078)
  for (const y of [-.17,-.12]) bar(p,linen,0,y,.43,.026,.044)
  const wax=group(p,.08,.055,.051)
  scrap(wax,red)
  wax.scale.setScalar(.57)
  wax.rotation.z=-.18
}

// The shared table faces the lens. The lid pivots about its back edge
// in the same coordinates as the lock, inner lining and folded towel.
function coffer({work,hero,root},marks,still) {
  // Slide the table alongside Lucius so the open lid clears his face.
  for (const m of root.children) if (m.isMesh) {
    m.position.x=.50+m.position.x*.68
    m.scale.x=.68
  }
  work.position.set(.5,1.24,.53)
  work.scale.x=.86
  work.rotation.x=-1.32
  hero.g.position.set(-.68,0,.13)
  hero.g.rotation.y=1.25
  hero.limbs[2].rotation.x=-.36
  const hinge=group(work,0,.42,.05)
  hinge.name='chest hinge'
  box(work,0x351c18,0,0,-.18,1.36,.84,.06)
  for (const sign of [-1,1]) {
    box(work,oak,sign*.635,0,-.07,.09,.84,.24)
    box(work,oak,0,sign*.386,-.07,1.26,.07,.24)
    for (const x of [-.42,.42]) box(work,gold,x,sign*.427,-.07,.077,.02,.24)
  }
  for (let i=0;i<4;i++) box(hinge,i%2?oak:0x935535,0,-.105-i*.21,0,1.39,.203,.094)
  for (const x of [-.42,.42]) {
    box(hinge,gold,x,-.42,0,.073,.86,.112)
    box(hinge,0x532c19,x,0,0,.18,.093,.135)
  }
  const cloth=group(work,-.31,-.055,-.08)
  cloth.name='red towel'
  towel(cloth)
  const start=cloth.position.clone()
  let open=false,elapsed=0
  function tick(dt) {
    if (!open) return
    elapsed=Math.min(1,elapsed+dt/.55)
    hinge.rotation.x=-1.78*elapsed*elapsed*(3-2*elapsed)
    marks.cloth.visible=elapsed===1
    if (marks.cloth.visible) {
      start.x=marks.cloth.position.x
      start.y=Math.max(-.11,marks.cloth.position.y)
      cloth.position.copy(start)
    }
  }
  return {
    move(name) {
      if (name==='bow') key(marks.lock)
      if (name==='lock') marks.lock.rotation.z=-Math.PI/2
      if (name==='lid') {
        marks.lock.visible=false
        open=true
        if (still) tick(1)
      }
      if (name==='cloth') root.attach(cloth)
    },
    restore:()=>tick(1),tick,
    lift(t) {
      const u=still?1:Math.min(1,t/.88)
      hero.limbs[0].rotation.x=-.97-.85*u
      const hand=root.worldToLocal(hero.joints[0].localToWorld(V(0,-.296,0)))
      cloth.position.copy(root.worldToLocal(work.localToWorld(start.clone()))).lerp(hand,u)
      cloth.position.y+=.34*Math.sin(Math.PI*u)-.28*u
      cloth.rotation.x=work.rotation.x*(1-u)
      cloth.scale.y=1+.62*u
    }
  }
}
const remove = m=>{m.visible=false}
const fold = m=>{m.scale.y=.23}
const turn = m=>{m.rotation.z=-1.1}
const table = {
  pegs:[
    [-.18,-.57,'Find my crooked green cross.',stitch],
    [.13,.37,'Same stitch. Lift that tunic.',stitch],
    [.13,.68,'Take the key behind the collar.',key,remove,'snap']
  ],
  chest:[
    [-.51,.27,'Fit the key into the brass lock.',key,remove],
    [.07,-.25,'Turn the lock.',p=>{ring(p,gold);bar(p,oak,0,0,.04,.14)},turn,'snap'],
    [.23,.22,'Lift the wooden lid.',p=>bar(p,oak,0,0,.42,.11),remove,'door'],
    [-.31,-.055,'Pull out the red towel.',p=>ring(p,gold,0,0,.11),remove,'water',-.005]
  ],
  heat:[
    [-.48,.2,'Lift the stiff corner.',p=>bar(p,red,0,0,.25,.29),turn],
    [.39,.19,'Hold it over the coals.',p=>{for (const x of [-.1,0,.1]) ring(p,red,x,0,.057)},fold,'fire'],
    [-.04,-.22,'Peel the warm wax away.',p=>ring(p,oak,0,0,.116),remove,'snap']
  ],
  steam:[
    [-.45,.04,'Unroll the warm scrap.',p=>shape(p,new CylinderGeometry(.08,.08,.83,14),linen,0,0,0),remove],
    [.48,-.28,'Hold this corner flat.',p=>bar(p,linen,0,0,.22,.18),remove],
    [.27,.23,'Find my name in red.',p=>stitch(p,red)],
    [-.24,-.25,'There I am again in blue!',p=>stitch(p,blue)]
  ],
  join:[
    [-.42,.12,'Take his half of the list.',p=>scrap(p,blue),remove],
    [.42,-.12,'Bring the red half across.',p=>scrap(p,red),remove],
    [0,.19,'Press the tear flat.',p=>bar(p,oak,0,-.07,.052,.38),remove],
    [0,-.23,'Check the laundry mark.',p=>stitch(p,red),turn]
  ],
  hem:[
    [0,.48,'Lift the tunic off the hook.',p=>ring(p,gold),remove],
    [-.34,-.36,'Pull the loose red thread.',p=>ring(p,red),remove,'snap'],
    [.24,-.43,'Catch the coins in the hem.',coins,remove,'coin']
  ],
  list:[
    [-.06,-.22,'Put the coins back in the chest.',coins,remove,'coin'],
    [.05,.21,'Lift the list. Who gets it?',p=>scrap(p,red),remove],
    [-.5,.22,'Peg to warn. Purse for 20 denarii.',peg],
    [.49,-.18,'Sell to Pylades.',purse]
  ]
}
const replies = {
  pegs:['Syrus','That’s the key he charged me for losing.'],
  chest:['Syrus','The wax will crack. Try a little heat.'],
  heat:['Syrus','He raised oysters too, down at Lake Lucrinus.'],
  steam:['Syrus','Catch that man in red!'],
  join:['Syrus','Those towels go to the big baths.'],
  hem:['Bath Plug','My tunic.']
}

export function linenWork(ctx,id,at) {
  const kind = ['pegs','hem'].includes(id)?'peg':id==='steam'?'wall':'table'
  // The bath's raised floor mosaic and the old map's garden are
  // above street level. Caracalla on the large map already supplies a deck.
  const rise=id==='hem'?(large?0:.21):id==='join'?0:.17
  const room=rise?{...ctx,floor:(x,z)=>(ctx.floor(x,z)??0)+rise}:ctx
  const view = close(room,kind,{...at,yaw:kind==='peg'?-Math.PI/2:0})
  const { work } = view
  const names = paths[id].split(' ')
  if (id==='list') names.push('warn','sell')
  const marks = {}, extras = {}
  const bare = ['pegs','chest','hem'].includes(id)
  if (bare) for (const m of [...work.children]) m.visible=false
  if (kind!=='table') {
    // Work to Lucius's right, close enough to read the marks on a phone.
    view.hero.g.rotation.y=1.23
    view.hero.g.position.set(-.73,0,-.05)
    view.hero.limbs[2].rotation.x=-.21
    work.position.set(.49,1.2,.67)
    const stand=group(view.root,work.position.x,0,work.position.z-.25)
    const height=id==='pegs'?2.09:1.68
    box(stand,oak,0,height/2,0,.105,height,.12)
    box(stand,oak,0,.05,0,.68,.1,.38)
  }
  if (kind==='peg') {
    // A high peg and a low one leave room to lift the second tunic.
    const pair=id==='pegs'
    if (pair) bar(work,oak,.035,.805,.024,.17,-.014)
    for (const [x,y] of pair?[[-.18,-.48],[.13,.46]]:[[0,0]]) {
      box(work,oak,0,y+.44,-.15,1.01,.09,.13)
      box(work,gold,x,y+.42,-.03,.065,.064,.27)
      const hanger=group(work,x,y,0)
      hanger.name='hanging tunic'
      tunic(hanger,linen)
      hanger.scale.setScalar(pair?1.34:1.6)
      if (x>=0) extras.shirt=hanger
      else extras.first=hanger
    }
  }
  if (id==='steam') {
    work.position.x=.54
    work.scale.set(.84,1.33,1)
    // Keep the paper rolled over its writing until the first touch.
    extras.roll=group(work)
    for (const o of [...work.children]) if (o!==extras.roll && o.position.z>=0) extras.roll.add(o)
    extras.roll.visible=false
    bar(work,linen,-.52,0,.18,.83,.013)
  }
  const chest=id==='chest' ? coffer(view,marks,ctx.still) : null
  if (id==='heat') view.paper.scale.x=.58
  if (id==='join'||id==='list') {
    work.position.z=.64
    work.scale.set(1.19,1.16,1)
    for (const j of [0,2]) view.hero.limbs[j].rotation.x=-1.37
    for (const m of work.children) if (m!==view.cloth) m.visible=false
    if (id==='list') {
      // The payment chest stays on the table while the list changes hands.
      bar(work,oak,-.48,-.24,.4,.3)
      bar(work,0x381d13,-.48,-.24,.32,.22,.058)
      for (const x of [-.61,-.35]) bar(work,gold,x,-.38,.04,.056,.08)
    }
  }
  if (id==='steam') for (const sign of [-1,1])
    for (const y of [-.1,0,.1]) bar(extras.roll,sign===1?red:blue,.25*sign,y,.32,.02)
  const rows = table[id].map(([x,y,line,draw,move,sound,z=.106],i)=>{
    const name=names[i]
    return {name,at:[x,y,z],line,sound,next:name==='warn'?undefined:names[i+1],
      make(parent){
        const m=marks[name]=group(parent)
        draw(m)
        if (id==='steam' && name!=='curl') m.visible=false
        if (name==='key'||name==='cross'||name==='cuff'||name==='coins') m.scale.setScalar(1.43)
        if (name==='corner') m.rotation.x=.55
        if (name==='left'||name==='right') {
          m.scale.setScalar(1.52)
          for (const line of m.children.slice(1)) line.material.emissiveIntensity=0
        }
        if (name==='tear'||name==='knot') m.visible=false
        if (name==='sell'||name==='warn') m.scale.setScalar(1.32)
        if (name==='sell') m.rotation.x=-.17
        if (name==='key'||name==='coins'||name==='cloth') m.visible=false
        return m
      },
      move(m) {
        move?.(m)
        if (name==='cross') {
          extras.first.rotation.z=-.29
          m.rotation.z=-.29
        }
        if (name==='curl') {
          extras.roll.visible=marks.corner.visible=marks.red.visible=marks.blue.visible=true
        }
        if (name==='red'||name==='blue') {
          if (name==='blue') m.getObjectByName('glint').visible=false
          ring(m,name==='red'?red:blue,0,0,.14).scale.y=.7
        }
        if (name==='cuff') { remove(extras.shirt); remove(m); marks.key.visible=true }
        if (chest) chest.move(name)
        if (name==='hook') {
          extras.shirt.rotation.z=-.21
          extras.shirt.position.y=.12
        }
        if (name==='thread') {
          extras.shirt.rotation.z=0
          marks.coins.visible=true
        }
        if (name==='left'||name==='right') {
          const left=name==='left'
          const half=group(work,left?-.244:.244,0)
          half.scale.setScalar(1.52)
          scrap(half,left?blue:red)
          if (!left) marks.tear.visible=true
        }
        if (name==='tear') marks.knot.visible=true
        if (name==='money') coins(group(work,-.48,-.24,.084))
        if (name==='tally') {
          view.hero.limbs[0].rotation.x=-1.83
          const hand=view.hero.joints[0].localToWorld(V(0,-.29,0))
          const list=group(view.root)
          list.position.copy(view.root.worldToLocal(hand)).add(V(-.13,.08,.1))
          list.rotation.set(-.63,0,.3)
          scrap(list,red)
        }
      },
      wrong:name==='lock'?'It needs a key first.':name==='tally'?'The coins belong in the chest.':'Try the lit edge first.'}
  })
  const local=Object.create(ctx)
  local.prompt=(verb,fn,{text})=>{
    const who=id==='list'?'Pylades':id==='join'?'Lucius':'Syrus'
    ctx.prompt(verb,fn,{who,text})
  }
  local.commit=(k,e,after)=>{
    if (id==='list') {
      return ctx.commit(k,e,opening(view,e.choice))
    }
    const [who,text]=replies[id]
    const lines=[{at:0,who,text}]
    if (id==='heat') {
      lines[0].at=2.8
      lines.unshift({at:0,who,text:'They say Orata made his name with raised bath floors.'})
    }
    if (id==='hem') lines.push({at:1.4,who:'Lucius',text:'Your money?'},{at:2.9,who,text})
    return ctx.commit(k,e,{seconds:id==='heat'?5.4:id==='hem'?4.4:2.4,lines,run(c,t){
      after?.run(c,t)
      chest?.lift(t)
    }})
  }
  const part=touch(local,view,id,rows)
  if (chest) {
    chest.restore()
    const tick=part.tick
    part.tick=dt=>{tick(dt);chest.tick(dt)}
  }
  // A gold glow directly on a stitch turns green thread yellow.
  // Let a small brass ring carry the light instead.
  if (id==='steam'||id==='pegs') {
    const glints=[]
    for (const name of ['cross','cuff','red','blue']) if (marks[name]) {
      const m=marks[name]
      m.traverse(o=>{if (o.material) o.material.emissiveIntensity=0})
      const glint=ring(m,gold,0,0,.157)
      glint.name='glint'
      glint.scale.y=id==='steam'?.7:1
      glints.push([name,glint])
    }
    const tick=part.tick
    part.tick=dt=>{
      tick(dt)
      for (const [name,glint] of glints) glint.visible=part.expected===name
    }
  }
  if (id==='steam' && !ctx.data.path?.length) ctx.say('Pylades','That’s my list of households. Unroll it.')
  if (id==='list') {
    // Keep both destinations available. The shared part normally lights
    // just one object. Both use its own 22 px hit test, including drags.
    const tap=part.tap
    part.tap=hit=>{
      const point=view.project(hit.point)
      const from=hit.dragObject && view.project(hit.dragFrom)
      if (part.expected==='tally' && from && part.hitTest('tally',from)) tap({object:hit.dragObject,point:hit.dragFrom})
      if (part.expected==='warn' && hit.object && part.hitTest('sell',point)) {
        ctx.sound('coin')
        local.commit('list',{touched:true,path:['money','tally','sell'],choice:'sell',checkpoint:{}})
      } else tap(hit)
    }
    const tick=part.tick
    part.tick=dt=>{
      tick(dt)
      if (part.expected==='warn') marks.sell.traverse(o=>o.material?.emissive.setHex(0xf99416))
    }
  }
  part.view=view
  return part
}
