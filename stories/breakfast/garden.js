import { CylinderGeometry, SphereGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { acts, frame, mix, part } from './set.js'
import { arms, at, bench, bowl, cushion, gold, guest, handAt, linen, loaf, oak, paper, red, sit, table } from './cast.js'

const flags = ctx=>ctx.s.quests?.['st-breakfast']?.flags || {}
const colours = [0x8c2f6b,0x2f7f86,0xc9822c,0x9c2c35,0x6b7a35]

// Spurius has grown a second stomach.
export function cushioned(ctx,place) {
  const view = frame(ctx,place,{ clear:4 }), { root } = view, stays = flags(ctx).rexes==='seat'
  const hero = person(root,'hero',-.85,.6), spurius = guest(root,'spurius',.42,-.35), sextus = guest(root,'sextus',1.15,-1.5)
  spurius.half.visible = false
  const pile = group(root,1.2,0,-.3), stack = colours.concat(colours[0]).map((c,i)=>{ const p = cushion(pile,c); p.position.set(.03*Math.sin(i*2),.13+i*.2,.02*Math.cos(i*3)); p.rotation.y = i*.4; return p })
  const loot = cushion(root,0xe0a63a)
  // His cloak hangs over it: a wide flap that swings aside.
  const cloak = group(spurius.g,0,1.42,.3), flap = box(cloak,0x8e2522,0,-.36,.13,.86,.78,.06)
  for (const x of [-.36,.36]) box(cloak,0x7a1d1b,x,-.36,.06,.1,.76,.16)
  flap.rotation.x = -.16
  const corner = box(cloak,0xe0a63a,.38,-.6,.17,.16,.1,.08)
  corner.rotation.z = .5
  return acts(ctx,'cushion',view,[
    { name:'bulge',pin:()=>at(cloak,V(.05,-.42,.22)),line:'He wasn’t that shape when he came in. Prod it.',time:.9,sound:'miss',
      say:['Spurius',stays ? 'I’m full. Lovely breakfast.' : 'I’ve always had a round chest.',2] },
    { name:'tug',pin:()=>at(loot,V(.12,0,.27)),line:'That’s got tassels. Pull.',time:1.1,sound:'hit',
      say:['Spurius','It stuck to me.',1.8] },
    { name:'pile',pin:()=>at(pile,V(0,1.38,.2)),line:'Put it back on Sextus’s pile.',time:.9,sound:'tap' }
  ],{ who:'Hilarus',opening:['Sextus','Thirty-nine. There were forty.'],
    draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3), pull = Math.sin(Math.PI*b)
      hero.g.position.set(-.85+.1*b,0,.6-.1*c)
      hero.g.rotation.y = mix(2.2,1.75,c)
      arms(hero,mix(-1.2,-1.45,c)+.25*pull,-.35)
      spurius.g.position.set(.42-.14*pull+.2*c,0,-.35-.2*c)
      spurius.g.rotation.y = mix(-.45,-.2,b)
      spurius.g.rotation.x = .12*pull
      arms(spurius,mix(-1.05,-.4,b)-1.1*Math.sin(Math.PI*c),mix(-1.2,-.6,b))
      spurius.look(b>.5 ? Math.sin(t*2.6) : .9,0)
      cloak.rotation.x = -.12*Math.sin(Math.PI*a)
      cloak.rotation.y = -.55*a*(1-b)
      cloak.scale.set(1,1,mix(1.25,.45,b))
      corner.visible = b<.1
      const held = at(spurius.g,V(.06,1.02,.5)), h = handAt(hero,0), k = handAt(hero,2), mid = h.map((v,i)=>(v+k[i])/2+[0,.1,0][i])
      const home = at(pile,V(0,.13+stack.length*.2,0))
      loot.position.set(...held.map((v,i)=>mix(mix(v,mid[i],b),home[i],c)))
      loot.position.y += .5*Math.sin(Math.PI*c)
      loot.rotation.set(1.25*(1-c),hero.g.rotation.y*.2*b,.2*Math.sin(t*9)*pull)
      loot.scale.setScalar(1.25)
      loot.visible = a>.35
      sextus.g.rotation.y = -.55
      arms(sextus,-.6-.5*c,-.8)
      sextus.look(-.7,-.1)
      view.shot(.12,1.5,-.2,2.6,3.4,V(-.05,1.35,4.8))
    },
    ending:()=>({ seconds:3.2,move:1,lines:[{ at:.4,who:'Sextus',text:'Forty. I’m going to sit on them.' }] })
  })
}

// The bearers' corner: trestles without a table top, poles laid across them.
export function crew(root,x=0,z=0,seated=false) {
  const men = ['bithus','second','mate'].map((id,i)=>{
    const p = guest(root,id,x-.62+.72*i,z-.12*(i%2))
    if (seated) sit(p)
    return p
  })
  return men
}
export function letter(ctx,place) {
  const view = frame(ctx,place,{ clear:4.4 }), { root } = view
  const hero = person(root,'hero',-.95,.75), men = crew(root,.78,-.75), [bithus] = men, vettia = guest(root,'vettia',-.55,-1.45)
  const trestle = group(root,.7,0,.05)
  for (const x of [-.75,.75]) for (const s of [-1,1]) box(trestle,oak,x,.38,s*.2,.08,.82,.08).rotation.x = s*.32
  for (const z of [-.12,.14]) { const m = shape(trestle,new CylinderGeometry(.05,.05,2.3,10),0x8a5a30,0,.8,z); m.rotation.z = Math.PI/2 }
  for (let i=0;i<3;i++) { const b = bowl(trestle,0xefe2c0); b.position.set(-.55+.55*i,.92,0); b.meal.visible = false }
  const note = group(root), sheet = paper(note,.72,.5,3), wrap = [-1,1].map(s=>{ const g = group(note,s*.36,0,.014); box(g,0xe4cf98,-s*.18,0,0,.36,.5,.014); return g })
  const wax = [-1,1].map(s=>shape(note,new CylinderGeometry(.085,.095,.04,12,1,false,s>0?0:Math.PI,Math.PI),red,0,0,.035))
  for (const m of wax) m.rotation.x = Math.PI/2
  let choice
  return acts(ctx,'letter',view,[
    { name:'seal',pin:()=>at(note,V(0,0,.07)),line:'Vettia’s letter. Break the seal.',time:.7,sound:'snap',
      say:['Bithus','No breakfast, no litter. Do we eat standing up as well?',2.6] },
    { name:'fold',pin:()=>at(wrap[1],V(-.24,0,.04)),line:'Open it out.',time:.9,sound:'miss',
      say:['Vettia','Aloud, and I’m held to it. Quietly, and he owes me one.',2.8] },
    { name:'aloud',pin:()=>at(note,V(.02,-.02,.06)),line:'Tap the letter to read it out to everybody, or Bithus to tell only him.',time:1.2 },
    { name:'private',pin:()=>at(bithus.g,V(.12,1.62,.44)),line:'Tap the letter to read it out to everybody, or Bithus to tell only him.',time:1.2 }
  ],{ who:'Vettia',opening:['Bithus','We’ve carried our last litter till we get fed.'],
    draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3), loud = choice==='aloud' ? c : 0, low = choice==='private' ? c : 0
      hero.g.position.set(mix(-.95,-.82,low),0,mix(.75,.35,low))
      hero.g.rotation.y = 2.25
      arms(hero,-1.0-.95*loud,-.4+.2*loud)
      note.position.set(...at(hero.g,V(-.12,1.45+.45*loud,.66)))
      note.rotation.set(-.12,-.02,.05*Math.sin(Math.PI*a))
      wax.forEach((m,i)=>{ m.position.set((i?1:-1)*.36*b*2,-.5*a*b,.035+.02*a); m.position.x += (i?1:-1)*.03*a; m.visible = b<.6 })
      wrap.forEach((g,i)=>{ g.rotation.y = (i?1:-1)*2.9*b; g.visible = b<.97 })
      sheet.visible = b>.05
      men.forEach((m,i)=>{
        m.g.rotation.y = -.25-.12*i
        arms(m,-.9-.9*loud*(i?1:0),-1.3*(1-loud))
        m.g.position.y = loud && !ctx.still ? .07*Math.max(0,Math.sin(t*9+i)) : 0
      })
      bithus.g.position.set(mix(.3,-.1,low),0,mix(-.75,-.4,low))
      bithus.head.rotation.z = -.22*low
      bithus.look(-.6,low?.3:-.2)
      bithus.head.rotation.y = -.25
      vettia.g.rotation.y = .1
      arms(vettia,-.5,-.9)
      vettia.look(-.3,0)
      view.shot(.06,1.72,-.2,2.75,3.5,V(-.1,1.35,4.9))
    },
    ending(k) {
      choice = k
      return k==='aloud' ? { seconds:3.6,move:.9,lines:[{ at:.2,who:'Lucius',text:'“I owe the bearers six breakfasts. Vettia.”' },{ at:2,who:'Bearers',text:'Six!' }] } :
        { seconds:4.2,move:.9,lines:[{ at:.2,who:'Lucius',text:'“I owe the bearers six breakfasts. Vettia.”' },{ at:2.2,who:'Bithus',text:'Six for all of us, and one free trip for her.' }] }
    }
  })
}

export function settle(ctx,place) {
  const view = frame(ctx,place,{ clear:4.6 }), { root } = view, aloud = flags(ctx).letter!=='private'
  const hero = person(root,'hero',-1.05,.85), men = crew(root,.45,-1.0), [bithus] = men, eros = guest(root,'eros',-1.15,-.75)
  eros.roll.visible = false
  const board = table(root,2.3,.85), seat = bench(root,2.3)
  board.position.set(.25,0,-.15)
  const bill = paper(root,.46,.34,5), promise = group(root)
  paper(promise,.5,.36,3)
  box(promise,red,.15,-.1,.014,.08,.08,.02)
  const pot = bowl(root), others = [.45,1.1].map(x=>{ const b = bowl(root); b.position.set(x,.96,-.35); return b })
  loaf(root).position.set(.78,.91,-.12)
  bill.position.set(-.25,.93,.02)
  bill.rotation.set(-1.15,0,.05)
  return acts(ctx,'bench',view,[
    { name:'bench',pin:()=>at(seat,V(0,.6,.28)),line:'The bench is on the wrong side. Take it round to them.',time:1.1,sound:'miss',
      say:['Eros','One bill for the cushions. None for breakfast.',2.4] },
    { name:'promise',pin:()=>at(promise,V(.02,0,.05)),line:'Lay her promise next to the bill.',time:.9,sound:'tap',
      say:['Eros','Six meals owing. She’s signed.',2] },
    { name:'bowl',pin:()=>at(pot,V(0,.06,.14)),line:'Now give the man his breakfast.',time:.9,sound:'tap' }
  ],{ who:'Vettia',draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3)
      hero.g.rotation.y = mix(2.4,2.25,b)
      arms(hero,-.95-.45*Math.sin(Math.PI*(n%1)),-.5)
      // From this side of the table, round its end, and down they sit.
      const way = Math.PI*(.5-Math.min(1,a*1.6))
      seat.position.set(.4+1.95*Math.cos(way),0,-.1+.85*Math.sin(way))
      seat.rotation.y = Math.PI/2-way
      men.forEach((m,i)=>{
        const down = Math.max(0,Math.min(1,a*2.6-1.6))
        m.g.position.set(-.17+.62*i,.02*down,mix(-1.45,-.98,down))
        m.g.rotation.y = -.06*i
        for (const k of [1,3]) { m.limbs[k].rotation.x = -1.45*down; m.joints[k].rotation.x = 1.4*down }
        const eat = c>.6 && !ctx.still ? .35*Math.max(0,Math.sin(t*6+i*2)) : 0
        arms(m,-1.0-eat,-.9-eat)
      })
      bithus.look(c>.5?0:-.5,c>.5?-.7:0)
      eros.g.rotation.y = .7
      arms(eros,-.7,-.9)
      eros.look(.6,-.4)
      const h = handAt(hero,0), at1 = [.33,.94,.05]
      promise.position.set(...h.map((v,i)=>mix(v+[.06,.16,.14][i],at1[i],b)))
      promise.rotation.set(mix(-.2,-1.15,b),mix(.2,0,b),-.05*b)
      const k = handAt(hero,2), from = b<.99 ? [k[0]+.05,k[1]+.08,k[2]+.12] : h.map((v,i)=>v+[.05,.1,.14][i])
      pot.position.set(...from.map((v,i)=>mix(v,[-.17,.96,-.35][i],c)))
      pot.position.y += .25*Math.sin(Math.PI*c)
      pot.scale.setScalar(1.35)
      view.shot(.02,1.68,-.25,2.8,3.4,V(-.1,1.55,4.7))
    },
    ending:()=>({ seconds:4.4,move:.9,lines:[{ at:.3,who:'Bithus',text:aloud ? 'Same table tomorrow, then.' : 'One trip. Straight home. No visiting.' },
      { at:2.3,who:'Bithus',text:'Eat up. Then you can take the front pole.' }] })
  })
}
