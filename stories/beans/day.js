import { Color, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three'
import { box, shape, group, person, V } from '../parts/props.js'
import { set, hands, ease, mix, colours } from './set.js'
import { stone, cloth, relief, heads, shroud, heap, word } from './linen.js'

const inky = new Color(0x3c5290)
export const arms = (p,a,b=a,elbow=-.5)=>{
  p.limbs[0].rotation.x = a
  p.limbs[2].rotation.x = b
  p.joints[0].rotation.x = p.joints[2].rotation.x = elbow
}
export function child(root,x,z,yaw=0) {
  const boy = person(root,'runner:beansboy',x,z)
  boy.g.name = 'Sextus'
  boy.g.scale.setScalar(.64)
  boy.g.rotation.y = yaw
  return boy
}
export function someone(root,model,x,z,yaw=0,name=model==='hero'?'Lucius':model) {
  const p = person(root,model,x,z)
  p.g.name = name
  p.g.rotation.y = yaw
  return p
}
export function purse(parent,x=0,y=0,z=0) {
  const g = group(parent,x,y,z)
  shape(g,new SphereGeometry(.12,14,10),0xb0392c,0,-.03,0)
  shape(g,new CylinderGeometry(.045,.07,.08,12),0x8b2820,0,.09,0)
  shape(g,new TorusGeometry(.055,.018,8,18),0xffcb4d,0,.075,0).rotation.x = Math.PI/2
  for (const s of [-1,1]) box(g,0xffcb4d,s*.05,-.14,.06,.02,.1,.02)
  return g
}
function tub(root,x,z,r=.62) {
  const g = group(root,x,0,z)
  shape(g,new CylinderGeometry(r,r*.9,.74,26,1,true),colours.oak,0,.37,0).material.side = 2
  for (const y of [.16,.6]) shape(g,new TorusGeometry(r*.985,.03,8,36),colours.bronze,0,y,0).rotation.x = Math.PI/2
  const water = shape(g,new CylinderGeometry(r*.95,r*.95,.02,30),colours.water,0,.64,0)
  g.water = water
  return g
}

const wall = { shot:()=>({ eye:V(.35,2.2,5.3), aim:V(.03,.98,.2), width:2.5, height:2.75 }),
  points:[V(-.72,1.75,.35),V(-.72,1,.35),V(.42,1.75,.1),V(.42,.7,.1),V(-.2,1.6,.1),V(1,1.6,.1)] }
function memorial(ctx,at) {
  const view = set(ctx,at,wall), { root } = view
  const hero = someone(root,'hero',-.76,.42,1.15)
  stone(root,.42,1.2,-.02)
  const mason = someone(root,'porter:mason',-1.05,-.95,.5,'Stonecutter')
  const minucius = someone(root,'fuller:minucius',1.4,-.85,-.5,'Minucius')
  box(mason.joints[0],0x9ba3a8,0,-.36,.1,.05,.05,.3)
  // The wash basket and a chisel in front, where the thumb is.
  const basket = group(root,-.12,0,1.12)
  shape(basket,new CylinderGeometry(.36,.27,.3,18,1,true),0xb98242,0,.15,0).material.side = 2
  for (const y of [.05,.27]) shape(basket,new TorusGeometry(y>.1?.355:.29,.024,7,26),0x8c5a2b,0,y,0).rotation.x = Math.PI/2
  shape(basket,new CylinderGeometry(.29,.27,.02,18),0x6b4526,0,.04,0)
  const wash = heap(basket,0,.14,0,1.15)
  box(root,0x8d979c,.72,.03,1.02,.34,.04,.05).rotation.y = .6
  box(root,colours.oak,.9,.05,.8,.09,.09,.24).rotation.y = -.7
  return { view,root,hero,mason,minucius,wash,linen:cloth(root) }
}
const S = [.42,1.2]
// Where the linen hangs in front of the stone: loose, or pressed into the carving.
function hung(k,t) {
  return (u,v)=>{
    let w = 0
    for (const [name,[x,y,r]] of Object.entries(heads)) w += k(name)*Math.exp(-(((u-x)**2+(v-y)**2)/(r*r*2.6)))
    w = Math.min(1,w*1.25)
    const drop = k('lift'), top = .81
    const loose = .23+.035*Math.sin(u*8+t*1.3)+.03*Math.sin(v*5+u*3)
    return [S[0]+u,S[1]+top+(v-top)*Math.max(.03,drop),mix(loose,.03+relief(u,v),w)]
  }
}
export function press(ctx,at) {
  const { view,hero,mason,minucius,wash,linen } = memorial(ctx,at)
  return hands(ctx,view,'press',[
    { name:'lift',at:[-.12,.36,1.12],r:.2,who:'Minucius',line:'Every night, another name. Take it, it’s wet.',sound:'water',seconds:.8 },
    { name:'mother',at:[S[0]-.29,S[1]+.4,.3],r:.2,who:'Stonecutter',line:'Hold it flat on her face.',sound:'water' },
    { name:'father',at:[S[0]+.29,S[1]+.43,.3],r:.2,who:'Stonecutter',line:'Now his. Let the stone come through.',sound:'water' },
    { name:'gap',at:[S[0],S[1]-.42,.3],r:.18,who:'Stonecutter',line:'And low down, where it’s smooth.',sound:'water' }
  ],{ pose(k,t) {
    wash.visible = k('lift')<.5
    linen.mesh.visible = k('lift')>.02
    const live = [k('lift'),k('mother'),k('father'),k('gap')]
    // Still cloth costs nothing. It only moves for a moment after a touch.
    const wave = live.some(a=>a>0 && a<1) ? t : 0
    linen.draw(live.join()+wave,hung(k,wave),k,(u,v)=>k('lift')*.45)
    const reach = Math.max(k('mother')*(1-k('father')),k('father')*(1-k('gap')))
    arms(hero,-.6-1.05*reach-.5*k('gap'),-.6-1.05*k('mother')*(1-k('gap')),-.35)
    hero.body.rotation.x = .1+.2*k('gap')
    arms(mason,-.7,-.3)
    arms(minucius,-.9,-.9)
  },after:()=>({seconds:1,lines:[]}) })
}
export function peel(ctx,at) {
  const { view,hero,mason,minucius,wash,linen } = memorial(ctx,at)
  wash.parent.visible = false
  const full = ()=>1
  return hands(ctx,view,'peel',[
    { name:'corner',at:[S[0]-.55,S[1]+.74,.3],who:'Stonecutter',line:'Take the corner. Slowly.',sound:'snap' },
    { name:'pull',at:[S[0]+.4,S[1]+.05,.34],who:'Stonecutter',line:'Now pull it away.',sound:'water',seconds:1.1 },
    { name:'read',at:[.3,.3,1.1],r:.17,line:'Two faces. And something low down.' }
  ],{ pose(k) {
    const a = .3*k('corner')+.7*k('pull'), off = k('pull')
    const at = hung(full,0)
    linen.draw([a,off,k('read')].join(),(u,v)=>{
      const [x,y,z] = at(u,v), s = ((u/1.26+.5)+(.5-v/1.62))/2
      const lift = Math.max(0,a*1.15-s)
      const p = [x-lift*.25,y-lift*lift*.7,z+lift*.8]
      // It ends in front, hanging from both his hands, the faces towards us.
      const f = ease(off*1.35-s*.35)
      const q = [.24+u*1.02,.6+v*.72,1.02+.03*Math.sin(u*9)]
      return p.map((n,i)=>mix(n,q[i],f))
    },full,()=>.35,(u,v)=>k('read')*(Math.abs(v+.42+.035*Math.sin(u*26))<.016 && Math.abs(u)<.13 ||
      Math.abs(v+.47)<.012 && Math.abs(u)<.09 ? 1 : 0))
    arms(hero,-1.5+.55*off,-1.35+.5*off,-.3)
    hero.g.rotation.y = mix(1.15,.85,off)
    arms(mason,-.4-.9*k('read'),-.3)
    arms(minucius,-.4)
  },after:()=>({seconds:3.6,lines:[
    {at:0,who:'Stonecutter',text:'I left a space for their youngest.'},
    {at:1.8,who:'Stonecutter',text:'He was here, with a bag of beans.'}
  ]}) })
}

const grave = (width=2.7,x=.05)=>({ shot:()=>({ eye:V(x+.5,2.3,5.4), aim:V(x,.93,.1), width, height:2.8 }),
  points:[V(-.8,1.75,.5),V(-.8,1,.5),V(.4,1.8,-.1),V(.4,.9,-.1),V(.9,1.3,0)] })
export function sheet(ctx,at) {
  const view = set(ctx,at,grave()), { root } = view
  const hero = someone(root,'hero',-.82,.5,1.35)
  const robber = someone(root,'looter',.5,-.12,-.25,'Robber')
  const boy = child(root,.02,.16,-.1)
  purse(robber.g,0,1.72,.45)
  for (const [m,x,yaw] of [['vendor',-1.2,.5],['flavia',1.35,-.5]]) arms(someone(root,m,x,-1.5,yaw),-1.1)
  const ghost = shroud(root,{h:2.3,r:.56,hem:.92})
  ghost.position.set(.33,.14,0)
  const beans = Array.from({length:6},(_,i)=>shape(root,new SphereGeometry(.062,12,9),colours.bean,-.42+i*.13,.05,1.28-i*.1+.06*(i%2)))
  return hands(ctx,view,'sheet',[
    { name:'bean',at:[-.42,.08,1.28],r:.15,line:'The beans go under that sheet.' },
    { name:'hem',at:[.3,.36,.72],r:.16,line:'Lift the hem.',seconds:.6 },
    { name:'linen',at:[.33,1.5,.55],r:.2,line:'Four feet. Pull it off!',sound:'snap',seconds:.8 }
  ],{ pose(k,t) {
    beans[0].position.y = .05+.95*k('bean')
    beans[0].position.x = -.42-.12*k('bean')
    const up = k('hem')*.42, off = k('linen')
    ghost.position.set(.33+off*1.1,.14+up+off*1.5,-off*1.1)
    ghost.scale.set(1+off*.3,1-off*.55,1+off*.3)
    ghost.rotation.z = -off*1.2
    ghost.visible = off<.97
    arms(hero,-.7-.6*k('hem')-.9*off,-.5-.6*k('hem')-.6*off)
    arms(robber,-2.4*Math.max(.25,off),-2.2*Math.max(.25,off),-.8)
    arms(boy,-1.2)
    boy.g.position.set(mix(.02,-.24,off),0,mix(.16,.62,off))
    boy.g.rotation.y = mix(-.1,.5,off)
    robber.body.rotation.x = off?.06*Math.sin(t*9):0
  },after:()=>({seconds:3.4,lines:[
    {at:0,who:'Sextus',text:'That’s my mother’s purse!'},{at:1.7,who:'Minucius',text:'And that’s my good sheet.'}
  ]}) })
}

function mule(root) {
  const g = group(root), c = 0x8d7461
  box(g,c,0,.86,0,.95,.46,.42)
  const head = group(g,.62,1.2,0)
  box(head,c,-.06,-.1,0,.24,.5,.24).rotation.z = -.5
  box(head,c,.16,.12,0,.44,.23,.22).rotation.z = -.25
  box(head,0xcdb7a0,.35,.06,0,.12,.17,.2)
  for (const s of [-1,1]) {
    box(head,0x6d5747,-.02,.36,s*.08,.07,.32,.05).rotation.x = s*.18
    box(head,0x1c1718,.17,.17,s*.115,.05,.05,.02)
  }
  g.legs = [[-.36,-.14],[-.36,.14],[.36,-.14],[.36,.14]].map(([x,z])=>{
    const leg = group(g,x,.68,z)
    box(leg,0x6d5747,0,-.33,0,.12,.68,.12)
    return leg
  })
  return g
}
export function cart(ctx,at) {
  let roll = 0
  const view = set(ctx,at,{ shot:()=>({ eye:V(-.4+roll*.9,2.35,5.7), aim:V(.15+roll*.9,.9,0), width:2.9, height:2.9 }),
    points:[V(-.95,1.7,.4),V(-.95,1,.4),V(.3,1.7,0),V(1.2,1.2,0),V(.2,.7,0)] }), { root } = view
  for (let i=1;i<4;i++) box(root,i%2?0xa98d6d:0xb99c7a,i*1.6+1.2,-.1,-.2,1.62,.2,3.6)
  const wagon = group(root,.1,0,-.25)
  box(wagon,colours.oak,0,.72,0,1.3,.1,.86)
  for (const s of [-1,1]) box(wagon,0x9a6339,0,.93,s*.42,1.3,.32,.06)
  box(wagon,0x9a6339,-.63,.93,0,.06,.32,.84)
  const wheels = [-1,1].map(s=>{
    const w = group(wagon,-.1,.46,s*.52)
    shape(w,new TorusGeometry(.42,.055,8,28),colours.dark,0,0,0)
    for (let i=0;i<4;i++) box(w,0x9a6339,0,0,0,.05,.82,.05).rotation.z = i*Math.PI/4
    return w
  })
  const beast = mule(wagon)
  beast.position.set(1.42,0,0)
  const reins = box(wagon,0x3b2217,.86,1.2,.1,.95,.035,.035)
  reins.rotation.z = .13
  const hero = someone(root,'hero',-.98,.45,1.2)
  const mother = someone(root,'livia:mother',-1.05,-.85,.7,'Mother')
  const boy = child(root,-.35,.62,.1)
  const minucius = someone(wagon,'fuller:minucius',.35,-.04,1.4,'Minucius')
  minucius.g.position.y = .55
  const bag = purse(root), lump = heap(root,0,0,0,1.5)
  return hands(ctx,view,'cart',[
    { name:'purse',at:[-.36,.13,1.3],r:.17,who:'Sextus',line:'My mother’s purse! He dropped it.',sound:'coin' },
    { name:'bundle',at:[.42,.2,1.02],r:.2,who:'Minucius',line:'Bring the sheet. Look at that ink.',sound:'water',seconds:.8 },
    { name:'reins',at:[.62,1.32,.12],r:.15,who:'Minucius',line:'My vats are across town. Take the reins.' }
  ],{ pose(k) {
    const a = k('purse'), b = k('bundle')
    bag.position.set(mix(-.36,-.78,a),.17+mix(0,.95,a)+.4*Math.sin(Math.PI*a),mix(1.3,-.42,a))
    if (a===1) mother.limbs[0].rotation.x = -1.35
    lump.position.set(mix(.42,-.15,b),mix(.02,.82,b)+.6*Math.sin(Math.PI*b),mix(1.02,-.25,b))
    arms(hero,-.6-.9*Math.sin(Math.PI*b),-.5)
    arms(boy,-.5-.9*(1-a))
    arms(minucius,-.9)
  },after:()=>({seconds:4.6,lines:[
    {at:0,who:'Sextus',text:'I tried to follow them. I ran out of beans.'},{at:2.6,who:'Minucius',text:'Then ride with us. Hold on to the sheet.'}
  ],run(c,t) {
    const go = ctx.still?1:ease((t-.7)/3.9)
    roll = go*2.9
    wagon.position.x = .1+roll
    wheels.forEach(w=>w.rotation.z = -roll/.42)
    beast.legs.forEach((l,i)=>l.rotation.z = go<1 ? .42*Math.sin(t*9+(i%3?Math.PI:0)) : 0)
    // Both of them are up on the boards as it moves off.
    hero.g.position.set(wagon.position.x+.1,.6,.05)
    hero.g.rotation.y = 1.5
    boy.g.position.set(wagon.position.x-.38,.75,-.1)
    boy.g.rotation.y = 1.2
    lump.position.set(wagon.position.x-.35,.82,-.42)
    mother.limbs[2].rotation.x = -2.5+.3*Math.sin(t*6)
    reins.position.y = 1.2+.03*Math.sin(t*9)
  }}) })
}

const yard = (width=2.7,y=1)=>({ shot:()=>({ eye:V(.35,2.75,5.2), aim:V(.05,y,.1), width, height:2.9 }),
  points:[V(-.85,1.7,.4),V(-.85,1,.4),V(.2,1.75,.1),V(.2,.7,.4),V(1,1.6,-.4)] })
export function rinse(ctx,at) {
  const view = set(ctx,at,yard(2.6,.95)), { root } = view
  const hero = someone(root,'hero',-.86,.3,1.35)
  const minucius = someone(root,'fuller:minucius',1,-.55,-.75,'Minucius')
  const vat = tub(root,.12,.35,.68)
  const lump = heap(vat,0,.62,0,1.9)
  const rope = group(vat,0,1.32,0), strands = []
  for (let i=0;i<14;i++) for (const s of [0,Math.PI]) {
    const a = i*.62+s
    strands.push(shape(rope,new SphereGeometry(.115,10,8),s?colours.sheet:colours.wet,-.72+i*.11,.055*Math.sin(a),.055*Math.cos(a)))
  }
  const ink = Array.from({length:16},(_,i)=>{
    const m = shape(vat,new SphereGeometry(.075,8,6),colours.ink,0,.655,0)
    m.scale.y = .18
    return m
  })
  const drops = Array.from({length:7},(_,i)=>shape(vat,new SphereGeometry(.034,8,6),0xaee6ff,-.45+i*.15,1,0))
  for (const [x,z,c] of [[1.15,.75,0x9b5a35],[-.75,1.25,0x7d8f9c]]) tub(root,x,z,.3).water.material.color.setHex(c)
  return hands(ctx,view,'rinse',[
    { name:'under',at:[.12,1,.42],r:.22,who:'Minucius',line:'Push it right under.',sound:'water',seconds:.8 },
    { name:'turn',at:[.62,.78,.62],r:.18,who:'Minucius',line:'Now stir. Watch the ink run.',sound:'water',seconds:1.4 },
    { name:'wring',at:[-.28,.86,.72],r:.18,who:'Minucius',line:'Out with it. Wring it hard.',sound:'water',seconds:1.1 }
  ],{ pose(k,t) {
    const a = k('under'), b = k('turn'), c = k('wring')
    lump.position.y = .62-.3*a+.25*c
    lump.rotation.y = b*7
    lump.visible = c<.35
    rope.visible = c>=.35
    rope.position.y = .5+.85*c
    rope.rotation.x = c*9
    ink.forEach((m,i)=>{
      const r = .08+.034*i*b, u = i*.8+b*5
      m.visible = b>.03
      m.position.set(r*Math.sin(u),.665,r*Math.cos(u))
    })
    vat.water.material.color.setHex(colours.water).lerp(inky,b*.55)
    drops.forEach((d,i)=>{ d.visible = c>.4; d.position.y = 1.25-((t*1.7+i*.31)%1)*.58 })
    arms(hero,-.9-.5*a+.2*c,-.9-.4*a+.2*c,-.4)
    hero.body.rotation.x = .28*a*(1-c)
    arms(minucius,-1.1-.3*c,-1-.3*c,-.4)
  },after:()=>({seconds:1.5,lines:[{at:0,who:'Minucius',text:'Peg it up. Let me see that ink.'}]}) })
}

export function peg(ctx,at) {
  let near = 0
  const view = set(ctx,at,{ shot:()=>({ eye:V(mix(.25,-.2,near),2.1,5.6), aim:V(mix(.05,.06,near),mix(1.02,1.12,near),0), width:mix(2.9,2.35,near), height:mix(2.9,2.5,near) }),
    points:[V(-1,1.7,.5),V(-1,1,.5),V(.2,1.7,0),V(.2,.7,0),V(.85,1.6,0),V(-.4,1.7,0)] }), { root } = view
  for (const x of [-.72,1.12]) { box(root,colours.oak,x,1.05,-.05,.09,2.1,.09); box(root,colours.dark,x,.04,-.05,.36,.08,.36) }
  const line = box(root,0xf0e0b8,.2,1.96,-.05,1.86,.025,.025)
  const hero = someone(root,'hero',-1.05,.55,1.2)
  const minucius = someone(root,'fuller:minucius',1.45,-.75,-.6,'Minucius')
  const boy = child(root,1.02,.92,-2.6)
  const hangs = group(root,.2,1.93,0)
  const linen = shape(hangs,wave(),colours.sheet,0,-.72,0)
  linen.material.side = 2
  // The strokes go right through the linen: backwards here, readable behind.
  const ink = group(hangs,0,-.6,0)
  ink.rotation.y = Math.PI
  ink.scale.z = 7
  const name = word(ink,'SEXTVS',.29), number = word(ink,'VIIII',.19)
  number.position.y = -.42
  const pegs = [-.56,.56].map(x=>box(hangs,0xf4b63c,x,.01,.05,.07,.16,.09))
  const basin = tub(root,-.28,1.3,.3)
  basin.water.material.color.setHex(0x3c5290)
  const groups = {first:[0,1],middle:[2,3],last:[4,5]}
  return hands(ctx,view,'peg',[
    { name:'left',at:[-.36,1.94,.14],r:.15,who:'Minucius',line:'Peg this corner.',sound:'tap' },
    { name:'right',at:[.76,1.94,.14],r:.15,who:'Minucius',line:'And that one. Pull it tight.',sound:'snap' },
    { name:'first',at:[.68,1.33,.2],r:.18,line:'Smooth it flat. Something’s there.',sound:'water' },
    { name:'middle',at:[.2,1.33,.2],r:.18,line:'More ink. It’s backwards.',sound:'water' },
    { name:'last',at:[-.28,1.33,.2],r:.18,line:'One more fold.',sound:'water' }
  ],{ pose(k,t) {
    const l = k('left'), r = k('right')
    pegs[0].visible = l>.5
    pegs[1].visible = r>.5
    hangs.rotation.z = -.42*(1-r)*l
    hangs.scale.set(mix(.5,1,Math.max(l*.5,r)),mix(.6,1,l),1)
    hangs.position.y = 1.93-.25*(1-l)
    line.position.y = 1.96-.03*(1-r)
    for (const [key,list] of Object.entries(groups)) for (const i of list) {
      name.letters[i].visible = k(key)>.02
      name.letters[i].scale.setScalar(Math.max(.02,k(key)))
    }
    number.visible = false
    arms(hero,-1.2-.7*Math.max(1-l,k('last')*.6),-1.1-.8*(1-r))
    arms(minucius,-.6)
    if (!ctx.still) linen.rotation.x = .015*Math.sin(t*2)
    arms(boy,-.3)
  },after:()=>({seconds:8,lines:[
    {at:0,who:'Minucius',text:'Give it a moment.'},{at:2.4,who:'Sextus',text:'Sextus. Son of Felix.'},
    {at:4.7,who:'Sextus',text:'That’s me.'},{at:6.3,who:'Minucius',text:'Yes. I can see you.'}
  ],run(c,t) {
    const turn = ctx.still?1:ease((t-.5)/1.7)
    near = ctx.still?1:ease((t-1.2)/2.4)
    // The whole sheet swings round on its line and the name reads the right way.
    hangs.rotation.y = Math.PI*turn
    number.visible = t>1.4 || ctx.still
    const step = ctx.still?1:ease((t-2)/1.1), heart = ctx.still?1:ease((t-4.5)/.7)
    boy.g.position.set(mix(1.02,1.08,step),0,mix(.92,.62,step))
    boy.g.rotation.y = mix(-2.6,-2.75,step)+2.35*heart
    boy.limbs[0].rotation.x = mix(-.3-1.9*step+.14*Math.sin(t*5)*step,-1.05,heart)
    boy.joints[0].rotation.x = mix(-.2,-1.75,heart)
    boy.limbs[0].rotation.z = -.45*heart
    arms(hero,mix(-1.3,-.3,turn)) // his hands come off the name
  }}) })
  function wave() {
    const g = new CylinderGeometry(1.3/Math.PI,1.3/Math.PI,1.42,40,1,true,0,Math.PI), p = g.attributes.position
    for (let i=0;i<p.count;i++) {
      const u = Math.atan2(p.getX(i),p.getZ(i))/Math.PI*1.3-.65
      p.setXYZ(i,u,p.getY(i),.022*Math.sin(u*15))
    }
    g.computeVertexNormals()
    return g
  }
}
