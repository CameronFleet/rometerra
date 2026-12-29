// Where things stand on map 2 when a plain 1.25 is not good enough: a building grew over the spot, or the place has to
// be beside something (water, a temple's steps, a door). One line each, with the reason. Positions are map 2's own metres.
// Keys: site:<id> (world.js sites), place:<id> (registry.js), quest:<id> (the plan's quest-places.json, for quests still to come), clearing:<n> (clearings.js, from 0), and others by the names
// tools/check-places.mjs prints. When the plan changes, run that again: it says which of these no longer hold, and
// which can go. Nothing here is read on map 1.
import { MAP, city } from './extent.js'
import { bank } from './geography.js'
import { placed } from '../city/city-turn.js'
export const moves = {
  'site:loom': [127, -159, 'The Forum of Nerva now covers the old spot; the open side of it nearest the Subura, off the end of the Argiletum.'],
  'site:clay': [-334, 108, 'Its text says to dig on the Tiber bank: five metres from the water, on the near side, the closest bank to its scaled place (the Theatre of Marcellus covers that).'],
  'site:aquila-saturn': [-52, -16, 'In front of the steps of the Temple of Saturn, which slid aside for the Temple of Concord.'],
  'place:aerarium': [-50, -15, 'The treasury door: the foot of the Temple of Saturn’s steps, which slid aside for the Temple of Concord.'],
  'rite:rite-saturn': [-48, -14, 'Beside the treasury door, at the foot of the temple’s steps.'],
  'site:murrius': [151, -114, 'The Temple of Peace grew over his corner; the street beside it, by Lucius’s block.'],
  'site:looter': [148, -117, 'The Temple of Peace grew over his corner; within 20 m of house-subura, as its test asks.'],
  'site:fuller': [158, -112, 'The Temple of Peace grew over the spot; the street beside it, clear of Murrius.'],
  'place:house-subura': [156, -109, 'The Temple of Peace grew over the spot; the street beside it.'],
  'compitum:compitum-argiletum': [150, -122, 'The Temple of Peace grew over the crossroads; back on the Argiletum.'],
  'site:arena': [96, 146, 'Cicero’s house and its terrace stand on the scaled spot; the level lawn before it, clear of the way to his door.'],
  'place:camenae-spring': [230, 526, 'The scaled spot made the walk home with the jar 743 m, round the Palatine. Here, on open ground between the Porta Capena and the Appian Way, it is under 700 m.'],
  'place:porta-capena': [253, 573, 'The scaled spot was 90 m short of the gate. Here, by the trough just inside it, clear of the roadway, for the ambush too.'],
  'place:ara-martis': [-282, -221, 'The Villa Publica grew over the spot; three steps from the altar, which stays.'],
  'rite:rite-castor': [3, 62, 'The Temple of Castor grew over the spot; behind it.'],
  'rite:rite-vesta': [32, 66, 'The Temple of Vesta grew over the spot; before its door.'],
  'den:subura': [160, -105, 'A house of the new rows stands on the old spot; the lane beside it.'],
  'den:juturna': [26, 42, 'The Temple of Castor grew over the spot; by the spring between it and Vesta.'],
  'shortcut:velabrum-gap:from': [-170, 114, 'No gap is left on the old line. Here two rows of houses end in a gap too narrow to walk: 32 m through it, 102 m of walking saved.'],
  'shortcut:velabrum-gap:to': [-158, 144, 'The other end of the gap, in the open court behind the houses.'],
  'shortcut:subura-roofs-west:from': [54, -92, 'The Forum of Nerva grew over the spot; its open corner, on the Argiletum.'],
  'shortcut:subura-roofs-west:to': [157, -50, 'The Temple of Peace grew over the spot; its far side, in the Subura.'],
  'shortcut:basilica-scaffold:from': [-31, 40, 'The Basilica Julia grew over the spot; the foot of its south side.'],
  'shortcut:aventine-stair:from': [-367, 583, 'The Circus grew over the spot, and the ground there is flat. Here the hill drops 11 m to the riverside, and the way round is long.'],
  'shortcut:aventine-stair:to': [-339, 589, 'The top of that slope, on open ground.'],
  'shortcut:tarpeian-descent:from': [-192, -38, 'The great temple of Jupiter grew over the spot; the edge of the rock beside it.'],
  'shortcut:tarpeian-descent:to': [-198, -8, 'The foot of the rock on the market side: 18 m down, and 85 m of walking saved.'],
  'course:campus:start': [-339, -724, 'A house stands on the spot; three steps aside.'],
  'course:campus:3': [-530, -666, 'A house stands on the spot; three steps aside.'],
  'course:campus:4': [-434, -600, 'A house stands on the spot; five steps aside.'],
  'course:campus:5': [-294, -526, 'A house stands on the spot; three steps aside.'],
  'course:campus:6': [-305, -627, 'A house stands on the spot; two steps aside.'],
  'course:campus:7': [-339, -724, 'The finish, where the start is.'],
  'swim:campus:2:3': [-536, -760, 'The end of the swim lies on the city wall by the river; three steps along the bank.'],
  'site:oven': [-11, 79, 'Off the paving of the Vicus Tuscus.'],
  'site:board': [-12, -21, 'Beside the Rostra, off the paving, as before (plan v3.4.2 moved the Rostra to the end of the square).'],
  'site:northbenches': [-472, 45, 'Houses fill the scaled spot; the nearest level ground to the river, 28 m from the water, that takes the whole stand.'],
  'site:northturn': [-273, -165, 'The old spot is on the Capitoline side now, away from the races; by the turn of the Circus Flaminius, which moved west.'],
  'site:argent': [35, -17, 'Off the paving before the Basilica Aemilia (plan v3.4.2).'],
  'site:forge': [-89, 64, 'The foot of the Capitoline and its terrace walls take the scaled spot; the level yard across the Vicus Iugarius.'],
  'site:madder': [-20, 64, 'Off the paving of the Vicus Tuscus.'],
  'site:aventine': [-232, 504, 'The hill is real there and has no mound: open level ground ten steps from the top of its main stair.'],
  'site:eques': [-6, -32, 'By the Rostra and in sight of the praetor (plan v3.4.2).'],
  'lot:aquila-domus': [-87, -180.7, 'The plot the plan keeps for Aquila’s house, its door on level ground on the Capitoline side of the gate.'],
  'place:clerks-table': [-46, -13, 'Beside the treasury door.'],
  'site:septimus': [-89, -172, 'Off the paving of the Via Flaminia, by the gate and Aquila’s house.'],
  'site:levy-gate': [-99, -162, 'Off the paving of the Via Flaminia, across the road from Septimus.'],
  'site:sacra': [81, 52, 'The Regia and the Domus Publica take the turned spot; the open edge of the Via Sacra.'],
  'site:herbs': [-121, 596, 'A terrace wall runs through the scaled spot; the level terrace five steps on.'],
  'site:kiln': [113, -21, 'Off the paving of the Via Sacra.'],
  'den:velabrum': [-82, 34, 'The foot of the Capitoline is closed there; the open end of the Vicus Iugarius below it.'],
  'den:velabrum-south': [-99, 52, 'A terrace wall runs through the scaled spot; the street beside it.'],
  'den:lions': [332, -56, 'A house stands on the scaled spot; the open crossing beside it.'],
  'shortcut:subura-roofs-east:from': [293, -21, 'The scaled spot is on closed, planted ground; five steps aside.'],
  'course:campus:1': [-486, -823, 'A house stands on the spot; seven steps aside.'],
  'place:eros-desk': [-76, -176, 'Aquila’s house moved to its plot by the gate; his copyist’s desk goes with it, as far from the door as before.'],
  'place:treasury-steps': [-38, -17, 'Beside the front of the Temple of Saturn (plan v3.4.2).'],
  'place:auguraculum': [-128, -125, 'The hill is real there: the scaled spot lies in the hollow between the summits, and the augur watches from the Arx.'],
  'place:coops': [-121, -115, 'On the Arx, as far from the augur as before.'],
  'site:gaius': [95, -14, 'The Arch of Fabius and its street take the spot; five steps down the Via Sacra.'],
  'site:grain': [-32, 58, 'The Basilica Julia takes the turned spot; the open ground behind it.'],
  'site:vestal': [43, 66, 'Three steps from the turned spot, clear of the Atrium.'],
  'site:priest': [-14, -24, 'By the Rostra, clear of the streets (plan v3.4.2).'],
  'place:house-sacra': [91, -40, 'A house stands on the scaled spot; five steps aside.'],
  'place:aerarium-stair': [-50, -12, 'Below the treasury door, with it.'],
  'place:praetor-table': [-10, -42, 'Beside the praetor (plan v3.4.2).'],
  'place:vestals-house': [38, 74, 'The hill comes down to the turned spot; eight steps nearer the Temple of Vesta.'],
  'site:water': [-6, 1, 'The turned spot is two steps from where Lucius starts: four steps further on, so the start stays open.'],
  'site:knot': [-5, 7, 'Turned with the Forum they stood in front of Lucius’s nose at the start; four steps aside.'],
  'site:levy': [-3, -24, 'On the open square in sight of the Rostra (plan v3.4.2).'],
  'site:praetor': [-13, -39, 'Before the Rostra, at its new place (plan v3.4.2).'],
  'site:mundus': [-17, -46, 'Beside the Rostra, where it was (plan v3.4.2).'],
  'place:auction-spear': [-12, -29, 'Before the Rostra (plan v3.4.2).'],
  'place:apollo-medicus': [-259, -11, 'The Temple of Apollo Medicus has its real place beside the Theatre of Marcellus: at the foot of its steps (plan v3.5.10).'],
  'teacher:apollo-medicus': [-256, -10, 'In the same forecourt, beside the steps (plan v3.5.10).'],
  'quest:grain-table': [28, -16, 'Turned with the Forum; plan v3.4 says the same.'],
}
export const moved = (key) => {
  const m = MAP.version === 2 && Object.hasOwn(moves, key) && moves[key]
  return m ? { x: m[0], z: m[1] } : null
}
// For a table of things with ids: .map(put('teacher:')). At scale 1 each comes back as it was.
export const put = (kind) => (o) => {
  const [x, z] = placed(o.x, o.z)
  return Object.assign(o, { x, z }, moved(kind + o.id))
}
// The two running courses keep their shape and length, so times and medals hold (courses.js). The Circus lap stays about
// the middle of the Circus; the Campus one keeps its place by the bathing place, where the swim goes in.
const HEART = { circus: [18, 338], campus: [-400, -656] }
export function onCourse(id, x, z) {
  const [a, b] = HEART[id],
    [u, v] = id === 'campus' ? bank(a, b) : [city(a), city(b)]
  return { x: u + x - a, z: v + z - b }
}
