import { CylinderGeometry, SphereGeometry, TorusGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { acts, frame, mix, part } from './set.js'
import { arms, at, bay, gold, groom, handAt, linen, oak, paper, pilum, red, rope } from './cast.js'

const top = .92, reed = 0xc9a25a, wax = 0x8f1f1c, warm = 0xe0533a
// A desk with its front to the camera, and the people behind and beside it.
function table(root,wide=1.9) {
  const g = group(root)
  box(g,0x8a5532,0,top-.05,0,wide,.1,1)
  box(g,0x6d3f27,0,top-.16,.46,wide-.1,.14,.05)
  for (const x of [-1,1]) for (const z of [-.38,.38]) box(g,oak,x*(wide/2-.1),(top-.1)/2,z,.1,top-.1,.1)
  return g
}
const stool = (root,x,z) => { box(root,oak,x,.42,z,.5,.08,.4); for (const s of [-1,1]) box(root,0x4c2c22,x+s*.18,.2,z,.07,.4,.32) }
// Reed letters in a dark ink. A copy looks like what it was copied from.
function greek(parent,w=.5) {
  const g = group(parent)
  for (let i=0;i<9;i++) {
    const x = -w/2+w*(i+.5)/9
    box(g,0x33241c,x,0,0,.012,.07,.006).rotation.z = i%3===1?.5:i%3===2?-.35:0
    if (i%2) box(g,0x33241c,x+.012,.02-.02*(i%3),0,.035,.012,.006)
  }
  return g
}
function seal(parent,size=.12) {
  const g = group(parent)
  g.disc = shape(g,new CylinderGeometry(size,size*1.08,.045,18),wax,0,0,0)
  g.disc.rotation.x = Math.PI/2
  // A little dolphin, pressed in twice.
  const m = shape(g,new TorusGeometry(size*.48,size*.12,6,14,Math.PI*1.1),0x5f1210,0,-size*.12,.026)
  m.rotation.z = -.1
  shape(g,new SphereGeometry(size*.17,8,6),0x5f1210,size*.5,-size*.05,.026)
  return g
}
// The letter for the south, on its long edge towards Lucius.
function letter(parent) {
  const g = group(parent)
  box(g,0xe7cf98,0,0,0,.86,.56,.09)
  for (const y of [-.17,.17]) box(g,0xb98b4d,0,y,.048,.87,.03,.012)
  g.line = greek(g,.56)
  g.line.position.set(0,.05,.056)
  g.flap = group(g,0,.28,.05)
  box(g.flap,0xf3e0b3,0,-.17,.012,.84,.35,.018)
  g.seal = seal(g.flap,.13)
  g.seal.position.set(0,-.3,.04)
  g.under = seal(g,.1)
  g.under.position.set(.27,-.14,.06)
  return g
}

// Cicero's own rooms come late, or on the small map not at all. This one is
// there from the first frame, so nothing changes behind the four of them.
function room(root) {
  const plaster = 0xd2a263, dado = 0x7a2f26, high = 5.8, l = -1.88, r = 2.3, back = -1.85, deep = 7.4
  box(root,0xcdb68c,(l+r)/2,-.02,back+deep/2,r-l,.05,deep)
  for (let i=1;i<7;i++) box(root,0xa98f66,(l+r)/2,.007,back+i*1.05,r-l,.006,.03)
  const wall = (x,z,w,turn)=>{
    const g = group(root,x,0,z)
    g.rotation.y = turn
    box(g,plaster,0,high/2,-.06,w,high,.12)
    box(g,dado,0,.5,.005,w,1,.02)
    box(g,0xefd9a0,0,1.03,.01,w,.06,.03)
    box(g,dado,0,3.2,.005,w,.1,.02)
    return g
  }
  const far = wall((l+r)/2,back,r-l+.2,0)
  for (const x of [-1.25,0,1.25]) { box(far,0xe6c487,x,2.1,.008,.95,1.7,.012); box(far,0x9c3a2c,x,2.1,.014,.82,1.56,.012) }
  for (const g of [wall(l,back+deep/2,deep,Math.PI/2),wall(r,back+deep/2,deep,-Math.PI/2)])
    for (let i=0;i<4;i++) { box(g,0xe6c487,-2.7+1.7*i,2.1,.008,1.2,1.7,.012); box(g,0x2f6b66,-2.7+1.7*i,2.1,.014,1.06,1.56,.012) }
}
export function hall(ctx,place) {
  const view = frame(ctx,place,{ clear:4.6,lift:.14 }), { root } = view
  room(root)
  table(root)
  const hero = person(root,'hero',-.95,.62), numerius = person(root,'eques:numerius',-.5,-1.0), lad = groom(root,1.22,.35,{ cloak:true })
  const eros = person(root,'hilarus:copyist',.5,-1.0)
  const tile = group(root)
  box(tile,0xb8532f,0,0,0,.96,.07,.52)
  box(tile,0xd9763f,0,.036,0,.8,.01,.4).material.emissive.setHex(0xb33408)
  const pack = letter(root)
  // A lamp and a bundle of old letters, so that the desk has work on it.
  shape(root,new SphereGeometry(.1,10,7),0xb87333,-.78,top+.07,-.22).scale.y = .6
  const flame = shape(root,new SphereGeometry(.05,8,6),0xffc04a,-.66,top+.18,-.2)
  flame.scale.y = 1.7
  flame.material.emissive.setHex(0xd65a10)
  for (let i=0;i<3;i++) shape(root,new CylinderGeometry(.05,.05,.5,10),linen,.74+.05*(i%2),top+.05+.07*i,-.26).rotation.x = 1.3
  return { view,root,hero,numerius,lad,eros,tile,pack,flame }
}

// Rock the letter over the warm tile, always to the side that is still dark.
export function sealWax(ctx,place) {
  const { view,root,hero,numerius,lad,eros,tile,pack,flame } = hall(ctx,place)
  const halves = [-1,1].map(s=>{
    const m = shape(pack.seal,new CylinderGeometry(.132,.142,.047,14,1,false,s>0?0:Math.PI,Math.PI),wax,0,0,.003)
    m.rotation.x = Math.PI/2
    return m
  })
  const colour = (m,k) => { m.material.color.setHex(wax).lerp(new m.material.color.constructor(warm),k); m.material.emissive.setHex(0x9a2408).multiplyScalar(k*.55) }
  return acts(ctx,'wax',view,[
    { name:'tile',pin:()=>at(tile,V(.0,.06,.27)),line:'Slide the hot tile under the seal.',time:.8,sound:'tap' },
    { name:'left',pin:()=>at(pack.seal,V(-.09,0,.05)),line:'Warm the left half of the seal first.',time:1,sound:'fire' },
    { name:'right',pin:()=>at(pack.seal,V(.09,0,.05)),line:'Now the right half. It’s still dark.',time:1,sound:'fire' },
    { name:'flap',pin:()=>at(pack.flap,V(0,-.3,.09)),line:'All soft. Lift the flap.',time:.9,sound:'miss' }
  ],{ who:'Eros',opening:['Numerius','Cicero’s near Formiae. This has to find him.'],
    decoys:[{ name:'early',when:'left',pin:()=>at(pack,V(.36,.16,.08)),wrong:'Left half first. It’s still dark.' },
      { name:'again',when:'right',pin:()=>at(pack,V(-.36,.16,.08)),wrong:'That half’s soft already. Now the right one.' }],
    draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3), d = part(n,4)
      hero.g.rotation.y = 2.0
      arms(hero,-1.12-.12*Math.sin(Math.PI*(n%1)),-.5)
      numerius.g.rotation.y = .1
      arms(numerius,-.7,-.9)
      eros.g.rotation.y = .25
      arms(eros,mix(-1.15,-.6,a),-.5)
      lad.g.rotation.y = -1.5
      lad.g.scale.setScalar(.94)
      arms(lad,-.45,-.7)
      flame.scale.y = 1.7+.25*Math.sin(t*9)
      tile.position.set(mix(.5,0,a),top+.04+.12*Math.sin(Math.PI*a),mix(-.3,.12,a))
      const roll = .32*Math.sin(Math.PI*b)-.32*Math.sin(Math.PI*c)
      pack.position.set(0,top+.34+.05*a+.05*d,.2)
      pack.rotation.set(-.5+.12*d,0,roll)
      colour(halves[0],b)
      colour(halves[1],c)
      pack.flap.rotation.x = -2.35*d
      view.shot(-.04,1.28,.05,2.55,3.2,V(0,1.55,3.9))
    },
    ending:()=>({ seconds:2.2,lines:[{ at:0,who:'Groom',text:'There’s another seal. And writing. Can you read it?' }] })
  })
}

// Copy the hidden line, or close it again unread.
export function line(ctx,place) {
  const { view,root,hero,numerius,lad,eros,pack,tile,flame } = hall(ctx,place)
  tile.visible = false
  const slip = paper(root,.62,.36,0), pen = group(root), copy = greek(slip,.46)
  copy.position.set(0,0,.016)
  shape(pen,new CylinderGeometry(.018,.012,.5,8),reed,0,.25,0)
  shape(pen,new CylinderGeometry(.012,.002,.06,8),0x2d2019,0,-.03,0)
  shape(root,new CylinderGeometry(.075,.06,.13,12),0x2f2a30,.66,top+.07,.3)
  let choice
  return acts(ctx,'line',view,[
    { name:'fold',pin:()=>at(pack.line,V(0,0,.05)),line:'Turn the hidden line to the light.',time:.9,sound:'miss',
      say:['Lucius','It’s Greek. I can copy it.'] },
    { name:'copy',pin:()=>at(pen,V(0,.32,.03)),line:'Copy it with the pen, or shut the flap unread?',time:1.6 },
    { name:'sealed',pin:()=>at(pack.flap,V(-.3,-.32,.05)),line:'Copy it with the pen, or shut the flap unread?',time:1 }
  ],{ who:'Numerius',draw(n,t) {
      const a = part(n,1), b = part(n,2), write = choice==='copy' ? b : 0, shut = choice==='sealed' ? b : choice==='copy' ? Math.max(0,b*2-1) : 0
      hero.g.rotation.y = 2.0
      arms(hero,-1.12,-.5)
      numerius.g.rotation.y = .1
      arms(numerius,-.6-.3*b,-.9)
      eros.g.rotation.y = .35
      arms(eros,-.6,-.8)
      lad.g.rotation.y = -1.5
      lad.g.scale.setScalar(.94)
      arms(lad,-.45,-.7)
      flame.scale.y = 1.7+.25*Math.sin(t*9)
      pack.position.set(-.18,top+.4,mix(.02,.1,a))
      pack.rotation.set(mix(-.38,-.24,a),.12*a,.05*Math.sin(Math.PI*a))
      pack.flap.rotation.x = mix(-2.35,0,shut)
      slip.visible = choice!=='sealed' || b<.3
      slip.position.set(.36,top+.02,.4)
      slip.rotation.x = -1.1
      slip.position.y += .1
      copy.children.forEach((m,i)=>m.visible = write*copy.children.length*1.6>i)
      const run = Math.min(1,write*1.6), q = at(slip,V(mix(-.24,.25,run),.02*Math.sin(write*60),.04))
      pen.position.set(...(write>0 && run<1 ? q : [.62,top+.1,.36]))
      pen.rotation.set(-.15,0,write>0 && run<1 ? -.5 : -.12)
      view.shot(-.04,1.28,.05,2.55,3.2,V(0,1.55,3.9))
    },
    ending(k) {
      choice = k
      return k==='copy' ? { seconds:4,move:2.2,lines:[{ at:1.8,who:'Numerius',text:'If there’s a copy, keep it off the road.' }] } :
        { seconds:2.6,move:1,lines:[{ at:.4,who:'Numerius',text:'Good. One letter’s quite enough.' }] }
    }
  })
}

// Eros's own desk, out of doors. The horse is back before the pay is.
function office(ctx,place) {
  const view = frame(ctx,place), { root } = view
  table(root)
  const hero = person(root,'hero',-.95,.6), eros = person(root,'hilarus:copyist',.1,-.98)
  stool(root,.1,-1.05)
  for (let i=0;i<4;i++) shape(root,new CylinderGeometry(.045,.045,.44,10),i%2?linen:0xe0c48c,-.72+.09*(i%3),top+.05+.075*Math.floor(i/3),-.25).rotation.x = 1.35
  return { view,root,hero,eros }
}
export function receipt(ctx,place) {
  const { view,root,hero,eros } = office(ctx,place)
  const flags = ctx.s.quests?.['st-horse']?.flags || {}, copied = flags.line!=='sealed', boy = flags.rider!=='rufus'
  const horse = bay(root,1.65,-1.7), rider = boy ? groom(root,1.12,.25,{ cloak:true }) : person(root,'rufus',1.12,.25)
  horse.g.rotation.y = -.55
  const slip = group(root), sheet = paper(slip,.7,.46,3), half = seal(slip,.13)
  half.position.set(-.35,-.02,.03)
  const book = group(root,.32,top+.02,.2)
  box(book,0x7a4a2e,0,0,0,.78,.05,.52)
  box(book,linen,0,.03,0,.7,.012,.45)
  const other = seal(book,.13)
  other.position.set(-.28,.06,0)
  other.rotation.x = -Math.PI/2
  other.disc.material.color.setHex(0xa9342c)
  const corner = group(slip,.35,0,.012), leaf = box(corner,0xfff0c8,-.17,0,0,.34,.47,.012), note = greek(corner,.28)
  note.position.set(-.17,.03,-.012)
  note.rotation.y = Math.PI
  sheet.name = 'receipt'
  return acts(ctx,'receipt',view,[
    { name:'slip',pin:()=>at(slip,V(.05,.05,.05)),line:'Delivered near Formiae. Here’s your mark.',time:.8,sound:'miss',
      say:['Eros','Let’s see whether it’s ours.',1.8] },
    { name:'match',pin:()=>at(other,V(0,0,.06)),line:'Lay its broken seal on the other half.',time:.9,sound:'snap',
      say:['Eros','It fits. Paid work, then.',1.8] },
    { name:'corner',pin:()=>at(slip,V(.3,.1,.05)),line:copied?'There’s Greek behind. Fold it back.':'Something’s written behind. Fold it back.',time:.8,sound:'miss' }
  ],{ who:boy?'Groom':'Rufus',draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3)
      hero.g.rotation.y = mix(1.75,2.1,b)
      arms(hero,mix(-1.35,-1.1,b),-.4)
      eros.g.rotation.y = .1
      arms(eros,-.8,-.9)
      rider.g.rotation.y = -1.45
      arms(rider,mix(-1.35,-.5,a),mix(-.2,-.7,a))
      horse.walk(0)
      horse.g.rotation.z = 0
      horse.g.position.y = ctx.still ? 0 : .008*Math.sin(t*2)
      const from = handAt(rider,0), hold = [-.35,1.5,.55]
      const lay = [.39,top+.16,.27]
      slip.position.set(...[0,1,2].map(i=>mix(mix(from[i]+[-.12,.12,.12][i],hold[i],a),lay[i],b)))
      slip.position.y += .22*c
      slip.rotation.set(mix(mix(-.1,-1.0,b),-.35,c),0,mix(.06,0,b))
      corner.rotation.set(0,-2.7*c,-.5*c)
      leaf.visible = true
      note.visible = c>.35
      view.shot(0,1.35,.05,2.75,3.4,V(-.1,1.55,4.3))
    },
    ending:()=>({ seconds:4.4,lines:[{ at:0,who:'Eros',text:copied ? 'It says, “Feed the horse before you send him back.”' : 'There’s a note here. They want the horse back.' },
      { at:2.4,who:'Lucius',text:'He’ll want his stew.' }] })
  })
}

export function lesson(ctx,place,closing) {
  const { view,root,hero,eros } = office(ctx,place)
  const papers = group(root,.12,top+.03,.18)
  for (let i=0;i<3;i++) { const p = paper(papers,.66,.44,i===2?4:0); p.rotation.x = -Math.PI/2; p.position.set(.02*i,.02*i,-.02*i); p.rotation.z = .06*(i-1) }
  const tie = [box(papers,red,0,.07,0,.045,.02,.5),box(papers,red,0,.07,0,.7,.02,.045)]
  const loose = rope(root,6,red), bow = [-1,1].map(s=>{ const m = shape(papers,new TorusGeometry(.07,.016,6,14),red,s*.075,.09,0); m.rotation.x = Math.PI/2; return m })
  const pay = group(root,-.62,top+.02,.3)
  for (let i=0;i<9;i++) shape(pay,new CylinderGeometry(.05,.05,.018,12),0xd8dbe0,.055*(i%3)-.05,.01+.02*Math.floor(i/3),.05*((i*2)%3)-.05)
  const spear = pilum(root), shoes = group(root)
  shoes.scale.setScalar(1.6)
  spear.scale.setScalar(.8)
  for (const s of [-1,1]) {
    const g = group(shoes,s*.11,0,0)
    g.rotation.y = s*.12
    const sole = shape(g,new SphereGeometry(.12,10,6),0x8a5230,0,0,0)
    sole.scale.set(.75,.25,1.5)
    for (const z of [-.05,.07]) { const m = shape(g,new TorusGeometry(.075,.016,6,12,Math.PI),0xd89a4c,0,.01,z); m.scale.y = 1.2 }
    shape(g,new SphereGeometry(.028,8,6),gold,0,.105,.07)
  }
  let choice, film
  return acts(ctx,'lesson',view,[
    { name:'string',pin:()=>at(papers,V(.08,.12,.05)),line:'Tie the road papers together.',time:.9,sound:'snap',
      say:['Eros','Sixty denarii, and the clerks will have work for you.',2.4] },
    { name:'spear',pin:()=>at(spear,V(0,0,.12)),line:'Practice spear or running sandals? Take one.',time:.8 },
    { name:'sandals',pin:()=>at(shoes,V(0,.12,.08)),line:'Practice spear or running sandals? Take one.',time:.8 }
  ],{ who:'Eros',draw(n,t) {
      const a = part(n,1), b = part(n,2)
      hero.g.rotation.y = 1.95
      arms(hero,-1.1-.3*b,-.45)
      eros.g.rotation.y = .1
      arms(eros,-.75+.1*Math.sin(Math.PI*a),-.85)
      tie.forEach((m,i)=>m.scale.set(i?Math.max(.05,a):1,1,i?1:Math.max(.05,a)))
      loose.visible = a<.95
      loose.set([-.4,top+.09,.18],[mix(.55,.25,a),top+.12+.2*Math.sin(Math.PI*a),mix(.45,.2,a)],.02)
      for (const m of bow) m.visible = a>.85
      pay.visible = n>.5
      const h = handAt(hero,0)
      const s = choice==='spear' ? b : 0, k = choice==='sandals' ? b : 0
      spear.position.set(mix(.98,h[0],s),mix(1.12,h[1],s),mix(-.1,h[2],s))
      spear.rotation.set(mix(-1.35,-1.5,s),0,.12)
      shoes.position.set(mix(.62,h[0]+.1,k),mix(top+.04,h[1]+.05,k),mix(.3,h[2]+.1,k))
      shoes.rotation.y = -.35
      view.shot(-.06,1.3,.05,2.75,3.3,V(-.05,1.6,4.2))
    },
    ending(k) {
      choice = k
      film ??= closing(view,hero,ctx.s.quests?.['st-horse']?.flags?.rider || 'groom')
      const { lines,seconds,run } = film
      return { seconds:seconds+.9,move:.8,lines:lines.map(l=>({ ...l,at:l.at+.9 })),run:s=>s<.9 ? false : run(s-.9) }
    }
  })
}
