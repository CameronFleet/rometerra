// Physical contacts for the city adapter. Each path is an ordered record
// of objects actually touched or thresholds crossed. Only the world sees
// these local names. An entry in the journal can't supply a contact.
const paths = {
  watch: [['brazier','left-wick','right-wick'], ['brazier','right-wick','left-wick']],
  crew: [['bar','doorway'], ['tablet','ursus']],
  defend: [['column','sleeve']], // the persuasion branch only
  threshold: [['bar-end','upper-hook']],
  enter: [['loop']],
  lamp: [['loop']],
  gold: [['cord','wax','underside']],
  silver: [['left-five','right-five','book'],['right-five','left-five','book']],
  hire: [['slip','hand','wax-left','wax-right']],
  hide: [['book','roll','shelf'],['book','handle','jar']],
  slip: [['seal','twin']],
  runner: [['first-arch','red-hem']],
  recover: [['sack','roll','spine'],['sack','jar','spine']],
  sack: [['book']],
  dolphin: [['inked-hand']],
  plea: [['plea','guard'],['plea','stylus','first-name','last-name','sheet']],
  bridge: [['steps','arch','reeds']],
  packet: [['root','cord','packet','margin']],
  aquila: [['margin','seal'],['tally','seal']],
  iron: [['ink','ring']],
  balance: [['purse']],
  close: [['upper-step']]
}
const decisions = {
  crew:['fight','oratory'], hide:['decrees','oil'],
  plea:['guard','copy'], aquila:['named','covered']
}

// A missed contact doesn't consume a choice. Reaching for the jar fixes
// the destination of this hand movement, not the saved outcome. Only the
// final placement, after carrying the book there, commits the branch.
export function contact(action, flags, touches) {
  if (!Array.isArray(touches) || !Object.hasOwn(paths,action.id) || action.type==='fight') return null
  const next = []
  for (const [i,path] of paths[action.id].entries()) {
    if (action.id==='recover' && i!==Number(flags.hide==='oil')) continue
    if (touches.length>path.length || !path.every((part,j)=>j>=touches.length || part===touches[j])) continue
    if (touches.length===path.length) return { complete:true, choice:decisions[action.id]?.[i] }
    next.push(path[touches.length])
  }
  return next.length ? { next:[...new Set(next)] } : null
}
