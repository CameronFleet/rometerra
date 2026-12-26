import { CylinderGeometry, SphereGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { acts, ease, frame, mix, part } from './set.js'
import { arm, arms, at, boy, gold, indigo, laundress, linen, mark, oak, pale, red } from './cast.js'

function ledger(parent) {
  const g = group(parent)
  box(g,0x5b2f1f,0,-.03,0,1.16,.05,.76)
  const pages = [-1,1].map(s=>{ const p = group(g,s*.28,.012,0); box(p,linen,0,0,0,.54,.03,.68); return p })
  // Page two: seven names, two colours, one mark at the foot.
  const rows = [[0,red],[1,indigo],[2,red],[3,indigo]].map(([i,c])=>{ const r = group(g,.28,.04,-.24+.115*i); box(r,0x6f5038,.04,0,0,.34,.006,.022); box(r,c,-.2,.004,0,.07,.012,.07); r.line = box(r,c,.04,.006,0,.34,.01,.05); return r })
  const seal = mark(g,1.35,0x4a2c1c)
  seal.position.set(.28,.045,.23)
  seal.rotation.x = -Math.PI/2
  for (let i=0;i<5;i++) box(g,0x6f5038,-.28,.03,-.22+.1*i,.36-.05*(i%2),.006,.02)
  const leaf = group(g,0,.03,0), side = group(leaf,.27,0,0)
  box(side,0xfbeec9,0,0,0,.53,.008,.67)
  for (let i=0;i<4;i++) box(side,0x8a6b4c,0,.006,-.2+.11*i,.36,.004,.018)
  return Object.assign(g,{ rows,seal,leaf })
}
function office(root) {
  const desk = group(root,.15,0,.28)
  box(desk,oak,0,.42,0,1.7,.84,.7)
  box(desk,pale,0,.87,0,1.86,.08,.92)
  const pot = group(desk,.78,.95,-.2)
  shape(pot,new CylinderGeometry(.07,.09,.1,12),0x2f3136,0,0,0)
  for (let i=0;i<3;i++) box(pot,pale,.02*i,.14,0,.014,.24,.014).rotation.z = .2*i-.2
  const lamp = group(desk,-.8,.96,-.22)
  shape(lamp,new SphereGeometry(.08,10,8),0xb5653a,0,0,0).scale.y = .6
  const flame = shape(lamp,new SphereGeometry(.035,8,6),0xffb23a,.08,.06,0)
  flame.material.emissive.setHex(0xe07a1c)
  const book = ledger(desk)
  book.position.set(0,.945,.04)
  book.rotation.x = .28
  return { desk,book,flame }
}
// Job 5. Two gangs, one paymaster, in the watchman's own hand.
export function book(ctx,place) {
  const view = frame(ctx,place), { root } = view, { desk,book:b,flame } = office(root)
  const man = person(root,'septimus',.35,-.5), hero = person(root,'hero',-1.0,.1), mum = laundress(root,1.3,-.45), kid = boy(root,.95,-1.0)
  const tip = group(root)
  shape(tip,new CylinderGeometry(.012,.022,.42,8),0xf6e3b4,0,.2,0).rotation.x = .3
  return acts(ctx,'book',view,[
    { name:'page',pin:()=>at(b,V(.36,.07,.16)),line:'The gate book. Turn to this week.',time:1,sound:'miss',
      say:['Septimus','Everyone who pays at this gate goes in there.',2.2] },
    { name:'red',pin:()=>at(b.rows[0],V(.05,.03,0)),line:'Find the red entries.',time:.9,sound:'tap',
      say:['Lucius','Red. Paid by the wheelwright.',1.8] },
    { name:'indigo',pin:()=>at(b.rows[3],V(.05,.03,0)),line:'And the indigo ones.',time:.9,sound:'tap' }
  ],{ who:'Septimus',draw(n,t) {
      const a = part(n,1), r = part(n,2), c = part(n,3)
      b.leaf.rotation.z = Math.PI*a*.985
      b.leaf.position.y = .035+.03*Math.sin(Math.PI*a)
      b.rows.forEach((m,i)=>{ const k = i%2?c:r; m.line.visible = k>0; m.line.scale.x = Math.max(.02,k); m.line.position.x = .04-.17*(1-k) })
      b.seal.scale.setScalar(1.35+.4*c*(1+.1*Math.sin(t*6)))
      const row = b.rows[n>2?3:0], p = at(row,V(-.12+.32*(n>2?c:r),.03,.02))
      tip.visible = n>=1
      tip.position.set(...p)
      flame.scale.y = 1.4+.3*Math.sin(t*9)
      man.g.rotation.y = -.25
      arm(man,0,-.95,-.5,.1)
      arm(man,2,-.2,-.3)
      hero.g.rotation.y = 1.15
      hero.head.rotation.x = .28
      arm(hero,0,-1.2-.15*Math.max(r,c),-.3,.05)
      arm(hero,2,-.7,-.5,.1)
      mum.g.rotation.y = -.6
      arms(mum,-.15,-.2,.05)
      kid.g.position.set(1.02,0,-.98)
      kid.g.rotation.y = -.5
      view.shot(.08,1.28,.1,2.45,3.3,V(-.05,2,4.6))
    },
    ending:()=>({ seconds:4.4,lines:[{ at:0,who:'Lucius',text:'One man pays both sides.' },{ at:1.6,who:'Boy',text:'I saw them here. The night the tribunes left.' }] })
  })
}

// The name that isn't in the book. He can point at the boy, or shut the cover.
export function answer(ctx,place) {
  const view = frame(ctx,place), { root } = view, { desk,book:b,flame } = office(root)
  const man = person(root,'septimus',.42,-.55), hero = person(root,'hero',-1.02,.12), mum = laundress(root,1.28,.12), kid = boy(root,.98,.78)
  const pen = group(root)
  shape(pen,new CylinderGeometry(.012,.022,.42,8),0xf6e3b4,0,.2,0)
  const lads = [-1,1].map((s,i)=>person(root,i?'milonian':'clodian',-.35+.55*i,-1.5))
  let choice
  return acts(ctx,'answer',view,[
    { name:'page',pin:()=>at(b,V(.3,.07,.05)),line:'There’s an empty line for a witness.',time:.9,sound:'tap',
      say:['Septimus','Give me a witness and I can send men downriver.',2.6] },
    { name:'name',pin:()=>at(kid.g,V(0,1.2,.38)),line:'Point to the boy, or shut the book?',time:1.2 },
    { name:'protect',pin:()=>at(b,V(-.42,.08,.22)),line:'Point to the boy, or shut the book?',time:1.2 }
  ],{ who:'Septimus',draw(n,t) {
      const a = part(n,1), k = part(n,2), told = choice==='name', shut = choice==='protect'
      b.leaf.rotation.z = shut ? Math.PI*.985*(1-k) : Math.PI*.985
      b.leaf.position.y = .035
      b.rows.forEach(m=>m.line.visible = true)
      flame.scale.y = 1.4+.3*Math.sin(t*9)
      pen.position.set(...at(b,V(.2+.1*Math.sin(t*2),.05,.12)))
      pen.rotation.z = -.4
      man.g.rotation.y = mix(-.45,told?.5:-.7,k)
      arm(man,0,-1.1-.3*a,-.4)
      arm(man,2,shut?mix(-.6,-2.2,k):-.6,-.5)
      hero.g.rotation.y = mix(1.1,1.35,k)
      arm(hero,0,mix(-.6,told?-1.55:-1.15,k),told?-.05:-.35)
      arm(hero,2,mix(-.5,shut?-1.2:-.4,k),-.3)
      mum.g.rotation.y = -1.0
      arm(mum,0,-.9,-.5)
      kid.g.position.set(mix(.98,told?.8:1.3,k),0,mix(.78,told?.95:.62,k))
      kid.g.rotation.y = mix(-1.1,told?-1.9:-.6,k)
      arms(kid,-.5-1.0*(told?k:0),-1.2,.1)
      lads.forEach((p,i)=>{ p.g.rotation.y = .2-.4*i; arms(p,shut?mix(.4,-1.3,k):.4,-.3,.1) })
      view.shot(.08,1.26,.1,2.55,3.35,V(.05,1.7,4.8))
    },
    ending(k) {
      choice = k
      return { seconds:4.6,move:1.2,lines:k==='name' ? [{ at:0,who:'Lucius',text:'Her boy saw them go. Ask him here, with her.' },{ at:2.4,who:'Septimus',text:'Good lad. Two men to the bridge!' }] :
        [{ at:0,who:'Lucius',text:'You’ve got my name. Leave his out.' },{ at:2.4,who:'Septimus',text:'You two runners are free. Earn it.' }] }
    }
  })
}
