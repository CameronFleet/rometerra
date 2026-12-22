// M2-W11 (streets): open ground the houses keep clear of: every quest place, compitum, temple rite,
// arena shrine, vow teacher, athletics course gate and shortcut end ([x, z, radius m]). Houses are turned
// to their streets now, so their corners reach where the old square ones did not; these keep the places
// that quests and skills send Lucius to standing on open ground. tests/streets.test.js checks this list
// still covers every such place.
import { city } from './extent.js'
export const clearings = [
  [70, -30, 4], // place:house-sacra
  [30, 120, 4], // place:house-palatine
  [150, -20, 4], // place:house-carinae
  [118, -78, 4], // place:house-subura
  [20, -250, 4], // place:house-quirinal
  [-30, -15, 4], // place:treasury-steps
  [-48, -10, 4], // place:aerarium (M2-W6)
  [-46, 1, 4], // place:aerarium-stair (the vault thief's fight, 20 Dec)
  [-130, -67, 4], // place:auguraculum
  [-124, -59, 4], // place:coops
  [593, -232, 4], // place:fuller-house
  [628, -218, 4], // place:pits-shrine
  [636, -210, 14], // place:puticuli
  [601, -222, 4], // place:esquiline-gate
  [150, -62, 4], // pietas:compitum-subura
  [110, -80, 4], // pietas:compitum-argiletum
  [150, -100, 4], // pietas:compitum-clivus
  [190, -80, 4], // pietas:compitum-fullers
  [185, -40, 4], // pietas:compitum-patricius
  [-78, 44, 4], // pietas:compitum-tuscus
  [-150, 420, 4], // pietas:compitum-armilustrium
  [-48, -9, 4], // pietas:rite-saturn
  [15, 30, 4], // pietas:rite-castor
  [38, 34, 4], // pietas:rite-vesta
  [-183, 301, 4], // vows:cacus
  [1, 14, 4], // vows:curtius
  [-224, -176, 4], // vows:ara-martis
  [-214, 2, 4], // vows:apollo-medicus
  [46, 40, 4], // vows:aedes-vestae
  [609, -219, 4], // lemures:gate
  [-80, 286, 4], // course:circus0
  [-22, 326, 4], // course:circus1
  [43, 372, 4], // course:circus2
  [101, 412, 4], // course:circus3
  [123, 411, 4], // course:circus4
  [116, 390, 4], // course:circus5
  [58, 350, 4], // course:circus6
  [-7, 304, 4], // course:circus7
  [-65, 264, 4], // course:circus8
  [-87, 265, 4], // course:circus9
  [-230, -560, 4], // course:campus0
  [-300, -640, 4], // course:campus1
  [-372, -658, 4], // course:campus2
  [-400, -656, 4], // course:campus3
  [-420, -500, 4], // course:campus4
  [-330, -430, 4], // course:campus5
  [-190, -360, 4], // course:campus6
  [-200, -460, 4], // course:campus7
  [-71, 53, 4], // shortcut:velabrum-gap0
  [-95, 121, 4], // shortcut:velabrum-gap1
  [53, -90, 4], // shortcut:subura-roofs-west0
  [115, -50, 4], // shortcut:subura-roofs-west1
  [-21, 33, 4], // shortcut:basilica-scaffold0
  [-15, 6, 4], // shortcut:basilica-scaffold1
  [-460, 28, 4], // shortcut:swim-tiber0
  [-460, 94, 4], // shortcut:swim-tiber1
  [-98, 272, 4], // shortcut:aventine-stair0
  [-181, 295, 4], // shortcut:aventine-stair1
  [-145, -28, 4], // shortcut:tarpeian-descent0
  [-192, -10, 4], // shortcut:tarpeian-descent1
  [238, -18, 4], // shortcut:subura-roofs-east0
  [560, -236, 4], // shortcut:subura-roofs-east1
  [150, 445, 4], // place:porta-capena (M2-W7)
  [-55, -121, 4], // place:eros-desk (M2-W7)
  [40, 110, 4], // place:litter-rank (M2-W7)
  [6, -25, 4], // place:auction-spear (M2-W7)
  [-14, -28, 4], // place:praetor-table (M2-W7)
  [-205, 230, 4], // place:sublician-bank (M2-W7)
  [-44, -4, 4], // place:clerks-table (M2-W7)
  [52, 44, 4], // place:vestals-house (M2-W7)
  [170, 470, 4], // place:camenae-spring (M2-W7)
  [-211, 4, 4], // place:apollo-medicus (M2-W7)
  [-221, -173, 4], // place:ara-martis (M2-W7)
].map(([x, z, r]) => [city(x), city(z), r])
