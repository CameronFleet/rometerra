import { CylinderGeometry, SphereGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { acts, frame, mix, part } from './set.js'
import { arms, at, bench, curtain, gold, guest, handAt, oak, paper, red } from './cast.js'
import { large } from './house.js'

// Clodia's front door from inside. Nine people are leaning on it.
export function door(ctx,place) {
  const view = frame(ctx,place,{ clear:3,turns:[0] }), { root } = view
  const back = -1.35
  if (!large) for (const s of [-1,1]) { box(root,0xe2c48e,s*2.35,1.65,back,1.9,3.3,.24); box(root,0x9c4a34,s*2.35,.5,back+.02,1.92,1,.25) }
  for (const s of [-1,1]) box(root,0xe8d3a6,s*1.42,1.6,back,.22,3.2,.34)
  box(root,0xb0573a,0,3.1,back,3.1,.24,.4)
  const leaves = [-1,1].map(s=>{
    const g = group(root,s*1.3,0,back+.05)
    box(g,0x6b3a24,-s*.64,1.5,0,1.26,2.96,.1)
    for (let i=0;i<3;i++) for (const x of [.32,.95]) box(g,0x8a5230,-s*x,.55+i*.95,.06,.5,.76,.03)
    for (let i=0;i<4;i++) shape(g,new SphereGeometry(.04,8,6),gold,-s*1.13,.4+i*.75,.08)
    return g
  })
  const bar = group(root,0,1.28,back+.2)
  box(bar,0x9a5f33,0,0,0,2.5,.2,.14)
  for (const x of [-.95,.95]) box(bar,0x4a3a34,x,0,.01,.08,.24,.16)
  const hero = person(root,'hero',-.75,.55), hilarus = guest(root,'hilarus',.95,.2)
  const rex = guest(root,'rex',.15,back-.75), crowd = [['phyllis',.95,-1.45],['varus',-.8,-1.4],['calca',-1.0,-2.3],['nepos',.35,-2.1],['vinnius',1.6,-2.35],['spurius',-.35,-2.8],['pamphilus',.95,-3.0]]
    .map(([id,x,z])=>{ const p = guest(root,id,x,back+z+.4); p.home = [x,back+z+.4]; return p })
  // Two soles inside the ring: this is where he goes.
  const spot = group(root,-.56,.03,.58)
  for (const s of [-1,1]) { const m = shape(spot,new CylinderGeometry(.075,.075,.015,16),0x6b3a24,s*.1,0,0); m.scale.z = 1.9 }
  return acts(ctx,'door',view,[
    { name:'bar',pin:()=>at(bar,V(.3,0,.12)),line:'Lift the bar off Clodia’s door.',time:.9,sound:'hit',
      say:['Hilarus','Nine callers. Two hands. Yours.',2] },
    { name:'leaf',pin:()=>at(leaves[1],V(-1.0,1.2,.12)),line:'Pull it open.',time:1.1,sound:'door',
      say:['Rex','Somewhere my brother can’t hear me.',2.2] },
    { name:'step',pin:()=>[-.56,.1,.58],flat:true,line:'You’re in his way. Step aside, into the ring.',time:1,sound:'miss' }
  ],{ who:'Hilarus',opening:['Hilarus','Aquila’s lent you to the garden. I do the door.'],
    draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3), knock = b<.1 ? Math.max(0,Math.sin(t*7))*Math.max(0,Math.sin(t*1.4)) : 0
      hero.g.position.set(mix(mix(-.75,-.12,b),-.62,c),0,mix(.45,.6,c))
      hero.g.rotation.y = mix(2.75,1.7,c)
      arms(hero,mix(-1.35,-.3,a)-1.0*Math.sin(Math.PI*b),-.3)
      hilarus.g.rotation.y = mix(-2.5,-1.4,b)
      arms(hilarus,-1.2*Math.sin(Math.PI*a)-.3,-.6)
      hilarus.look(mix(0,.6,b),0)
      bar.position.set(1.45*a,1.28+.35*Math.sin(Math.PI*a)-.95*a*a,back+.2+.35*a)
      bar.rotation.z = -1.35*a
      leaves.forEach((g,i)=>{ g.rotation.y = (i?-1:1)*(-1.5*b+.02*knock) })
      rex.g.position.set(mix(.15,.28,c),0,mix(back-.75,.2,c))
      rex.g.rotation.y = .12
      rex.move(t,.03,c>0 && c<1)
      rex.limbs[0].rotation.x = -1.7*(1-b)-.3*knock
      rex.look(b>.8 ? Math.sin(t*2.2)*.9 : 0,0)
      rex.head.rotation.y = b>.8 ? .35*Math.sin(t*2.2) : 0
      crowd.forEach((p,i)=>{ p.g.position.set(p.home[0],.03*Math.max(0,Math.sin(t*4+i*2)),p.home[1]); p.look(.7*Math.sin(t*1.3+i),0) })
      if (crowd[0].pot) arms(crowd[0],-.95,-.75)
      arms(crowd[4],-.85,-.8)
      spot.visible = n>1.9 && n<2.2
      view.shot(.02,1.55,-.4,2.65,3.7,V(0,1.25,5.0))
    },
    ending:()=>({ seconds:3.2,move:1.3,lines:[{ at:0,who:'Lucius',text:'Which of them’s your brother?' },{ at:1.5,who:'Rex',text:'The one pretending he isn’t listening.' }] })
  })
}

// The quiet room's curtain, seen from the garden walk.
function doorway(ctx,place) {
  const view = frame(ctx,place,{ clear:4.5,...(large && { turns:[0] }) }), { root } = view, back = large ? -2.0 : -1.3
  const g = group(root,0,0,back)
  if (!large) {
    for (const s of [-1,1]) { box(g,0xe2c48e,s*2.2,1.6,-.02,1.9,3.2,.2); box(g,0x35566b,s*2.2,.5,0,1.92,1,.2) }
    box(g,0xe2c48e,0,3.05,-.02,2.7,.4,.2)
    box(g,0x7f9aa0,0,1.5,-1.9,3,3,.08)
  }
  const drape = curtain(g,2.35,2.8,10)
  drape.position.z = .14
  return { view,root,drape,back }
}
export function offer(ctx,place) {
  const { view,root,drape,back } = doorway(ctx,place)
  const hero = person(root,'hero',-.85,.6), nepos = guest(root,'nepos',.1,-.35), vettia = guest(root,'vettia',.35,back-.55), varus = guest(root,'varus',1.15,.2)
  nepos.roll.visible = false
  const sheet = paper(root,.62,.44,4)
  let choice
  return acts(ctx,'offer',view,[
    { name:'bond',pin:()=>at(sheet,V(0,0,.05)),line:'He’s got a paper up his front. Unroll it.',time:1,sound:'miss',
      say:['Nepos','I’ll pay for today’s food if she drops the clause.',2.8] },
    { name:'private',pin:()=>at(drape,V(-.5,2.15,.16)),line:'Draw the curtain on the two of them, or wave Varus over to hear it?',time:1.5 },
    { name:'table',pin:()=>at(varus.g,V(0,1.1,.42)),line:'Draw the curtain on the two of them, or wave Varus over to hear it?',time:1.5 }
  ],{ who:'Hilarus',opening:['Nepos','It’s for Vettia. Nobody else needs to know.'],
    draw(n,t) {
      const a = part(n,1), b = part(n,2), shut = choice==='private' ? b : 0, wave = choice==='table' ? b : 0
      hero.g.rotation.y = mix(2.05,choice==='private' ? 2.7 : 1.75,b)
      arms(hero,-.4-.9*Math.sin(Math.PI*(n%1)),-.4)
      hero.limbs[0].rotation.x -= 1.4*Math.sin(Math.PI*wave)
      // Nepos goes in to her, or stands there with everybody looking.
      nepos.g.position.set(mix(.1,-.3,shut),0,mix(-.35,back-.9,shut))
      nepos.g.rotation.y = mix(-.2,shut ? .9 : .7,b)
      nepos.look(shut ? .6 : wave ? .9 : -.4,0)
      nepos.move(t,.03,shut>0 && shut<1)
      arms(nepos,-1.15,-.55)
      vettia.g.rotation.y = -.15
      arms(vettia,-.5,-.9)
      vettia.look(-.4,-.2)
      varus.g.position.set(mix(1.15,.95,wave),0,.2)
      varus.g.rotation.y = mix(-.75,-1.0,wave)
      varus.look(-.7,0)
      varus.stick.rotation.x = .1
      const h = handAt(nepos,0), k = handAt(nepos,2)
      sheet.position.set((h[0]+k[0])/2,(h[1]+k[1])/2+.16,(h[2]+k[2])/2+.12)
      sheet.rotation.set(-.2,nepos.g.rotation.y,0)
      sheet.scale.set(mix(.22,1.15,a),mix(1,1.15,a),1)
      sheet.visible = shut<.8
      drape.draw(mix(.14,1,shut),0)
      view.shot(.14,1.85,-.35,2.6,3.5,V(0,1.3,4.9))
    },
    ending(k) {
      choice = k
      return k==='private' ? { seconds:3.2,move:1.5,lines:[{ at:1,who:'Nepos',text:'Good. Nobody but us and the curtain.' }] } :
        { seconds:3.4,move:1.5,lines:[{ at:.9,who:'Varus',text:'Today’s food? And what about yesterday’s?' }] }
    }
  })
}
export function sandals(ctx,place) {
  const { view,root,drape,back } = doorway(ctx,place)
  const flags = ctx.s.quests?.['st-breakfast']?.flags || {}, heard = flags.offer!=='table'
  const hero = person(root,'hero',-1.0,.7), calca = guest(root,'calca',.3,back-.12)
  const rex = guest(root,'rex',1.45,-.1), varus = guest(root,'varus',-1.75,-.5)
  // His own sandals, a good deal too big, sticking out below the hem.
  const feet = [-1,1].map(s=>{
    const g = group(root,.3+s*.24,.04,back+.34)
    g.scale.setScalar(1.45)
    const sole = shape(g,new SphereGeometry(.15,10,6),0x8a5230,0,.03,0); sole.scale.set(.8,.35,1.55)
    const foot = shape(g,new SphereGeometry(.12,10,8),0xc98259,0,.1,-.02); foot.scale.set(.75,.55,1.5)
    for (const z of [-.06,.08]) box(g,gold,0,.155,z,.2,.03,.05)
    for (let i=0;i<4;i++) shape(g,new SphereGeometry(.027,7,5),0xc98259,-.066+i*.044,.09,.18)
    return g
  })
  const tie = group(root)
  box(tie,gold,0,0,0,.09,.62,.05)
  for (const y of [-.32,.32]) shape(tie,new SphereGeometry(.07,8,6),red,0,y,0)
  return acts(ctx,'sandals',view,[
    { name:'feet',pin:()=>at(feet[1],V(-.17,.12,.2)),line:'Curtains don’t wear sandals. Tap his toes.',time:.9,sound:'hit',
      say:['Curtain','Ow.',1.4] },
    { name:'curtain',pin:()=>at(drape,V(.3,1.55,.16)),line:'Pull the curtain back.',time:.9,sound:'miss',
      say:['Calca',heard ? 'How much to keep all that out of the Forum?' : 'How much to forget the bit about yesterday?',2.6] },
    { name:'tie',pin:()=>at(tie,V(0,.1,.06)),line:'He’s holding the curtain tie. Take it back.',time:.9,sound:'snap' }
  ],{ who:'Hilarus',draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3), hop = Math.sin(Math.PI*a)
      hero.g.rotation.y = 2.35
      hero.g.position.set(mix(-.86,-.75,b),0,mix(.6,.35,b))
      arms(hero,-.35-1.0*Math.sin(Math.PI*(n%1)),-.35)
      drape.draw(mix(1,.1,b),.5*Math.sin(t*2)*(b?0:1))
      feet.forEach((g,i)=>{ g.position.y = .04+.18*hop*(i?1:.3)+(n<1 && !ctx.still ? .02*Math.max(0,Math.sin(t*5+i*2)) : 0); g.rotation.x = -.4*hop*i; g.position.z = back+.34; g.visible = b<.4 })
      calca.g.position.set(.3,0,mix(back-.75,back+.3,b))
      calca.g.rotation.y = mix(-.4,-.25,b)
      calca.look(c>.3 ? Math.sin(t*3) : -.4,0)
      // A hand behind his ear, the other one round the tie.
      calca.limbs[0].rotation.set(mix(-2.4,-.8,c),0,-.3)
      calca.joints[0].rotation.x = -1.0
      calca.limbs[2].rotation.x = -1.15
      calca.joints[2].rotation.x = -.4
      const h = handAt(calca,2), k = handAt(hero,0)
      tie.position.set(...h.map((v,i)=>mix(v+[0,.05,.12][i],k[i]+[0,.05,.1][i],c)))
      tie.rotation.z = .3+.4*Math.sin(Math.PI*c)
      tie.visible = b>.5
      rex.g.position.set(mix(1.85,1.2,c),0,-.1)
      rex.g.rotation.y = -1.15
      varus.g.rotation.y = .75
      varus.g.position.set(mix(-2.3,-1.7,c),0,-.55)
      for (const r of [rex,varus]) r.look(r===rex?-.5:.5,0)
      rex.g.visible = varus.g.visible = n>2
      view.shot(.05,1.72,-.45,2.5,3.45,V(0,1.25,4.7))
    },
    ending:()=>({ seconds:4.2,move:1,lines:[{ at:.2,who:'Lucius',text:'Rex! Varus! He’s making an offer too.' },{ at:2.4,who:'Calca',text:'I withdraw it.' }] })
  })
}
