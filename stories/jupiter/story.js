import { nearest, sites } from '../../src/city/world.js'
import { MAP, city } from '../../src/map/extent.js'
import { lay } from '../../src/city/city-turn.js'
import { moved } from '../../src/map/places-2.js'
import { actions, skip } from './rules.js'
import { convert } from './convert.js'
import * as wages from './wages.js'
import { street } from '../switch.js'
import { script } from './street.js'

export const large = MAP.version===2
// The Hearth's own places (quests/hearth.js), without loading its quests.
const hearth = (id,x,z)=>({ ...lay({ x,z }),...moved('place:'+id) })
const coops = hearth('coops',-124,-59), grille = hearth('vestals-house',52,44), camenae = hearth('camenae-spring',170,470), healer = hearth('apollo-medicus',-211,4)
// Level open ground within a few steps of the old spot, one offset for each map.
const near = (name,o,one,two,yaw=0,radius=1.5)=>{ const [x,z] = large ? two : one; return { name,...nearest({ x:o.x+x,z:o.z+z }),yaw,radius } }
// A strip Lucius walks from end to end. All of it counts as the place.
const strip = (name,o,one,two)=>{ const [x,z,k] = large ? two : one; return near(name,o,[x,z],[x,z],k*Math.PI/8,12) }
export const places = {
  // He calls from a few steps off. Under the feeder there is a scene to play.
  keeper:near('Cursor at the sacred coops',coops,[2,4],[0,4]),
  coops:near('The sacred coops',coops,[-6,6],[-6,8],.3),
  yard:strip('The mint’s yard by Juno Moneta',coops,[-12,9,14],[0,9,4]),
  stall:near('Cominia’s barley stall',{ x:city(-87),z:city(-37) },[9,-6],[5,5],.4),
  grille:near('The Vestals’ grille',grille,[0,-2],[-1,-3]), // (a metre on from the city's own planting, which closes 37,67)
  spring:near('Spring of the Camenae',camenae,[0,0],[0,-1]),
  arch:strip('First girl on the road',camenae,[-7,-7,2],[-7,9,3]),
  foot:strip('Second girl, below the Palatine',{ x:0,z:0 },[98,243,15],[134,300,1]),
  lip:strip('The way to the grille',grille,[-6,-1,12],[-5,-4,12]),
  mill:near('The mill by the oven',sites.oven,[8,-2],[10,-13],0),
  oven:near('Livia’s oven',sites.oven,[-6,2],[-6,-3],0),
  apollo:near('Temple of Apollo Medicus',healer,[0,0],[-2,4],0)
}
export const story = {
  id:'jupiter',v:1,name:'A Mouthful for Jupiter',
  cuts:{ tag:'Across the Forum, tag in hand.',dip:'Down the Via Appia, with a jar that won’t stand.',
    foot:'From hand to hand, as far as the Palatine.',lip:'From hand to hand again. The last stretch is yours.',
    proof:'Under your arm: barley, wax and a pinch of spelt.' },
  start:{ contact:'cursor',place:'keeper',tease:'The sacred hens won’t eat. Who fed them?',line:'The sacred hens won’t eat. Somebody fed them first.' },
  actors:{ cursor:{ name:'Cursor',model:'porter:cursor',label:'Cursor, keeper of the hens' } }, places, actions, skip,
  replaces:wages.replaces,wages,convert,
  world:()=>import('./world.js'), revisit:{ place:'coops',load:()=>import('./world.js') },
  ...(street.jupiter && { street:script }),
  files:['story','street','rules','convert','wages','world','hen','jar','work','spots','props','set','lane','yard','carry','coops','stall','water','bake','temple','ending'].map(k=>'stories/jupiter/'+k+'.js')
}
