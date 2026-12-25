// Each stroke has a distinct target. A checkpoint can resume part way through
// a stroke sequence but never supplies a choice or a bout result.
export const routes = {
  strap: 'buckle loop grip',
  turn: 'rimLeft rimRight chip',
  paint: 'brush start bend elbow tip take',
  shield: { rivets: 'mould left right hammer brassA brassB', loan: 'peg strap arm' },
  bill: 'roll pin blank',
  lesson: 'opponent',
  kit: { blade: 'hilt', shield: 'boss' },
  practice: 'exit collar',
  sign: 'ink foot stem bar',
  palm: 'wrist fingers palm',
  pledge: 'witness forearm',
  passage: 'lamp bolt bars',
  reveal: 'film',
  bout: 'opponent',
  fees: 'tie purse other',
  ladder: 'foot grip',
  wall: { ferox: 'sheet lift hand', both: 'sheet reverse lucius segomar' },
  fresh: { left:'leftRail',right:'rightRail' },
  return: 'cord tack'
}
export const outcomes = ['won','lost','draw']
export const paths = id => typeof routes[id] === 'string' ? [routes[id]] : Object.values(routes[id])
// Either end of the strap can be fixed first. Keep old left-first
// checkpoints valid and put the hammer over the stud the player chose.
const reverse = 'mould right left hammer brassB brassA'
export function options(id, trace) {
  if (id==='shield' && trace[0]==='mould') {
    if (trace.length===1) return ['left','right']
    if (trace[1]==='right') {
      const path=reverse.split(' ')
      return trace.every((key,i)=>path[i]===key) && path[trace.length] ? [path[trace.length]] : []
    }
  }
  const next = paths(id).map(path => path.split(' ')).filter(path => trace.every((k,i) => path[i] === k))
  return [...new Set(next.map(path => path[trace.length]).filter(Boolean))]
}
export function progress(data,id) {
  if (data?.step!==id || !Array.isArray(data.trace)) return []
  // The earlier fee scene began with Lucius's purse already untied.
  if (id==='fees' && data.trace[0]==='purse') return ['tie','purse']
  if (id==='practice' && data.trace[0]==='exit') return ['exit']
  if (id==='ladder' && data.trace[0]==='foot') return ['foot']
  if (id==='return' && data.trace[0]==='cord') return ['cord']
  if (id==='pledge' && data.trace[0]==='elbow') return ['witness']
  return options(id,data.trace).length ? data.trace : []
}

export function needs(id) {
  return ({ trace, choice, checkpoint }, s) => {
    const track = routes[id]
    const route = id==='shield' && choice==='rivets' && trace?.[1]==='right' ? reverse :
      typeof track === 'string' ? track : track[choice]
    if (!Array.isArray(trace) || !route || trace.length !== route.split(' ').length ||
        !trace.every((key,i) => route.split(' ')[i] === key)) return false
    if (id === 'shield' && choice === 'rivets' && !(s.bag?.rivets > 0)) return false
    if (id === 'practice' && !['none','rusticus','bis','both'].includes(choice)) return false
    if (['bout','lesson'].includes(id)) return outcomes.includes(choice) && checkpoint?.result === choice
    if (id === 'wall' && s.quests['st-wall'].flags?.wall) return choice === s.quests['st-wall'].flags.wall
    return true
  }
}
export const billFor = choice => choice === 'both'
  ? ['LUCIUS · SEGOMAR', 'Lucius! Segomar! Over here!']
  : ['FEROX', 'Ferox! Over here, both of you!']
