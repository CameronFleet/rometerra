import { nearest,objects } from '../../src/city/world.js'
import { great,without } from '../../src/landmarks/great.js'
import { actions,skip } from './rules.js'
import { convert } from './convert.js'
import * as wages from './wages.js'
import { street } from '../switch.js'
import { script } from './street.js'

export const large = !!great.circus
const lot = kind => {
  const o = great[kind] || objects.find(o=>o.kind===kind), yaw = o.yaw || 0
  return { ...o,yaw,c:o.c ?? Math.cos(yaw),s:o.s ?? Math.sin(yaw) }
}
export const circus = lot('circus')
const market = lot('southmarket'), k = large ? 1 : .8
const spot = (name,o,u,v,yaw = 0,radius = 1.5) => ({ name,...nearest(without(o,u,v)),yaw:o.yaw+yaw,radius })
export const places = {
  altar:spot('Great Altar of Hercules',lot('maxima'),.75,large ? 6 : 5.5),
  bull:large ? spot('The bronze bull',market,-3.6,9.6) : spot('The bronze bull',market,-4,13),
  // Open ground before the market, with the bronze bull looking on.
  pen:large ? spot('The bull pen',market,5,16) : spot('The bull pen',market,0,19),
  // The vaulted walk under the seats runs straight to the stables.
  arcade:spot('Under the seats',circus,-140*k,large ? -35.6 : -38,-Math.PI/2),
  stable:spot('The Circus stables',circus,-188*k,large ? 3 : 0,Math.PI/2),
  // Beside the turning post nearest the gates. +z runs towards the bend.
  post:spot('The turning post',circus,-80*k,large ? -14 : -40,-Math.PI/2)
}
// The post itself, where the practice runs. Its +z is the way there.
const turn = without(circus,large ? -73.5 : -60,0)
export const bend = { x:turn.x,z:turn.z,yaw:circus.yaw-Math.PI/2,floor:places.post }
export const story = {
  id:'hands',v:1,cuts:{},name:'Both Hands',
  start:{ contact:'celsa',place:'altar',tease:'Her horse likes bulls. He’s gone to see one.',line:'My horse has gone to see a bull. Bring a hand. Bring both.' },
  actors:{ celsa:{ name:'Celsa',label:'Celsa of the stables',model:'livia:celsa' } },places,actions,skip,
  replaces:wages.replaces,wages,convert,
  ...(street.hands && { street: script }),
  world:()=>import('./world.js'),revisit:{ place:'stable',load:()=>import('./world.js') },
  files:['story','street','rules','convert','wages','world','set','cast','beasts','horse','bull','pen','bend','scenes','crowd','laps','ending'].map(f=>'stories/hands/'+f+'.js')
}
