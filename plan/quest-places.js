// Open places the later quests need, by id. New-city metres; `at` is filled in and tested on the final plan. r = clear level circle, box = clear level ground.
export const wanted = [
  { id: 'grain-table', where: 'the Forum, close to the Rostra', r: 7 },
  { id: 'libitina-grove', where: 'the Esquiline, just inside the gate', box: [15, 15], basis: 'the grove is certain, its place only probable' },
  { id: 'velabrum-wall', where: 'the Velabrum by the forge, on the river side', box: [10, 4] },
  { id: 'prima-room', where: 'the Velabrum, behind the oil shops: a plot whose door is on a street', plot: true },
  { id: 'castor-steps', where: 'the foot of the steps of the Temple of Castor', r: 3 },
  { id: 'drain-mouth', where: 'the river bank by the bridge, where the great drain comes out', r: 7 },
]
export const routes = [['prima-room', 'castor-steps', 'on foot, no stairs'], ['castor-steps', 'drain-mouth', 'on foot']]
// The Velabrum has to be the lowest ground between the Forum and the river.
