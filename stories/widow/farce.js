import { CylinderGeometry, TorusGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { acts, frame, high, mix, part } from './set.js'
import { at, couch, gold, handAt, oak, paper, raise, red, thumb, veil, wax, widow } from './cast.js'

function desk(root) {
  const top = group(root,0,1.05,.6)
  top.rotation.x = -.95
  box(top,oak,0,0,-.06,1.95,1.15,.08)
  for (const x of [-.85,.85]) box(root,0x4c2c22,x,.45,.5,.12,.9,.12)
  return top
}
// The joined stamp crosses both names. Then a third widow gets dressed.
export function joined(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const hero = person(root,'hero',-.66,-.1), actress = person(root,'livia:actress',.66,-.1)
  actress.hand = thumb(actress,true)
  const top = desk(root)
  const sheet = paper(top,1.5,.8)
  for (const s of [-1,1]) for (let i=0;i<4;i++) box(top,0x35231c,s*.46+(i-1.5)*.09,-.2+.035*(i%2),.02,.075,.04,.008).rotation.z = .5
  const stamp = wax(top), third = veil(hero,0)
  const card = group(root)
  box(card,0x1d1a24,0,0,0,.72,.5,.06)
  box(card,gold,0,.24,.01,.72,.03,.07)
  return acts(ctx,'veil',view,[
    { name:'lift',pin:()=>at(stamp,V(0,0,.08)),line:'Lift the joined wax.',time:.7,sound:'snap',
      say:['Lucius','One stamp across buyer and seller.'] },
    { name:'dolphin',pin:()=>at(stamp,V(0,.05,.09)),line:'Turn it to the light. Whose dolphin?',time:.8,sound:'tap',
      say:['Actress','Calca buys his own lots. We pay him to get them back.',2.8] },
    { name:'veil',pin:()=>at(card,V(0,0,.08)),line:'Take the third veil.',time:.9,sound:'miss' }
  ],{ who:'Actress',draw(n,t) {
      const up = part(n,1), turn = part(n,2), on = part(n,3)
      stamp.position.set(0,mix(-.12,.12,up),mix(.05,.42,up)*(1-.75*turn))
      stamp.scale.setScalar(1.25+.75*up)
      stamp.rotation.z = .5*Math.sin(Math.PI*2*turn)
      stamp.rotation.x = .35*up*(1-turn)
      sheet.position.y = .02
      hero.g.rotation.y = .25-.25*on
      actress.g.rotation.y = -.3
      for (const j of [0,2]) { hero.limbs[j].rotation.x = -.85; hero.joints[j].rotation.x = -.6 }
      raise(actress,mix(.55,1,turn),0,.2)
      const h = at(actress.joints[2],V(0,-.4,.2))
      actress.limbs[2].rotation.x = -1.1
      card.position.set(mix(.2,-.66,on),mix(h[1]+.05,1.95,on)+.35*Math.sin(Math.PI*on),mix(.85,.3,on))
      card.visible = turn>.6 && on<.85
      card.rotation.z = .04*Math.sin(t*3)
      third.visible = on>.7
      third.lift(1-part(n,3)*.15)
      view.shot(0,1.45,.3,2.45,3.1,V(0,1.8,4.5))
    },
    ending:()=>({ seconds:2.4,lines:[{ at:0,who:'Lucius',text:'How do I look in black?' },{ at:1.2,who:'Actress',text:'Bereaved. Perfect.' }] })
  })
}

// Job 5. Three black veils, one white thumb, one empty couch.
export function bidding(ctx,place) {
  const view = frame(ctx,place,{ lift:.06 }), { root } = view
  const calca = person(root,'eques:calca',0,-1.15)
  box(root,0x8d5a28,0,.34,-1.25,.95,.68,.7)
  box(calca.g,red,0,1.05,.36,.16,.9,.05).rotation.z = -.5
  calca.g.position.set(0,.68,-1.25)
  const first = widow(root,'livia:actress',-.98,0,{ bandage:true }), second = widow(root,'nia:laundress',.98,0)
  const hero = person(root,'hero',0,2.2), mine = veil(hero,0)
  const bed = couch(root,3.4,1.75), porter = person(root,'porter',4.6,1.75)
  return acts(ctx,'bid',view,[
    { name:'gap',flat:true,pin:()=>[.27,.05,.35],line:'Step between their elbows.',time:.8,sound:'tap',
      say:['Calca','And who is this fresh grief?'] },
    { name:'hand',pin:()=>at(hero.joints[0],V(0,-.38,.06)),line:'Calca’s looking. Raise your hand.',time:.7,sound:'coin',
      say:['Calca','Sold to the widow on my left.'] },
    { name:'first',quiet:true,pin:()=>handAt(first),line:'Tap our bidder’s hand. She unveils first.',time:.8,sound:'miss',
      say:['Calca','My other left.'] },
    { name:'second',pin:()=>at(second.veil,V(0,1.8,.5)),line:'Now lift her partner’s veil.',time:.8,sound:'miss',
      say:['Lucius','I bought it too.'] },
    { name:'own',pin:()=>at(mine,V(0,1.8,.5)),line:'Your turn. Lift your own.',time:.8,sound:'miss',
      say:['Actress','Three widows. One couch.'] },
    { name:'couch',pin:()=>at(bed,V(-.4,.7,.42)),line:'Here it comes. Push it straight out again.',time:.9,sound:'miss' }
  ],{ decoys:[{ name:'bare',when:'first',pin:()=>handAt(second),wrong:'Bare thumb. That’s her partner.' }],
    draw(n,t) {
      const go = part(n,1), bid = part(n,2), a = part(n,3), b = part(n,4), c = part(n,5), out = part(n,6)
      first.g.rotation.y = .12; second.g.rotation.y = -.12
      const wave = .05*Math.sin(t*4)
      raise(first,1+wave,0,.3)
      raise(second,1-wave,0,.3)
      raise(second,.95*Math.max(0,part(n,2)-part(n,4)),2,.2)
      first.veil.lift(a); second.veil.lift(b); mine.lift(c)
      // He starts to one side, so the gap itself is what shows.
      hero.g.position.set(mix(-.7,0,go),0,mix(1.8,1.05,go))
      hero.g.rotation.y = mix(Math.PI,0,go)
      hero.move(t,.03,go>0 && go<1)
      raise(hero,Math.max(.45*go,bid)*(1-out),0,.25)
      // He bows to one, then the other, and ends up pointing at himself.
      calca.g.rotation.y = -.7*Math.sin(Math.PI*.5*bid)+1.4*a-.7*b
      calca.limbs[0].rotation.x = -1.35-.2*Math.sin(t*6)*(n>1?1:.3)
      calca.limbs[2].rotation.x = -1.1*b
      calca.head.rotation.x = .25*c
      const x = c<.05 ? 3.4 : mix(3.4,.55,c)
      bed.position.x = mix(x,3.6,out)
      porter.g.position.x = bed.position.x+1.2
      porter.g.rotation.y = -1.57
      porter.move(t,.03,c>0 && c<1 || out>0 && out<1)
      porter.limbs[0].rotation.x = porter.limbs[2].rotation.x = -1.1
      bed.visible = porter.g.visible = n>4
      view.shot(0,1.3,.3,3.15,4.3,high)
    },
    ending:()=>({ seconds:2.6,lines:[{ at:0,who:'Calca',text:'Take it away.' },{ at:1.3,who:'Actor',text:'Wait. I was asleep on that.' }] })
  })
}

function script(p) {
  const g = group(p)
  shape(g,new CylinderGeometry(.05,.05,.62,10),oak,-.2,0,0)
  shape(g,new CylinderGeometry(.05,.05,.62,10),oak,.2,0,0)
  paper(g,.4,.5)
  return g
}
function rope(p) {
  const g = group(p)
  for (let i=0;i<4;i++) shape(g,new TorusGeometry(.21-.015*i,.034,8,22),i%2?0xc49a5c:0xe0bb7c,0,0,i*.05)
  box(g,0xe0bb7c,.05,-.34,.05,.06,.4,.06)
  return g
}
export function casting(ctx,place) {
  const view = frame(ctx,place,{ lift:.06 }), { root } = view
  const calca = person(root,'eques:calca',0,-.35)
  box(calca.g,red,0,1.05,.36,.16,.9,.05).rotation.z = -.5
  const actress = person(root,'livia:actress',-1.05,.1), hero = person(root,'hero',1.05,.1)
  actress.hand = thumb(actress,true)
  const coil = rope(root), book = script(root)
  const list = group(root,0,1.32,.28), halves = [-1,1].map(s=>{ const p = paper(list,.34,.62); p.position.x = s*.175; return p })
  return acts(ctx,'part',view,[
    { name:'list',pin:()=>at(list,V(0,0,.05)),line:'Tear up his sale list.',time:.7,sound:'snap',
      say:['Actress','Every sale cancelled. Rope, or script?'] },
    { name:'rope',pin:()=>at(coil,V(0,0,.12)),line:'Rope to work it off. Script to act it out.',time:.8,sound:'tap' },
    { name:'script',pin:()=>at(book,V(0,0,.05)),line:'Rope to work it off. Script to act it out.',time:.8,sound:'tap' }
  ],{ who:'Actress',draw(n,t) {
      const torn = part(n,1)
      halves.forEach((p,i)=>{ const s = i*2-1; p.position.set(s*(.175+.5*torn),-.9*torn*torn,.1*torn); p.rotation.z = -s*1.1*torn; p.visible = n<1.6 })
      calca.limbs[0].rotation.x = calca.limbs[2].rotation.x = -1.05-.5*torn
      calca.head.rotation.x = .35*torn
      actress.g.rotation.y = .35; hero.g.rotation.y = -.35
      for (const p of [actress,hero]) { p.limbs[0].rotation.x = p.limbs[2].rotation.x = -.95; p.joints[0].rotation.x = p.joints[2].rotation.x = -.45 }
      coil.position.set(-.78,1.32,.72); coil.scale.setScalar(1.15)
      coil.rotation.z = .1*Math.sin(t*2)
      book.position.set(.8,1.34,.72); book.rotation.z = -.08*Math.sin(t*2+1)
      view.shot(0,1.25,.1,3.05,3.5,V(0,2.4,5.2))
    },
    ending(choice) {
      const lines = choice==='rope' ? [['Calca','I bought it all myself. Where do you want the sea?'],['Actress','Upstairs.']] :
        [['Calca','Who am I playing?'],['Lucius','Yourself. Try to look honest.']]
      return { seconds:4.4,lines:lines.map(([who,text],i)=>({ who,text,at:i*2.4 })),run(s) {
        const k = Math.min(1,s/.8), held = choice==='rope' ? coil : book, from = choice==='rope' ? -.78 : .8
        held.position.set(mix(from,0,k),1.35+.25*Math.sin(Math.PI*k),mix(.72,.35,k))
        calca.g.rotation.y = .1*Math.sin(s*3)
      } }
    }
  })
}

export function receipt(ctx,place) {
  const view = frame(ctx,place,{ lift:.06 }), { root } = view
  const hero = person(root,'hero',-.66,-.1), actor = person(root,'fuller:actor',.7,-.12)
  const top = desk(root)
  paper(top,1.4,.85).position.y = .04
  const pen = group(root)
  shape(pen,new CylinderGeometry(.022,.008,.52,8),oak,0,0,0)
  box(pen,gold,0,.24,0,.06,.05,.02)
  const strokes = Array.from({length:9},(_,i)=>{
    const b = box(top,0x2a1c30,-.42+i*.075,-.2+(i%2?.05:-.03),.03,.09,.028,.012)
    b.rotation.z = i%2?.9:-.75
    return b
  })
  const stamp = wax(top)
  const purse = group(root,.98,1.2,.55)
  shape(purse,new CylinderGeometry(.08,.19,.3,10),0x7a3d1f,0,0,0)
  return acts(ctx,'sign',view,[
    { name:'pen',pin:()=>at(pen),line:'Take the pen.',time:.6,sound:'tap',say:['Actor','Sign, and we own our own furniture.'] },
    { name:'name',pin:()=>at(top,V(-.42,-.2,.06)),line:'Sign on the line.',time:1.1,sound:'tap',say:['Lucius','Lucius. For the company of widows.'] },
    { name:'stamp',pin:()=>at(stamp,V(0,0,.08)),line:'Press the wax beside your name.',time:.6,sound:'coin' }
  ],{ who:'Actor',draw(n,t) {
      const take = part(n,1), write = part(n,2), press = part(n,3)
      const h = at(hero.joints[0],V(0,-.36,.1)), tip = at(top,V(-.42+.6*write,-.2+.05*Math.sin(write*28),.2))
      const from = at(top,V(.35,.35,.12))
      pen.position.set(mix(from[0],mix(h[0],tip[0],write>0?1:0),take),mix(from[1],mix(h[1],tip[1],write>0?1:0),take)+.1,mix(from[2],mix(h[2],tip[2],write>0?1:0),take))
      pen.rotation.set(.35,0,mix(1.4,-.45,take))
      pen.visible = press<.5
      strokes.forEach((b,i)=>b.visible = write*9>i+.5)
      stamp.position.set(.42,mix(.12,-.16,press),mix(.32,.05,press))
      stamp.scale.setScalar(.95)
      hero.g.rotation.y = .25; actor.g.rotation.y = -.3
      for (const p of [hero,actor]) for (const j of [0,2]) { p.limbs[j].rotation.x = -.8; p.joints[j].rotation.x = -.65 }
      hero.limbs[0].rotation.x = -.95-.1*Math.sin(t*3)*take
      purse.position.y = 1.32+.02*Math.sin(t*2)
      view.shot(0,1.45,.3,2.4,3.05,V(0,1.8,4.4))
    },
    ending:()=>({ seconds:2.4,lines:[{ at:0,who:'Actor',text:'A hundred and fifty denarii. Wake me if the couch goes again.' }] })
  })
}
export function lesson(ctx,place,closing) {
  const view = frame(ctx,place,{ lift:.06 }), { root } = view
  const hero = person(root,'hero',-.85,.95), actress = person(root,'livia:actress',.2,-.35)
  actress.hand = thumb(actress,true)
  const book = script(root), slip = paper(root,.46,.56), purse = group(root)
  shape(purse,new CylinderGeometry(.09,.2,.32,10),0x7a3d1f,0,0,0)
  shape(purse,new TorusGeometry(.09,.02,6,16),gold,0,.13,0).rotation.x = Math.PI/2
  const mark = group(slip,.08,-.12,.02)
  for (const s of [-1,1]) box(mark,red,0,0,.01,.24,.04,.01).rotation.z = s*.7
  const coins = Array.from({length:4},(_,i)=>shape(root,new CylinderGeometry(.07,.07,.02,12),gold,0,0,0))
  let end
  return acts(ctx,'lesson',view,[
    { name:'purse',pin:()=>at(purse,V(0,0,.14)),line:'Take your purse from her good hand.',time:.8,sound:'coin',
      say:['Actress','And one lesson. A speech, or a marked slip?',2.4] },
    { name:'speech',pin:()=>at(book,V(0,0,.05)),line:'The speech: Oratory. The slip: Streetwise.',time:.6,sound:'tap' },
    { name:'slip',pin:()=>at(slip,V(0,0,.05)),line:'The speech: Oratory. The slip: Streetwise.',time:.6,sound:'tap' }
  ],{ who:'Actress',draw(n,t) {
      const got = part(n,1), h = at(hero.joints[0],V(0,-.38,.1))
      hero.g.rotation.y = 1.9
      hero.limbs[0].rotation.x = -1.2
      actress.limbs[0].rotation.set(-.95,0,.5*got); actress.limbs[2].rotation.set(-.95,0,-.5*got)
      purse.position.set(mix(.1,h[0],got),mix(1.32,h[1]-.1,got),mix(.55,h[2]+.1,got))
      coins.forEach((c,i)=>{ c.visible = got>0 && got<1; c.position.set(purse.position.x+.12*(i-1.5),purse.position.y+.3*Math.sin(Math.PI*got)+.05*i,purse.position.z+.1); c.rotation.x = t*5+i })
      book.visible = slip.visible = got>.7
      book.position.set(-.32,1.36+.02*Math.sin(t*2),.5); slip.position.set(.78,1.36+.02*Math.sin(t*2+1),.42)
      slip.rotation.z = -.1
      view.shot(0,1.2,.1,2.85,3.6,V(0,2.4,4.9))
    },
    ending:()=>{ end = closing(view,hero,ctx.s.quests['st-widow'].flags?.part || 'rope'); return end }
  })
}
