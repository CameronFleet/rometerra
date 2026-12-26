// Physical evidence follows the same order after a checkpoint or a drag.
export const paths = {
  fall:'helmet shield place',
  pila:'near far middle',
  altar:'palm stone clasp collar notice',
  pens:'left right bucket',
  prints:'first second third',
  swim:'steps buoy raft cloak rope',
  tonic:'cup hands notice',
  stew:'ladle bowl halter nose',
  wax:'tile left right flap',
  line:'fold',
  gate:'neck reins',
  rider:'packet',
  receipt:'slip match corner',
  lesson:'string'
}
export const options = { line:['copy','sealed'], rider:['groom','rufus'], lesson:['spear','sandals'] }
export const roads = { run:3, track:4, lead:3 }
export const fights = ['spar','scout','bassus']
export const volleys = 6
export const lessons = [
  { key:'spear', choice:'spear', xp:{Missile:500} },
  { key:'sandals', choice:'sandals', xp:{Athletics:500} }
]
// The wages of The Muster Line, A Long Road South and Letters for Formiae, one for one.
export const awards = {
  altar:[{ key:'muster', denarii:60, xp:{Brawling:1500,Missile:500,Athletics:500}, unlocks:['vow-mars'] }],
  stew:[{ key:'ask', xp:{Oratory:5} },{ key:'mount', denarii:55, xp:{Oratory:20} }],
  line:[{ key:'line', xp:{Scribing:300} }],
  lead:[{ key:'road', xp:{Oratory:150,Streetwise:150,Athletics:100} }],
  // Either lesson closes the pair, even on a replay with the other answer.
  lesson:[{ key:'fee', denarii:60, xp:{Scribing:1200,Streetwise:600,Oratory:500,Athletics:200},
    papers:['formiae-receipt','greek-copy','dolphin-page'], unlocks:['clerks'] },{ key:'lesson' },...lessons]
}
const steps = [
  ['fall','field','Take the missing man’s place.'],
  ['run','range','Run with the file.'],
  ['pila','range','Hit the straw men.'],
  ['roof','range','Shut the gaps in the roof.'],
  ['spar','range','Spar with the optio.'],
  ['altar','altar','Follow Decimus to the altar of Mars.'],
  ['pens','pens','Look for the groom in the voting pens.'],
  ['prints','path','Find the wet boot marks.'],
  ['track','bank','Follow the wet prints.'],
  ['swim','bank','Swim out to the groom.'],
  ['tonic','bank','Warm him up.'],
  ['stew','bay','Walk the groom back to the horse.'],
  ['wax','hall','Some days later: meet Numerius in Cicero’s hall.'],
  ['line','hall','Copy the hidden line, or keep it sealed.'],
  ['gate','gate','Take the bay’s reins.'],
  ['lead','tombs','Lead the bay out to the tombs.'],
  ['scout','tombs','Drive off the scout.'],
  ['rider','tombs','Choose who rides south.'],
  ['bassus','bend','Keep Bassus off the rider.'],
  ['receipt','desk','Some days later: read the returned receipt.'],
  ['lesson','desk','File the papers. Choose a lesson.']
]
export const at = id => steps.findIndex(row=>row[0]===id)*10
export const end = at('lesson')
export const actions = steps.map(([id,place,text],i)=>{
  const type = options[id] ? 'choose' : fights.includes(id) ? 'fight' : 'object'
  const needs = type==='fight' ? { status:'won' } :
    roads[id] ? { arrived:true } :
    id==='roof' ? { touched:true,volleys } :
    e=>e.touched===true && Array.isArray(e.path) &&
      e.path.join(' ')===paths[id]+(options[id] ? ' '+e.choice : '')
  return { id,at:i*10,type,safe:true,goal:{place,text,verb:'Hint'},needs,
    ...(options[id] && { options:options[id] }), ...(awards[id] && { awards:awards[id] }) }
})
export function skip({flags={},paid=[]}) {
  const line = flags.line || 'copy', rider = flags.rider || 'groom'
  const lesson = flags.lesson || (paid.includes('sandals') ? 'sandals' : 'spear')
  const closed = ['lesson','spear','sandals'].some(k=>paid.includes(k))
  const owed = Object.values(awards).flat().filter(a=>!paid.includes(a.key) &&
    (a.key==='lesson' || !a.choice || a.choice===lesson) && !(closed && (a.key==='lesson' || a.choice)))
  return { at:end,choice:lesson,flags:{...flags,line,rider,lesson},awards:owed }
}
