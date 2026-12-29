// Where the people of a quest scene stand (blind playtest, 21 Dec: "people you are talking to can't be seen").
// Pure (Node-tested). The camera frames whoever is speaking (view.js frameTalk), so it needs their real spot:
// - people world.js draws (site), people baked into the Hearth's sets (hearth-view.js castle, by offset);
// - stand-ins: speakers who had no figure at all at their step (Vettia, Philo, the looter, Dama, the carter and his
//   carriage, Pudens at the letter round, ...). cutscene-set.js builds them; view.js shows them for the step only.
import { sites } from '../city/world.js'
import { places } from '../game/registry.js'
import { castKey } from '../ui/presentation.js'
import { CELSA, SURA } from '../../quests/races.js' // races

const site = (id) => ({ site: id })
const by = (dx, dz) => ({ dx, dz }) // baked in the set, measured from the place
const stand = (dx, dz, look) => ({ dx, dz, look }) // a stand-in, measured from the place
const near = (look) => ({ near: true, look }) // a stand-in wherever Lucius stops (no fixed spot)

// place → cast key → spot. The first key is the one a choice or hand-over panel is about.
export const spots = {
  flavia: { flavia: site('flavia') },
  hilarus: { doorman: site('hilarus') },
  rex: { rex: site('rex') },
  aquila: { aquila: site('aquila') },
  murrius: { landlord: site('murrius') },
  gaius: { gaius: site('gaius') },
  porter: { porter: site('porter') },
  mettius: { rider: site('mettius'), crowd: stand(-2.6, 1.2, 'crowd'), rumour: site('gellia'), flavia: site('flavia') },
  septimus: { gateguard: site('septimus'), carter: stand(-3.4, 1.4, 'carter') },
  'aquila-saturn': { aquila: site('aquila-saturn'), 'consul-man': stand(1.7, 1.5, 'corax'), gang: stand(-1.7, 1.7, 'ursus') },
  'treasury-steps': { aquila: by(-1.2, -0.8) },
  auguraculum: { augur: by(-0.4, -0.8), 'consul-man': by(2.2, 4.4), pullarius: by(4.6, 7.6) },
  coops: { pullarius: by(-1.4, -0.4), rival: by(2.6, 0.2), keeper: by(-3.4, 1.2), augur: by(2.3, 2.7), 'consul-man': by(-1.5, 3.1) },
  'fuller-house': { paterfamilias: by(-1.4, -0.6) },
  'house-palatine': { matron: stand(1.6, -1.7, 'vettia') },
  'house-carinae': { steward: stand(1.6, -1.7, 'philo') },
  'house-subura': { looter: stand(1.7, -1.6, 'looter') },
  'house-quirinal': { oldporter: stand(1.6, -1.7, 'dama') },
  capitol: { keeper: near('pudens') }, // the last three letters of the First Day
  baths: { bathkeeper: near('bathkeeper') },
  // races: Celsa is drawn by circus-race.js, always.
  'race-stables': { celsa: by(...CELSA), sura: stand(...SURA, 'sura') },
  // The rent: Murrius catches Lucius in the street (the step has no place).
  rent: { landlord: near('murrius') },
  // games: the fighting school and the arena gate (Pontia herself is drawn by bout-view.js, always).
  'sand-school': { bucco: stand(1.9, -1.6, 'bucco'), trainer: stand(-1.9, -1.9, 'thallus') },
  'sand-gate': { pontia: by(1.4, -1.6), bucco: stand(-1.5, -1.6, 'bucco') },
}
// The cast key speaking a line, or null for Lucius, the narrator and anyone unknown.
export function speakerKey(name) {
  const k = castKey(name)
  return !k || k === 'lucius' || k === 'narrator' ? null : k
}
// A spot's ground position: { x, z, site?, look? }, or null (a `near` spot has none until Lucius is there).
export function castSpot(at, key) {
  const list = spots[at]
  if (!list) return sites[at]?.x != null && ['talk', 'voice', 'trade'].includes(sites[at].type) ? { x: sites[at].x, z: sites[at].z, site: at } : null
  const q = list[key] || (key == null ? Object.values(list)[0] : null)
  if (!q) return null
  if (q.site) return sites[q.site] ? { x: sites[q.site].x, z: sites[q.site].z, site: q.site } : null
  if (q.near) return { near: true, look: q.look }
  const o = places[at] || sites[at]
  return o ? { x: o.x + q.dx, z: o.z + q.dz, look: q.look } : null
}
// Everyone with a figure at a place (obstacles for each other's shots).
export const castAt = (at) => Object.keys(spots[at] || {}).map((k) => ({ key: k, ...castSpot(at, k) })).filter((q) => q.x != null || q.near)
// The cast keys who speak in a step (its lines and its choices' answers).
export const stepCast = (step) => [...new Set([...(Array.isArray(step?.lines) ? step.lines : []), ...(step?.options || []).flatMap((o) => o.reply || [])].map((l) => Array.isArray(l) && speakerKey(l[0])).filter(Boolean))]
// The stand-ins of a place.
export const standInsAt = (at) => castAt(at).filter((q) => q.look)
