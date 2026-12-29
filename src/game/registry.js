// M1: registries that later work packages fill. Pure: no DOM.
// - Mini-games (W4): registerMinigame(id, { create, tick, input, info, draw?, regions?,
//   pointer?, key?, height? }). create(opts) returns a state with the minigames.js
//   fields (id, status 'play' | 'won' | 'lost', time, limit, score, need, misses,
//   maxMisses, last, reason); info = { goal, touch, keys, fact, source }.
// - Bosses (W5): registerBoss(id, { name, start(ctx) → stop(), info? }). start is
//   called by the quest runner with { s, view, mount, onEnd(status), vowModifiers }.
// - Places (W6): registerPlace(id, { name, x, z }) for quest locations that are not
//   world.js sites or residents (Aquila's house, the Aerarium interior...).
import { moved } from '../map/places-2.js' // where map 2 needs more than a plain 1.25
export const minigames = {}
export const bosses = {}
export const places = {}
const need = (id, spec, keys) => {
  if (typeof id !== 'string' || !id) throw new Error('registry id must be a string')
  for (const k of keys) if (spec?.[k] === undefined) throw new Error(id + ': missing ' + k)
}
export function registerMinigame(id, spec) {
  need(id, spec, ['create', 'tick', 'input', 'info'])
  minigames[id] = spec
  return spec
}
export function registerBoss(id, spec) {
  need(id, spec, ['name', 'start'])
  bosses[id] = spec
  return spec
}
export function registerPlace(id, spec) {
  need(id, spec, ['name', 'x', 'z'])
  places[id] = { id, ...spec, ...moved('place:' + id) }
  return places[id]
}
// - Papers (W3/W6): registerPaper(id, { name, kind, text, date? }): documents the
//   player can open and read in Journal → Papers (s.papers holds the ids).
export const papers = {}
export function registerPaper(id, spec) {
  need(id, spec, ['name', 'kind', 'text'])
  papers[id] = { id, ...spec }
  return papers[id]
}
