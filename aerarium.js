// M2 (W6): the Aerarium vaults under the Temple of Saturn and the staging of The Doors of
// Saturn (1.7). Pure data and logic, Node-testable: the vault plan, where each hiding place
// and the drain are, and which shot and props each beat of the set piece wants. The 3D
// scene and the stage that runs it are in aerarium-view.js.
//
// Historical frame (spec 1.7, FACTS rumpSenate/metellus/harder/smiths/haul): the treasury of
// the Republic was kept in the podium of the Temple of Saturn on the Forum, below the Capitol.
// The vaults here are tufa ashlar rooms under barrel vaults, reached by bronze-faced doors in
// the podium: three bays of bars and sealed coin sacks, the Senate's decrees lodged on shelves,
// the priests' oil store, and a floor drain to the great sewer under the Forum.
//
// Local frame (metres): x across, y up, z from the doors (z = 0, opening inwards) into the hill
// (negative z). Outside the doors (z > 0) is the Forum side, where Metellus stands.
import { city } from './extent.js'
import { moved } from './places-2.js'

// The quest place (registry.js registerPlace): the treasury door, by Aquila's spot (-48, -7).
export const PLACE = { id: 'aerarium', name: 'The Aerarium', sub: 'Temple of Saturn', x: city(-48), z: city(-10), ...moved('place:aerarium') }
export const QUEST = 'doors'

export const plan = {
  door: { x: 0, z: 0, half: 1.3, height: 3.3 },
  vestibule: { x0: -2.4, x1: 2.4, z0: -4, z1: 0 },
  corridor: { x0: -2, x1: 2, z0: -21, z1: -4, height: 4.4 },
  // Bays open off the corridor. The third bay is M1's count (gold 45 of 48, old 12, silver 90, sacks 24 of 25).
  bays: [
    { id: 'bay1', name: 'First bay', x0: -8.5, x1: -2, z0: -11, z1: -5, holds: 'gold' },
    { id: 'bay2', name: 'Second bay', x0: 2, x1: 8.5, z0: -11, z1: -5, holds: 'silver' },
    { id: 'bay3', name: 'Third bay', x0: -8.5, x1: -2, z0: -19, z1: -12.5, holds: 'mixed' },
  ],
  decrees: { x0: 2, x1: 8.5, z0: -19, z1: -12.5 }, // the Senate's decrees, lodged here
  oil: { x0: -1.6, x1: 1.6, z0: -24, z1: -21 }, // the priests' oil store at the far end
  drain: { x: -4.4, z: -15.6, r: 0.42 }, // grating in the third bay's floor
  lamps: [
    [-1.6, -2.4],
    [1.7, -8],
    [-1.7, -15.5],
    [0, -22.6],
  ],
}
// Where each hiding place of text-ink2 doors.hiding is (x, z), and a marker height.
export const hidingSpots = {
  decrees: { x: 6.4, z: -16.2, y: 1.5 },
  oil: { x: 0.9, z: -23.1, y: 0.9 },
  sacks: { x: -6.8, z: -17.6, y: 0.5 },
  dust: { x: -8, z: -13.4, y: 1.25 },
  plate: { x: -6.9, z: -9.8, y: 0.8 },
  tunic: { x: 0.6, z: -5.6, y: 1.1 },
}
export const inside = (x, z, r) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1
export const bayAt = (x, z) => plan.bays.find((b) => inside(x, z, b)) || null

// Speakers heard beyond the doors (their lines are framed outside, on the podium steps).
export const OUTSIDE = new Set(['Metellus', 'A voice beyond the doors'])
// Shots framed outside, on the Forum side of the doors (daylight).
export const outdoors = new Set(['summons', 'doors-out'])
// Step ids of The Doors of Saturn played inside the vaults, in order.
export const beats = ['summons', 'standoff', 'hide', 'keys', 'threat', 'breach', 'inventory', 'told', 'silent', 'count', 'search', 'found', 'thief', 'fight', 'drain', 'missed', 'aquila', 'history']
// Beats played as short in-engine cutscenes (letterboxed, the camera on a slow move).
export const cutscenes = new Set(['summons', 'standoff', 'keys', 'threat', 'breach'])
const after = (id, ref) => beats.indexOf(id) > beats.indexOf(ref)

// What the scene shows for a beat. line: index of the line shown in the speech panel; speaker:
// its display name; hid: where the ledger was hidden (the hide step's recorded flag).
// Returns { shot, doors: 'shut'|'shake'|'open', metellus: 'door'|'leaving'|'gone', aquila: 'here'|'drain'|'sinking'|'gone',
// soldiersOut, soldiersIn, smiths, centurion: null|'door'|'here'|'decrees'|hiding id, carriers, markers, lucius, bars,
// thief: null|'bay'|'fight', cut (a cutscene beat) }.
export function beat(step, { line = 0, speaker = '', hid = '', mode = 'quest', emptied = false } = {}) {
  if (mode === 'visit')
    return { shot: 'tour', doors: 'open', metellus: 'gone', aquila: 'gone', soldiersOut: false, soldiersIn: false, smiths: false, centurion: null, carriers: false, markers: false, lucius: 'vestibule', bars: emptied ? 'empty' : 'full', thief: null, cut: false }
  const b = { shot: 'vault', doors: 'shut', metellus: 'door', aquila: 'here', soldiersOut: true, soldiersIn: false, smiths: false, centurion: null, carriers: false, markers: false, lucius: 'vestibule', bars: 'full', thief: null, cut: cutscenes.has(step) }
  if (!beats.includes(step)) return b
  if (after(step, 'threat')) b.metellus = 'gone'
  if (after(step, 'breach')) Object.assign(b, { doors: 'open', soldiersOut: false, soldiersIn: true, centurion: 'here' })
  if (after(step, 'drain')) b.aquila = 'gone'
  const out = OUTSIDE.has(speaker)
  switch (step) {
    case 'summons':
      // Before the soldiers come: Aquila and Lucius at the treasury door, on the Forum side.
      Object.assign(b, { shot: 'summons', metellus: 'gone', soldiersOut: false, lucius: 'outside', aquila: 'outside' })
      break
    case 'standoff':
      b.shot = out ? 'doors-out' : 'doors-in'
      break
    case 'hide':
      Object.assign(b, { shot: 'over', markers: true })
      break
    case 'keys':
      b.shot = out || speaker === 'Herennius' ? 'doors-out' : 'doors-in'
      break
    case 'threat':
      b.shot = 'doors-out'
      if (line >= 2) b.metellus = 'leaving'
      break
    case 'breach':
      Object.assign(b, { metellus: 'gone', smiths: true, shot: 'doors-in', doors: line >= 2 ? 'open' : line === 1 ? 'shake' : 'shut' })
      if (line >= 2) Object.assign(b, { soldiersIn: true, soldiersOut: true }) // in the open doorway, about to come in
      break
    case 'inventory':
    case 'told':
    case 'silent':
    case 'missed':
    case 'aquila':
    case 'history':
      b.shot = 'centurion'
      break
    case 'count':
      Object.assign(b, { shot: 'count', carriers: true })
      break
    case 'search':
      Object.assign(b, { shot: 'decrees', centurion: 'decrees' })
      break
    case 'found':
      Object.assign(b, { shot: 'found', centurion: hidingSpots[hid] ? hid : 'here' })
      break
    case 'thief':
    case 'fight':
      Object.assign(b, { shot: 'bay3', lucius: 'fight', thief: step === 'fight' ? 'fight' : 'bay', carriers: true })
      break
    case 'drain':
      Object.assign(b, { shot: 'drain', lucius: 'drain', aquila: line >= 4 ? 'sinking' : 'drain' })
      break
  }
  return b
}
// Which line of a step's [speaker, text] list is on screen, from the panel's (partly typed) text.
export function lineIndex(lines, shown) {
  const t = String(shown || '').trim()
  if (!Array.isArray(lines) || t.length < 2) return 0
  const texts = lines.map((l) => String(Array.isArray(l) ? l[1] : l).replace(/^\[H(:[\w-]+)?\]\s*/, ''))
  const i = texts.findIndex((x) => x.startsWith(t))
  return i < 0 ? 0 : i
}
// The set piece is running inside while the quest's current step happens at the Aerarium.
export function insideStep(step) {
  return !!step && (step.at === PLACE.id || step.npc === PLACE.id)
}
// Camera shots: eye and target in the local frame, and the field of view (portrait, landscape).
export const shots = {
  vault: { eye: [1.2, 2.4, -1.6], at: [-1.2, 1.1, -12], fov: [62, 52] },
  // Cutscene shots carry eye2: the camera moves from eye to eye2 over the beat.
  summons: { eye: [5.2, 2.2, 9.5], eye2: [2.6, 1.8, 5.6], at: [0, 1.55, 1.6], fov: [52, 42] },
  'doors-in': { eye: [0.2, 2.1, -10.2], eye2: [0.1, 1.8, -8], at: [0, 1.6, 0], fov: [52, 42] },
  'doors-out': { eye: [1.6, 3.4, 11.5], eye2: [0.8, 2.5, 8.2], at: [0, 1.5, 1], fov: [50, 40] },
  bay3: { eye: [-6.3, 2.3, -12.7], at: [-4.2, 1.1, -15.2], fov: [74, 50] }, // side on to Lucius and the thief
  over: { eye: [0, 15.5, -6.5], at: [0, 0, -14.2], fov: [62, 50] },
  count: { eye: [-1.7, 2.8, -3], at: [-4.5, 0.8, -9.5], fov: [64, 52] },
  centurion: { eye: [2.3, 1.8, -5.5], at: [0.6, 1.35, -8.8], fov: [54, 44] },
  decrees: { eye: [1.2, 2, -10.4], at: [5.6, 1.2, -15.6], fov: [60, 48] },
  found: { eye: [0, 2.2, -9], at: [0, 0.8, -14], fov: [60, 48] },
  drain: { eye: [-7.7, 2.5, -12.9], at: [-4, 0.5, -15.4], fov: [62, 50] },
  tour: { eye: [0.8, 2.3, -1.2], at: [-1, 1, -12], fov: [64, 52] },
}
// Where the clerks stand: in the vestibule before the doors give (flanking the view of the doors), facing
// the centurion once the soldiers are in, by the drain for Aquila's going.
export const stands = {
  lucius: { vestibule: [1.25, -4.6], centurion: [-0.6, -6.6], drain: [-3.1, -14.3], tour: [-1.1, -7.4], outside: [0.9, 2.4], fight: [-3.75, -14.8] },
  aquila: { vestibule: [-1.05, -4.3], centurion: [-1.6, -6.0], drain: [-4.3, -15.45], outside: [-0.7, 2.0] },
  centurion: { here: [0.7, -8.8], decrees: [5, -14.8] },
  thief: { bay: [-6.4, -17.2], fight: [-4.7, -15.6] },
}
// A found-beat shot looks at the hiding place from the corridor.
export function shotFor(name, hid) {
  if (name !== 'found' || !hidingSpots[hid]) return shots[name] || shots.vault
  const h = hidingSpots[hid]
  const ex = Math.max(-1.4, Math.min(1.4, h.x * 0.25))
  return { eye: [ex, 2.2, h.z + (h.z < -20 ? 3.4 : 2.6)], at: [h.x, h.y * 0.7, h.z], fov: [60, 48] }
}

// ---- The fight in the third bay (Cameron's playtest: more action; no timing). Turn by turn on brawl.js
// strike(): each turn the man shows his tell, 'open' or 'windup' (drawing back). Strike while he is open;
// Duck when he draws back, and the next strike is a sure counter; striking into his swing lets it land.
// strike: brawl.js strike(attacker, defender, random) → damage.
export const THIEF = { accuracy: 30, defence: 28, hit: 6, block: 0, max: 36 }
export function thiefFight(hero, foe = THIEF, rand = Math.random) {
  return { hero, foe, rand, mine: hero.max, his: foe.max, tell: 'open', counter: false, status: 'play', log: 'idle', dealt: 0, taken: 0, turns: 0 }
}
export function thiefInput(f, kind, strike) {
  if (f.status !== 'play' || (kind !== 'strike' && kind !== 'duck')) return f
  f.turns++
  f.dealt = f.taken = 0
  if (kind === 'duck') {
    f.counter = f.tell === 'windup'
    f.log = f.counter ? 'ducked' : 'wasted'
  } else if (f.tell === 'windup') {
    f.taken = 1 + Math.floor(f.rand() * f.foe.hit)
    f.mine = Math.max(0, f.mine - f.taken)
    f.log = 'early'
    f.counter = false
  } else {
    let d = strike(f.hero, f.foe, f.rand)
    if (f.counter) d = Math.max(d, Math.ceil(f.hero.hit * 0.75)) + 2
    f.log = f.counter ? 'counter' : d ? 'strike' : 'miss'
    f.counter = false
    f.dealt = d
    f.his = Math.max(0, f.his - d)
  }
  if (!f.his) f.status = 'won'
  else if (!f.mine) f.status = 'lost'
  // His next move: never two swings running, so a duck is always followed by an opening.
  else f.tell = f.tell === 'windup' || f.rand() >= 0.4 ? 'open' : 'windup'
  return f
}
