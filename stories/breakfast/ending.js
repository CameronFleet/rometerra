import { CylinderGeometry, SphereGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { acts, frame, mix, part } from './set.js'
import { arms, at, bench, bowl, curtain, cushion, gold, guest, handAt, linen, litter, loaf, oak, paper, red, sit, table } from './cast.js'
import { bond, line } from './desk.js'

const flags = ctx=>ctx.s.quests?.['st-breakfast']?.flags || {}

function supper(ctx,place) {
  const view = frame(ctx,place,{ clear:4.4 }), { root } = view
  const board = table(root,2.2,.95), hero = person(root,'hero',-.92,.82), vettia = guest(root,'vettia',.05,-1.0)
  loaf(root).position.set(-.7,.91,-.25)
  return { view,root,board,hero,vettia }
}
// The contract for her, the bond on the table, and her receipt over his father's line.
export function receipt(ctx,place) {
  const { view,root,hero,vettia } = supper(ctx,place), bithus = guest(root,'bithus',1.12,-.35)
  const deal = group(root), sheet = bond(root)
  paper(deal,.6,.44,4)
  box(deal,red,.2,-.14,.014,.09,.09,.02)
  box(deal,0x2f7f86,.06,-.14,.014,.09,.09,.02)
  sheet.fold(1)
  sheet.scale.setScalar(.82)
  const slip = group(root)
  box(slip,0xf6e8c4,0,0,0,.62,.36,.02)
  line(slip,.5,0x33241c,4).position.set(0,.09,.014)
  // Her half of the long stroke. It goes on where his father's ends.
  box(slip,0x7a2a18,-.26,-.06,.015,.026,.2,.008).rotation.z = -.12
  const stamp = group(root), wax = shape(slip,new CylinderGeometry(.075,.085,.03,16),red,.18,-.08,.02)
  wax.rotation.x = Math.PI/2
  shape(stamp,new CylinderGeometry(.075,.075,.16,14),0xb87333,0,.08,0)
  shape(stamp,new CylinderGeometry(.045,.055,.2,12),oak,0,.24,0)
  shape(stamp,new SphereGeometry(.075,10,8),gold,0,.37,0)
  const pay = group(root,.72,.93,.22)
  for (let i=0;i<9;i++) shape(pay,new CylinderGeometry(.055,.055,.02,12),0xd8dbe0,.06*(i%3)-.05,.01+.022*Math.floor(i/3),.055*((i*2)%3)-.05)
  return acts(ctx,'receipt',view,[
    { name:'contract',pin:()=>at(deal,V(0,.04,.05)),line:'Give Vettia the bearers’ contract.',time:.9,sound:'miss',
      say:['Vettia','Both thumbs. And the Red Brothers?',1.8] },
    { name:'stroke',pin:()=>at(slip,V(-.05,0,.05)),line:'Her receipt has half a stroke. Lay it on your father’s.',time:1.1,sound:'tap',
      say:['Vettia','Your father made sure they ate. I’ll see to your rent.',2.8] },
    { name:'seal',pin:()=>at(stamp,V(0,.3,.08)),line:'Press the seal down.',time:.9,sound:'hit' }
  ],{ who:'Vettia',opening:['Bithus','They want putting down for breakfast as well.'],
    draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3)
      hero.g.rotation.y = 2.3
      arms(hero,-1.15-.2*Math.sin(Math.PI*(n%1)),-.5)
      vettia.g.rotation.y = -.05
      arms(vettia,-.95,-.75)
      vettia.look(a>.9 && b<.1 ? -.8 : 0,-.5)
      bithus.g.rotation.y = -.75
      arms(bithus,-.5,-1.2)
      bithus.look(-.7,-.1)
      const h = handAt(hero,0), k = at(vettia.g,V(.3,1.15,.55))
      deal.position.set(...h.map((v,i)=>mix(v+[.1,.22,.12][i],k[i],a)))
      deal.rotation.set(-.15,mix(.12,-.1,a),0)
      sheet.position.set(-.02,.98,.12)
      sheet.rotation.set(-1.02,0,0)
      // Out of her hand and down over the flap, stroke on stroke.
      const from = at(vettia.g,V(-.3,1.12,.6)), over = at(sheet,V(-.12,-.24,.03))
      slip.position.set(...from.map((v,i)=>mix(v,over[i],b)))
      slip.position.y += .15*Math.sin(Math.PI*b)
      slip.rotation.set(mix(-.2,-1.02,b),0,mix(.08,0,b))
      slip.visible = n>.6
      const pad = at(slip,V(.18,-.08,.03)), rest = [.62,.91,-.12]
      const down = Math.min(1,c*1.8), off = Math.max(0,c*2.6-1.6)
      stamp.position.set(...rest.map((v,i)=>mix(mix(v,pad[i],down),v,off)))
      stamp.position.y += .3*Math.sin(Math.PI*down)*(1-off)+.25*Math.sin(Math.PI*off)
      stamp.rotation.x = mix(0,-1.02+Math.PI/2,down*(1-off))
      wax.visible = c>.55
      pay.visible = c>.6
      view.shot(.02,1.5,-.05,2.35,3.1,V(-.05,1.65,4))
    },
    ending:()=>({ seconds:3.2,move:1.1,lines:[{ at:.4,who:'Vettia',text:'Rent paid. And sixty for the morning.' }] })
  })
}

// Seen again on every later visit. Aloud: the bearers have a table of their own.
// Quietly: the red litter waits, marked paid.
export function dressing(root,aloud) {
  const row = group(root)
  let tick
  if (aloud) {
    const board = table(row,2.3,.8), seat = bench(row,2.4)
    board.position.set(.3,0,-.35)
    seat.position.set(.3,0,-1.15)
    const men = ['bithus','second','mate'].map((id,i)=>{ const m = guest(row,id,-.4+.7*i,-1.18); sit(m); return m })
    men.forEach((m,i)=>{ const b = bowl(row); b.position.set(-.4+.7*i,.96,-.45) })
    for (const x of [-.05,.75]) loaf(row).position.set(x,.91,-.15)
    const sign = group(row,.3,.62,.1)
    box(sign,0x8a5a36,0,0,0,1.3,.34,.05)
    line(sign,1.05,linen,3).position.set(0,0,.03)
    tick = t=>men.forEach((m,i)=>{
      const e = Math.max(0,Math.sin(t*2.6+i*2.1))
      arms(m,-1.0-.45*e,-.9-.5*e)
      m.head.rotation.x = .12*e
      m.look(Math.sin(t*.8+i)*.7,-.4*e)
    })
  } else {
    const chair = litter(row)
    chair.position.set(.35,0,-1.2)
    chair.rotation.y = 1.15
    const tag = group(chair,.54,1.25,.2)
    tag.rotation.y = Math.PI/2
    paper(tag,.5,.4,2)
    box(tag,red,.12,-.1,.014,.1,.1,.02)
    const men = [guest(row,'bithus',-.95,-.7),guest(row,'mate',1.5,-.75)]
    men[0].g.rotation.y = .35
    men[1].g.rotation.y = -.4
    tick = t=>men.forEach((m,i)=>{
      arms(m,-.55-(i?0:.8*Math.max(0,Math.sin(t*1.7))),-1.0)
      m.look(Math.sin(t*.9+i*2)*.8,0)
    })
  }
  tick(0)
  return { row,tick }
}

function closing(view,hero,vettia,aloud) {
  let set, last
  const words = aloud ? [['Vettia','That table’s yours in the morning.'],['Bithus','Best leave the bread here too.']] :
    [['Vettia','Home, please. Just a stop at my sister’s.'],['Bithus','That’s visiting.']]
  const all = [...words,['Sextus','Forty cushions. Three guests.'],['Sextus','Thirty-seven for me.']]
  return { seconds:7.1,lines:all.map(([who,text],i)=>({ who,text,at:[0,1.8,3.5,5.4][i] })),run(s) {
    const { root } = view
    if (!set) {
      for (const c of root.children) if (c!==hero.g && c!==vettia.g) c.visible = false
      set = dressing(root,aloud)
      last = group(root)
      const pile = [], colours = [0x8c2f6b,0x2f7f86,0xc9822c,0x9c2c35,0x6b7a35]
      // Forty, if anybody wants to count them with him.
      // Heaped round him, highest at the sides.
      for (let i=0;i<40;i++) { const c = cushion(last,colours[(i*3)%5]), row = Math.floor(i/10), k = i%10, x = (k-4.5)*.3; c.scale.setScalar(.88); c.position.set(x,.1+.19*row*Math.min(1,.35+Math.abs(x)*.75),.75-.2*row+.05*(k%2)); c.rotation.y = i*.7; pile.push(c) }
      const sextus = guest(last,'sextus',0,-.2), few = [['rex',-1.1,-.75],['varus',-.45,-1.35],['phyllis',1.0,-.8]].map(([id,x,z])=>guest(last,id,x,z))
      last.sextus = sextus
      last.few = few
    }
    const late = s>=3.5
    set.row.visible = vettia.g.visible = !late
    last.visible = late
    hero.g.position.set(-1.15,0,.85)
    hero.g.rotation.y = 2.4
    hero.g.visible = !late
    arms(hero,-.4,-.4)
    if (!late) {
      set.tick(s)
      vettia.g.position.set(aloud ? -1.0 : .95,0,aloud ? -.75 : .35)
      vettia.g.rotation.y = aloud ? .55 : -.4
      arms(vettia,aloud ? -.9 : -.5,-.6)
      vettia.look(aloud ? .8 : -.7,0)
      return view.shot(.05,1.55,-.3,2.9,3.6,V(0,1.5,4.9))
    }
    // He counts the heads again, then sits down in the cushions with his arms full.
    const u = s-3.5, down = Math.max(0,Math.min(1,(u-1.7)/.5)), { sextus,few } = last
    sextus.g.position.set(0,.12-.25*down,-.2)
    for (const i of [1,3]) { sextus.limbs[i].rotation.x = -1.45*down; sextus.joints[i].rotation.x = .3*down }
    arms(sextus,down ? -1.2 : -1.3-.3*Math.sin(u*9),mix(-.3,-1.1,down))
    sextus.look(down ? 0 : [-1,.9,-.9][Math.min(2,Math.floor(u/.55))],0)
    few.forEach((m,i)=>{ m.g.rotation.y = [.7,.25,-.75][i]; m.look([.6,.4,-.6][i],-.3) })
    view.shot(0,1.35,0,2.6,3.4,V(0,1.7,4.8))
  } }
}
export function lesson(ctx,place) {
  const { view,root,hero,vettia } = supper(ctx,place), eros = guest(root,'eros',1.1,-.45), aloud = flags(ctx).letter!=='private'
  eros.roll.visible = false
  const purse = group(root)
  const sack = shape(purse,new SphereGeometry(.17,12,9),0x8a4a2a,0,.13,0)
  sack.scale.set(1,.95,.9)
  shape(purse,new CylinderGeometry(.11,.06,.1,10),0x7a3f22,0,.32,0)
  shape(purse,new CylinderGeometry(.075,.075,.035,12),gold,0,.27,0)
  const notes = group(root), pen = group(root)
  paper(notes,.52,.68,6)
  shape(pen,new CylinderGeometry(.03,.02,.72,8),0xc9a25a,0,.36,0)
  shape(pen,new CylinderGeometry(.02,.002,.08,8),0x2d2019,0,-.03,0)
  let choice, film
  return acts(ctx,'lesson',view,[
    { name:'purse',pin:()=>at(purse,V(0,.15,.18)),line:'That’s your sixty. Pick it up.',time:.9,sound:'coin',
      say:['Vettia','One lesson, on me. Speaking or writing?',2.2] },
    { name:'oratory',pin:()=>at(notes,V(0,.05,.05)),line:'Take Vettia’s notes to learn speaking, or Eros’s pen to learn writing.',time:.8 },
    { name:'scribing',pin:()=>at(pen,V(0,.4,.05)),line:'Take Vettia’s notes to learn speaking, or Eros’s pen to learn writing.',time:.8 }
  ],{ who:'Eros',draw(n,t) {
      const a = part(n,1), b = part(n,2)
      hero.g.rotation.y = 2.25
      arms(hero,-1.1-.3*Math.sin(Math.PI*(n%1)),-.5)
      vettia.g.rotation.y = .02
      vettia.g.position.set(-.08,0,-1.0)
      arms(vettia,-1.2,-.45)
      vettia.look(-.4,0)
      eros.g.rotation.y = -.75
      arms(eros,-1.15,-.45)
      eros.look(-.6,0)
      const h = handAt(hero,0), k = handAt(hero,2)
      const up = [.2,.92,.16]
      purse.position.set(...up.map((v,i)=>mix(v,[k[0]-.05,k[1]-.3,k[2]+.02][i],a)))
      purse.position.y += .3*Math.sin(Math.PI*a)
      const take = [h[0]+.08,h[1]+.1,h[2]+.1], o = choice==='oratory' ? b : 0, s = choice==='scribing' ? b : 0
      notes.position.set(...[-.02,1.28,-.3].map((v,i)=>mix(v,take[i],o)))
      notes.rotation.set(-.2,0,-.06)
      pen.position.set(...[.86,1.0,.2].map((v,i)=>mix(v,take[i]-(i===1?.3:0),s)))
      pen.rotation.set(-.1,0,-.35)
      pen.scale.setScalar(1.2)
      view.shot(.02,1.5,-.05,2.4,3.1,V(-.05,1.6,4.1))
    },
    ending(k) {
      choice = k
      film ??= closing(view,hero,vettia,aloud)
      const { lines,seconds,run } = film
      return { seconds:seconds+.8,move:.7,lines:lines.map(l=>({ ...l,at:l.at+.8 })),run:s=>s<.8 ? false : run(s-.8) }
    }
  })
}
