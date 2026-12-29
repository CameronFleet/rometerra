import { PLACE } from '../../src/landmarks/aerarium.js'
import { at } from '../../src/city/city-turn.js'
import { moved } from '../../src/map/places-2.js'
import { great, without } from '../../src/landmarks/great.js'
import { nearest, objects } from '../../src/city/world.js'

import { MAP } from '../../src/map/extent.js'
import { decks, bridgeNames } from '../../src/map/geography.js'

const bridge=decks[bridgeNames.indexOf('Aemilius')]
// The western landing is downstream of the bridge, beyond the last
// house. The two maps have different embankments and bridge approaches.
const [west,south]=MAP.version===2?[30,10]:[23,12]
const quay={x:bridge.x-west,z:bridge.z+south}
export const riverYaw=Math.atan2(7-west,south)
const hall = objects.find(o => o.kind === 'diribitorium')
const table = hall && Number.isFinite(hall.yaw)
  ? without({ ...hall, c:Math.cos(hall.yaw), s:Math.sin(hall.yaw) },-14,5)
  : at(-44,-4)
const site = (name, point, radius = 1.5) => ({ name, ...nearest(point), radius })
const vault = name => site(name, PLACE)
export const places = {
  'saturn-steps':vault('Saturn’s steps'),
  vestibule:vault('The bronze doors'),
  'gold-bay':vault('First bay'),
  'silver-bay':vault('Second bay'),
  'mixed-bay':vault('Third bay'),
  hall:site('The counting hall',table),
  basilica:site('Basilica Aemilia',great.aemilia ? without(great.aemilia,-12,18) : at(21,-24),11),
  forum:site('Forum paving',at(-25,-9)),
  table:site('The praetor’s table',{ ...at(-14,-28),...moved('place:praetor-table') }),
  bank:site('Below the Aemilian bridge',quay)
}
