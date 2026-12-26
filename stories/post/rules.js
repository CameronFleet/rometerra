// Positions are permanent. The store owns the transaction, tokens, backup and save.
// An award returned here is a proposed settlement on the same copy as the step.
export const starts = ['breakfast', 'saturn', 'feud', 'water', 'widow', 'jupiter', 'beans', 'horse', 'baths', 'wall', 'hands']
export const access = ['grain', 'feud', 'barge', 'pietas', ...starts.map(k => 'story:' + k)]
const starter = { key: 'starter', items: { bread: 2 }, kit: ['parma'] }
const pay = { key: 'wage', denarii: 10, xp: { Streetwise: 150 } }
export const lamp = { key: 'light', choice: 'light', xp: { Pietas: 2 } }
const gates = { key: 'rome', unlocks: access }
export const end = 320
const step = (at, id, type, place, verb, text, extra = {}) => ({
  at, id, type, goal: { place, verb, text }, safe: !['scene', 'fight'].includes(type), ...extra,
})
const skill = (key, name, n) => ({ award: { key, xp: { [name]: n } } })
export const actions = [
  step(0, 'door', 'scene', 'forum', 'Begin', 'A Dead Man’s Post'),
  step(10, 'snatch', 'fight', 'forum', 'Tap the thief', 'Tap the thief', { award: starter, safe: true }),
  step(20, 'walk', 'reach', 'forum', 'Tap the street', 'Walk to Flavia'),
  step(30, 'letter', 'talk', 'forum', 'Talk', 'Talk to Flavia'),
  step(40, 'meal', 'choose', 'forum', 'Eat', 'Eat a flatbread', { options: ['eat', 'save'] }),
  step(50, 'shield', 'object', 'forum', 'Equip', 'Put on the painted shield'),
  step(60, 'tag', 'object', 'forum', 'Lift tag', 'Pick up the rent tag'),
  step(70, 'aisle', 'reach', 'rostra', 'Go', 'Find Felix in the Basilica'),
  step(80, 'boy', 'talk', 'basilica', 'Talk', 'Ask the baker’s boy'),
  step(90, 'jug', 'object', 'water', 'Draw water', 'Draw water at the fountain', skill('draw', 'Harvest', 2)),
  step(100, 'map', 'object', 'water', 'Follow Felix', 'Find the wheat field'),
  step(110, 'wheat', 'object', 'grain', 'Cut wheat', 'Cut two measures of wheat', skill('reap', 'Harvest', 2)),
  step(120, 'bake', 'object', 'oven', 'Bake', 'Bake at the garden oven', skill('baking', 'Cooking', 2)),
  step(130, 'share', 'object', 'oven', 'Share', 'Share the warm loaf'),
  step(140, 'oil', 'object', 'titus', 'Buy oil · 5 asses', 'Buy oil from Titus'),
  step(150, 'follow', 'reach', 'baths', 'Enter', 'Follow Felix into the baths'),
  step(160, 'wick', 'object', 'baths', 'Pour oil', 'Light the lamp by the pegs'),
  step(170, 'eel', 'object', 'baths', 'Compare', 'Match the eel on the towel'),
  step(180, 'sign', 'choose', 'baths', 'Sign', 'Choose who signs for the beds', { options: ['heir', 'keeper'] }),
  step(190, 'bench', 'talk', 'gaius', 'Talk', 'Take the damp tag to Gaius'),
  step(200, 'press', 'object', 'gaius', 'Press twice', 'Press the address into clay', skill('copy', 'Scribing', 2)),
  step(210, 'fire', 'object', 'kiln', 'Fire tablet', 'Fire the address tablet', skill('tablet', 'Pottery', 2)),
  step(220, 'room', 'reach', 'loom', 'Go', 'Find the room by the loom'),
  step(230, 'bucket', 'object', 'loom', 'Pass bucket', 'Pass water to Dama'),
  step(240, 'rescue', 'reach', 'loom', 'Take her hand', 'Lead the tenant downstairs'),
  step(250, 'hill', 'object', 'loom', 'Follow Felix', 'Find the families on the Capitol'),
  step(260, 'run', 'reach', 'capitol', 'Run', 'Run the tablet to the Capitol', skill('climb', 'Athletics', 4)),
  step(270, 'lamp', 'choose', 'capitol', 'Light lamp', 'Light a lamp or walk on', { options: ['light', 'pass'], award: lamp }),
  step(280, 'bundle', 'object', 'capitol', 'Lift bundle', 'Find the bundle with the eel', skill('family', 'Streetwise', 4)),
  step(290, 'river', 'reach', 'quay', 'Go', 'Take the river route to Nysa'),
  step(300, 'beds', 'choose', 'quay', 'Speak for them', 'Secure the beds', { options: ['speak', 'show'], ...skill('bed', 'Oratory', 4) }),
  step(310, 'shutters', 'scene', 'quay', 'Skip scene', 'At the shelter'),
  step(end, 'pay', 'talk', 'quay', 'Take pay', 'Collect your pay', { award: pay }),
]
export const current = p => !p.done && actions.find(a => a.at === p.at)

// A late return can lack a signature. Ask on the spot, never send them back.
export function goal(p) {
  const a = current(p)
  if (!a) return null
  if (p.flags.ask) return { ...a.goal, verb: 'Sign', text: 'Who signed for the beds?' }
  return a.goal
}
function settle(p, award, grants) {
  if (p.paid.includes(award.key)) return
  p.paid.push(award.key)
  grants.push(award)
}
function issue(p, grants) {
  settle(p, p.flags.parma ? { key: 'starter', items: starter.items } : starter, grants)
}
export function exit(state, skip = false) {
  if (state.done) return { ok: true, repeat: true, state, grants: [] }
  if (!skip && (state.at !== end || state.flags.ask)) return { ok: false, state, grants: [] }
  const p = structuredClone(state), grants = []
  issue(p, grants)
  settle(p, pay, grants)
  settle(p, gates, grants)
  p.at = end
  p.done = true
  p.flags.skipped = skip
  delete p.flags.ask
  return { ok: true, state: p, grants }
}

// Local quest goods are scalar flags, never extra stacks in the legacy bag.
export function act(state, id, evidence = {}) {
  const fail = { ok: false, state, grants: [] }
  if (id === 'skip') return exit(state, true)
  const a = current(state)
  const { choice } = evidence
  if (!a) return fail
  const p = structuredClone(state), f = p.flags, grants = []
  if (f.ask) {
    if (id !== 'sign' || !['heir', 'keeper'].includes(choice)) return fail
    f.witness = choice
    delete f.ask
    return { ok: true, state: p, grants }
  }
  if (id !== a.id || (a.options && !a.options.includes(choice))) return fail
  if (id === 'pay') return exit(p)
  if (id === 'snatch') {
    if (evidence.result !== 'won' || evidence.dodged !== true || evidence.phase !== 1) return fail
    f.hurt = !!evidence.hurt
    if (evidence.ate) f.ate = true
    settle(p, { key: 'bout', xp: { Brawling: 16 } }, grants)
  }
  if (id === 'snatch' || (a.at >= 20 && a.at <= 50)) issue(p, grants)
  if (a.award && id !== 'snatch') {
    const { choice: required, ...award } = a.award
    if (required === undefined || choice === required) settle(p, award, grants)
  }
  if (id === 'meal') f.ate = choice === 'eat'
  if (id === 'shield') f.equipped = true
  if (id === 'tag') f.tag = true
  if (id === 'jug') f.water = 1
  if (id === 'wheat') f.grain = 2
  if (id === 'bake') Object.assign(f, { water: 0, grain: 0, loaf: true })
  if (id === 'share') Object.assign(f, { loaf: false, advance: 5 })
  if (id === 'oil') Object.assign(f, { advance: 0, oil: true })
  if (id === 'wick') f.oil = false
  if (id === 'sign') f.witness = choice
  if (id === 'fire') f.tablet = true
  if (id === 'rescue') f.rescued = true
  if (id === 'lamp') f.lamp = choice
  if (id === 'beds') f.method = choice
  p.at += 10
  if (p.at === 40 && (!f.hurt || f.ate)) p.at = 50
  if (p.at === 50 && f.equipped) p.at = 60
  if (p.at === 180 && f.witness) p.at = 190
  if (p.at === 230 && f.rescued) p.at = 250
  return { ok: true, state: p, grants }
}

// Only the store writes this projection after its backup and receipt checks.
export function quest(p) {
  return { at: p.done ? end : 0, ...(p.done && { done: true }), flags: { ...p.flags } }
}
