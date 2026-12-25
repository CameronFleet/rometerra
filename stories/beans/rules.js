// Pure. The order of the touches inside each step is its evidence.
export const paths = {
  press:'lift mother father gap',
  peel:'corner pull read',
  sheet:'bean hem linen',
  cart:'purse bundle reins',
  rinse:'under turn wring',
  peg:'left right first middle last',
  vow:'beans taper flame',
  wicks:'bend cast steps throw mouth fling pan',
  book:'fold ledger page',
  prints:'one two three four',
  choice:'boy'
}
export const roads = { trail:5, drips:4 }
export const fee = { key:'fee', denarii:60, xp:{Pietas:1500,Brawling:800}, papers:['chief-ledger'] }
// The old rite and its bread are paid where the walk replaces them.
export const lesser = { wicks:[{ key:'rite', xp:{Pietas:300} },{ key:'bread', items:{bread:2} }] }
const steps = [
  ['press','memorial','Press the wet cloth on the carved faces.'],
  ['peel','memorial','Peel the cloth off the stone.'],
  ['trail','tomb','Follow the black beans.'],
  ['sheet','tomb','Look under the pale sheet.'],
  ['robbers','tomb','Get the purse back.'],
  ['cart','tomb','Load the sheet on the cart.'],
  ['rinse','vats','Rinse the sheet in the vat.'],
  ['peg','vats','Hang the sheet on the line.'],
  ['drips','shrine','Follow the dripping sheet.'],
  ['vow','shrine','Take a light at the shrine.'],
  ['wicks','shrine','Light the path to the pits.'],
  ['guest','pits','Lead the Ninth Guest into the light.'],
  ['book','pits','See what is under the last fold.'],
  ['prints','shrine','Count the wet footprints.'],
  ['choice','shrine','Tell Sextus what you saw.']
]
export const at = Object.fromEntries(steps.map(([id],i)=>[id,i*10]))
export const end = at.choice
const options = { vow:['vow','road'], choice:['masks','lamp'] }
export const promised = s=>s.quests?.['st-beans']?.flags?.vow==='vow'
// Oil for the small lamp comes first, if Lucius promised it.
export const path = (id,s)=>(id==='prints' && promised(s) ? 'oil ' : '')+paths[id]
export const actions = steps.map(([id,place,text])=>{
  const pick = options[id]
  const type = pick ? 'choose' : paths[id] || roads[id] ? 'object' : 'fight'
  return { id,at:at[id],type,safe:true,goal:{place,text,verb:'Hint'},
    needs:type==='fight' ? {status:'won',dodged:true} : roads[id] ? {arrived:true} :
      (e,s)=>e.touched===true && Array.isArray(e.path) && e.path.join(' ')===path(id,s)+(pick ? ' '+e.choice : ''),
    ...(pick && {options:pick}), ...(lesser[id] && {awards:lesser[id]}), ...(id==='choice' && {awards:[fee]}) }
})
export function skip({flags={},paid=[]}) {
  const choice = flags.choice || 'lamp'
  return { at:end,choice,flags:{...flags,choice},
    awards:[...lesser.wicks,fee].filter(a=>!paid.includes(a.key)) }
}
