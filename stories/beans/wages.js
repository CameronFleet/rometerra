import { wages } from '../parts/wages.js'
import { at } from './rules.js'

// The old page: 0 card, 1 ask, 2 instruct, 3 rite, 4 lamps and bread, 5 vow, 6 the pits, 7 reading.
// A rite already performed counts, whatever else is missing.
// The fight in the pits never had a wage in the quest. Its key only marks the place.
const pay = wages('beans',[
  { quest:'beans', step:3, key:'rite', resume:at.vow },
  { quest:'beans', step:4, key:'bread', resume:at.vow },
  { quest:'beans', step:6, key:'guest', resume:at.book },
  { quest:'beans', step:'final', key:'fee', resume:at.choice }
])
export const { replaces, trails, convert, legacyRegistry, reconcile } = pay
