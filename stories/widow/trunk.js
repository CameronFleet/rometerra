import { fight } from '../parts/fight.js'
import { box, free, group, person, V } from '../parts/props.js'
import { acts, frame, mix, part } from './set.js'
import { at, couch, handAt, mask, oak, paper, pot, raise, thumb, trunk, wax, wear, widow } from './cast.js'

// Job 3. The company's trunk, the court, and what the men drop.
export function runaway(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const hero = person(root,'hero',-1.25,1.15)
  const box3 = trunk(root,.3,0), jar = pot(root)
  const bidder = widow(root,'livia:actress',.35,-.95,{ bandage:true })
  bidder.veil.scarf()
  wear(bidder,'nose')
  const man = person(root,'porter:seizer',1.45,-.85)
  const slip = paper(root,.3,.2)
  return acts(ctx,'trunk',view,[
    { name:'wheel',pin:()=>at(box3.wheels[0],V(0,0,.12)),line:'Stop that wheel with your foot.',time:.6,sound:'miss',
      say:['Seizure man','Everything with a handle goes.'] },
    { name:'pot',pin:()=>at(jar,V(0,.2,.1)),line:'The pot! Catch it.',time:.6,sound:'tap',
      say:['Actor','Take the pot. It’s got two.'] },
    { name:'strap',pin:()=>at(box3.strap,V(.54,-.14,.04)),line:'It’s rolling again. Grab the strap.',time:.8,sound:'snap' }
  ],{ opening:['Actor','Mind out! It doesn’t stop.'],
    draw(n,t) {
      const stop = part(n,1), save = part(n,2), pull = part(n,3)
      const free = n<1 ? .42*Math.sin(t*1.6)*(1-stop) : 0
      const slope = n>=2 || save>.8 ? .3*Math.sin(t*1.3)*(1-pull) : 0
      box3.roll(free+slope-.35*pull)
      hero.g.position.set(mix(mix(-1.28,-.95,stop),1.35,part(n,3)*0),0,mix(1.15,.95,stop))
      hero.g.rotation.y = mix(2.3,1.9,stop)
      hero.limbs[1].rotation.x = -.75*stop*(1-save)
      hero.limbs[0].rotation.x = -.5-1.05*Math.max(save,pull)
      hero.limbs[2].rotation.x = -.4-.95*save
      // It rattles towards the edge until he has it under his arm.
      const tip = n>=1 ? .13*Math.sin(t*9)*(1-save) : .03*Math.sin(t*12)
      const h = at(hero.joints[2],V(0,-.34,.16))
      jar.position.set(mix(box3.position.x-.32*stop,h[0],save),mix(1.07,h[1]-.15,save),mix(.12+.24*stop,h[2],save))
      jar.rotation.z = tip
      bidder.g.rotation.y = 1.1-.6*save
      raise(bidder,.55,0,.2)
      man.g.rotation.y = -1.2
      man.limbs[0].rotation.x = -1.15
      const s = handAt(bidder), m = at(man.joints[0],V(0,-.34,.1)), pass = part(n,1)
      slip.position.set(mix(s[0],m[0],pass),mix(s[1],m[1],pass)+.08,mix(s[2],m[2],pass)+.08)
      view.shot(-.05,1.1,.1,3.6,4,V(-.2,2.9,5.6))
    },
    ending:()=>({ seconds:1.8,lines:[{ at:0,who:'Seizure man',text:'That trunk’s got a handle too.' }] })
  })
}

// Both men want the trunk. The leader keeps the sale slip in his fist.
export const seizure = {
  portraitMargin:{ normal:1.5,warning:1.17 },
  opponents:[{ name:'The seizure man',look:'porter:seizer',max:124,acc:10,def:7,hit:2,every:[2200,2700],
    kit:{ weapon:'linen',armour:'tunic' } }],
  moves:['slash'],
  phases:[
    { at:.62,moves:['charge','slash'],say:'His partner has a strap!' },
    { at:.3,moves:['club','charge'],say:'The trunk’s clear. Finish it.' }
  ],
  lines:{ slash:'Step back from the cane.',charge:'Step aside. He’s rushing.',club:'Circle away from the strap.' },
  props:{ held(hand) {
    const g = group(hand,0,-.02,.05)
    g.rotation.z = -.2
    paper(g,.52,.38)
    const half = wax(g,-1)
    half.position.set(.12,-.1,.02)
    half.scale.setScalar(.62)
  } }
}
// The ring has gone by now. Hold the same court until he has walked off.
function parting(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const hero = person(root,'hero',-.6,1.7), man = person(root,'porter:seizer',.55,.2)
  const chest = trunk(root,.35,-1.25), left = person(root,'fuller',-.75,-1.2), right = person(root,'vendor',1.45,-1.2)
  const slip = paper(root,.5,.36)
  view.play = s => {
    const k = Math.min(1,s/1.6)
    hero.g.rotation.y = 2.7
    man.g.position.x = .55+2.2*k*k
    man.g.rotation.y = mix(-1,1.5,Math.min(1,k*3))
    man.move(ctx.still?0:s,.03,k>.25)
    man.limbs[2].rotation.x = k<.3?-1.2:-.2
    slip.position.set(.35,Math.max(.03,1.2-5*k*k),.75)
    slip.rotation.x = -1.4
    chest.wheels[0].rotation.z = 0
    for (const p of [left,right]) { p.g.rotation.y = 0; p.limbs[0].rotation.x = -2.5-.2*Math.sin(s*12) }
    view.shot(.1,1.1,.1,3.5,4.2,V(0,3.4,5.8))
  }
  return view
}
export function contest(ctx,place) {
  let goodbye
  const part = fight({ ...ctx,fight(def,setup){
    return ctx.fight(def,{ ...setup,
      after:{ seconds:1.6,lines:[{ at:0,who:'Seizure man',text:'Keep your widow. Keep the pot.' }],run(_,s) { goodbye ??= parting(ctx,place); goodbye.play(s) } },
      mount(local,params) {
        const ring = setup.mount(local,params)
        const man = local.scene.getObjectByName(def.title), root = man.parent
        // The actors roll the trunk to and fro, always one step out of reach.
        const cart = group(root,0,0,-4.35), chest = trunk(cart,0,0)
        const left = person(cart,'fuller',-1.15,.05), right = person(cart,'vendor',1.15,.05)
        left.g.rotation.y = 1.4
        right.g.rotation.y = -1.4
        for (const p of [left,right]) p.limbs[0].rotation.x = p.limbs[2].rotation.x = -1.25
        // The spectators of the shared ring make room for it.
        const crowd = root.children.filter(o=>o!==cart && o.isGroup && Math.hypot(o.position.x,o.position.z)>5.2)
        for (const o of crowd) o.position.set(o.position.x*1.5,0,o.position.z*1.08)
        let t = 0
        return { ...ring,tick(dt) {
          ring.tick(dt)
          if (local.scene.parent===null || !cart.parent) return
          t += local.still ? 0 : dt
          const x = 1.75*Math.sin(t*.45)+man.position.x*-.25
          cart.position.x = x
          for (const w of chest.wheels) w.rotation.z = -x/.24
          for (const p of [left,right]) p.move(t,.03,!local.still)
          for (const p of [left,right]) p.limbs[0].rotation.x = p.limbs[2].rotation.x = -1.25
        },dispose() { free(cart); ring.dispose() } }
      } })
  } },seizure)
  const { dispose } = part
  part.dispose = () => { dispose(); goodbye?.dispose() }
  return part
}

// The trunk lid is the table. Everything the hands work on lies on top.
function lid(root) {
  const top = group(root,0,1.02,.62)
  top.rotation.x = -.95
  box(top,0x8d5a28,0,0,-.05,1.75,1.12,.08)
  for (const x of [-.7,.7]) box(top,oak,x,0,-.003,.1,1.12,.02)
  box(root,0xb07a3c,0,.38,.5,1.6,.76,.62)
  return top
}
export function slip(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const hero = person(root,'hero',-.62,-.08)
  const actress = person(root,'livia:actress',.66,-.08)
  actress.hand = thumb(actress,true)
  const nose = wear(actress,'nose')
  const top = lid(root)
  const sheet = paper(top,1.15,.72)
  const roll = box(top,0xf6e3b4,0,0,.05,1.15,.15,.12)
  const half = wax(top,-1), crumbs = Array.from({length:5},(_,i)=>box(top,0xa31f1a,.1+i*.07,-.2-.04*(i%2),.05,.04,.035,.03))
  const cloth = box(top,0x2b2635,.38,-.42,.03,.7,.3,.03)
  return acts(ctx,'slip',view,[
    { name:'fold',pin:()=>at(top,V(0,mix(.02,.02,0),.14)),line:'Unfold the slip he dropped.',time:.7,sound:'tap',
      say:['Lucius','You were bidding against your own company?'] },
    { name:'wax',pin:()=>at(half,V(-.12,0,.06)),line:'The wax is crumbling. Slide it to her veil.',time:.7,sound:'snap',
      say:['Actress','He promised us the couch if I bid. Then he took it anyway.',2.8] },
    { name:'nose',pin:()=>at(nose,V(0,0,.62)),line:'Pull off that nose.',time:.7,sound:'snap' }
  ],{ who:'Lucius',draw(n,t) {
      const open = part(n,1), save = part(n,2), off = part(n,3)
      sheet.scale.y = mix(.12,1,open)
      sheet.position.y = mix(.25,.08,open)
      roll.position.y = mix(.25,-.32,open)
      roll.scale.y = mix(1,.35,open)
      half.visible = open>.6
      half.position.set(mix(.16,.42,save),mix(-.1,-.36,save),.06)
      half.rotation.z = -.5*save+.04*Math.sin(t*14)*(1-save)*open
      crumbs.forEach((c,i)=>{ c.visible = open>.8; c.position.y = -.2-.05*(i%2)-.12*save })
      cloth.position.y = mix(-.62,-.4,save)
      hero.g.rotation.y = .28
      actress.g.rotation.y = -.25
      for (const p of [hero,actress]) for (const j of [0,2]) { p.limbs[j].rotation.x = -.8; p.joints[j].rotation.x = -.7 }
      hero.limbs[0].rotation.x = mix(-.8,-1.5,off)
      nose.position.set(-.55*off,1.83-.18*off,.24+.45*off)
      nose.rotation.set(.25*off,-.7*off,.5*off)
      view.shot(0,1.42,.3,2.35,3.05,V(0,1.9,4.4))
    },
    ending:()=>({ seconds:5.4,lines:[{ at:0,who:'Actress',text:'Half the seal. The warrant’s under the couch.' },
      { at:2.1,who:'Lucius',text:'Where’s the couch?' },{ at:3.6,who:'Actress',text:'It’s on again in a moment.' }] })
  })
}

// Job 4. He bows, the skirt goes up, and the warrant is under one leg.
export function rehearsal(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const hero = person(root,'hero',-1.05,1.35)
  const bed = couch(root,.15,.05)
  const actor = widow(root,'fuller:actor',.75,-.85,{ lifted:1 })
  const actress = person(root,'livia:actress',-.35,-.95)
  actress.hand = thumb(actress,true)
  const warrant = paper(root,.62,.42)
  for (const x of [-1.45,1.45]) { const m = mask(root,x<0?'pale':'red'); m.position.set(x,2.15,-1.25); box(root,oak,x,1,-1.3,.08,2,.08) }
  return acts(ctx,'couch',view,[
    { name:'skirt',pin:()=>at(bed.skirt,V(.1,-.22,.05)),line:'He bows, it lifts. Catch the couch skirt.',time:.6,sound:'miss',
      say:['Actor','My husband left me that couch.'] },
    { name:'leg',pin:()=>at(bed,V(-.82,.3,.32)),line:'Something’s wedged. Lift the couch leg.',time:.7,sound:'tap',
      say:['Actress','He left you a stool. We’re short of furniture.',2.4] },
    { name:'warrant',pin:()=>at(warrant,V(0,0,.05)),line:'Pull out the warrant.',time:.7,sound:'snap' }
  ],{ draw(n,t) {
      const hold = part(n,1), up = part(n,2), out = part(n,3)
      const bow = n<1 ? (.5-.5*Math.cos(t*2))*(1-hold) : 0
      actor.body.rotation.x = .7*bow
      actor.head.rotation.x = .4*bow
      actor.veil.rotation.x = .55*bow
      actor.veil.position.z = .1*bow
      actor.g.rotation.y = -.15
      actor.limbs[0].rotation.x = actor.limbs[2].rotation.x = -.5-.8*bow
      bed.skirt.rotation.x = -1.5*Math.max(bow,hold)
      bed.rotation.z = -.16*up*(1-.6*out)
      bed.position.y = .1*up
      hero.g.position.set(mix(-1.1,-1.24,hold),0,mix(1.2,.02,hold))
      hero.g.rotation.y = mix(2.2,1.7,hold)
      hero.rig.rotation.x = .45*hold*(1-out)
      hero.limbs[0].rotation.x = -.6-.5*hold-.5*out
      hero.limbs[2].rotation.x = -.6-.7*up-.3*out
      actress.g.rotation.y = .5
      raise(actress,.5+.1*Math.sin(t*2),0,.2)
      const h = at(hero.joints[0],V(.1,-.42,.3))
      warrant.position.set(mix(-.5,h[0]+.25,out),mix(.12,h[1]+.12,out),mix(.42,Math.max(.95,h[2]),out))
      warrant.rotation.set(mix(-1.35,-.25,out),0,.12)
      warrant.scale.setScalar(mix(1,1.35,out))
      view.shot(-.1,1.05,.1,3.3,3.9,V(0,2.9,5.4))
    },
    ending:()=>({ seconds:2,lines:[{ at:0,who:'Actress',text:'The warrant. Now for the other half of that seal.' }] })
  })
}
