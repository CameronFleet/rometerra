import { group,person,V } from '../parts/props.js'
import { tonsor } from './beasts.js'
import { ending,memory } from './horse.js'
import { at,celsa,colours,muzzle,palm,rail,reach,ribbon,sura } from './cast.js'
import { acts,frame,mix,part } from './set.js'

const { sin,max,min } = Math
const colourOf = s => colours[s.quests?.['st-hands']?.flags?.colours] || colours.white

// The horse decides who gets the ribbon. He knows how he was driven.
export function giving(ctx,place) {
  const view = frame(ctx,place), { root } = view, which = ending(memory(ctx.data)), hard = which==='hard'
  const horse = tonsor(root,{ harness:false }), hero = person(root,'hero',-1.05,.55), man = sura(root,1.05,.55), lady = celsa(root,-1.75,-.35)
  rail(root,0,-.05,3.6).scale.y = .8
  const bow = ribbon(root,colourOf(ctx.s))
  bow.scale.setScalar(1.15)
  let last = 0
  function draw(n,t) {
    const dt = min(.1,max(0,t-last)), laid = part(n,1), took = part(n,2)
    last = t
    const side = hard ? .5*took : -.42*max(.35,took)
    horse.g.position.set(side*.55,0,mix(-1.55,-1.3,took))
    // Gentle: long neck, ears up, into the hand. Hard: past it.
    horse.pose({ ears:hard ? [mix(-.3,.4,took),mix(-.3,.8,took)] : 1,neck:mix(.1,hard ? .55 : .7,took),turn:side*.9,low:hard ? .1 : .22+.05*sin(t*3)*took,dt })
    hero.g.rotation.y = 1.75
    reach(hero,.92,2,.05,.25); reach(hero,hard ? .3 : .3+.65*took,0,.1,.5)
    man.g.rotation.y = -1.75
    reach(man,mix(.3,.95,hard ? took : 0),0,.05,.25); reach(man,.3,2)
    lady.g.rotation.y = 1.5
    reach(lady,1-.5*laid,0,.05,.3)
    root.updateMatrixWorld(true)
    const from = palm(lady,0), hand = palm(hero,2), lips = muzzle(horse), his = palm(man,0)
    const a = from.map((v,i)=>mix(v,hand[i],laid)), k = hard ? took : took*.35, to = hard ? his : lips
    bow.position.set(...a.map((v,i)=>mix(v,mix(lips[i],to[i],k),min(1,took*1.6))))
    bow.position.y += .06
    bow.position.z += .06
    view.shot(0,1.36,.1,3.2,3.5,V(.15,1.7,4.9))
  }
  return acts(ctx,'hand',view,[
    { name:'open',pin:()=>{ const p = palm(hero,2); return [p[0],p[1]+.05,p[2]+.12] },line:'Open your hand. Celsa’s got your ribbon.',time:.8,sound:'tap',
      say:['Celsa','Hold still.',1.6] },
    { name:which,pin:()=>{ const p = muzzle(horse); return [p[0],p[1]+.05,p[2]+.1] },
      line:hard ? 'He’s come for the ribbon. Let him have it.' : 'He’s put his nose in your hand. Scratch him.',time:1,sound:'tap' }
  ],{ who:'Sura',draw,
    ending:()=>({ seconds:7.4,move:1.2,lines:hard ?
      [{ at:0,who:'Celsa',text:'Let him take it.' },{ at:2.2,who:'Lucius',text:'I thought I’d chosen the colours.' },{ at:4.8,who:'Sura',text:'He’s chosen the driver.' }] :
      [{ at:0,who:'Lucius',text:'He wants the ribbon?' },{ at:2.2,who:'Sura',text:'No. Scratch him there.' },{ at:4.8,who:'Celsa',text:'He doesn’t do that for buckets.' }],
    run:(s,n)=>draw(n,last+1/60) }) })
}

// Afterwards he stands at the rail. The ribbon shows what he thought of it.
export function atRail(ctx,place) {
  const root = group(ctx.scene,place.x,(ctx.floor(place.x,place.z) ?? 0)+.05,place.z), flags = ctx.s.quests?.['st-hands']?.flags || {}
  root.rotation.y = place.yaw || 0
  const g = group(root,2.4,0,-1.4), horse = tonsor(g,{ harness:false }), bow = ribbon(g,colours[flags.colours] || colours.white), hard = flags.hand==='hard'
  rail(g,0,1.35,3)
  horse.pose({ ears:hard ? [.3,.8] : 1,neck:hard ? -.2 : .5,turn:hard ? .7 : 0,low:hard ? 0 : .1 })
  if (hard) {
    // Sura wears it. Tonsor stands with him.
    const man = sura(g,1.15,.55)
    man.g.rotation.y = -.5
    reach(man,.5,2)
    g.updateMatrixWorld(true)
    bow.position.set(...at(man.body,V(0,1.25,.36)).map((v,i)=>v-[g.position.x,g.position.y,g.position.z][i]))
    man.g.attach(bow)
    bow.position.set(.12,1.28,.36)
  } else {
    horse.head.add(bow)
    bow.position.set(-.17,.06,.12)
    bow.rotation.y = -1.2
    bow.scale.setScalar(.85)
  }
  return root
}
