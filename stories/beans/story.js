import { arena } from '../../src/arena/lemures-data.js'
import { lay } from '../../src/city/city-turn.js'
import { moved } from '../../src/map/places-2.js'
import { nearest, objects } from '../../src/city/world.js'
import { actions, skip } from './rules.js'
import { convert } from './convert.js'
import * as wages from './wages.js'
import { street } from '../switch.js'
import { script } from './street.js'

const lot = kind=>objects.find(o=>o.kind===kind)
// The Hearth's own three places (quests/hearth.js), without loading its quests.
const hearth = (id,x,z)=>({...lay({x,z}),...moved('place:'+id)})
const by = (name,o,x,z,radius=.4)=>({name,...nearest({x:o.x+x,z:o.z+z}),radius})
const family = lot('eastportraits'), cypress = lot('easttumulus')
export const places = {
  road:by('Minucius at the Family Memorial',family,5,10,1.5),
  memorial:by('Roadside Family Memorial',family,-1,9),
  // Off the lane of stalls and out from under the trees: eleven metres free on
  // both maps, so no stall, however large, comes between the lens and the purse.
  tomb:by('Twin Cypress Tomb',cypress,-12,24),
  vats:by('Fuller’s vats',hearth('fuller-house',593,-232),3,2),
  shrine:by('Shrine at the pits',hearth('pits-shrine',628,-218),-4,0),
  pits:by('The Puticuli',arena,0,0)
}
export const story = {
  id:'beans',v:1,cuts:{ rinse:'You take the reins. The vats are across town.' },name:'Nine Black Beans',
  start:{contact:'minucius',place:'road',tease:'Wash the stone. By morning, another name.',line:'I’ve washed it three times. Every night, another name.'},
  actors:{minucius:{name:'Minucius',model:'fuller:minucius'}}, places, actions, skip,
  replaces:wages.replaces,wages,convert,
  world:()=>import('./world.js'), revisit:{place:'shrine',load:()=>import('./world.js')},
  ...(street.beans && {street:script}),
  files:['story','street','rules','convert','wages','world','set','linen','day','night','light','fights','ending'].map(k=>'stories/beans/'+k+'.js')
}
