// M1: city mood (Cameron, 19 Dec 2026). A per-player preset for the ambient city,
// derived purely from quest state (no clock): 'flight' from News from the Rubicon
// (flag 'rubicon-news') until The Open Door is finished; 'normal' otherwise.
// M2 (W6): 'arrival' while The Doors of Saturn (1.7, quest 'doors') is started and not
// finished: Caesar's soldiers posted around the Forum, a thin crowd, one stall in three
// shuttered, no street events (quests/text-ink2.js mood.arrival; ink-view.js wires it).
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
  // M2: Caesar in Rome (early April). Quieter than normal, busier than the flight.
  arrival: {
    id: 'arrival',
    crowd: 0.5,
    traffic: 0.5,
    shops: 2 / 3, // one stall in three shuttered
    events: false, // street events off
    extras: ['soldiers-forum', 'pickets', 'rumour-mongers', 'shutters'],
  },
}
// The quest whose run sets the 'arrival' mood (kept in one place for W7).
export const ARRIVAL_QUEST = 'doors'
// Dust at Saturn tells the same days. Its receipts end the old quests' moods, whether the story is on or paused.
const settled = (s, key) => s?.receipts?.stories?.paid?.['saturn:' + key] === 1
export const arriving = (s) => !!s?.quests?.[ARRIVAL_QUEST] && !s.quests[ARRIVAL_QUEST].done && !settled(s, 'book')
export function cityMood(s) {
  const flight = !!s?.flags?.['rubicon-news'] && !s?.quests?.['open-door']?.done && !settled(s, 'junior')
  if (flight) return moods.flight
  return moods[arriving(s) ? 'arrival' : 'normal']
}
// The busier of two moods (for parties, later). Ties keep the first.
export const busier = (a, b) => (a.crowd >= b.crowd ? a : b)
// Apply a density factor to an ambient cap (at least `min` when the factor is > 0).
export const scaled = (cap, factor, min = 0) => (factor >= 1 ? cap : Math.max(min, Math.round(cap * factor)))
// Is stall i open under this mood? Deterministic, so the same stalls stay shut.
export const stallOpen = (mood, i) => mood.shops >= 1 || ((i * 7 + 3) % 3) / 3 < mood.shops
