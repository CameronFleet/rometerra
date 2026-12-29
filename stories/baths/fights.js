import { fight } from '../parts/fight.js'
import { box, group, shape } from '../parts/props.js'
import { CylinderGeometry } from 'three'
import { MEAL } from '../../src/activities/bathe.js'
import { fighter } from '../../src/arena/brawl.js'

export function towel(hand) {
  const roll = group(hand)
  roll.rotation.z = -.55
  for (let i=0;i<7;i++) {
    const strip = box(roll,i===1||i===5?0xffd781:0xbb2319,0,.21-i*.105,0,.19,.12,.12)
    strip.rotation.y = i*.34
  }
  return roll
}

function rival(name,look,max,def) {
  return { name,look,max,def,hit:2,acc:10,every:[2200,2700],kit:{weapon:'linen',armour:'tunic'} }
}
const lines = {
  slash:'Wet towel! Step back.', charge:'Step across his rush.',
  club:'Circle his towel hand.', grab:'Step out of his reach.', smash:'Leave the circle.'
}
export const collector = {
  portraitMargin:{normal:1.55,warning:1.17},
  opponents:[rival('The collector','runner:collector',119,7)], moves:['slash'],lines,
  phases:[{at:.55,moves:['charge','slash'],say:'Watch his shoulder.'}],
  props:{held(hand){
    towel(hand)
    box(hand,0xffdf92,.13,.08,.02,.32,.38,.06).rotation.z = -.22
    for (const y of [0,.08,.16]) box(hand,0x771728,.16,y,.056,.19,.026,.012)
  }}
}
export const plug = {
  portraitMargin:{normal:1.83,warning:1.17},
  opponents:[rival('The Bath Plug','fuller:plug',166,15)], moves:['charge','club'],lines,
  phases:[
    {at:.58,moves:['grab','club'],say:'Mind his grip.'},
    {at:.32,moves:['smash','charge'],say:'Watch where he lands.'}
  ],
  props:{held(hand){
    towel(hand)
    shape(hand,new CylinderGeometry(.13,.16,.25,10),0x733820,-.09,-.16,.06)
    for (const y of [-.08,-.04,0])
      shape(hand,new CylinderGeometry(.113,.113,.036,12),0xffc451,-.09,y,.06)
  }}
}

// The host owns the fight and retry. Lend empty hands to the regular
// fighter for this ring only. The pool's rest lasts through a phase retry.
export function contest(ctx,boss) {
  const s = boss ? {...ctx.s,meal:Math.max(ctx.s.meal,MEAL),
    kit:{...ctx.s.kit,weapon:'linen',armour:'tunic'}} : ctx.s
  const spec=boss?plug:collector
  return fight({...ctx,fight(def,options){
    return ctx.fight(def,{...options,mount(local,params){
      const ring = options.mount({...local,s},{...params,create:settings=>params.create({...settings,hero:fighter(s)})})
      const man=local.scene.getObjectByName(def.title)
      let started=false
      if (boss) {
        man.scale.set(1.65,1.15,1.08)
        const belt=group(man,0,.95,0)
        shape(belt,new CylinderGeometry(.345,.36,.16,12),0xbb2219,0,0,0)
        box(belt,0xffca58,0,0,.36,.1,.12,.03)
      }
      local.prompt('Hint',null,{who:def.title,text:boss?'Tap the wrestler to begin.':'Tap the collector to begin.'})
      return {...ring,tap(hit){
        ring.tap(hit)
        if (ring.q.you.fight>=0) started=true
      },tick(dt){
        if (started) ring.tick(dt)
      }}
    }})
  }},spec)
}
