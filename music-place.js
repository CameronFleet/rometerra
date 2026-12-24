// Which music belongs where he is: the words of music.json's `where`, the closest first. A word without a piece is silence, so a
// place is quiet until its batch comes, and needs nothing here then.
//   at: { bout, race, fight, bath, region, quarter, inside, light }   light: 'day', 'dusk', 'night' (lighting.js: a quest sets it)
const quarters = { 'Forum Romanum': 'forum', Palatium: 'palatine', Capitoline: 'temple' }
export function placeWords({ bout, race, fight, bath, region, quarter = '', inside, light = 'day' } = {}) {
  if (bout) return ['bout']
  if (race) return ['race'] // (its music is told by the race itself: music.js racing())
  if (fight) return ['fight']
  if (bath) return ['baths']
  if (region) return !quarter.startsWith('Ostia') ? ['road'] : light === 'day' ? ['ostia'] : ['ostia-dusk', 'ostia']
  if (light === 'night') return ['night']
  if (inside) return ['inside']
  return [quarters[quarter] || 'street']
}
