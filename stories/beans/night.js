import { CylinderGeometry, SphereGeometry, TorusGeometry } from 'three'
import { box, shape, group, V } from '../parts/props.js'
import { set, hands, ease, mix, colours, pool, lamp, sole } from './set.js'
import { shroud, heap, letter } from './linen.js'
import { child, someone, arms } from './day.js'
import { promised } from './rules.js'
import { dressing, mask } from './ending.js'

const ground = 0x59658f
const night = (width=2.7,y=.95,z=.1,tilt=2.7)=>({ ground, shot:()=>({ eye:V(.3,tilt,5.3), aim:V(.05,y,z), width, height:2.9 }),
  points:[V(-.85,1.7,.4),V(-.85,1,.4),V(.9,1.7,-.2),V(.3,1,.2),V(.2,.5,.8)] })
function bean(parent,x,y,z,r=.05) {
  const m = shape(parent,new SphereGeometry(r,12,9),colours.bean,x,y,z)
  m.scale.x = 1.35
  m.material.roughness = .25
  return m
}
function pan(p) {
  const g = group(p.joints[2],0,-.36,.08)
  shape(g,new CylinderGeometry(.24,.2,.05,20),colours.bronze,0,0,0).rotation.x = Math.PI/2
  shape(g,new TorusGeometry(.235,.02,8,26),0xffd67a,0,0,.02)
  return g
}
function taper(p) {
  const g = group(p.joints[0],0,-.34,.06)
  box(g,0xf6e4b2,0,0,.14,.034,.034,.34)
  const f = shape(g,new SphereGeometry(.05,10,8),colours.flame,0,.03,.34)
  f.scale.y = 1.8
  f.material.emissive.setHex(0xff8d12)
  g.flame = f
  return g
}

export function vow(ctx,at) {
  const view = set(ctx,at,night()), { root } = view
  pool(root,.2,.3,1.7,.012)
  const hero = someone(root,'hero',-.9,.32,1.05), stick = taper(hero)
  const minucius = someone(root,'fuller:minucius',1.02,-.12,-.75,'Minucius')
  pan(minucius)
  box(root,0xb9b4c4,.12,.36,-.1,.98,.72,.5)
  box(root,0xd8d2dd,.12,.75,-.1,1.12,.08,.62)
  const small = lamp(root,.2,.8,.02,1.9)
  // Nine beans, in his open hand.
  const palm = group(root,.72,1.13,.42)
  box(palm,0x944631,0,-.03,0,.3,.05,.27)
  const beans = Array.from({length:9},(_,i)=>bean(palm,-.09+.09*(i%3),.025,-.08+.08*Math.floor(i/3),.032))
  const wick = box(root,0xf6e4b2,-.2,.81,.08,.34,.034,.034)
  const fire = group(root,-.2,0,1.05)
  shape(fire,new CylinderGeometry(.24,.13,.2,16),colours.bronze,0,.32,0)
  for (let i=0;i<3;i++) box(fire,colours.dark,.14*Math.sin(i*2.1),.12,.14*Math.cos(i*2.1),.04,.28,.04)
  const flames = [-.08,.02,.1].map((x,i)=>{
    const f = shape(fire,new SphereGeometry(.085,10,8),i%2?0xff7a21:colours.flame,x,.48,.03*i)
    f.material.emissive.setHex(0xff7a12)
    return f
  })
  pool(root,-.2,1.05,.62,.03)
  // The first stones of the path, for anybody who would rather walk on.
  for (let i=0;i<3;i++) box(root,0x9aa3c4,.78+.1*i,.02,1.02+.38*i,.5,.05,.3).rotation.y = .2*i
  return hands(ctx,view,'vow',[
    { name:'beans',at:[.72,1.2,.48],r:.17,who:'Minucius',line:'My father threw nine black beans for the dead.' },
    { name:'taper',at:[-.2,.84,.14],r:.17,line:'The Lemuria’s in May, Minucius.' },
    { name:'flame',at:[-.2,.46,1.12],r:.18,who:'Minucius',line:'You tell them to come back in May. Light it.',sound:'fire' },
    { name:'vow',at:[.27,.97,.12],r:.17,line:'Promise oil at the small lamp, or take the path.',sound:'fire' },
    { name:'road',at:[.86,.1,1.32],r:.19,line:'',sound:'tap' }
  ],{ pose(k,t) {
    beans.forEach((b,i)=>b.position.y = .025+.13*Math.sin(Math.PI*Math.max(0,Math.min(1,k('beans')*2-i*.1))))
    wick.visible = k('taper')<.5
    stick.visible = k('taper')>=.5
    stick.flame.visible = k('flame')>.6
    small.flame.visible = k('vow')>.5
    flames.forEach((f,i)=>f.scale.y = 1.6+.35*Math.sin(t*7+i*2))
    arms(hero,-.75-.55*k('taper')+.45*Math.sin(Math.PI*k('flame'))-.2*k('vow'),-.4)
    hero.g.rotation.y = 1.05-.75*k('flame')*(1-k('vow'))
    arms(minucius,-1.25,-.7)
  },after:choice=>choice==='vow' ? {seconds:2,lines:[{at:0,who:'Lucius',text:'If we get back safely, I’ll bring oil.'}]} : {seconds:.8,lines:[]} })
}

// The one walk. Lucius goes from wick to wick with the taper, Minucius throws
// his beans behind them, and the light grows along the path to the pits.
export function wicks(ctx,at,to) {
  const length = Math.hypot(to.x-at.x,to.z-at.z), yaw = Math.atan2(at.z-to.z,to.x-at.x)
  const base = ctx.floor(at.x,at.z) ?? 0
  const world = (x,z)=>({ x:at.x+Math.cos(yaw)*x+Math.sin(yaw)*z, z:at.z-Math.sin(yaw)*x+Math.cos(yaw)*z })
  const high = (x,z=0)=>{ const p = world(x,z); return (ctx.floor(p.x,p.z) ?? base)-base }
  const stops = [1.6,3.5,5.4], wick = .6 // near enough that the next one is always in the picture
  let side = 1, x = 0
  const view = set(ctx,at,{ yaw,sides:[0],deck:0,clear:9,
    shot:()=>({ eye:V(x+.95,high(x)+2.5,5.6*side), aim:V(x+.9,high(x)+.95,0), width:3.7, height:3 }),
    points:[V(-.05,1.7,0),V(-.05,.9,0),V(-.72,1.6,0),V(2.1,1.2,0)] })
  const look = i=>{ side = i; view.search(); return view.blocked }
  if (view.blocked) { const a = view.blocked; if (look(-1)>=a) look(1) }
  const { root } = view
  const slabs = []
  for (let i=-2;i<12;i++) {
    const u = i*.8, y = high(u)
    slabs.push({u,m:[box(root,i%2?0x66729e:0x59658f,u,y-.2,0,.78,.4,1.9),
      box(root,i%2?0x4b5684:0x434d78,u,y-.16,side*2.05,.79,.36,2.16),box(root,0x434d78,u,y-.16,-side*1.35,.79,.36,.74)]})
  }
  const lights = stops.map(u=>{
    const g = group(root,u+wick,high(u+wick),-.5*side)
    shape(g,new CylinderGeometry(.045,.07,1,8),colours.dark,0,.5,0)
    shape(g,new CylinderGeometry(.19,.09,.1,14),colours.bronze,0,1.02,0)
    const f = shape(g,new SphereGeometry(.12,12,8),colours.flame,0,1.24,0)
    f.material.emissive.setHex(0xff8d12)
    return { f,on:0 }
  })
  const hero = someone(root,'hero',0,0,Math.PI/2)
  taper(hero)
  const minucius = someone(root,'fuller:minucius',-.78,0,Math.PI/2,'Minucius')
  const bronze = pan(minucius)
  const casts = ['cast','throw','fling'], flights = casts.map(()=>[0,1,2].map(()=>bean(root,0,0,0,.055)))
  const row = (name,i,line,who,o={})=>({ name,line,who,at:o.at||[stops[i]+wick,high(stops[i]+wick)+1.24,-.5*side],r:.2,sound:'fire',seconds:2,...o })
  const fist = i=>[stops[i]-.5,high(stops[i]-.76)+1.86,.3*side]
  return hands(ctx,view,'wicks',[
    row('bend',0,'Light the first wick.','Lucius'),
    row('cast',0,'Three beans. Don’t look back.','Minucius',{at:fist(0),r:.17,sound:'tap',seconds:1}),
    row('steps',1,'On to the steps.','Lucius'),
    row('throw',1,'Three more, over my shoulder.','Minucius',{at:fist(1),r:.17,sound:'tap',seconds:1}),
    row('mouth',2,'The last wick, by the pits.','Lucius'),
    row('fling',2,'The last three.','Minucius',{at:fist(2),r:.17,sound:'tap',seconds:1}),
    row('pan',2,'Now strike the bronze. Loud.','Minucius',{at:[stops[2]-.5,high(stops[2]-.5)+.72,.42*side],r:.19,sound:['hit','coin'],seconds:.6})
  ],{ pose(k,t,dt) {
    const go = [k('bend'),k('steps'),k('mouth')].map(a=>Math.min(1,a/.8))
    x = stops[0]*go[0]+(stops[1]-stops[0])*go[1]+(stops[2]-stops[1])*go[2]
    const walking = go.some(a=>a>0 && a<1)
    hero.g.position.set(x-.05,high(x),0)
    hero.move(t,dt||.016,walking && !ctx.still)
    const back = x-.78
    minucius.g.position.set(back,high(back),.05*side)
    minucius.move(t+.4,dt||.016,walking && !ctx.still)
    lights.forEach((l,i)=>{
      const a = k(['bend','steps','mouth'][i]), on = Math.max(0,(a-.8)/.2)
      l.f.visible = on>0
      l.f.scale.set(1,1.6+.2*Math.sin(t*8+i),1)
      l.on = on
    })
    // The stones themselves take the light, step by step. A flat disc would
    // sink into the stairs.
    for (const {u,m} of slabs) {
      const near = Math.max(.34*Math.exp(-((u-x)**2)*1.6),...lights.map((l,i)=>l.on*.62*Math.exp(-((u-stops[i]-wick)**2)*.75)))
      m.forEach((o,i)=>o.material.emissive.setRGB(near*(i?.55:1),near*(i?.3:.52),near*.08))
    }
    const lighting = ['bend','steps','mouth'].some(n=>k(n)>.7 && k(n)<1)
    arms(hero,lighting?-1.9:-1.35,-.35,-.25)
    hero.g.rotation.y = Math.PI/2+(lighting?.7*side:0)
    let swing = 0
    casts.forEach((name,i)=>{
      const a = k(name)
      if (a>0 && a<1) swing = Math.sin(Math.PI*a)
      flights[i].forEach((b,j)=>{
        const u = Math.max(0,Math.min(1,a*1.25-j*.12)), from = stops[i]-.78
        b.visible = a>.02
        const X = from-(1.15+.24*j)*u
        b.position.set(X,mix(high(from)+1.85,high(X)+.05,u*u)+.65*Math.sin(Math.PI*u),(.3-.24*j)*side)
      })
    })
    // He holds the beans up until it is time to throw them.
    const ready = ['bend','steps','mouth'].some((n,i)=>k(n)===1 && k(casts[i])<1)
    arms(minucius,(ready?-2.35:-.9)-.8*swing,-1.15,ready?-.15:-.5)
    bronze.rotation.z = k('pan')>0 && k('pan')<1 ? .4*Math.sin(t*50) : 0
    minucius.g.position.y += .16*Math.sin(Math.PI*k('pan'))
  },after:()=>({seconds:3,lines:[{at:0,who:'Minucius',text:'That was me.'},{at:1.4,who:'Lucius',text:'Both times?'}],run(c,t) {
    if (!ctx.still && t>.9 && t<1.3) { minucius.g.position.y += .2*Math.sin((t-.9)*Math.PI/.4); arms(minucius,-2.4,-2.2) }
  }}) })
}

export function book(ctx,at) {
  const view = set(ctx,at,night(2.6,.9)), { root } = view
  pool(root,.2,.3,1.9,.012)
  const hero = someone(root,'hero',-.92,.3,1.1)
  const minucius = someone(root,'fuller:minucius',1.12,-.75,-.6,'Minucius')
  const chief = someone(root,'looter',.38,-.35,-.2,'The robbers’ chief')
  const cover = shroud(root,{h:2.35,r:.6,hem:.95}), pile = heap(root,.95,0,.35,1.4)
  cover.position.set(.38,.1,-.35)
  mask(chief.g,0,2.08,.3,.95).rotation.x = -.7
  for (const [x,yaw] of [[-.25,.4],[-1.35,.9]]) { const p = someone(root,'looter',x,-1.55,yaw,'Robber'); mask(p.g,0,1.82,.42); arms(p,-2.4) }
  const ledger = group(root,.02,.06,1.12), cream = 0xffedc4
  const covers = [-1,1].map(s=>{ const h = group(ledger); box(h,0x6b2b22,s*.3,0,0,.62,.05,.8); return h })
  const leaves = group(ledger,0,.035,0)
  for (const s of [-1,1]) {
    box(leaves,cream,s*.29,0,0,.55,.04,.72)
    for (let i=0;i<6;i++) if (s<0 || i!==2) box(leaves,0x59627f,s*.29-.04*(i%2),.024,-.27+i*.105,.36-.06*(i%3),.006,.022)
  }
  // Sextus's own line, in the ink that came through the washing.
  const mine = group(leaves,.29,.028,-.06), text = []
  for (const [c,i] of [...'SEXTVS'].map((c,i)=>[c,i])) { const l = letterFlat(mine,c,(i-2.5)*.078); text.push(l) }
  const page = group(leaves,0,.03,0)
  box(page,cream,.28,.006,0,.55,.008,.72)
  for (let i=0;i<6;i++) box(page,0x59627f,.27,.014,-.27+i*.105,.4-.05*(i%3),.005,.022)
  return hands(ctx,view,'book',[
    { name:'fold',at:[.38,1.25,.4],r:.21,who:'Voice inside',line:'All right! Give me a hand out of this.',sound:'snap',seconds:.9 },
    { name:'ledger',at:[.27,.16,1.12],r:.2,who:'Minucius',line:'What’s he dropped there? A book?',seconds:.9 },
    { name:'page',at:[.3,.62,.98],r:.18,who:'Lucius',line:'Households. And what they own. Turn the page.',seconds:.8 }
  ],{ pose(k) {
    const f = k('fold'), l = k('ledger'), p = k('page')
    cover.visible = f<.97
    cover.position.y = .1+1.6*f
    cover.position.x = .38+.6*f
    cover.scale.setScalar(1-.4*f)
    pile.visible = f>.8
    arms(chief,-2.7*Math.max(.35,f),-2.7*Math.max(.35,f),-.3)
    // It rises to where one can read it, and opens.
    ledger.position.y = .06+.42*l
    ledger.position.z = 1.12-.12*l
    ledger.rotation.x = .62*l
    ledger.scale.setScalar(.8+.55*l)
    covers[0].rotation.z = -Math.PI*(1-l)*.98
    leaves.visible = l>.6
    page.rotation.z = Math.PI*.96*p
    arms(hero,-.8-.5*l,-.7-.5*l)
    arms(minucius,-.6,-.9)
  },after:()=>({seconds:5.4,lines:[{at:0,who:'Lucius',text:'Sextus. One purse. Two blankets.'},
    {at:1.9,who:'Minucius',text:'They wrapped the book in my washing.'},{at:3.7,who:'Minucius',text:'I owe that boy an apology.'}]}) })
}
function letterFlat(parent,char,x) {
  const g = letter(parent,char,x,0,.092,0xa8261c)
  g.rotation.x = -Math.PI/2
  return g
}

export const tracks = [-.72,-.24,.24,.72]
export function prints(ctx,at) {
  const oil = promised(ctx.s)
  const view = set(ctx,at,{ ground:0x6b739c, shot:()=>({ eye:V(.1,4.1,4.7), aim:V(0,.55,.05), width:3.2, height:3.3 }), deck:2.8,
    points:[V(-1.2,1.5,.7),V(-.72,1.5,-1.3),V(.24,1.5,-1.3),V(0,.1,.7),V(1.2,1,.6)] }), { root } = view
  pool(root,0,.1,2.3,.012)
  const hero = someone(root,'hero',-1.28,.72,1.7)
  const boy = child(root,1.24,.6,-1.7)
  const men = tracks.slice(0,3).map(x=>{ const p = someone(root,'looter',x,-1.55,0,'Robber'); mask(p.g,0,1.82,.42); return p })
  const trails = tracks.map((x,i)=>Array.from({length:9},(_,j)=>sole(root,x+(j%2?.07:-.07),1.25-j*.32,0,0x9fd6ff,.025)))
  for (const s of trails.flat()) s.scale.setScalar(1.3)
  const small = oil && lamp(root,-1.02,.42,-.45,2)
  if (oil) box(root,0xb9b4c4,-1.02,.21,-.45,.42,.42,.4)
  const jug = oil && group(root,-1.02,.98,-.1)
  if (jug) { shape(jug,new CylinderGeometry(.07,.11,.2,12),0xc0652f,0,0,0); jug.rotation.z = .3 }
  const lines = ['Which feet are these? One.','Two. Same mud, same sandals.','Three. That’s all of them.','Then whose are these?']
  return hands(ctx,view,'prints',[
    ...(oil?[{ name:'oil',at:[-.9,.74,-.38],r:.17,line:'I promised oil. A full lamp.',sound:'water' }]:[]),
    ...['one','two','three','four'].map((name,i)=>({ name,at:[tracks[i],.08,1.02],r:.18,who:i===3?'Sextus':'Lucius',line:lines[i],sound:'tap',seconds:.8 }))
  ],{ pose(k,t) {
    ;['one','two','three','four'].forEach((name,i)=>{
      const a = k(name)
      trails[i].forEach((s,j)=>{
        const on = a>j/9
        s.children.forEach(m=>{ m.material.color.setHex(on?0xffd16a:0x9fd6ff); m.material.emissive.setHex(on?0x8a4a05:0x0c2f52) })
        s.position.y = .025+(on && a<1?.05*Math.sin(Math.PI*a):0)
      })
      // The man those feet belong to steps forward in his mask.
      if (men[i]) { men[i].g.position.z = -1.55+.5*a; arms(men[i],-.2-2.1*a,-.2-2.1*a) }
    })
    if (jug) { jug.rotation.z = .3+1.3*Math.sin(Math.PI*k('oil')); jug.visible = k('oil')<1; small.flame.scale.setScalar(.7+.9*k('oil')) }
    arms(hero,-.6)
    arms(boy,-.4-.9*k('four'))
  },after:()=>({seconds:3.2,lines:[{at:0,who:'Sextus',text:'How many men?'},{at:1.1,who:'Lucius',text:'Three.'},{at:2,who:'Sextus',text:'Count again.'}]}) })
}

export function choice(ctx,at) {
  let far = 0
  const view = set(ctx,at,{ ground, deck:3.1, shot:()=>({ eye:V(.35,mix(2.8,3.5,far),5.3), aim:V(.05,mix(.92,.5,far),mix(.1,.7,far)), width:2.75, height:3 }),
    points:[V(-.95,1.7,.35),V(-.95,1,.35),V(.1,1.1,.3),V(.5,.8,-.5),V(-.4,.7,-.5)] }), { root } = view
  pool(root,0,.5,1.75,.012)
  const hero = someone(root,'hero',-1.02,.35,1.35)
  const boy = child(root,-.36,.5,-.2)
  someone(root,'livia:mother',.95,-1.5,-.3,'Mother')
  const mason = someone(root,'porter:mason',-1.2,-1.15,.6,'Stonecutter')
  const put = { masks:dressing(root,'masks'), lamp:dressing(root,'lamp') }
  const offer = group(root,-.42,.1,1.15), wick = group(root,.5,.1,1.15)
  for (let i=0;i<3;i++) mask(offer,-.27+.27*i,.12,.03*(i%2),.85).rotation.x = -.9
  const small = lamp(wick,0,.02,0,2.6)
  // One more pair of feet, going on past the last light.
  const steps = Array.from({length:9},(_,i)=>sole(root,.16+(i%2?.1:-.1)+i*.035,.98+i*.235,.13,0xa8dcff,.03))
  for (const s of steps) s.scale.setScalar(1.15)
  return hands(ctx,view,'choice',[
    { name:'boy',at:[-.36,1.1,.8],r:.17,who:'Sextus',line:'You saw them. What were they?' },
    { name:'masks',at:[-.42,.26,1.24],r:.2,line:'Show him the masks, or give him a lamp.',sound:'tap' },
    { name:'lamp',at:[.52,.3,1.24],r:.2,line:'',sound:'fire' }
  ],{ pose(k,t) {
    const b = k('boy'), m = k('masks'), l = k('lamp')
    hero.body.rotation.x = .32*b
    hero.g.rotation.y = 1.35+.2*b
    offer.visible = m<.6 && l<.6
    wick.visible = l<.6 && m<.6
    put.masks.root.visible = m>.55
    put.lamp.root.visible = l>.55 || !m && !l
    put.lamp.tenth.visible = l>.55
    put.lamp.flicker(t)
    offer.position.y = .1+.7*Math.sin(Math.PI*Math.min(1,m))
    wick.position.y = .1+.7*Math.sin(Math.PI*Math.min(1,l))
    boy.g.rotation.y = mix(-.35,-1.1,b)
    arms(boy,-.3-1.2*Math.max(m,l),-.3-.9*l)
    arms(hero,-.6-.7*Math.max(m,l))
    for (const s of steps) s.visible = false
  },after:choice=>({seconds:8,lines:[
    {at:0,who:'Lucius',text:choice==='masks'?'Men in sheets. Here are their faces.':'Let’s leave a light for the dead.'},
    ...(choice==='masks'?[{at:1.7,who:'Stonecutter',text:'And here’s your name. Cut deep.'}]:[]),
    {at:3.3,who:'Sextus',text:'Are you moving?'},{at:4.8,who:'Lucius',text:'No.'},{at:5.9,who:'Sextus',text:'Neither am I.'}
  ],run(c,t) {
    far = ctx.still?1:ease((t-2.6)/1.6)
    const feet = ctx.still?1:ease((t-2.7)/.7)
    if (choice==='masks') {
      const cut = t<2.9
      mason.g.position.set(-.62,0,-.15)
      arms(mason,-1.2+(cut?.25*Math.sin(t*11):0),-1.3)
    }
    // Both feet planted, side by side. Nobody moves.
    boy.g.position.set(mix(-.36,-.18,feet),0,mix(.5,.62,feet))
    boy.g.rotation.y = mix(-1.1,.12,feet)
    hero.g.position.set(mix(-1.02,-.8,feet),0,mix(.35,.55,feet))
    hero.g.rotation.y = mix(1.55,.15,feet)
    hero.body.rotation.x = 0
    if (t>4.4 && t<5.4) hero.limbs[1].rotation.x = -.6*Math.sin((t-4.4)*Math.PI)
    arms(hero,-.2); arms(boy,-.2)
    steps.forEach((s,i)=>s.visible = t>3.4+i*.33)
  }}) })
}
