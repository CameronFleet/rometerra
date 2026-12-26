import { box, c, group, basket, scoop, sack, tag, someone, arm, arms, grains, heap, shape, at, handAt, V, person, brighten } from './props.js'
import { acts, frame, mix, part } from './set.js'
import { fight } from '../parts/fight.js'
import { TorusGeometry, CylinderGeometry } from 'three'

export function counter(root,x=0,z=-.25,wide=2.2) {
  const g = group(root,x,0,z)
  box(g,c.oak,0,.42,0,wide,.84,.7); box(g,c.pale,0,.88,0,wide+.12,.08,.86)
  for (let i=0;i<5;i++) box(g,i%2?c.linen:c.red,-wide*.4+i*wide*.2,.6,.36,wide*.2,.36,.02)
  return g
}
// Job 2. His basket, her scoop, and a tag that belongs to neither.
export function measure(ctx,place) {
  const view = frame(ctx,place), { root } = view
  counter(root,.15)
  const cominia = someone(root,'cominia',.05,-1,0), zoilus = someone(root,'zoilus',1.02,.5,-1.7), hero = person(root,'hero',-.95,.55)
  const loot = basket(root), measure = scoop(root), label = tag(root), cloth = box(root,0xd8b987,0,0,0,.34,.03,.3)
  const hers = heap(root,c.barley,-.24,.92,.1,.2,.55), leak = grains(root,26,.24,c.barley,.93,1,.05)
  brighten(root)
  return acts(ctx,'scoop',view,[
    { name:'handle',pin:()=>at(loot,V(0,.62,.05)),line:'Catch his basket by the handle.',time:.8,sound:'snap',
      say:['Zoilus','I must’ve put the wrong thing in it.'] },
    { name:'scoop',pin:()=>at(measure,V(.1,.1,.12)),line:'Tip her scoop out beside the spill.',time:.9,sound:'tap',
      say:['Cominia','Same barley. That’s mine!'] },
    { name:'tag',pin:()=>at(label,V(0,0,.05)),line:'Something’s caught underneath. Pull it out.',time:.9,sound:'snap' }
  ],{ opening:['Cominia','Zoilus! You haven’t paid for that.'],who:'Cominia',draw(n,t) {
      const grab = part(n,1), tip = part(n,2), pull = part(n,3)
      zoilus.g.position.set(mix(.98,1.12,grab),0,.5)
      arms(zoilus,mix(-.95,-.4,grab),-.45)
      const h = handAt(zoilus,2)
      loot.position.set(mix(h[0]-.18,.62,grab),mix(h[1]-.35,.92,grab)+.2*Math.sin(Math.PI*grab),mix(h[2]+.12,-.02,grab))
      loot.rotation.z = .1*Math.sin(t*3)*(1-grab)+.14*grab
      hero.g.rotation.y = 1.75
      hero.g.position.set(mix(-1.05,-.98,grab),0,.55)
      arm(hero,0,-.6-.9*Math.sin(Math.PI*grab)-.45*tip*(1-pull)-.8*pull,-.4)
      arm(hero,2,-.6-.7*Math.max(grab*(1-tip),Math.sin(Math.PI*pull)),-.4)
      measure.position.set(mix(-.3,-.2,tip),mix(1.02,1.28,Math.sin(Math.PI*Math.min(1,tip*.7))),.02)
      measure.rotation.z = -1.9*tip*(1-pull)
      measure.rotation.y = Math.PI
      measure.full.visible = tip<.45
      hers.visible = tip>.4
      hers.scale.setScalar(.4+.6*tip)
      leak.position.set(.34,0,.12)
      leak.visible = grab>.8
      const g = handAt(hero,0)
      label.visible = cloth.visible = grab>.8
      label.position.set(mix(.42,g[0]+.05,pull),mix(.86,g[1]+.22,pull),mix(.28,g[2]+.1,pull))
      label.scale.setScalar(mix(1,1.35,pull))
      cloth.position.set(mix(.5,g[0]+.05,pull),mix(.95,g[1]+.02,pull),mix(.14,g[2]+.06,pull))
      arms(cominia,-.7-.5*Math.sin(t*4)*(n<.2?1:0),-.6)
      view.shot(.05,1.25,0,3.05,3.45,V(-.1,1.9,4.9))
    },
    ending:()=>({ seconds:5.6,lines:[{ at:0,who:'Cominia',text:'That’s the Vestals’ tag. Cornelia’s sack!' },{ at:2,who:'Cominia',text:'And did my scoop fall in there too?' },
      { at:3.9,who:'Zoilus',text:'Quick! Get that basket!' }] })
  })
}

// Zoilus's friend wants the basket back. The hook tells what comes next.
export const hook = {
  portraitMargin:{ normal:1.4,warning:1.14 },
  opponents:[{ name:'The man with the hook',look:'looter',max:126,acc:10,def:8,hit:2,every:[2200,2700],kit:{} }],
  moves:['slash'],
  phases:[
    { at:.64,moves:['charge','slash'],say:'Cominia’s cleared the floor. Keep moving!' },
    { at:.32,moves:['club','charge'],say:'He’s dropping barley. Finish it.' }
  ],
  lines:{ slash:'A whistle! Step back from the hook.',charge:'He’s pulling. Step aside.',club:'Wood knocks. Get behind him.' },
  props:{ held(hand) {
    const b = basket(hand,0,-.32,.1)
    b.scale.setScalar(.95)
  } }
}
function goodbye(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const hero = person(root,'hero',-.55,.75), zoilus = someone(root,'zoilus',.75,.35,-1.2), cominia = someone(root,'cominia',.05,-.8,.2)
  const man = someone(root,'looter',1.5,-.9,1.5), loot = basket(root), pole = group(root,.25,.05,1.05)
  shape(pole,new CylinderGeometry(.035,.035,1.5,8),c.oak,0,0,0).rotation.z = 1.5
  brighten(root)
  view.play = (s)=>{
    man.g.position.x = 1.3+1.4*s
    man.move(ctx.still?0:s,.03,!ctx.still)
    hero.g.rotation.y = 1.4
    arms(hero,-.95,-.75,.05)
    const h = handAt(hero,0), k = handAt(hero,2)
    loot.position.set((h[0]+k[0])/2+.1,(h[1]+k[1])/2-.1,(h[2]+k[2])/2)
    arm(zoilus,0,-2.3,-1.2,.1); arm(zoilus,2,-.3)
    arms(cominia,-.2,-1.3,.5)
    view.shot(.15,1.3,0,2.9,3.4,V(0,1.9,4.9))
  }
  return view
}
export function contest(ctx,place) {
  let after
  const here = { ...place,y:ctx.floor(place.x,place.z) ?? 0 }
  const game = fight({ ...ctx,fight(def,setup) {
    return ctx.fight(def,{ ...setup,
      after:{ seconds:6.4,lines:[{ at:0,who:'Zoilus',text:'Full birds won’t eat. No sign, no hearing.' },{ at:2.2,who:'Lucius',text:'And nobody asks where the spelt went.' },
        { at:4.3,who:'Cominia',text:'Here comes Cursor. He’s brought the other cage.' }],run(_,s) { after ??= goodbye(ctx,here); after.play(s) } },
      mount(local,params) {
        const ring = setup.mount(local,params), man = local.scene.getObjectByName(def.title), root = man.parent
        // The hook lies along his free arm, long enough to be seen coming.
        const pole = group(man,.36,1.02,.25)
        shape(pole,new CylinderGeometry(.035,.04,1.6,8),c.oak,0,0,.5).rotation.x = Math.PI/2
        shape(pole,new TorusGeometry(.15,.035,6,16,Math.PI*1.3),0x3c3b42,0,.12,1.32).rotation.y = Math.PI/2
        // Cominia sends everybody behind her counter and stands before them.
        const crowd = root.children.filter(o=>o.isGroup && Math.hypot(o.position.x,o.position.z)>5.2)
        const cominia = someone(root,'cominia',0,-4.7,0), crates = group(root,0,0,-5.6)
        counter(crates,0,0,3.6)
        for (const [i,x] of [-1.2,0,1.2].entries()) heap(crates,[c.barley,c.spelt,0xdb9d3c][i],x,.92,0,.3,.6)
        let t = 0
        return { ...ring,tick(dt) {
          ring.tick(dt)
          if (!cominia.g.parent) return
          t += local.still?0:dt
          const back = Math.min(1,t/3)
          crowd.forEach((o,i)=>{ const a = (i-1.5)*.5; o.position.set(6.6*Math.sin(a)*(1+.1*back),0,-5.3-1.5*back) })
          cominia.g.position.x = 1.6*Math.sin(t*.7)
          cominia.move(t,dt,!local.still)
          arms(cominia,-1.5+.25*Math.sin(t*5),-.1,.7)
          const red = ring.q.foes[0].tele
          pole.rotation.x = red ? -.9 : -.15+.05*Math.sin(t*3)
          pole.rotation.z = red ? .3*Math.sin(t*20) : 0
        } }
      } })
  } },hook)
  const { dispose } = game
  return Object.defineProperties({ dispose() { dispose(); after?.dispose() } },{
    game:{ get:()=>game.game },targets:{ get:()=>game.targets },decision:{ get:()=>game.decision } })
}
