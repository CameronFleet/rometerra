import { nearest } from '../../src/city/world.js'
import { decks } from '../../src/map/geography.js'
import { great } from '../../src/landmarks/great.js'
import { actions, skip } from './rules.js'
import { convert } from './convert.js'
import * as wages from './wages.js'
import { street } from '../switch.js'
import { script } from './onstreet.js'

export const large = !!great.southmarket
const open = (name,one,two,yaw=0,radius=1.5) => {
  const [x,z] = large ? two : one
  return { name,...nearest({ x,z }),yaw,radius }
}
// The Fabrician bridge. The cart runs down the middle of its deck, from the island to the city.
const deck = decks[3], island = [deck.x-deck.dx*(deck.length/2+10),deck.z-deck.dz*(deck.length/2+10)].map(Math.round)
// Every scene has level ground for at least seven metres round and nothing of the city in front of it
// at any size (tests/story-feud-scenery.test.js).
export const places = {
  // She waits a few steps away. The scenes need the paving, and only one Flavia.
  flavia:open('Flavia at the Comitium',[8,-17],[-31,-6]),
  rostra:open('Before the Rostra',[6,-30],[-22,-18]),
  house:open('The shut house on the Quirinal',[20,-248],[9,-288]),
  street:open('The Sacred Way',[56,-2],[83,26]),
  gate:open('Porta Fontinalis',[-80,-127],[-97,-170]),
  island:open('The island end of the bridge',island,island),
  bridge:{ name:'The Fabrician bridge',...nearest({ x:Math.round(deck.x),z:Math.round(deck.z) }),yaw:Math.atan2(-deck.dx,-deck.dz),radius:1.5 },
  sheds:open('The ship sheds',[-645,-165],[-806,-206]),
  stair:open('The Aventine stair',[-126,521],[-193,528]),
  market:open('The River Cattle Market',[-114,230],[-162,256])
}
export const story = {
  id:'feud',v:1,name:'The Feud',
  cuts:{
    shutter:'Up the Quirinal, where her laundress lives',
    wheel:'Down to the Sacred Way, after the runner',
    book:'To the Porta Fontinalis, with the boy',
    line:'To the river, where the families wait',
    chock:'Down the river to the ship sheds',
    axle:'Up the Aventine with a wheel on his shoulder',
    crowd:'To the River Cattle Market'
  },
  // (In the street the crier starts it: Flavia is the city's own there, at her stall.)
  start:{ contact:street.feud ? 'crier' : 'flavia',place:'flavia',tease:'Two gangs want paying. Same sandals.',line:'Red charges me to keep Indigo away. Indigo charges me to keep Red away.' },
  actors:{ flavia:{ name:'Flavia',label:'Flavia at the Comitium',model:'flavia' },crier:{ name:'Crier',look:'scribe:crier' } }, places, actions, skip,
  replaces:wages.replaces,wages,convert,purse:wages.purse,
  world:()=>import('./world.js'), revisit:{ place:'market',load:()=>import('./world.js') },
  ...(street.feud && { street:script }),
  files:['story','onstreet','rules','convert','wages','world','set','cast','creak','haul','comitium','street','gate','river','market','fights','bouts','ending'].map(k=>'stories/feud/'+k+'.js')
}
