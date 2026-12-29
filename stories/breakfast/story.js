import { nearest } from '../../src/city/world.js'
import { actions, skip } from './rules.js'
import { convert } from './convert.js'
import { large, lot, stop, world } from './house.js'
import * as wages from './wages.js'
import { street } from '../switch.js'
import { script } from './street.js'

const spot = (name,p,yaw=0,radius=1.5) => ({ name,...nearest(p),yaw,radius })
// yaw: the side the picture is taken from.
const inside = (name,u,v,turn=0,radius=1.5) => spot(name,world(u,v),lot.yaw+turn,radius)
const open = (name,one,two,yaw=0) => { const [x,z] = large ? two : one; return spot(name,{ x,z },yaw) }
export { large }
export const places = {
  eros:open('Eros, at Aquila’s house',[-55,-121],[-76,-176]),
  // The desk stands a few steps from where he speaks to you, so that nobody is in the way of
  // the lens. The scene begins at once, straight from the talk.
  desk:{ ...open('Eros’s desk',[-51,-115],[-70,-173],large ? Math.atan2(-6,-3) : Math.atan2(-4,-6)),radius:7 },
  front:large ? inside('Clodia’s front door',0,16.3,Math.PI) : inside('Clodia’s front door',0,1.9,Math.PI),
  court:inside('Clodia’s garden',...stop),
  curtain:large ? inside('The quiet room',-8.2,3.3,Math.PI) : inside('The quiet room',-4.2,.5,Math.PI-.81),
  table:large ? inside('The garden table',-10.6,-1.5) : open('The garden table',[-6,91]),
  lane:large ? inside('Clodia’s lane',2,22.4) : open('Clodia’s lane',[18,110]),
  slope:open('The Palatine slope',[48,86],[131,184]),
  rank:open('The yard by the litters',[24,113],[86,154])
}
export const story = {
  id:'breakfast',v:1,name:'A Place at Breakfast',
  // Go cuts these across the hill. Named walks from 40 m on, the others stay walks.
  cutOver:40,
  cuts:{
    door:'Up the Palatine, to a house with nine callers',
    brothers:'Down to the yard by the litters',
    receipt:'Back up the hill, with a signed contract'
  },
  start:{ contact:'eros',place:'eros',tease:'Nine guests. Nobody has fed the porters.',line:'I’ve copied every word I could see. Come and look at the last line.' },
  actors:{ eros:{ name:'Eros',label:'Eros, copying at Aquila’s',model:'knot:eros' } }, places, actions, skip,
  replaces:wages.replaces,wages,convert,
  ...(street.breakfast && { street: script }),
  world:()=>import('./world.js'), revisit:{ place:'rank',load:()=>import('./world.js') },
  files:['story','street','rules','convert','wages','world','house','flow','set','cast','desk','porch','court','garden','litter','bouts','fights','ending'].map(k=>'stories/breakfast/'+k+'.js')
}
