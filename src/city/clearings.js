// M2-W11 (streets): open ground the houses keep clear of: every quest place, compitum, temple rite,
// arena shrine, vow teacher, athletics course gate and shortcut end ([x, z, radius m, whose it is]). Houses are turned
// to their streets now, so their corners reach where the old square ones did not; these keep the places
// that quests and skills send Lucius to standing on open ground. tests/streets.test.js checks this list
// still covers every such place.
import { placed } from './city-turn.js'
import { moved, onCourse } from '../map/places-2.js'
export const clearings = [
  [70, -30, 4, 'place:house-sacra'],
  [30, 120, 4, 'place:house-palatine'],
  [150, -20, 4, 'place:house-carinae'],
  [118, -78, 4, 'place:house-subura'],
  [20, -250, 4, 'place:house-quirinal'],
  [-30, -15, 4, 'place:treasury-steps'],
  [-48, -10, 4, 'place:aerarium'], // (M2-W6)
  [-46, 1, 4, 'place:aerarium-stair'], // (the vault thief's fight, 20 Dec)
  [-130, -67, 4, 'place:auguraculum'],
  [-124, -59, 4, 'place:coops'],
  [593, -232, 4, 'place:fuller-house'],
  [628, -218, 4, 'place:pits-shrine'],
  [636, -210, 14, 'place:puticuli'],
  [601, -222, 4, 'place:esquiline-gate'],
  [150, -62, 4, 'compitum:compitum-subura'],
  [110, -80, 4, 'compitum:compitum-argiletum'],
  [150, -100, 4, 'compitum:compitum-clivus'],
  [190, -80, 4, 'compitum:compitum-fullers'],
  [185, -40, 4, 'compitum:compitum-patricius'],
  [-78, 44, 4, 'compitum:compitum-tuscus'],
  [-150, 420, 4, 'compitum:compitum-armilustrium'],
  [-48, -9, 4, 'rite:rite-saturn'],
  [15, 30, 4, 'rite:rite-castor'],
  [38, 34, 4, 'rite:rite-vesta'],
  [-183, 301, 4, 'shrine:cacus'],
  [1, 14, 4, 'shrine:curtius'],
  [-224, -176, 4, 'teacher:ara-martis'],
  [-214, 2, 4, 'teacher:apollo-medicus'],
  [46, 40, 4, 'teacher:aedes-vestae'],
  [609, -219, 4, 'lemures:gate'],
  [-80, 286, 4, 'course:circus:start'],
  [-22, 326, 4, 'course:circus:0'],
  [43, 372, 4, 'course:circus:1'],
  [101, 412, 4, 'course:circus:2'],
  [123, 411, 4, 'course:circus:3'],
  [116, 390, 4, 'course:circus:4'],
  [58, 350, 4, 'course:circus:5'],
  [-7, 304, 4, 'course:circus:6'],
  [-65, 264, 4, 'course:circus:7'],
  [-87, 265, 4, 'course:circus:8'],
  [-230, -560, 4, 'course:campus:start'],
  [-300, -640, 4, 'course:campus:0'],
  [-372, -658, 4, 'course:campus:1'],
  [-400, -656, 4, 'course:campus:2'],
  [-420, -500, 4, 'course:campus:3'],
  [-330, -430, 4, 'course:campus:4'],
  [-190, -360, 4, 'course:campus:5'],
  [-200, -460, 4, 'course:campus:6'],
  [-71, 53, 4, 'shortcut:velabrum-gap:from'],
  [-95, 121, 4, 'shortcut:velabrum-gap:to'],
  [53, -90, 4, 'shortcut:subura-roofs-west:from'],
  [115, -50, 4, 'shortcut:subura-roofs-west:to'],
  [-21, 33, 4, 'shortcut:basilica-scaffold:from'],
  [-15, 6, 4, 'shortcut:basilica-scaffold:to'],
  [-460, 28, 4, 'shortcut:swim-tiber:from'],
  [-460, 94, 4, 'shortcut:swim-tiber:to'],
  [-98, 272, 4, 'shortcut:aventine-stair:from'],
  [-181, 295, 4, 'shortcut:aventine-stair:to'],
  [-145, -28, 4, 'shortcut:tarpeian-descent:from'],
  [-192, -10, 4, 'shortcut:tarpeian-descent:to'],
  [238, -18, 4, 'shortcut:subura-roofs-east:from'],
  [560, -236, 4, 'shortcut:subura-roofs-east:to'],
  [150, 445, 4, 'place:porta-capena'], // (M2-W7)
  [-55, -121, 4, 'place:eros-desk'], // (M2-W7)
  [40, 110, 4, 'place:litter-rank'], // (M2-W7)
  [6, -25, 4, 'place:auction-spear'], // (M2-W7)
  [-14, -28, 4, 'place:praetor-table'], // (M2-W7)
  [-205, 230, 4, 'place:sublician-bank'], // (M2-W7)
  [-44, -4, 4, 'place:clerks-table'], // (M2-W7)
  [52, 44, 4, 'place:vestals-house'], // (M2-W7)
  [170, 470, 4, 'place:camenae-spring'], // (M2-W7)
  [-211, 4, 4, 'place:apollo-medicus'], // (M2-W7)
  [-221, -173, 4, 'place:ara-martis'], // (M2-W7)
].map(([x, z, r, name]) => {
  const to = moved(name) || (name.startsWith('course:') && onCourse(name.split(':')[1], x, z))
  return to ? [to.x, to.z, r, name] : [...placed(x, z), r, name]
})
