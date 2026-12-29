// The two sliders in Settings (23 Dec 2026): how far one sees, and how finely it is drawn. Every distance and allowance that
// goes with them is here, and whoever draws something reads it from `sight`, each time it is used: a slider moves while the
// game runs. The middle step is the game as it was before there were sliders: every factor in it is 1, and every number the old one.
//   import { sight } from './detail.js'    things.reach * sight.full    (never kept in a variable of one's own)
// What the game lowers by itself (stream.js after the phone took the graphics away, traffic.js when frames run long) goes on
// from what is set here, always downwards.
import { begin, SMALL } from '../game/lean.js'
export const STEPS = 5, MIDDLE = 2, KEY = 'rometerra.detail'
export const NAMES = { draw: ['Very near', 'Near', 'Standard', 'Far', 'Very far'], quality: ['Lowest', 'Low', 'Standard', 'High', 'Highest'] }
const DRAW = {
  clear: [12, 18, 26, 45, 80], // metres past the lens's distance (from him) where the haze begins
  haze: [150, 205, 265, 345, 450], // and where nothing more can be seen
  reach: [130, 175, 221, 301, 406], // buildings whose middle is farther off than this are not drawn (`half`)
  depth: [0, 0, 382, 0, 0], // the lens draws nothing beyond (0: beyond the end of the haze, wherever that is: view.js)
  airNear: [100, 135, 170, 220, 290], // the haze seen from a lookout (great.js clearAt): begins, ends
  airFar: [280, 360, 440, 540, 640],
  out: [440, 440, 440, 540, 640], // houses, walls and plants are looked at as far as the haze, but never beyond this
  ground: [330, 330, 330, 410, 520], // the ground: there at once after a trip; sent for; may go
  groundLoad: [400, 430, 460, 570, 690],
  groundGone: [560, 650, 750, 850, 970],
  paving: [110, 130, 150, 200, 270], // the paving: shown; sent for; may go
  pavingLoad: [250, 330, 420, 480, 560],
  pavingGone: [450, 570, 700, 760, 840],
  folk: [0.7, 0.85, 1, 1.2, 1.45], // people, carts and animals, times what they were
}
const QUALITY = {
  pixels: [1, 1.4, 1.8, 2.25, 3], // dots to a point of the screen, at most
  pixelsPhone: [0.9, 1.15, 1.45, 1.75, 2],
  across: [1440, 1900, 2300, 3000, 3840], // dots across, at most
  shadow: [64, 1536, 2048, 3072, 4096], // the shadows' picture, dots a side
  shade: [0, 1, 1, 1, 1], // how dark they are: none at the lowest
  spread: [1, 0.85, 1, 1.25, 1.5], // the ground they cover
  full: [0.6, 0.8, 1, 1.25, 1.5], // how far off things stand in full
  most: [0.45, 0.7, 1, 1.4, 1.9], // how many of them, and their triangles
  greats: [48, 64, 80, 110, 150], // MB the great buildings may hold
  crowd: [0.4, 0.7, 1, 1.25, 1.5], // people and carts
  pages: [0.5, 0.75, 1, 1.4, 1.9], // room for the ground's small things (stream.js)
  shelf: [0.7, 0.85, 1, 1.25, 1.6],
}
// On a phone or a tablet the highest steps raise only what costs time, not what the game holds on to: when Safari throws a page
// away is known for no iPhone (nobody has measured it), so what is held there stays what has been played with until now.
const HELD_BACK = { shadow: 2048, spread: 1, greats: 80, pages: 1, shelf: 1 }
export const CROWD_MOST = Math.max(...QUALITY.crowd)
export const at = (draw, quality, small = false) => {
  const out = { draw, quality, small }
  for (const k in DRAW) out[k] = DRAW[k][draw]
  for (const k in QUALITY) out[k] = small && k in HELD_BACK ? Math.min(HELD_BACK[k], QUALITY[k][quality]) : QUALITY[k][quality]
  return out
}
const step = (n) => (Number.isInteger(n) && n >= 0 && n < STEPS ? n : MIDDLE)
// What this device remembers (never the saved journey: it may go to another device). Anything unreadable is the middle.
export function remembered(store) {
  try {
    const q = JSON.parse((store || globalThis.localStorage).getItem(KEY)) || {}
    return { draw: step(q.draw), quality: step(q.quality) }
  } catch {
    return { draw: MIDDLE, quality: MIDDLE }
  }
}
const handheld = () => { try { return !!globalThis.matchMedia?.('(pointer: coarse)').matches } catch { return false } }
// ?draw=4&quality=0, for a test: not remembered.
const asked = (k) => { const v = new URLSearchParams(globalThis.location?.search || '').get(k); return v === null || v === '' ? undefined : step(+v) }
// The safety net. Above the middle the device carries a mark while it is being tried: from before anything heavy is loaded until
// STEADY seconds of play, and never while the page is out of sight or gone. A mark still there at the next start means that
// the phone threw the page away before his eyes, and might do so again before he reached Settings: back to the middle.
// Where nothing can be stored there is no net, and nothing else changes.
export const TRYING = 'rometerra.detail.trying', STEADY = 60
export function net(above, { store, page = globalThis.document, frame = globalThis } = {}) {
  const on = (f) => { try { return f(store || globalThis.localStorage) } catch { return null } }
  let left = 0
  const fell = on((s) => s.getItem(TRYING)) !== null
  if (fell) on((s) => (s.setItem(KEY, JSON.stringify({ draw: MIDDLE, quality: MIDDLE })), s.removeItem(TRYING)))
  const clear = () => { left = 0; on((s) => s.removeItem(TRYING)) }
  const arm = () => { if (!above() || page?.hidden) return clear(); left = STEADY; on((s) => s.setItem(TRYING, '1')) }
  // A second of play.
  const second = () => { if (left > 0 && --left === 0) clear() }
  page?.addEventListener?.('visibilitychange', () => (page.hidden ? clear() : arm()))
  frame?.addEventListener?.('pagehide', clear)
  frame?.addEventListener?.('pageshow', (e) => e.persisted && arm())
  return { fell, arm, clear, second }
}
export const trial = net(() => sight.draw > MIDDLE || sight.quality > MIDDLE)
const first = remembered()
import { MAP } from '../map/extent.js'
// The standalone game starts at the save. Only an embedded approach starts at the arch.
export const localTiles = MAP.version === 2 && (handheld() || globalThis.navigator?.maxTouchPoints > 0)
export const entryGate = localTiles && globalThis.verse?.mouth
export const atGate = () => !!entryGate && globalThis.verse.mode === 'held'
export const horizon = [110, 130, 150, 165, 180]
export function openSky(previous, target, dt) {
  // Limit the visual change after a slow frame, but never reveal unbuilt ground.
  const step = Math.min(0.05, Math.max(0, dt))
  return Math.min(target, previous + (target - previous) * (1 - Math.exp(-1.65 * step)))
}
// Smaller, because the page died while Rome was loading (lean.js): never above SMALL. ?lean=1, for a test.
export const lean = globalThis.document ? begin() : { small: false, why: '', second() {}, drop() {} }
if (new URLSearchParams(globalThis.location?.search || '').get('lean') === '1') Object.assign(lean, { small: true, why: 'asked for' })
if (lean.small) for (const k in SMALL) first[k] = Math.min(first[k], SMALL[k])
// The great buildings' tops stand clearer than the haze round their feet (landmark-view.js). 1: at the haze's own edge they go
// into it all the same, or with a short view a gable would hang in the sky and then be cut off. A uniform; 0 in the middle, as ever.
export const brim = { value: 0 }
const brimming = () => (brim.value = sight.draw === MIDDLE ? 0 : 1)
export const sight = { ...at(asked('draw') ?? first.draw, asked('quality') ?? first.quality, handheld()), turn: 0 }
brimming()
trial.arm()
// change({ draw: 3 }): from now on, and remembered. turn: goes up by one, for what must be made anew (view.js).
export function change(q, store) {
  const own = lean.small && remembered(store) // (what he has not touched stays as he once chose it, for the next start)
  lean.drop()
  const draw = step(q.draw ?? sight.draw), quality = step(q.quality ?? sight.quality)
  if (draw !== sight.draw || quality !== sight.quality) Object.assign(sight, at(draw, quality, sight.small), { turn: sight.turn + 1 }), brimming()
  try { (store || globalThis.localStorage).setItem(KEY, JSON.stringify(own ? { ...own, ...q } : { draw, quality })) } catch {} // (a private window: it holds until the page goes)
  if (!store) trial.arm()
}
// How far off the middle of something this size may be and still be drawn. (With a short view a long building's middle is out
// of reach while he stands at its end.)
export const reachOf = (o) => Math.max(sight.reach, Math.min(221, sight.reach + Math.max(o.w || 0, o.d || 0) / 2))
