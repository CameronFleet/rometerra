// Each parcel is carried in the job record. It cannot be sold, lost or dropped.
export const jobs = {
  vendor: [
    'A basket of figs',
    'flavia',
    'Take these ripe figs to Flavia before the heat spoils them.',
    'Cooking',
    1,
  ],
  praetor: ['Under seal', 'eques', 'Carry my sealed tax roll to Numerius across the Forum.', 'Scribing', 2],
  eques: [
    'A line of credit',
    'titus',
    'Tell Titus I will cover the cost of his next cartload.',
    'Oratory',
    2,
  ],
  priest: [
    'Wash the steps',
    'priest',
    'Draw spring water in the Forum and bring it back to wash my temple steps.',
    'Harvest',
    2,
    'water',
  ],
  porter: [
    'The unmarked jar',
    'nia',
    'Stow this amphora with Nysa at the Salt Quay. Keep it upright.',
    'Streetwise',
    2,
  ],
  runner: ['Fire the kiln', 'gaius', 'Bring Gaius the order for six new lamps.', 'Pottery', 2],
  vestal: [
    'Sacred flour',
    'livia',
    'Reap spelt in the gardens and take it to Livia to roast for the Vestals.',
    'Harvest',
    3,
    'grain',
  ],
  veteran: ['Sore feet', 'priest', 'Aulus has blisters again. Bring him this pot of salve.', 'Medicine', 3],
}
export const jobIcons = {
  vendor: 'figs',
  praetor: 'scroll',
  eques: 'coin',
  priest: 'water',
  porter: 'vase',
  runner: 'lamp',
  vestal: 'grain',
  veteran: 'sandals',
}
export function available(s, id) {
  return Object.hasOwn(jobs, id) && !s.errand && !s.parked && !(s.rests[id] > s.played)
}
export function accept(s, id) {
  if (!available(s, id)) return false
  s.errand = id
  return true
}
export function deliver(s, id) {
  const j = jobs[s.errand]
  if (!j || j[1] !== id) return false
  if (j[5]) {
    if (!s.bag[j[5]]) return false
    if (!--s.bag[j[5]]) delete s.bag[j[5]]
  }
  s.gold += j[4]
  s.xp[j[3]] += 6
  s.rests[s.errand] = s.played + 90
  s.errand = ''
  return j[0] + ' · +' + j[4] + ' d · +6 ' + j[3] + ' XP'
}
