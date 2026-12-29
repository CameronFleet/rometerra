import { bathOrigin, nearest, objects } from '../../src/city/world.js'
import { great, without } from '../../src/landmarks/great.js'
import { TRIGON, RING, POOL } from '../../tools/street/plan/caracalla.js'
import { actions, skip } from './rules.js'
import { convert } from './convert.js'
import * as wages from './wages.js'
import { street } from '../switch.js'
import { script } from './street.js'

const lot = objects.find(o=>o.kind==='caracalla')
export const large = !!great.caracalla
export const house = great.caracalla || {...lot,c:Math.cos(lot.yaw),s:Math.sin(lot.yaw)}
// Map one uses thermae.draw at 155/154 horizontal scale. Its open-air
// pool runs from -72.5 to -43.175, with the two palaestrae to the south.
export const water = large ? {x:POOL.x1,z:-55,y:POOL.y} : {x:155*.515/2,z:-52,y:.79}
const small = (name,z)=>({name,x:bathOrigin.x,z:bathOrigin.z+z,radius:.15})
const hall = (name,u,v)=>({name,...nearest(without(house,u,v)),radius:.15})
export const places = {
  door:small('Syrus at the Balneum',9),
  pegs:small('Changing room',0), cold:small('Cold plunge',-7),
  warm:small('Warm room',-14), hot:small('Hot room',-21),
  street:{...small('Outside the Balneum',large?11:13),x:bathOrigin.x+(large?14:-1)},
  ball:large ? hall('Ball court',TRIGON.x,TRIGON.z+6) : hall('Ball court',44,53),
  near:hall('Pool steps',water.x+1.8,water.z), far:hall('Runner’s hook',-water.x-1.8,water.z),
  yard:large ? hall('Wrestlers’ yard',RING.x-3,RING.z-8) : hall('Wrestlers’ yard',-44,53)
}
export const story = {
  id:'baths',v:1,
  // Go cuts these two across town. The road stays there for anyone who would rather walk.
  cuts:{ trail:'Wet red towels, all the way to Caracalla’s baths', home:'Back across town with the coin jar' },name:'The Double Toll',
  start:{contact:'syrus',place:'door',tease:'Lost his tunic twice, paid for it three times.',line:'Lost my tunic twice. Paid for it three times.'},
  actors:{syrus:{name:'Syrus',model:'fuller:syrus'}}, places, actions, skip,
  replaces:wages.replaces,wages,convert,
  ...(street.baths && { street:script }),
  world:()=>import('./world.js'), revisit:{place:'pegs',load:()=>import('./world.js')},
  files:['story','street','rules','convert','wages','world','linen','games','fights','ending'].map(k=>'stories/baths/'+k+'.js')
}
