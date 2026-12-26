import { CylinderGeometry, Shape, ShapeGeometry, Vector2 } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { acts, frame, high, mix, part } from './set.js'
import { at, couch, gold, handAt, linen, mask, oak, raise, red, spear, thumb, wear, white, widow } from './cast.js'

const far = high.clone().multiplyScalar(1.7)

// Job 1. The sale, then two more faces with the same thumb.
export function sale(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const hero = person(root,'hero',-1.2,1.2)
  const calca = person(root,'eques:calca',-.42,-.75), staff = thumb(calca,false)
  staff.visible = false
  box(calca.g,red,0,1.05,.36,.16,.9,.05).rotation.z = -.5
  const pole = spear(root,-1.05,-.45)
  // The spear's own outline on the paving, point and all, into the ring.
  const line = new Shape([[-.05,0],[.05,0],[.05,1.62],[.19,1.7],[0,2.2],[-.19,1.7],[-.05,1.62]].map(([x,y])=>new Vector2(x,y)))
  const shade = shape(root,new ShapeGeometry(line),0x17121a,-1.05,.02,-.45)
  shade.rotation.set(-Math.PI/2,0,Math.PI+.47)
  shade.material.side = 2
  const bidder = widow(root,'livia:actress',.44,-.85,{ bandage:true })
  const helper = widow(root,'nia:laundress',1.25,-.6,{ lifted:1 })
  helper.veil.visible = false
  const bed = couch(root,1.05,.55)
  const actor = person(root,'fuller:actor',0,0)
  root.add(actor.g)
  const porter = person(root,'porter',2.2,.6)
  return acts(ctx,'spear',view,[
    { name:'shadow',flat:true,pin:()=>[-.15,.05,1.3],line:'Step into the spear’s shadow.',sound:'tap',time:.8,
      say:['Second widow','See that spear? It means a public auction.'] },
    { name:'couch',pin:()=>at(bed,V(-.75,.62,.42)),line:'Hold the couch still.',sound:'miss',time:1,
      say:['Actor','I was using that.'] },
    { name:'bow',pin:()=>at(calca.g,V(0,1.95,.35)),line:'Tap Calca. Watch where he bows.',time:.9,
      say:['Calca','One couch. Hardly slept on. Sold to the widow!'] },
    { name:'thumb',pin:()=>handAt(bidder,0),line:'Sold? Now look at her hand.',sound:'coin',time:.7 }
  ],{ opening:['Calca','Who’ll start me on this couch?'],
    draw(n,t) {
      const step = part(n,1), tip = part(n,2), bow = part(n,3), up = part(n,4)
      hero.g.position.set(mix(-1.2,-.78,step),0,mix(1.2,1.05,step))
      hero.g.rotation.y = mix(2.1,2.5,step)
      hero.move(t,.03,step>0 && step<1)
      const drag = n<1 ? .05*Math.sin(t*5) : 0
      bed.position.x = 1.05+.1*tip+drag
      hero.limbs[0].rotation.x = -.9*Math.sin(Math.PI*tip)
      // He slides off the end into her arms.
      actor.g.position.set(bed.position.x-.1+.25*tip,mix(.78,.35,tip),mix(.72,-.05,tip))
      actor.rig.rotation.set(mix(-1.42,-.72,tip),0,0)
      actor.g.rotation.y = mix(-1.57,-1.2,tip)
      porter.g.position.x = 2.2+.2*tip+drag
      porter.g.rotation.y = -1.57
      porter.limbs[0].rotation.x = porter.limbs[2].rotation.x = -1.1
      helper.g.rotation.y = -.45
      helper.limbs[0].rotation.x = helper.limbs[2].rotation.x = -1.25*tip
      calca.g.rotation.y = mix(.25,1.15,bow)
      calca.body.rotation.x = .7*Math.sin(Math.PI*bow)
      calca.limbs[0].rotation.x = -1.7*(1-bow)-.4
      bidder.g.rotation.y = .1
      // The hand creeps up as he bows, late as ever, and then goes high.
      raise(bidder,.62*bow+.38*up)
      const close = part(n,3)
      // From further off, so nobody in front grows large.
      view.shot(mix(.05,.1,close),mix(1.12,1.25,close),.2,mix(3.7,3.2,close),mix(4,3.6,close),far)
    },
    ending:()=>({ seconds:3.4,lines:[{ at:0,who:'Lucius',text:'She hadn’t bid.' },
      { at:1.2,who:'Second widow',text:'Give her time. It’s her first performance.' }] })
  })
}

function rack(root) {
  const g = group(root,0,0,-.1)
  for (const s of [-1,1]) box(g,oak,s*1.42,1.35,0,.1,2.7,.1)
  box(g,oak,0,2.68,0,2.95,.1,.1)
  const rug = group(g,0,2.62,.02)
  box(rug,0x2f6277,0,-1.08,0,2.5,2.05,.05)
  for (const y of [-.25,-.75,-1.4,-1.9]) box(rug,y%.5?gold:red,0,y,.03,2.5,.13,.012)
  for (const x of [-.7,0,.7]) box(rug,linen,x,-1.08,.035,.3,.3,.014).rotation.z = Math.PI/4
  rug.fringe = group(rug,0,-2.17,0)
  for (let i=0;i<16;i++) box(rug.fringe,linen,-1.17+i*.156,0,.01,.05,.18,.03)
  rug.pull = box(rug.fringe,red,.56,-.12,.05,.05,.42,.04)
  return rug
}
export function rugSeller(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const hero = person(root,'hero',-.7,2.1)
  const rug = rack(root)
  const kinds = ['pale','nose','red']
  const people = kinds.map((k,i)=>{
    const p = widow(root,['nia','livia','vendor'][i],-.95+i*.95,-.85,{ bandage:k==='nose' })
    p.veil.scarf()
    wear(p,k)
    return p
  })
  const gauze = box(root,white,.56,.1,.3,.5,.03,.1)
  return acts(ctx,'rug',view,[
    { name:'fringe',pin:()=>at(rug.fringe,V(.75,0,.05)),line:'Lift the rug she hid behind.',time:.7,sound:'miss',
      say:['Rug seller','Three masks. Which one were you following?'] },
    { name:'hand',quiet:true,pin:()=>handAt(people[1]),line:'A new face. Which hand is hers?',time:.7,sound:'snap',
      say:['Lucius','Same thumb. Longer nose.'] },
    { name:'thread',pin:()=>at(rug.pull,V(0,-.08,.05)),line:'Pull the red thread from the fringe.',time:.6,sound:'snap' }
  ],{ decoys:[
      { name:'pale',when:'hand',pin:()=>handAt(people[0]),wrong:'Two good thumbs. Not her.' },
      { name:'third',when:'hand',pin:()=>handAt(people[2]),wrong:'No bandage. Look again.' }],
    draw(n,t) {
      const up = part(n,1), run = part(n,2), pull = part(n,3)
      rug.scale.y = 1-.86*up+.86*run
      rug.fringe.rotation.x = .2*Math.sin(t*3)*(1-up)
      const near = n<1 ? Math.sin(Math.PI*up) : Math.sin(Math.PI*pull)
      hero.g.position.set(-.68,0,2.1-1.1*near)
      hero.move(t,.03,near>.1 && near<.95)
      hero.g.rotation.y = 2.8
      hero.limbs[2].rotation.x = -1.2*up*(1-run)-1.3*pull
      people.forEach((p,i)=>{
        p.g.rotation.y = 0
        raise(p,up,0,.3)
        p.g.position.y = .02*Math.sin(t*2+i)
        p.g.visible = n<2.4
      })
      people[1].g.position.x = 3.4*run
      gauze.position.set(mix(.56,-1,pull),mix(.24,1.35,pull),mix(.05,1.5,pull))
      gauze.visible = n>1.9
      rug.pull.visible = n>1.5 && n<2.6
      view.shot(0,1.25,.2,3.1,4.3,high)
    },
    ending:()=>({ seconds:1.8,lines:[{ at:0,who:'Lucius',text:'Gauze and red thread. That way.' }] })
  })
}

export function cupStall(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const hero = person(root,'hero',-.66,1.9)
  const kinds = ['nose','red','pale']
  const people = kinds.map((k,i)=>{
    const p = widow(root,['vendor','nia','livia'][i],-.95+i*.95,-.75,{ bandage:k==='pale' })
    p.veil.scarf()
    p.face = wear(p,k)
    return p
  })
  box(root,oak,0,1,0,3,.1,.62)
  box(root,0xb98d5c,0,.48,.05,2.9,.94,.46)
  for (const x of [-1,0,1]) box(root,0x8a5d38,x,.5,.29,.09,.9,.02)
  const cup = () => {
    const c = group(root)
    shape(c,new CylinderGeometry(.13,.075,.2,14),0xc4602f,0,.1,0)
    shape(c,new CylinderGeometry(.112,.112,.014,14),0x6a1430,0,.19,0)
    return c
  }
  const cups = people.map(cup), mine = cup(), dropped = mask(root,'pale')
  dropped.scale.setScalar(1.25)
  return acts(ctx,'cups',view,[
    { name:'toast',pin:()=>at(mine,V(0,.12,.05)),line:'Raise your cup. Make them raise theirs.',time:.8,sound:'tap',
      say:['Cup seller','To the theatre! Whoever you all are.'] },
    { name:'thumb',quiet:true,pin:()=>handAt(people[2]),line:'Third face. Find the same thumb.',time:.8,sound:'snap',
      say:['Lucius','You again. Nice cheekbones.'] },
    { name:'mask',pin:()=>at(dropped,V(0,0,.1)),line:'Catch the mask she threw.',time:.6,sound:'tap' }
  ],{ decoys:[
      { name:'nose',when:'thumb',pin:()=>handAt(people[0]),wrong:'She sold him that nose. Try the hands.' },
      { name:'red',when:'thumb',pin:()=>handAt(people[1]),wrong:'Clean thumb. Not her.' }],
    draw(n,t) {
      const up = part(n,1), run = part(n,2), got = part(n,3)
      hero.g.rotation.y = 2.9
      hero.limbs[2].rotation.x = -.9-1.1*up*(1-run)-.8*got
      // It waits on the free end of the counter, well clear of his head.
      const mug = at(hero.joints[2],V(0,-.42,.1)), lifted = up*(1-run)
      mine.position.set(...[.48,1.05,.2].map((v,i)=>mix(v,mug[i],lifted)))
      people.forEach((p,i)=>{
        raise(p,mix(.5,1,up),0,.3)
        raise(p,mix(.5,.9,up),2,.05)
        p.g.rotation.y = .06*Math.sin(t*1.7+i)
        const h = at(p.joints[2],V(0,-.42,.1))
        cups[i].position.set(...h)
        cups[i].visible = !(i===2 && n>1.3)
      })
      people[2].g.position.x = .95+3*run
      people[2].face.visible = n<1.3
      dropped.visible = n>1.3
      dropped.position.set(mix(.85,-.2,got),mix(1.85,1.25,Math.max(run,got)),mix(-.4,1.3,Math.max(got,run*.6)))
      dropped.rotation.set(-.35*run,.3*Math.sin(t*2)*(1-got),(1-run)*2)
      view.shot(0,1.25,.2,3.1,4.3,high)
    },
    ending:()=>({ seconds:1.9,lines:[{ at:0,who:'Lucius',text:'Three faces. She’s off to the theatre.' }] })
  })
}
