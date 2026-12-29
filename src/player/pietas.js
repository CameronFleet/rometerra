// M2 (W3): Pietas training (spec §7.3, W1's "Numbers for M2" §1).
// - Offering rounds at the Lares Compitales, the crossroads shrines: a 5 s rite with a lamp,
//   a honey cake, wine or oil; each shrine then rests 60 s, so a round of the six Subura compita
//   (40-60 m apart) is the method. The day's first offering pays double and raises Favour
//   with the god of the last vow made.
// - Temple rites (Pietas 10) at the Temple of Saturn, the Temple of Castor and Vesta's precinct:
//   the rite rhythm game (slice-games.js, ~75 s) for one offering; 100 XP + 4 a level above 10,
//   +50% on a festival of the story calendar.
// Numbers live in tuning.js (TUNE.pietas). Pure: no DOM.
//
// Save: s.pietas = { day?: integer (days since 1970, local), god?: vow id, rested?: { shrineId: unix s } }.
import { put } from '../map/places-2.js'
import { TUNE } from './tuning.js'
import { skillOpen } from '../buildings/gates.js'
import { level } from './xp.js'
import { items } from '../game/game.js'
import { vows } from '../quests/vows.js'
import { day } from '../game/calendar.js'

// The compita: six in the Subura (a round), two elsewhere. Walkable crossings (tests check).
export const crossroads = [
  { id: 'compitum-subura', name: 'Compitum of the Subura', sub: 'Lares Compitales · Subura', x: 150, z: -62 },
  { id: 'compitum-argiletum', name: 'Compitum at the Argiletum end', sub: 'Lares Compitales · Subura', x: 110, z: -80 },
  { id: 'compitum-clivus', name: 'Compitum on the Clivus Suburanus', sub: 'Lares Compitales · upper Subura', x: 150, z: -100 },
  { id: 'compitum-fullers', name: 'Compitum of the Fullers', sub: 'Lares Compitales · Subura', x: 190, z: -80 },
  { id: 'compitum-patricius', name: 'Compitum of the Vicus Patricius', sub: 'Lares Compitales · Subura', x: 185, z: -40 },
  { id: 'compitum-carinae', name: 'Compitum below the Carinae', sub: 'Lares Compitales · Subura', x: 150, z: -20 },
  { id: 'compitum-tuscus', name: 'Compitum of the Vicus Tuscus', sub: 'Lares Compitales · Velabrum', x: -78, z: 44 },
  { id: 'compitum-armilustrium', name: 'Compitum of the Armilustrium', sub: 'Lares Compitales · Aventine', x: -150, z: 420 },
].map(put('compitum:'))
// Where temple rites are held (W1: Saturn, Castor, Vesta's precinct).
export const temples = [
  { id: 'rite-saturn', name: 'Temple of Saturn', sub: 'Temple rite · Pietas 10', x: -48, z: -9 },
  { id: 'rite-castor', name: 'Temple of Castor', sub: 'Temple rite · Pietas 10', x: 15, z: 30 },
  { id: 'rite-vesta', name: 'Vesta’s precinct', sub: 'Temple rite · Pietas 10', x: 38, z: 34 },
].map(put('rite:'))
// Festivals of the story calendar (day of the pre-Julian year 49 BC): rites pay +50%.
export const festivals = [
  ['Lupercalia', 2, 15, 15],
  ['Parentalia', 2, 13, 21],
  ['Quirinalia', 2, 17, 17],
  ['Terminalia', 2, 23, 23],
  ['Liberalia', 3, 17, 17],
  ['Quinquatrus', 3, 19, 19],
  ['Fordicidia', 4, 15, 15],
  ['Cerialia', 4, 19, 19],
  ['Parilia', 4, 21, 21],
  ['Lemuria', 5, 9, 9],
].map(([name, m, a, b]) => ({ name, from: day(m, a), to: day(m, b) }))
export const festival = (d) => festivals.find((f) => d >= f.from && d <= f.to) || null

export const shrineById = (id) => crossroads.find((c) => c.id === id)
export const today = (now = Date.now()) => Math.floor((now - new Date(now).getTimezoneOffset() * 60000) / 86400000)
const P = (s) => (s.pietas ??= {})
// What can be offered from the bag, best first.
export const offerable = (s) => Object.keys(TUNE.pietas.offerings).filter((k) => s.bag?.[k] > 0)
export const dailyDue = (s, now = Date.now()) => P(s).day !== today(now)
// Seconds this shrine still rests after its last offering (0 = ready).
export function resting(s, id, now = Date.now()) {
  const at = s.pietas?.rested?.[id]
  return at ? Math.max(0, Math.ceil(at + TUNE.pietas.shrineRest - now / 1000)) : 0
}
// Offer one item at a crossroads shrine (after the 5 s rite). Returns a message, or false.
export function offer(s, item, id = null, now = Date.now()) {
  if (!skillOpen(s, 'Pietas')) return false
  const base = TUNE.pietas.offerings[item]
  if (!base || !(s.bag?.[item] > 0)) return false
  if (id && resting(s, id, now)) return false
  if (!--s.bag[item]) delete s.bag[item]
  if (id) {
    const r = (P(s).rested ??= {})
    r[id] = Math.floor(now / 1000)
    // Keep only the shrines still resting (the save stays small).
    for (const k of Object.keys(r)) if (k !== id && !resting(s, k, now)) delete r[k]
  }
  const first = dailyDue(s, now)
  const xp = base * (first ? TUNE.pietas.daily : 1)
  s.xp.Pietas = (s.xp.Pietas || 0) + xp
  let note = ''
  if (first) {
    P(s).day = today(now)
    const god = vows[P(s).god] ? P(s).god : 'jupiter'
    const f = ((s.vows ??= { known: [] }).favour ??= {})
    f[god] = Math.max(-100, Math.min(100, (f[god] || 0) + TUNE.pietas.dailyFavour))
    note = ' · the day’s first · Favour with ' + vows[god].name.replace('Vow to ', '').replace(' (minor)', '') + ' +' + TUNE.pietas.dailyFavour
  }
  return (items[item]?.[0] || item) + ' offered to the Lares · +' + xp + ' Pietas XP' + note
}
// Temple rites. The offering a rite would use, best first (savillum, myrtle, lamp, libum, wine).
export const riteOffering = (s) => TUNE.pietas.riteOfferings.find((k) => s.bag?.[k] > 0) || null
// Why a rite can't be held now ('' when it can).
export function riteBlocked(s) {
  const r = TUNE.pietas.rite
  if (!skillOpen(s, 'Pietas')) return 'Learn Pietas first'
  if (level(s.xp.Pietas || 0) < r.level) return 'Pietas ' + r.level
  if (!riteOffering(s)) return 'Bring an offering (a lamp, a cake or wine)'
  return ''
}
// The rite game's data (slice-games.js rite: rounds, bpm, xp).
export const riteData = () => ({ rounds: TUNE.pietas.rite.rounds, bpm: TUNE.pietas.rite.bpm, xp: riteXp(1) })
// XP for a kept rite at Pietas lv on story day d.
export function riteXp(lv, d = 0) {
  const r = TUNE.pietas.rite
  return Math.round((r.xp + r.perLevel * Math.max(0, lv - r.level)) * (festival(d) ? r.festival : 1))
}
// Begin: the offering is spent. Returns its key, or null.
export function riteStart(s) {
  if (riteBlocked(s)) return null
  const k = riteOffering(s)
  if (!--s.bag[k]) delete s.bag[k]
  return k
}
// After the rite: XP from the game's result ({ won, quality }). A broken rhythm pays 15%.
export function riteDone(s, result) {
  const full = riteXp(level(s.xp.Pietas || 0), s.calendar || 0)
  const xp = result?.won ? full : Math.round(full * 0.15)
  s.xp.Pietas = (s.xp.Pietas || 0) + xp
  return xp
}
