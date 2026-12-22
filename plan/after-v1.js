// Every change to the plan after version 1 (tag map-v1), newest last. Nothing else moves without a line here.
// Fixed since v1: the 1.25 scale, the size, place and facing of every landmark, the hills' tops, the streets' keys.
// Free to change: single plots and lanes, where a street bends round a landmark, details inside the forums, the outer ring, the grand houses on the Palatine.
export const since = [
  { date: '2026-12-22', what: 'Baths of Caracalla 241 x 234 (was 194 x 194), Temple of Jupiter 53 x 62 (was 53 x 59)', why: 'true proportions; the hot room keeps a good size', tell: ['pm', 'models lead'] },
  { date: '2026-12-22', what: 'Lanes behind the main streets are crooked, with small crossroads, yards and gardens; every plot number is new', why: 'the old quarters grew, they were not laid out', tell: ['pm'] },
  { date: '2026-12-22', what: 'Forum of Trajan 1.25 m wider to the south-west, so it shares a wall with Caesar\u2019s', why: 'the five forums are modelled as one set', tell: ['pm', 'models lead'] },
  { date: '2026-12-22', what: 'Terrace of Jupiter, 65 x 90 at height 26, and the four ways up the Capitoline and Palatine are cut into the hills', why: 'they were only lines', tell: ['pm', 'whoever models the Capitoline'] },
  { date: '2026-12-22', what: 'Outside the walls: tombs along the roads, market gardens, villas (ring.json)', why: 'it was blank ground', tell: ['pm'] },
  // { date: '2026-12-22', what: '', why: '', tell: ['pm'] },
]
