import { CylinderGeometry, SphereGeometry, TorusGeometry } from 'three'
import { fight } from '../parts/fight.js'
import { box,group,person,shape,V } from '../parts/props.js'
import { thunder,tonsor } from './beasts.js'
import { GATE,R } from './bull.js'
import { at,buckle,celsa,colours,garland,gold,leather,oak,palm,reach,ribbon,strap,sura,yard } from './cast.js'
import { beyond } from './pen.js'
import { acts,frame,mix,part } from './set.js'

const { sin,PI,max } = Math
// Animals need the seconds between two pictures, the acts only know the clock.
const clock = () => { let last = 0; return t => { const dt = Math.min(.1,max(0,t-last)); last = t; return dt } }
export function bucket(parent,x,y,z) {
  const g = group(parent,x,y,z)
  shape(g,new CylinderGeometry(.24,.18,.36,14),0x9a6236,0,.18,0)
  shape(g,new CylinderGeometry(.215,.2,.03,14),0xe8c667,0,.34,0)
  for (const y of [.08,.28]) shape(g,new CylinderGeometry(y*.15+.2,y*.15+.19,.04,14),0x4b2d20,0,y,0)
  shape(g,new TorusGeometry(.22,.02,6,16,PI),0x4b2d20,0,.36,0)
  return g
}
function headstall(parent) {
  const g = group(parent)
  for (const [y,w] of [[.2,.34],[-.12,.26]]) {
    const m = shape(g,new TorusGeometry(w/2+.05,.028,6,18),leather,0,y,0)
    m.rotation.x = PI/2
    m.scale.y = 1.25
  }
  for (const s of [-1,1]) { box(g,leather,s*.19,.04,.02,.04,.36,.05).rotation.z = -s*.12; shape(g,new SphereGeometry(.05,8,6),gold,s*.17,-.12,.02) }
  return g
}

// Job 1. A bridle pulled taut, and nobody in it.
export function bridle(ctx,place) {
  const view = frame(ctx,place), { root } = view
  // The contact on the pavement is Celsa as well. She steps into the scene.
  const twin = ctx.scene.parent?.children.find(o=>o!==ctx.scene && o.isGroup && Math.hypot(o.position.x-place.x,o.position.z-place.z)<1.2)
  const { dispose } = view
  twin?.scale.setScalar(.0001)
  view.dispose = () => { twin?.scale.setScalar(1); dispose() }
  const hero = person(root,'hero',-.27,.15), lady = celsa(root,.8,-.45), man = sura(root,1.65,.35)
  shape(root,new CylinderGeometry(.09,.11,1.9,9),oak,-1.35,.95,-.15)
  shape(root,new TorusGeometry(.13,.03,6,16),gold,-1.35,1.55,-.02)
  const tack = headstall(root), line = strap(root,leather,.075), loose = strap(root,leather,.075)
  const crumbs = garland(root,9,.36), pail = bucket(root,0,0,0)
  const glove = box(man.head,0x9b5d34,0,.1,.42,.2,.09,.16)
  return acts(ctx,'bridle',view,[
    { name:'strap',pin:()=>at(tack,V(0,0,.12)),line:'Nobody’s in this bridle. Lift it.',time:.6,sound:'tap',
      say:['Celsa','Call Tonsor, will you?',1.9] },
    { name:'pull',pin:()=>[mix(.05,.35,.5),1.02,.75],line:'Something’s pulling. Hold the strap.',time:.55,sound:'snap',
      say:['Lucius','What does he answer to?',1.9] },
    { name:'bucket',pin:()=>at(pail,V(0,.3,.1)),line:'Take what she’s holding out.',time:.7,sound:'tap' }
  ],{ who:'Celsa',opening:['Celsa','My horse has gone to see a bull.'],draw(n,t) {
      const lift = part(n,1), gone = part(n,2), give = part(n,3)
      const h = [mix(-1.05,-.35,lift),mix(1.25,1.32,lift),mix(.05,.5,lift)]
      tack.position.set(...h)
      tack.rotation.set(.15,0,mix(-.5,.12*sin(t*9)*(1-gone),lift))
      hero.g.rotation.y = .35
      reach(hero,.85,0,.05); reach(hero,.85,2)
      line.visible = lift<.5
      line.set([-1.35,1.55,.02],h,.05*(1-lift))
      // The far end runs out over the paving and then it is off.
      const pull = .08*sin(t*13)*(1-gone)
      loose.set([h[0]+.1,h[1]-.2,h[2]],[mix(2.3,6,gone),.1,mix(1.5,3.4,gone)],mix(.03+pull,.3,gone))
      loose.visible = gone<.96
      lady.g.rotation.y = -.35
      man.g.rotation.y = -.6
      man.g.position.x = mix(2.6,1.55,gone)
      glove.visible = true
      crumbs.position.set(...palm(lady,2)); crumbs.position.y -= .02
      crumbs.rotation.y = .3
      reach(lady,.7,2,.35)
      reach(lady,mix(.35,1,gone),0,.05)
      const p = palm(lady,0), q = palm(hero,2)
      pail.position.set(mix(p[0],q[0],give),mix(p[1],q[1],give)-.5,mix(p[2],q[2],give)+.05)
      view.shot(mix(-.15,.25,lift),1.12,.1,3.15,3.5,V(-.3,1.55,5)) // (the post and the first touch well inside a phone's picture)
    },
    ending:()=>({ seconds:4.2,lines:[{ at:0,who:'Celsa',text:'A bucket.' },{ at:1.3,who:'Sura',text:'I’m driving that horse in ten minutes.' },{ at:2.9,who:'Celsa',text:'He hasn’t been told.' }] })
  })
}

// Two men, one harness. Behind them a horse in love and the thing he loves.
const thief = (name,look,max,more = {})=>({ name,look,max,def:9,hit:2,acc:10,every:[2300,2900],...more })
export const thieves = {
  portraitMargin:{ normal:1.32,warning:1.14 },
  opponents:[thief('The strap thief','looter',54),thief('The pad thief','porter',38,{ def:8,first:4200,moves:['charge'] })],
  moves:['slash'],
  phases:[{ at:.5,moves:['charge','slash'],say:'They’re turning. Mind the buckle.' }],
  lines:{ slash:'The strap’s up. Back away.',charge:'He’s running at you. Step aside.' },
  props:{ held(hand) {
    const g = group(hand)
    for (let i=0;i<6;i++) box(g,i%2 ? 0x8b3d26 : leather,.03*sin(i*2),-.02-i*.12,.02*i,.12,.13,.04)
    const b = buckle(g,.12)
    b.position.set(0,-.78,.1)
  } }
}
export function contest(ctx,place) {
  return fight(Object.assign(Object.create(ctx),{ fight(def,setup) {
    return ctx.fight(def,{ ...setup,mount(local,params) {
      const ring = setup.mount(local,params), rig = local.scene.getObjectByName(def.title), root = rig.parent
      const crowd = root.children.filter(o=>o.isGroup && Math.hypot(o.position.x,o.position.z)>5.2)
      for (const o of crowd) o.visible = false
      const far = group(root), horse = tonsor(far,{ harness:false }), bull = thunder(far), lady = celsa(far,-3.2,-5.2)
      horse.g.position.set(-1.35,0,-6.2); horse.g.rotation.y = 1.25
      bull.g.position.set(1.75,0,-6.6); bull.g.rotation.y = -1.15
      lady.g.rotation.y = .35
      const fence = group(far)
      for (const y of [.5,1.05]) box(fence,oak,0,y,-5.15,6.4,.1,.08)
      for (let i=0;i<4;i++) box(fence,0x553220,-3+i*2,.6,-5.15,.14,1.25,.14)
      let t = 0
      return { ...ring,tick(dt) {
        ring.tick(dt)
        if (!far.parent) return
        t += local.still ? 0 : dt
        horse.pose({ ears:1,neck:.7,turn:.4,dt }); bull.pose({ dip:.15,bend:-.4,dt })
        lady.limbs[0].rotation.x = -1-.2*sin(t*2)
      } }
    } })
  } }),thieves)
}

function watching(root) {
  const field = yard(root,{ radius:R,width:GATE }), folk = beyond(root)
  return { field,folk }
}
// Job 2. Everything hangs on the rail before he goes in, also his hands.
export function pad(ctx,place) {
  const view = frame(ctx,place,{ clear:8.5,lift:.14 }), { root } = view, tick = clock()
  const { folk } = watching(root), bull = thunder(root), hero = person(root,'hero',-.75,5.95)
  bull.g.position.set(.3,0,-1.4)
  const cloak = group(root)
  box(cloak,0x37767b,0,-.28,.06,.62,.56,.06); box(cloak,0x2c5f64,0,-.02,0,.66,.1,.24)
  const lady = celsa(root,1.35,5.75), latch = group(root,.55,1.02,5.72)
  box(latch,gold,0,0,0,.62,.08,.09); shape(latch,new SphereGeometry(.07,8,6),gold,-.3,.06,0)
  const cushion = box(root,0xd9a24a,0,0,0,.4,.24,.2)
  folk.lady.g.visible = false
  return acts(ctx,'pad',view,[
    { name:'cloak',pin:()=>at(cloak,V(0,-.1,.12)),line:'Hang your cloak on the rail.',time:.6,sound:'tap',
      say:['Sura','Which one’s Old Thunder?',1.8] },
    { name:'latch',pin:()=>at(cushion,V(0,.02,.14)),line:'Put the pad over the latch. No clanking.',time:.6,sound:'tap',
      say:['Celsa','The one that moves.',1.8] },
    { name:'palm',pin:()=>{ const p = palm(hero,0); return [p[0],p[1]+.05,p[2]+.12] },line:'Show him two empty hands.',time:.7,sound:'miss' }
  ],{ who:'Celsa',draw(n,t) {
      const dt = tick(t), hang = part(n,1), soft = part(n,2), open = part(n,3)
      folk.tick(t,dt)
      bull.pose({ dip:.35*(1-open),bend:.3*sin(t*.6),dt })
      hero.g.rotation.y = mix(.5,2.6,open)
      const p = palm(hero,2)
      cloak.position.set(mix(p[0],-1.75,hang),mix(p[1]+.05,.86,hang),mix(p[2]+.1,5.72,hang))
      reach(hero,mix(1,.5,hang),2)
      cushion.position.set(mix(1.1,.5,soft),mix(1.35,1.08,soft),mix(6.1,5.78,soft))
      reach(hero,mix(.4,.8,hang),0,.1+.6*open,.5)
      if (open) reach(hero,mix(.5,.8,open),2,.1+.6*open,.5)
      lady.g.rotation.y = -.5
      reach(lady,.8*(1-soft)+.3,2,.2)
      view.shot(.2,1.25,4.4,3.62,3.7,V(-.5,2.3,6))
    },
    ending:()=>({ seconds:2.6,lines:[{ at:0,who:'Celsa',text:'Stand where he can see you. Leave him a way through.' }] })
  })
}
export function bolt(ctx,place) {
  const view = frame(ctx,place,{ clear:8.5,lift:.14 }), { root } = view, tick = clock()
  const { field,folk } = watching(root), bull = thunder(root), hero = person(root,'hero',.75,-4.55)
  bull.g.position.set(-.05,0,-7.9)
  bull.g.rotation.y = .12
  // Celsa saves the flowers before anything shuts.
  const lady = celsa(root,-1.75,-4.9), wreath = garland(root,11,.42)
  const bar = group(root)
  box(bar,gold,0,0,0,.95,.1,.1); shape(bar,new SphereGeometry(.085,10,8),0xffd98a,.3,.1,.02)
  for (const x of [1.05,1.75]) box(root,0x4b2d20,x,1.02,-5.42,.12,.24,.16)
  folk.lady.g.visible = false
  return acts(ctx,'bolt',view,[
    { name:'wreath',pin:()=>at(wreath,V(0,-.32,.12)),line:'Save the garland before it’s supper.',time:.6,sound:'tap',
      say:['Sura','He’s hardly touched it.',1.8] },
    { name:'gate',pin:()=>at(field.gate.leaf,V(2.2,1.3,.3)),line:'Swing the padded gate shut.',time:.9,sound:'door' },
    { name:'bolt',pin:()=>at(bar,V(.2,.1,.1)),line:'Slide the bolt across.',time:.6,sound:'snap' }
  ],{ who:'Celsa',draw(n,t) {
      const dt = tick(t), save = part(n,1), shut = part(n,2), slide = part(n,3)
      folk.tick(t,dt)
      bull.pose({ dip:.7+.1*sin(t*2),puff:.2,dt })
      field.swing(1-shut)
      hero.g.position.set(mix(.55,.82,shut),0,mix(-4.75,-4.45,shut))
      hero.g.rotation.y = PI+mix(.3,-.15,shut)
      reach(hero,.9,0,.1); reach(hero,.75+.2*slide,2)
      lady.g.rotation.y = mix(2.6,.6,save)
      reach(lady,1,0,.1)
      const p = palm(lady,0)
      wreath.position.set(mix(-.35,p[0],save),mix(1.45,p[1]+.15,save),mix(-6.15,p[2]+.05,save))
      bar.position.set(mix(1.62,1.32,slide),1.02,-5.36)
      view.shot(.35,1.2,-5.3,3.9,3.9,V(.35,2.2,6))
    },
    ending:()=>({ seconds:2.2,lines:[{ at:0,who:'Celsa',text:'He likes the noise.' }] })
  })
}

// Job 3, at the stable door.
export function harness(ctx,place) {
  const view = frame(ctx,place), { root } = view, tick = clock()
  const horse = tonsor(root), hero = person(root,'hero',-.95,1.15), lady = celsa(root,1.1,1.5), man = sura(root,-1.75,-.4)
  horse.g.position.set(.1,0,-.15)
  const a = strap(root,0xa33426,.13,7), b = strap(root,0xa33426,.13,7), ring = buckle(root,.17)
  const post = group(root,1.75,0,-.9)
  box(post,0xd8c6a6,0,1,0,.16,2,.16); box(post,0xd8c6a6,0,2.2,0,1.1,.1,.2)
  const eggs = Array.from({length:7},(_,i)=>{ const m = shape(post,new SphereGeometry(.085,10,8),0xfff6dc,-.45+i*.15,2.18,0); m.scale.y = 1.35; return m })
  return acts(ctx,'harness',view,[
    { name:'strap',pin:()=>{ const p = palm(hero,0); return [p[0]+.05,p[1],p[2]+.12] },line:'Bring the strap across his chest.',time:.6,sound:'tap' },
    { name:'buckle',pin:()=>at(ring,V(0,0,.08)),line:'Fasten the buckle.',time:.6,sound:'snap',
      say:['Sura','Those eggs on the barrier count the laps.',2.4] },
    { name:'eggs',pin:()=>at(eggs[3],V(0,-.02,.12)),line:'Count the eggs with him.',time:.7,sound:'coin' }
  ],{ who:'Celsa',draw(n,t) {
      const dt = tick(t), over = part(n,1), fast = part(n,2), count = part(n,3)
      horse.pose({ ears:[.8,.3],neck:.25,turn:-.2,dt })
      hero.g.rotation.y = 2.35
      reach(hero,.95,0,.05,.4); reach(hero,.75,2)
      lady.g.rotation.y = -2.3
      reach(lady,.8,2)
      man.g.rotation.y = .9
      reach(man,.6+.8*count,0,.1,.1)
      const p = palm(hero,0), mid = [mix(p[0],.1,over),mix(p[1],1.12,over),mix(p[2],.86,over)]
      a.set([-.32,1.25,.42],mid,.05*(1-fast)); b.set([.52,1.25,.42],[mix(.75,.12,fast),mix(.8,1.12,fast),mix(.75,.88,fast)],.05*(1-fast))
      ring.position.set(...mid); ring.position.z += .05
      ring.scale.setScalar(1+.25*sin(PI*fast))
      eggs.forEach((e,i)=>{ e.position.y = 2.18-(i<5 ? .34*count : 0); e.material.emissive.setHex(i>4 && count>.5 ? 0xa8640e : 0) })
      view.shot(.1,1.3,.2,3.35,3.9,V(-.35,1.35,5.2))
    },
    ending:()=>({ seconds:3.6,lines:[{ at:0,who:'Sura',text:'Seven laps is the usual race.' },{ at:1.8,who:'Celsa',text:'You’re getting two. I want him back today.' }] })
  })
}

// Job 4. Two reins, laid into two hands. Seen from in front, over the pole.
export function reins(ctx,place) {
  const view = frame(ctx,place), { root } = view, tick = clock()
  const floor = group(root,0,.32,-.35)
  box(floor,oak,0,-.05,0,2.1,.1,1.05); box(floor,colours.white,0,.35,.5,2.1,.62,.07); box(floor,gold,0,.69,.5,2.16,.08,.12)
  for (const s of [-1,1]) shape(root,new CylinderGeometry(.42,.42,.09,18),0x553220,s*1.18,.42,-.35).rotation.z = PI/2
  const hero = person(root,'hero',-1.2,.6), man = sura(floor,.55,-.1)
  const pair = [0,1].map(()=>strap(root,0x5a3322,.07,9)), horse = tonsor(root)
  horse.g.position.set(1.55,0,1.4); horse.g.rotation.y = -2.5; horse.g.scale.setScalar(.95)
  const step = box(root,0xb07a3c,-.72,.14,.5,.5,.28,.4)
  return acts(ctx,'reins',view,[
    { name:'step',pin:()=>at(step,V(0,.2,.15)),line:'Climb up beside Sura.',time:.8,sound:'tap',
      say:['Sura','Both hands. Let him feel you.',2] },
    { name:'first',pin:()=>{ const p = palm(man,2); return [p[0],p[1]+.02,p[2]+.12] },line:'Take the near rein.',time:.6,sound:'tap' },
    { name:'second',pin:()=>{ const p = palm(man,0); return [p[0],p[1]+.02,p[2]+.12] },line:'And the far one. Close your fingers.',time:.7,sound:'tap' }
  ],{ who:'Sura',draw(n,t) {
      const dt = tick(t), up = part(n,1), one = part(n,2), two = part(n,3)
      hero.g.position.set(mix(-1.2,-.5,up),mix(0,.32,up)+.35*sin(PI*up),mix(.6,-.45,up))
      hero.g.rotation.y = mix(1.9,.25,up)
      for (const i of [0,2]) reach(hero,mix(.3,.8,up),i,.12,.75)
      man.g.rotation.y = -.35
      reach(man,.95*(1-.5*two),0,-.2,.3); reach(man,.95*(1-.5*one),2,.1,.3)
      horse.pose({ ears:[mix(.9,0,two),.6],neck:.2+.3*two,turn:.3*two,dt })
      root.updateMatrixWorld(true)
      const bits = [at(horse.head,V(-.13,-.17,.36)),at(horse.head,V(.13,-.17,.36))]
      pair.forEach((r,i)=>{
        const k = i ? two : one, from = palm(man,i ? 0 : 2), to = palm(hero,i ? 0 : 2)
        r.set(from.map((v,j)=>mix(v,to[j],k)),bits[i],.12)
        r.tint(k>.9 ? 0x5a3322 : 0xc97f28)
      })
      view.shot(.05,1.5,.1,3.7,3.7,V(-.5,1.5,5))
    },
    ending:()=>({ seconds:2,lines:[{ at:0,who:'Sura',text:'I’ll let go first.' }] })
  })
}

// Job 5, afterwards. Four ribbons on Celsa's tray.
export function choosing(ctx,place) {
  const view = frame(ctx,place), { root } = view, tick = clock()
  const lady = celsa(root,.62,-.75), hero = person(root,'hero',-.85,-.7), horse = tonsor(root,{ harness:false })
  horse.g.position.set(-.1,0,-2.4); horse.g.rotation.y = .2
  const tray = group(root,0,1.02,.35), names = Object.keys(colours)
  tray.rotation.x = .38
  box(tray,0x8d5a28,0,-.03,0,2.05,.07,.78); box(tray,gold,0,.02,.39,2.05,.08,.05)
  for (const x of [-.9,.9]) box(root,oak,x,.5,.3,.1,1,.1)
  const cover = box(tray,0xe7d3ad,0,.17,0,1.98,.03,.72)
  const bows = names.map((k,i)=>{ const r = ribbon(tray,colours[k]); r.position.set(-.72+i*.48,.1,0); r.rotation.x = -1.15; r.scale.setScalar(1.25); return r })
  let chosen = ''
  return acts(ctx,'colours',view,[
    { name:'tray',pin:()=>at(tray,V(0,.22,.2)),line:'Lift the cloth off the tray.',time:.6,sound:'tap' },
    ...names.map((k,i)=>({ name:k,pin:()=>at(bows[i],V(0,-.06,.14)),line:'Choose your colours. They’re yours to race in.' }))
  ],{ who:'Celsa',draw(n,t) {
      const dt = tick(t), off = part(n,1), taken = part(n,2)
      horse.pose({ ears:1,neck:.1,dt })
      cover.position.set(mix(0,1.5,off),.17+.3*sin(PI*off),mix(0,-.5,off)); cover.visible = off<.95
      lady.g.rotation.y = -.25; hero.g.rotation.y = .25
      reach(lady,.8,0); reach(hero,.7+.3*taken,0,.05); reach(hero,.6,2)
      if (chosen) {
        const r = bows[names.indexOf(chosen)], p = tray.worldToLocal(root.localToWorld(V(...palm(hero,0))))
        r.position.lerp(p.add(V(0,.08,.05)),taken)
      }
      view.shot(0,1.22,.1,2.85,3.3,V(0,2.1,4.4))
    },
    ending:c=>{ chosen = c; return { seconds:2.4,move:.9,lines:[{ at:0,who:'Celsa',text:c[0].toUpperCase()+c.slice(1)+'. Wear it whenever you race.' }] } }
  })
}
