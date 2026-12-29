// Invented. No registration in the live slots.
import { venues, nearest } from '../../../../src/city/world.js'
import { wages } from '../../../../stories/parts/wages.js'

const pay = wages('potter',[{ quest:'old-potter', step:'final', key:'pots' }])
const { x,door:z } = venues.baths
const places = {
  stall:nearest({x:x-12,z:z+10}),
  street:nearest({x,z:z+6}),
  entrance:{x,z,radius:2}
}
const steps = [
  ['seal','object','stall','Lift the two seals.',{ touched:true }],
  ['carry','object','street','Follow the runner through the brass rings.',{ found:2, carried:true }],
  ['pots','fight','street','Keep the jar from the potter.'],
  ['enter','object','entrance','Open the bath doors.',{ through:true }]
]
export const story = {
  id:'potter', v:1, name:'The borrowed jar',
  start:{ contact:'potter', place:'stall' }, actors:{potter:{name:'Potter',model:'porter'}}, places,
  replaces:pay.replaces, convert:pay.convert, wages:pay,
  actions:steps.map(([id,type,place,text,needs],i)=>({
    id,type,at:i*10,goal:{place,text,verb:'Hint'},safe:true,needs,
    ...(id==='enter' ? { award:{ key:'pots',denarii:5 } } : {})
  })),
  world:()=>import('./world.js'), files:['stories/potter/story.js']
}
