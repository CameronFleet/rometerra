import { validAward } from '../store.js'
import { places } from './places.js'
import { contact } from './hands.js'
import { convert, awards } from './convert.js'
import { count, instruction, reported } from './rules.js'
import { street } from '../switch.js'
import { script } from './street.js'

const steps = [
  ['watch', 'object', 'saturn-steps', 'Light', 'Light both watch lamps.', 'lamps'],
  ['crew', 'choose', 'saturn-steps', 'Speak', 'Keep Ursus off the threshold.', 'door', ['Hold the door', 'Put him on watch']],
  ['defend', 'fight', 'saturn-steps', 'Fight', 'Stop the intruder on the steps.'],
  ['threshold', 'scene', 'saturn-steps', 'Join Corax', 'Meet Corax at the bronze doors.'],
  ['enter', 'object', 'vestibule', 'Enter', 'Take the lamp at the sill.'],
  ['lamp', 'object', 'vestibule', 'Take lamp', 'Take the lamp in the vestibule.'],
  ['gold', 'object', 'gold-bay', 'Inspect', 'Check the gold seal on the left.'],
  ['silver', 'object', 'silver-bay', 'Count', 'Check the silver sample opposite.'],
  ['rack', 'count', 'mixed-bay', 'Count', 'Check the rails. Tap the other wall to turn.', 'count'],
  ['dust', 'scene', 'mixed-bay', 'Wipe', 'Touch the dust below the gaps.'],
  ['hire', 'object', 'mixed-bay', 'Sign', 'Lift the slip at the stand.', 'junior'],
  ['hide', 'choose', 'mixed-bay', 'Hide', 'Hide the book before the clerks arrive.', 'hide', ['Decree shelf', 'Under the jars']],
  ['slip', 'object', 'hall', 'Lay down slip', 'Match the slip at the counting table.', 'inspection'],
  ['runner', 'reach', 'basilica', 'Follow', 'Follow the red hem past Basilica Aemilia.'],
  ['sparrow', 'fight', 'forum', 'Fight', 'Stop the Sparrow.', 'thief'],
  ['recover', 'object', 'mixed-bay', 'Take book', 'Recover the hidden book.'],
  ['sack', 'object', 'mixed-bay', 'Return', 'Give Corax the book.', 'book'],
  ['dolphin', 'object', 'table', 'Show slip', 'Find the inked hand.'],
  ['plea', 'choose', 'table', 'File', 'Put the plea in safe hands.', 'plea', ['Send a guard', 'Copy the names']],
  ['bridge', 'reach', 'bank', 'Descend', 'Reach the bank below the Aemilian bridge.'],
  ['torch', 'fight', 'bank', 'Fight', 'Drive off the men with the torch.'],
  ['packet', 'object', 'bank', 'Pull', 'Pull the packet from the reeds.'],
  ['aquila', 'choose', 'bank', 'File', 'Tell Philargyrus what to file.', null, ['Name Aquila', 'File the figures']],
  ['iron', 'scene', 'bank', 'Offer hand', 'Take the purse and ring.', 'ring'],
  ['balance', 'object', 'bank', 'Stow', 'Stow the clerk’s purse.', 'river'],
  ['close', 'object', 'bank', 'Climb', 'Climb the last step.']
]
const choices = { crew: ['fight', 'oratory'], hide: ['decrees', 'oil'], plea: ['guard', 'copy'], aquila: ['named', 'covered'] }
// Accept both shared runtimes during rollout. The new store publishes
// the promotion with its receipt and protects the higher rank.
const titles={junior:'junior-scriba',ring:'scriba'}
function grant(key) {
  const title=titles[key]
  const award=awards[key]
  return title && validAward({...award,title}) ? {...award,title} : award
}
const actions = steps.map(([id, type, place, verb, text, key, labels], i) => ({
  id, type, at: i * 10, needs: (e,s) => witnessed(id,e,s), goal: { place, text, verb }, safe: type !== 'fight' || id==='sparrow',
  ...(labels && { options: labels.map((label, j) => ({ label, id: choices[id][j] })) }),
  ...(key && { award: { key, ...grant(key) } })
}))
const names = ids => Object.fromEntries(ids.split(' ').map(id => [id, { name: id.replaceAll('-', ' ').replace(/\b[a-z]/g, c => c.toUpperCase()) }]))
export const story = {
  id: 'saturn', v: 1, cuts: { slip: 'One loose slip, on its way to the counting table' }, name: 'Dust at Saturn', start: { contact: 'corax', place: 'saturn-steps', tease: 'The treasury key’s too small for its door.' },
  actors: names('corax aquila ursus sparrow paccius philargyrus guard runner'),
  places,
  actions, replaces: ['open-door', 'doors', 'lepidus'], convert,
  world: () => import('./world.js'),
  ...(street.saturn && { street: script }),
  files: ['story', 'street', 'places', 'wages', 'objects', 'scenes/work', 'scenes/hem', 'scenes/desk', 'close', 'vault', 'hands', 'rules', 'convert', 'world', 'stand', 'count', 'props', 'scenes/dust', 'fights/cord', 'fights/sparrow', 'fights/paving'].map(name => 'stories/saturn/' + name + '.js')
}

// Resolve local gestures for the registered position and saved decisions.
export function current({ at, flags: f }) {
  const a = actions.find(a => a.at === at)
  if (!a) return null
  const change = (verb, text, type = a.type) => ({ ...a, type, goal: { ...a.goal, verb, text } })
  if (at === 20 && f.crew === 'oratory') return change('Catch', 'Catch the man by the column.', 'reach')
  if (at === 90) return change('Wipe', instruction(f,'bars'))
  if (at === 80) return change('Count', instruction(f, reported(f, 'bars') ? 'sacks' : 'bars'))
  if (at === 150 && f.april) return { ...actions[22], at, goal: { ...actions[22].goal, place: 'mixed-bay', text: 'Whose name goes in the book?' } }
  if (at === 150 && f.hide === 'oil') return change('Take book', 'Recover the book by the jars.')
  if (at === 150 && f.hide && f.hide !== 'decrees') return change('Take book', 'Recover the hidden book.')
  return a
}

// Return keys for settleOnce. Include retired steps when jumping ahead, so
// e.g. an unfinished soldier count still earns its Scribing grant exactly once.
export function advance(state, input) {
  const a = current(state)
  if (!a || input.id !== a.id || state.done) return state
  const flags = { ...state.flags }
  let at = a.at + 10
  if (a.id !== 'rack' && a.id !== 'dust' && a.type !== 'fight') {
    const hand = contact(a,flags,input.touches)
    if (!hand?.complete || !Number.isFinite(input.seconds) || input.seconds < 2) return state
    if (a.type === 'choose') {
      if (!hand.choice || (input.choice !== undefined && input.choice !== hand.choice)) return state
      flags[a.id] = hand.choice
    }
  }
  if (a.type === 'fight' && input.result !== 'won') return state
  if (a.id === 'rack' || a.id === 'dust') {
    const result = count(flags, input)
    if (!result.ok || (a.id === 'dust') !== (input.type === 'touch')) return state
    Object.assign(flags, result.data)
    if (a.id === 'dust' ? !result.scene : flags.gaps !== 3) at = a.at
  }
  if (a.id === 'defend') flags.watch = true
  if (a.id === 'hide') flags.lostPage = flags.hide === 'decrees' ? 'witnesses' : 'buyer'
  if (a.id === 'slip') flags.inspected = true
  if (a.id === 'sparrow') flags.thief = true
  if (a.id === 'plea') flags.saved = flags.plea === 'guard' ? 'original' : 'names'
  if (a.id === 'aquila') flags.desk = flags.aquila === 'named' ? 'sealed' : 'repaying'
  if (a.id === 'hire') flags.junior = true
  if (a.id === 'iron') flags.scriba = true
  if (at === 220 && flags.aquila) at = 230
  const due = actions.filter(x => x.at < at && x.award && !state.paid.includes(x.award.key)).map(x => x.award)
  const done = a.id === 'close'
  return { at: done ? a.at : at, flags, paid: [...state.paid, ...due.map(x => x.key)], due, ...(done && { done }) }
}

// The engine moves one registered action at a time. During a count only
// the last correct contact advances it. Earlier marks are safe checkpoints.
export function progress(s) {
  const q = s.quests['st-saturn']
  const {followed, at, done, ...data} = s.receipts.stories.slots.saturn.data
  return { at:at ?? q.at, flags:{ ...q.flags,...data.record }, data }
}

function witnessed(id,e,s) {
  const { at,flags,data } = progress(s)
  const a = current({at,flags})
  if (id==='rack' || id==='dust') {
    const r = count(data.rails || flags,e.last)
    return !!(r.ok && !r.repeat && (id==='rack' ? r.write && r.data.gaps===3 : r.scene==='dust'))
  }
  if (id==='lamp' && flags.lantern) return e.carried===true
  if (id==='balance' && flags.purse) return e.carried===true
  if (id==='aquila' && flags.aquila)
    return e.choice===flags.aquila && e.filed===true
  if (a.type==='fight') return e.status==='won'
  const hand = contact(a,flags,e.touches)
  return !!hand?.complete && hand.choice===e.choice && Number.isFinite(e.seconds) && e.seconds>=2
}
