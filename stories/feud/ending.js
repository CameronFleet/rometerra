import { CylinderGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { ease } from './set.js'
import { arm, arms, at, basket, blueMan, boy, fishwife, flavia, gold, laundress, oak, paper, redMan, stall } from './cast.js'

// The last shot, and what stands in the market on every later visit. Stewards: the
// fish seller on a stool, with the rota beside her. Compact: Red and Indigo behind
// one desk and one price. Either way the boy crosses, and pays once.
export function dressing(root,keeper) {
  const row = group(root), own = keeper==='compact'
  const table = stall(row,.15,-.55,own?0xe0b04c:0x4d8f8a), kid = boy(row,-1.6,.55), load = basket(kid.g), list = paper(row,own?.62:.7,own?.8:.56,own?3:6)
  load.position.set(0,2.02,0)
  const post = group(row,1.22,0,-.35)
  box(post,oak,0,.8,-.03,.08,1.6,.08)
  list.position.set(1.22,1.45,-.29)
  if (own) for (let i=0;i<1;i++) shape(list,new CylinderGeometry(.09,.09,.02,16),gold,0,-.22,.02).rotation.x = Math.PI/2
  let tick
  if (own) {
    const a = redMan(row,-.28,-1.05), b = blueMan(row,.52,-1.05)
    const box1 = group(row,.12,.95,-.42)
    box(box1,0x7b3f26,0,.07,0,.34,.14,.24)
    tick = t => {
      a.g.rotation.y = .1
      b.g.rotation.y = -.1
      arms(a,-1.05,-.6,.05)
      arm(b,0,-1.05,-.6)
      arm(b,2,-1.35-.15*Math.sin(t*2.4),-.3)
      a.head.rotation.y = .35*Math.sin(t*.9)
      b.head.rotation.y = -.35*Math.sin(t*.9+.6)
    }
  } else {
    const her = fishwife(row,.42,.28), stool = group(row,.42,0,.2)
    shape(stool,new CylinderGeometry(.24,.24,.07,16),0x9f3a27,0,.5,0)
    for (let i=0;i<3;i++) shape(stool,new CylinderGeometry(.03,.03,.5,8),oak,.15*Math.cos(i*2.1),.25,.15*Math.sin(i*2.1))
    for (let i=0;i<5;i++) { const f = box(table,i%2?0x9fb4bd:0x7d9aa8,-.55+.27*i,.94,.05,.13,.06,.42); f.rotation.y = .25*(i%2) }
    tick = t => {
      her.g.position.y = -.33
      her.g.rotation.y = -.35+.25*Math.sin(t*.7)
      for (const i of [1,3]) { her.limbs[i].rotation.x = -1.45; her.joints[i].rotation.x = 1.4 }
      arm(her,0,-.8,-.9)
      arm(her,2,-1.0-.5*Math.max(0,Math.sin(t*1.1)),-.6)
    }
  }
  const all = t => {
    // To and fro across the front with his basket on his head.
    const u = (t*.16)%1, there = u<.5, k = there?u*2:2-u*2
    const was = kid.g.position.x, x = -1.55+3.0*k
    kid.g.position.set(x,0,.95)
    kid.g.rotation.y = there?Math.PI/2:-Math.PI/2
    kid.move(t,t ? .03 : 0,x!==was)
    arms(kid,-2.75,-.35,.1)
    tick(t)
  }
  all(0)
  return { row,tick:all }
}
export function closing(view,hero,keeper) {
  let set, her
  const words = keeper==='compact' ? [['Flavia','How often does the boy pay?'],['Indigo','Once. On the way in.'],['Red','He’s on his way out.']] :
    [['Flavia','Who’s on till supper?'],['Fish seller','Me. Mind my fish. I’ll mind your street.']]
  const beat = keeper==='compact' ? 2 : 2.4
  return { seconds:6.6,lines:words.map(([who,text],i)=>({ who,text,at:i*beat })),run(s) {
    if (!set) {
      for (const child of view.root.children) if (child!==hero.g) child.visible = false
      set = dressing(view.root,keeper)
      her = flavia(view.root,-.92,.1)
    }
    hero.g.position.set(-1.38,0,.35)
    hero.g.rotation.y = 1.0
    arms(hero,-.3,-.5,.05)
    her.g.rotation.y = .9
    arm(her,0,-1.1,-.5)
    set.tick(s+.4)
    view.shot(0,1.3,0,3.3,3.9,V(.25,1.5,5.5))
  } }
}
