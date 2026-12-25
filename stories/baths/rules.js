// Physical evidence follows the same order after a checkpoint or a drag.
export const paths = {
  pegs:'cross cuff key',
  chest:'bow lock lid cloth',
  heat:'edge coals wax',
  steam:'curl corner red blue',
  join:'left right tear knot',
  ball:'gap catch seam throw',
  swim:'steps ripple wake rope lip',
  hem:'hook thread coins',
  list:'money tally'
}
export const roads = { chase:3, trail:32, pool:5, yard:5, home:32 }
const walks = { trail:'Wet red towels, all the way to Caracalla’s baths', home:'Back across town with the coin jar' }
export const fees = [
  { key:'warn', choice:'warn', items:{tonic:2}, xp:{Oratory:24} },
  { key:'sell', choice:'sell', denarii:20, xp:{Streetwise:16} }
]
// Both endings close the same old hand-in, even on a replay with the other answer.
export const awards = [{key:'toll'},...fees]
const steps = [
  ['pegs','pegs','Find the green cross on the pegs.'],
  ['chest','cold','Try the key by the cold plunge.'],
  ['heat','warm','Warm the wax over the coals.'],
  ['steam','hot','Open the curl in the steam.'],
  ['chase','street','Follow the red towel outside.'],
  ['collector','street','Take back the torn list.'],
  ['join','street','Fit the torn edges together.'],
  ['trail','ball','Follow the red towels to Caracalla.'],
  ['ball','ball','Step into the path of the ball.'],
  ['pool','near','Follow the red thread to the pool.'],
  ['swim','near','Swim across to the red towel.'],
  ['hem','far','Lift the tunic by the pool.'],
  ['yard','yard','Lead him back to the dry yard.'],
  ['plug','yard','Wrestle the Bath Plug.'],
  ['home','pegs','Carry the coins back to Syrus.'],
  ['list','pegs','Give back the coins. Choose who gets the list.']
]
export const end = (steps.length-1)*10
export const actions = steps.map(([id,place,text],i)=>{
  const type = id==='list' ? 'choose' : paths[id] || roads[id] ? 'object' : 'fight'
  const needs = type==='fight' ? {status:'won',dodged:true} :
    roads[id] ? {arrived:true,carried:id==='home'} :
    e=>e.touched===true && Array.isArray(e.path) &&
      e.path.join(' ')===paths[id]+(id==='list' ? ' '+e.choice : '')
  return {id,at:i*10,type,safe:true,goal:{place,text,verb:'Hint'},needs,
    // Go cuts these two across town. The road stays there for anyone who would rather walk.
    ...(walks[id] && {walk:walks[id]}),
    ...(id==='list' && {options:['warn','sell'],awards})}
})
export function skip({flags={},paid=[]}) {
  const choice = flags.list || (paid.includes('sell') ? 'sell':'warn')
  return {at:end,choice,flags:{...flags,list:choice},
    awards:paid.some(k=>['toll','sell','warn'].includes(k)) ? [] : awards.filter(a=>!a.choice || a.choice===choice)}
}
