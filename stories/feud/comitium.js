import { CylinderGeometry, SphereGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { acts, ease, frame, mix, part } from './set.js'
import { arm, arms, at, blueMan, flavia, gold, handAt, iron, oak, pale, paper, porter, receipt, red, redMan, sandal, stone } from './cast.js'

// Job 1. Two footprints in one tray of clay, and the same nail missing twice.
export function heels(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const tray = group(root,.12,0,.3)
  box(tray,oak,0,.4,0,1.3,.8,.72)
  box(tray,pale,0,.83,0,1.42,.08,.84)
  box(tray,0xa65f3c,0,.88,.02,1.24,.07,.66)
  const prints = [-1,1].map(s=>{ const g = group(tray,s*.31,.92,.02); for (const [z,w] of [[.13,.24],[-.18,.18]]) shape(g,new CylinderGeometry(w/2,w/2,.012,18),0x7b4028,0,0,-z).scale.z = 1.2; return g })
  const shoes = [red,0x39459a].map(c=>{ const s = sandal(root,c); s.scale.setScalar(1.3); return s })
  const hero = person(root,'hero',-.8,-.34), her = flavia(root,.95,-.55), man = porter(root,.05,-1.1)
  const pack = group(man.g,0,1.28,-.42)
  for (let i=0;i<4;i++) box(pack,i%2?0xe8d6a8:0xf6e3b4,.02*(i%2),.09*i,0,.72,.08,.36)
  return acts(ctx,'heels',view,[
    { name:'red',pin:()=>at(shoes[0],V(0,.06,.05)),line:'Two footprints in the clay. Lift the red sandal.',time:.8,sound:'tap',
      say:['Flavia','Red charges me to keep Indigo away.',2.3] },
    { name:'indigo',pin:()=>at(shoes[1],V(0,.06,.05)),line:'Now the indigo one.',time:.8,sound:'tap',
      say:['Flavia','Indigo charges me to keep Red away.',2.3] },
    { name:'nail',pin:()=>at(shoes[1],V(.05,.06,-.15)),line:'Look at the heels. What’s missing?',time:1,sound:'snap' }
  ],{ who:'Lucius',opening:['Flavia','Both of them trod in my clay last night.'],draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3)
      shoes.forEach((s,i)=>{
        const k = i?b:a, u = i?1:-1, base = prints[i]
        // Pressed into the clay sole down, then turned up side by side to the light.
        const low = [tray.position.x+base.position.x,.98,tray.position.z+.02], x = mix(.31,.2,c)*u+tray.position.x
        s.position.set(mix(low[0],x,k),mix(low[1],1.3,k)+.1*Math.sin(Math.PI*k),mix(low[2],.62,k))
        s.rotation.set(mix(Math.PI,Math.PI/2-.12,k),i||k<1?0:0,(k*.06*u+.02*Math.sin(t*2+i)*k)*(1-c))
        s.rotation.y = mix(0,0,k)
        s.hole.material.color.setHex(c>.5?0xff5a24:0x2a1812)
        s.hole.material.emissive.setHex(c>.5?0xd63a10:0)
        s.hole.scale.setScalar(mix(1,1.7,c))
      })
      hero.g.rotation.y = 1.0
      hero.head.rotation.x = .22
      arm(hero,0,-1.15-.35*Math.max(a,b),-.35,-.1)
      arm(hero,2,-.8-.5*b,-.4,.1)
      her.g.rotation.y = -.75
      arm(her,0,mix(-.4,-1.35,Math.max(Math.sin(Math.PI*a),Math.sin(Math.PI*b))),-.3)
      arm(her,2,-.5,-.9)
      man.g.rotation.y = .05
      arms(man,-.25,-.2,.1)
      man.head.rotation.y = .3*Math.sin(t*.8)
      view.shot(.06,1.2,.15,2.5,3.4,V(.1,1.65,5))
    },
    ending:()=>({ seconds:4.6,lines:[{ at:0,who:'Flavia',text:'Same nail missing. Twice.' },{ at:1.8,who:'Porter',text:'Milo’s in exile. Clodius is dead. Who’s paying them?' }] })
  })
}

// The decree goes up while two pairs of hands try to take it down.
export function pin(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const board = group(root,.3,0,-.1)
  box(board,oak,0,1.35,0,1.34,1.5,.1)
  for (const x of [-.6,.6]) box(board,0x4c2c22,x,.65,-.03,.12,1.4,.12)
  box(board,stone,0,.09,-.05,1.9,.18,.7)
  const sheet = group(board,0,1.42,.08), page = paper(sheet,.86,1.02,7)
  box(page,red,0,-.4,.014,.16,.1,.014)
  const hero = person(root,'hero',-.7,.62), a = redMan(root,-.12,-.5), b = blueMan(root,.72,-.5), reader = person(root,'scribe:crier',1.5,-.5)
  const cup = group(root,1.02,.78,.62)
  box(root,oak,1.02,.35,.62,.42,.7,.36)
  shape(cup,new CylinderGeometry(.12,.09,.16,12),0xb5653a,0,0,0)
  for (let i=0;i<4;i++) shape(cup,new CylinderGeometry(.014,.014,.2,6),iron,.05*Math.cos(i*2),.1,.05*Math.sin(i*2)).rotation.z = .2*Math.cos(i)
  const spots = [V(-.36,.42,.05),V(.36,.42,.05),V(0,-.44,.05)]
  const nails = spots.map(()=>{ const g = group(sheet); shape(g,new SphereGeometry(.042,10,8),gold,0,0,.02); shape(g,new CylinderGeometry(.014,.014,.13,6),iron,0,0,-.05).rotation.x = Math.PI/2; return g })
  return acts(ctx,'pin',view,[
    { name:'nail',pin:()=>at(cup,V(0,.14,.08)),line:'They’re tearing it down. Take the nails.',time:.6,sound:'snap',
      say:['Reader','Seventh of January. The Senate’s emergency decree.',2.3] },
    { name:'left',pin:()=>at(board,spots[0].clone().add(V(0,1.42,.12))),line:'Red has the left corner. Nail it!',time:.7,sound:['hit','snap'],
      say:['Red','Tear from your end. I’ll do mine.',2] },
    { name:'right',pin:()=>at(board,spots[1].clone().add(V(0,1.42,.12))),line:'Indigo has the right. Nail it!',time:.7,sound:['hit','snap'] },
    { name:'low',pin:()=>at(board,spots[2].clone().add(V(0,1.42,.12))),line:'One at the bottom, for luck.',time:.7,sound:['hit','snap'] }
  ],{ who:'Reader',draw(n,t) {
      const l = part(n,2), r = part(n,3), d = part(n,4), tug = Math.sin(t*5)
      // Whichever corner is loose goes with whoever pulls at it.
      sheet.rotation.z = (.14+.06*tug)*(1-l)*(r<1?1:0)-(.13+.05*tug)*l*(1-r)
      sheet.position.set(-.07*(1-l)*(1+.5*tug)+.08*l*(1-r)*(1+.5*tug),1.42,.08+.03*(1-d))
      page.rotation.x = -.12*(1-d)*Math.abs(Math.sin(t*3))
      nails.forEach((m,i)=>{ const k = [l,r,d][i]; m.visible = k>.02; m.position.copy(spots[i]).add(V(0,0,.32*(1-k))) })
      const swing = Math.max(Math.sin(Math.PI*l),Math.sin(Math.PI*r),Math.sin(Math.PI*d))
      hero.g.position.set(-.86+.14*Math.max(r*(1-d),0),0,.42)
      hero.g.rotation.y = 2.05
      arm(hero,0,-.7-1.1*swing,-.4,-.1)
      arm(hero,2,-.8-.4*swing,-.4,.1)
      // Two heads over the top of the board, four hands on two corners.
      a.g.position.set(-.12-.05*tug*(1-l),mix(.74,.4,l),-.52)
      a.g.rotation.z = .1*(1-l)*(1+tug)
      arms(a,mix(-1.35,-2.9,l),mix(.35,-.2,l),0)
      b.g.position.set(.72+.05*tug*(1-r),mix(.74,.4,r),-.52)
      b.g.rotation.z = -.1*(1-r)*(1+tug)
      arms(b,mix(-1.35,-2.9,r),mix(.35,-.2,r),0)
      reader.g.rotation.y = -.3
      arm(reader,0,-2.2,-.5,-.2-.15*Math.sin(t*6))
      view.shot(.2,1.42,.1,2.75,3.6,V(.35,.95,5.1))
    },
    ending:()=>({ seconds:1.8,lines:[{ at:0,who:'Red',text:'Then we’ll take the reader.' }] })
  })
}

// After the scuffle. Both sides left a receipt behind on the nails.
export function receipts(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const board = group(root,.22,0,-.42)
  box(board,oak,0,1.4,0,1.5,1.4,.1)
  for (const x of [-.68,.68]) box(board,0x4c2c22,x,.65,-.03,.12,1.4,.12)
  box(board,stone,0,.09,-.05,2,.18,.7)
  const torn = paper(board,.7,.9,6)
  torn.position.set(0,1.55,.07)
  const slips = [red,0x39459a].map(c=>{ const p = receipt(root,c); p.scale.setScalar(1.15); return p })
  const hero = person(root,'hero',-.95,.12), her = flavia(root,1.28,-.1)
  return acts(ctx,'receipts',view,[
    { name:'red',pin:()=>at(slips[0],V(0,.18,.05)),line:'They ran. Something’s caught on the nail. Take it.',time:.8,sound:'miss',
      say:['Lucius','A receipt. For protection.',1.7] },
    { name:'indigo',pin:()=>at(slips[1],V(0,.18,.05)),line:'Indigo left one too.',time:.8,sound:'miss',
      say:['Lucius','And another. Same street, same day.',1.9] },
    { name:'wheel',pin:()=>at(slips[1],V(0,-.12,.05)),line:'Lay one mark over the other.',time:1.1,sound:'snap' }
  ],{ who:'Flavia',draw(n,t) {
      const k = [part(n,1),part(n,2)], c = part(n,3)
      slips.forEach((p,i)=>{
        const u = i?1:-1
        p.position.set(mix(mix(u*.36+.2,u*.29+.18,k[i]),mix(.18,.18,i),c),mix(1.28,1.34,k[i])+.06*Math.sin(Math.PI*k[i]),mix(-.3,.42,k[i])+(i?.03*c:0))
        p.rotation.set(-.1*k[i],0,mix(u*.16+.03*Math.sin(t*3+i),mix(-u*.08,0,c),k[i]))
        if (i) p.children[0].material.opacity = 1-.45*c
      })
      slips[1].children[0].material.transparent = true
      for (const p of slips) p.mark.scale.setScalar(mix(1.15,1.5,c))
      hero.g.rotation.y = mix(2.2,1.35,k[0])
      arm(hero,0,mix(-.5,-1.1,k[0]),-.3,-.05)
      arm(hero,2,-.5-.4*k[1],-.3,.1)
      hero.head.rotation.x = .12
      her.g.rotation.y = -1.0-.2*c
      arm(her,0,mix(-.5,-1.2,k[1]),-.5)
      arm(her,2,-.4,-1.1)
      view.shot(.16,1.25,0,2.65,3.3,V(.35,.75,5))
    },
    ending:()=>({ seconds:4.6,lines:[{ at:0,who:'Lucius',text:'Paid for protection. Twice. Same wheel.' },{ at:2.2,who:'Flavia',text:'My laundress paid both. She’s up on the Quirinal.' }] })
  })
}
