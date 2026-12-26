// Physical evidence follows the same order after a checkpoint or a drag.
export const paths = {
  fold:'tie edge stroke',
  copy:'pen line cord',
  door:'bar leaf step',
  offer:'bond',
  sandals:'feet curtain tie',
  cushion:'bulge tug pile',
  letter:'seal fold',
  bench:'bench promise bowl',
  lift:'grip pole',
  receipt:'contract stroke seal',
  lesson:'purse'
}
// Who comes into the garden, in this order, and which doorways are right for him.
// eyes: where he looks, the same doorway he may have. Calca looks from one to the other.
// The words are in court.js.
export const guests = {
  first:[{ id:'rex',eyes:'quiet',want:['quiet'] },{ id:'phyllis',eyes:'kitchen',want:['kitchen'] }],
  knot:[{ id:'varus',eyes:'hall',want:['hall'] },{ id:'calca',eyes:['dining','hall'],want:['dining','hall'] },{ id:'nepos',eyes:'quiet',want:['quiet'] }],
  bills:[{ id:'vinnius',eyes:'dining',want:['dining'] },{ id:'eros',eyes:'kitchen',want:['kitchen'] }],
  rexes:[{ id:'pamphilus',eyes:'hall',want:['hall'] },{ id:'spurius',eyes:'dining',want:['hall','dining'] }]
}
export const doorways = ['dining','quiet','hall','kitchen']
// The guest whose doorway is a decision, and what the save calls it.
export const deciding = { knot:'calca',rexes:'spurius' }
export const options = { knot:['dining','hall'],offer:['private','table'],rexes:['out','seat'],letter:['aloud','private'],lesson:['oratory','scribing'] }
export const roads = { carry:3 }
export const fights = ['poles','brothers']
export const answer = (id,door)=>id==='rexes' ? (door==='hall' ? 'out' : 'seat') : door
export const placed = (id,list)=>Array.isArray(list) && list.length===guests[id].length &&
  guests[id].every((g,i)=>g.want.includes(String(list[i]).split(':')[1]) && String(list[i]).split(':')[0]===g.id)
export const lessons = [
  { key:'oratory',choice:'oratory',xp:{ Oratory:500 } },
  { key:'scribing',choice:'scribing',xp:{ Scribing:500 } }
]
// The wages of The Morning Call and The Bearers' Strike, one for one.
export const awards = {
  copy:[{ key:'copy',xp:{ Scribing:50 } },{ key:'change',asses:8 }],
  rexes:[{ key:'sort',xp:{ Streetwise:100 } }],
  bench:[{ key:'fee',denarii:20,xp:{ Scribing:400,Oratory:100 },papers:['letter','rent-receipt'] },
    { key:'deal',xp:{ Oratory:300,Streetwise:100 } }],
  receipt:[{ key:'wage',denarii:60,xp:{ Oratory:1500,Streetwise:1000 },papers:['bearers-contract'],unlocks:['litters'] }],
  // Either lesson closes the pair, even on a replay with the other answer.
  lesson:[{ key:'lesson' },...lessons]
}
const steps = [
  ['fold','desk','Open the bond on Eros’s desk.'],
  ['copy','desk','Put the promise back in the copy.'],
  ['door','front','Open Clodia’s front door.'],
  ['first','court','Read where they look. Tap that doorway.'],
  ['knot','court','Place the three from the hall.'],
  ['offer','curtain','Hear what Nepos wants.'],
  ['sandals','curtain','Whose feet are those?'],
  ['bills','court','Place the two with the bills.'],
  ['rexes','court','Two men, one invitation.'],
  ['cushion','court','Get the cushion back.'],
  ['letter','table','Take Vettia’s letter to the bearers.'],
  ['bench','table','Bring the bearers to the table.'],
  ['lift','lane','Take your end of the litter.'],
  ['carry','slope','Carry the litter down the slope.'],
  ['poles','slope','Clear the slope.'],
  ['brothers','rank','Face the Red Brothers.'],
  ['receipt','table','Bring Vettia the contract.'],
  ['lesson','table','Choose a lesson.']
]
export const at = id => steps.findIndex(row=>row[0]===id)*10
export const end = at('lesson')
export const actions = steps.map(([id,place,text],i)=>{
  const type = options[id] ? 'choose' : fights.includes(id) ? 'fight' : 'object'
  const needs = type==='fight' ? { status:'won' } :
    roads[id] ? { arrived:true } :
    guests[id] ? e=>e.touched===true && placed(id,e.path) &&
      (!options[id] || answer(id,e.path[guests[id].findIndex(g=>g.id===deciding[id])].split(':')[1])===e.choice) :
    e=>e.touched===true && Array.isArray(e.path) &&
      e.path.join(' ')===paths[id]+(options[id] ? ' '+e.choice : '')
  return { id,at:i*10,type,safe:true,goal:{ place,text,verb:'Hint' },needs,
    ...(options[id] && { options:options[id] }),...(awards[id] && { awards:awards[id] }) }
})
export function skip({ flags={},paid=[] }) {
  const lesson = flags.lesson || (paid.includes('scribing') ? 'scribing' : 'oratory')
  const closed = ['lesson','oratory','scribing'].some(k=>paid.includes(k))
  const owed = Object.values(awards).flat().filter(a=>!paid.includes(a.key) &&
    (a.key==='lesson' || !a.choice || a.choice===lesson) && !(closed && (a.key==='lesson' || a.choice)))
  return { at:end,choice:lesson,flags:{ knot:'dining',offer:'private',rexes:'out',letter:'aloud',...flags,lesson },awards:owed }
}
