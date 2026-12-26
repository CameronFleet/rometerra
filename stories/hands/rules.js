// Physical evidence follows the same order after a checkpoint or a drag.
export const paths = {
  bridle:'strap pull bucket',
  pad:'cloak latch palm',
  bolt:'wreath gate bolt',
  harness:'strap buckle eggs',
  reins:'step first second',
  colours:'tray',
  hand:'open'
}
export const roads = { trail:2,lead:3 }
export const options = { laps:['first','placed','last','walked'],colours:['white','red','blue','green'],hand:['gentle','hard'] }
// One wage for the whole appearance, also after a walk back on foot.
export const fee = { key:'fee',denarii:30,xp:{Athletics:400} }
const steps = [
  ['bridle','altar','Lift the loose bridle.'],
  ['trail','bull','Follow the harness to the bronze bull.'],
  ['thieves','bull','Get the harness back.'],
  ['pad','pen','Open the pen. Empty hands.'],
  ['thunder','pen','Draw the bull away from Tonsor.'],
  ['bolt','pen','Shut the inner gate.'],
  ['lead','arcade','Lead Tonsor to the Circus.'],
  ['crowd','arcade','Walk Tonsor under the seats.'],
  ['harness','stable','Fasten the breast strap.'],
  ['reins','stable','Climb up beside Sura.'],
  ['bend','post','Practise one bend.'],
  ['laps','stable','Drive two laps in White.'],
  ['colours','stable','Choose your colours.'],
  ['hand','stable','Hold out your hand to Tonsor.']
]
export const at = id => steps.findIndex(row=>row[0]===id)*10
export const end = at('hand')
const fights = ['thieves','thunder'], drives = { crowd:'arrived',bend:'turned' }
export const actions = steps.map(([id,place,text])=>{
  const type = fights.includes(id) ? 'fight' : options[id] ? 'choose' : 'object'
  const needs = type==='fight' ? { status:'won' } :
    roads[id] ? { arrived:true } :
    drives[id] ? { [drives[id]]:true } :
    id==='laps' ? e=>e.home===(e.choice!=='walked') :
    e=>e.touched===true && Array.isArray(e.path) &&
      e.path.join(' ')===paths[id]+(options[id] ? ' '+e.choice : '')
  return { id,at:at(id),type,safe:true,goal:{ place,text,verb:'Hint' },needs,
    ...(options[id] && { options:options[id] }),...(id==='hand' && { award:fee }) }
})
export function skip({ flags = {},paid = [] }) {
  const done = { laps:'placed',colours:'white',hand:'gentle',...flags }
  return { at:end,choice:done.hand,flags:done,awards:paid.includes('fee') ? [] : [fee] }
}
