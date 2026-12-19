// M2 (W3): Pietas training (spec §7.3). Offerings at the Lares Compitales, the crossroads
// shrines of the city's neighbourhoods (a lamp, a honey cake, wine), a daily Favour for the
// first offering of the day, and short festival rites at two of the shrines (the rite rhythm
// game from slice-games.js, shortened). Numbers live in tuning.js (TUNE.pietas). Pure: no DOM.
//
// Save: s.pietas = { day?: integer (days since 1970, local), god?: vow id, rites?: { shrineId: seconds } }.
import { TUNE } from './tuning.js'
import { skillOpen } from './gates.js'
import { level } from './xp.js'
import { items } from './game.js'
import { vows } from './vows.js'

// The compita: crossroads shrines of the Lares (the Compitalia was their festival; the
// Parentalia honoured the family dead, at the tombs outside the gates [H]). Positions are
// walkable crossings in each quarter (checked by tests/m2-skills.test.js).
export const crossroads = [
  { id: 'compitum-subura', name: 'Compitum of the Subura', sub: 'Lares Compitales · Subura', x: 150, z: -62, rite: 'compitalia' },
  { id: 'compitum-clivus', name: 'Compitum on the Clivus Suburanus', sub: 'Lares Compitales · upper Subura', x: 205, z: -130 },
  { id: 'compitum-argiletum', name: 'Compitum of the Argiletum', sub: 'Lares Compitales · Argiletum', x: 46, z: -72 },
  { id: 'compitum-tuscus', name: 'Compitum of the Vicus Tuscus', sub: 'Lares Compitales · Velabrum', x: -78, z: 44 },
  { id: 'compitum-esquiline', name: 'Compitum by the Esquiline gate', sub: 'Lares Compitales · Esquiline', x: 566, z: -204, rite: 'parentalia' },
  { id: 'compitum-armilustrium', name: 'Compitum of the Armilustrium', sub: 'Lares Compitales · Aventine', x: -150, z: 420 },
  { id: 'compitum-transtiberim', name: 'Compitum across the Tiber', sub: 'Lares Compitales · Transtiberim', x: -500, z: 200 },
  { id: 'compitum-campus', name: 'Compitum on the Campus', sub: 'Lares Compitales · Campus Martius', x: -262, z: -206 },
]
export const shrineById = (id) => crossroads.find((c) => c.id === id)
export const today = (now = Date.now()) => Math.floor((now - new Date(now).getTimezoneOffset() * 60000) / 86400000)
const P = (s) => (s.pietas ??= {})
// What can be offered from the bag, best first.
export const offerable = (s) => Object.keys(TUNE.pietas.offerings).filter((k) => s.bag?.[k] > 0)
// The day's first offering at a crossroads shrine still to make?
export const dailyDue = (s, now = Date.now()) => P(s).day !== today(now)
// Offer one item at a crossroads shrine. Returns a message, or false (with no change).
export function offer(s, item, now = Date.now()) {
  if (!skillOpen(s, 'Pietas')) return false
  const base = TUNE.pietas.offerings[item]
  if (!base || !(s.bag?.[item] > 0)) return false
  if (!--s.bag[item]) delete s.bag[item]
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
  return items[item][0] + ' offered to the Lares · +' + xp + ' Pietas XP' + note
}
// Festival rites. Why a rite can't be held here now ('' when it can).
export function riteBlocked(s, shrine, now = Date.now()) {
  const r = TUNE.pietas.rite[shrine?.rite]
  if (!r) return 'No festival here'
  if (!skillOpen(s, 'Pietas')) return 'Learn Pietas first'
  if (level(s.xp.Pietas || 0) < r.level) return 'Pietas ' + r.level
  const last = P(s).rites?.[shrine.id]
  if (last && now / 1000 - last < TUNE.pietas.riteCooldown) return 'The neighbours are still clearing up'
  return ''
}
// The rite game's data (slice-games.js rite: rounds, bpm, xp).
export const riteData = (shrine) => {
  const r = TUNE.pietas.rite[shrine.rite]
  return { rounds: r.rounds, bpm: r.bpm, xp: r.xp }
}
// After the rite: XP from the game's result ({ won, xp }), and the cooldown starts.
export function riteDone(s, shrine, result, now = Date.now()) {
  const r = TUNE.pietas.rite[shrine?.rite]
  if (!r) return 0
  ;(P(s).rites ??= {})[shrine.id] = Math.floor(now / 1000)
  const xp = result?.won ? Math.max(1, Math.round(result.xp || r.xp)) : Math.round(r.xp * 0.15)
  s.xp.Pietas = (s.xp.Pietas || 0) + xp
  return xp
}
export const riteName = (k) => (k === 'parentalia' ? 'Parentalia' : 'Compitalia')
