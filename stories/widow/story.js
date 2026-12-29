import { nearest, objects } from '../../src/city/world.js'
import { great, without } from '../../src/landmarks/great.js'
import { ink2Places } from '../../quests/ink-and-wax.js'
import { actions, skip } from './rules.js'
import { convert } from './convert.js'
import * as wages from './wages.js'
import { street } from '../switch.js'
import { script } from './street.js'

export const large = !!great.octavia
const lot = kind => {
  const o = great[kind] || objects.find(o=>o.kind===kind), yaw = o.yaw || 0
  return { ...o,yaw,c:o.c ?? Math.cos(yaw),s:o.s ?? Math.sin(yaw) }
}
const river = lot('marcellus')
const inside = (name,o,u,v,yaw=0,radius=1.5) => ({ name,...nearest(without(o,u,v)),yaw:o.yaw+yaw,radius })
const open = (name,x,z,yaw=0) => ({ name,...nearest({x,z}),yaw,radius:1.5 })
const spear = ink2Places['auction-spear']
export const places = {
  rostra:{ name:'Clerk by the Rostra',x:spear.x,z:spear.z,radius:1.5 },
  sale:large ? open('The sale ring',-12,-13) : open('The sale ring',11,-34),
  rug:large ? open('The rug seller',-131,-217) : open('The rug seller',-188,-62),
  cups:large ? open('The cup stall',-390,-222) : open('The cup stall',-347,-89),
  rows:{ ...inside('Pompey’s reserved rows',lot('theatre'),large?-44:2,0,Math.PI/2),house:['theatre',.7] },
  garden:large ? inside('Pompey’s garden',lot('theatre'),28,0) : open('Pompey’s garden',-446,-118),
  // Out in front of the gate. Inside, a column always stood in the fight.
  court:inside('Portico of Octavia',lot('octavia'),large?4:0,large?30:0),
  couch:inside('Rehearsal at Balbus',lot('balbus'),0,large?1:3),
  river:inside('River gate of Marcellus',river,0,large?36:23),
  royal:{ ...inside('The royal door',river,0,large?16.3:17),radius:2 },
  stage:inside('The stage of Marcellus',river,0,large?10.5:8,Math.PI)
}
export const story = {
  id:'widow',v:1,cuts:{},name:'The Widow Takes a Bow',
  start:{ contact:'clerk',place:'rostra',tease:'One widow buys everything. Who pays her?',line:'One widow buys everything. Find out who pays her.' },
  actors:{ clerk:{ name:'Treasury clerk',model:'scribe:treasury' } }, places, actions, skip,
  replaces:wages.replaces,wages,convert,
  ...(street.widow && { street:script }),
  world:()=>import('./world.js'), revisit:{ place:'stage',load:()=>import('./world.js') },
  files:['story','street','rules','convert','wages','world','set','cast','sale','rows','trunk','seal','farce','door','ending'].map(k=>'stories/widow/'+k+'.js')
}
