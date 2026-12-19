// M1: city mood (Cameron, 19 Dec 2026). A per-player preset for the ambient city,
// derived purely from quest state (no clock): 'flight' from News from the Rubicon
// (flag 'rubicon-news') until The Open Door is finished; 'normal' otherwise.
// Ambient people, traffic and stalls are client-side, so each player can see their
// own mood; real players, server rivals, Cacus and shared events are never thinned.
// Rule for later group content: a party uses the busier mood of its members.
// Pure: no DOM.
export const moods = {
  normal: { id: 'normal', crowd: 1, traffic: 1, shops: 1, events: true, extras: [] },
  flight: {
    id: 'flight',
    crowd: 0.35,
    traffic: 0.35,
    shops: 1 / 3, // two thirds of street stalls shuttered
    events: false, // street events off
    extras: ['nervous-knots', 'soldiers-forum', 'soldiers-gates', 'rumour-mongers', 'looters'],
  },
}
export function cityMood(s) {
  const flight = !!s?.flags?.['rubicon-news'] && !s?.quests?.['open-door']?.done
  return moods[flight ? 'flight' : 'normal']
}
// The busier of two moods (for parties, later).
export const busier = (a, b) => (a.crowd >= b.crowd ? a : b)
// Apply a density factor to an ambient cap (at least `min` when the factor is > 0).
export const scaled = (cap, factor, min = 0) => (factor >= 1 ? cap : Math.max(min, Math.round(cap * factor)))
// Is stall i open under this mood? Deterministic, so the same stalls stay shut.
export const stallOpen = (mood, i) => mood.shops >= 1 || ((i * 7 + 3) % 3) / 3 < mood.shops
