import { connected } from '../../src/city/streets.js'

// Physical evidence follows the same order after a checkpoint or a drag.
export const paths = {
  spear:'shadow couch bow thumb',
  rug:'fringe hand thread',
  cups:'toast thumb mask',
  climb:'first second third fourth',
  seat:'cushion veils brow',
  fork:'other hers gauze',
  trunk:'wheel pot strap',
  slip:'fold wax nose',
  couch:'skirt leg warrant',
  veil:'lift dolphin veil',
  bid:'gap hand first second own couch',
  part:'list',
  sign:'pen name stamp',
  lesson:'purse'
}
export const options = { part:['rope','script'], lesson:['speech','slip'] }
export const roads = { follow:4, nose:4, seats:3, avenue:2, wheels:8, clapping:2, wax:3 }
export const lessons = [
  { key:'speech', choice:'speech', xp:{Oratory:500} },
  { key:'slip', choice:'slip', xp:{Streetwise:500} }
]
// The same wages the Auction of the Absent paid, step by step.
const awards = {
  spear:[{ key:'spot', xp:{Streetwise:600,Oratory:300} }],
  veil:[{ key:'initials', xp:{Scribing:400} }],
  sign:[{ key:'fee', denarii:150, xp:{Scribing:3000,Streetwise:2000,Oratory:1000},
    papers:['company-receipt'], unlocks:['auctions'] }],
  // Either lesson closes the pair, even on a replay with the other answer.
  lesson:[{ key:'lesson' },...lessons]
}
const steps = [
  ['spear','sale','Step into the spear’s shadow.'],
  ['follow','rug','Follow the bandaged thumb.'],
  ['rug','rug','Lift the rug she hid behind.'],
  ['nose','cups','Follow the bandage. Forget the face.'],
  ['cups','cups','Raise a cup. Watch their hands.'],
  ['seats','rows','Follow her to Pompey’s theatre.'],
  ['climb','rows','Climb where the usher points.'],
  ['seat','rows','Sit in the empty place.'],
  ['avenue','garden','Follow her into the garden.'],
  ['fork','garden','Ask to see their hands.'],
  ['wheels','court','Follow the wheels to the portico.'],
  ['trunk','court','Stop the rolling trunk.'],
  ['court','court','Keep the men off the trunk.'],
  ['slip','court','Unfold the sale slip.'],
  ['clapping','couch','Follow the applause.'],
  ['couch','couch','Get the warrant from the couch.'],
  ['wax','river','Take the wax to the river gate.'],
  ['seal','river','Join all 42 pieces of the seal.'],
  ['veil','river','Lift the joined wax.'],
  ['door','royal','Enter through the royal door.'],
  ['bid','stage','Stand where Calca can see you.'],
  ['part','stage','Give Calca his part.'],
  ['sign','stage','Sign the company receipt.'],
  ['lesson','stage','Choose your lesson.']
]
const digits = /^[1-9a-f]{42}$/
export const tiles = text => [...text].map(c=>parseInt(c,16))
export const whole = text => typeof text === 'string' && digits.test(text) && connected({ at:20,tiles:tiles(text) }).size === 42
export const at = id => steps.findIndex(row=>row[0]===id)*10
export const end = at('lesson')
export const actions = steps.map(([id,place,text],i)=>{
  const type = options[id] ? 'choose' : id==='court' ? 'fight' : 'object'
  const needs = type==='fight' ? { status:'won' } :
    roads[id] ? { arrived:true } :
    id==='door' ? { through:true } :
    id==='seal' ? e=>e.touched===true && whole(e.tiles) :
    e=>e.touched===true && Array.isArray(e.path) &&
      e.path.join(' ')===paths[id]+(options[id] ? ' '+e.choice : '')
  return { id,at:i*10,type,safe:true,goal:{place,text,verb:'Hint'},needs,
    ...(options[id] && { options:options[id] }), ...(awards[id] && { awards:awards[id] }) }
})
export function skip({flags={},paid=[]}) {
  const part = flags.part || 'rope'
  const lesson = flags.lesson || (paid.includes('slip') ? 'slip' : 'speech')
  const closed = ['lesson','speech','slip'].some(k=>paid.includes(k))
  const owed = Object.values(awards).flat().filter(a=>!paid.includes(a.key) &&
    (a.key==='lesson' || !a.choice || a.choice===lesson) && !(closed && (a.key==='lesson' || a.choice)))
  return { at:end,choice:lesson,flags:{...flags,part,lesson},awards:owed }
}
