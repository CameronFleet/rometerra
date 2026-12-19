// M2 (W3): every number for Athletics and Pietas training in one object, so W1's model
// (tools/progression-sim.js) can retune them in one place. Training XP follows W1's "Numbers
// for M2" (docs/PROGRESSION.md); stamina and vow-obligation numbers are W3's own.
// Pure data: no DOM.
export const TUNE = {
  stamina: {
    base: 100, // max stamina at Athletics 1
    perLevel: 3, // + max per Athletics level above 1
    drain: 2.5, // per second while running
    regenWalk: 6, // per second while walking
    regenRest: 9, // per second while standing
    regenPerLevel: 0.08, // + regen per second per level above 1
    dodge: 12, // one dodge out of a boss telegraph
    tiredBelow: 0.2, // once empty, running resumes above this share of max
    tiredPace: 0.72, // tired running pace (share of full running speed); walking is never slowed
  },
  // W1 "Numbers for M2" §1 (docs/PROGRESSION.md, docs/progression/training.csv).
  courses: {
    // XP for a finish: xp + perLevel x (Athletics - level); +underPar when faster than par (seconds).
    circus: { xp: 45, perLevel: 1, level: 1, par: 55, unlock: 'athletics-laps' }, // learned in 3.1 Water for Vesta (W7 unlocks 'athletics-laps')
    campus: { xp: 140, perLevel: 3, level: 10, par: 90 },
    underPar: 10,
  },
  shortcuts: {
    firstXpPerLevel: 10, // the first crossing of each pays 10 x its Athletics level, once
    xp: 8, // each later use (a convenience, not a training method)
    speed: { climb: 6, rope: 8, scaffold: 9, stair: 8, gap: 10, roofs: 14, swim: 6 }, // metres a second along the line (a run is 9.5-14)
  },
  pietas: {
    // Offering rounds at the compita: a 5 s rite, then that shrine rests 60 s.
    offerings: { lamp: 9, libum: 6, wine: 6, oil: 6, savillum: 12 }, // savillum counts as two offerings
    offerSeconds: 5,
    shrineRest: 60,
    daily: 2, // the day's first offering at a crossroads shrine pays this many times
    dailyFavour: 2, // and raises Favour with the god of your last vow by this much
    // Temple rites (Pietas 10): the rite rhythm game (~75 s), one offering, 100 + 4 a level above 10, +50% on a festival.
    rite: { xp: 100, perLevel: 4, level: 10, rounds: 9, bpm: 76, festival: 1.5 },
    riteOfferings: ['savillum', 'myrtle', 'lamp', 'libum', 'wine'],
  },
  vows: {
    ring: { field: 7, brawl: 9, cacus: 12.1 }, // the fighting ring (Vow to Mars): step out of it and the vow lapses
    apolloEvery: 20, // seconds: a missile hit at least this often
    lampKnock: 0.35, // chance a fire attack that lands knocks the lamp out (Vow to Vesta)
    lampGrace: 10, // seconds to relight the lamp at the arena shrine before the vow lapses
    stand: 2, // seconds standing at a shrine to make or change a vow
    favourCut: 25, // Favour at or above this makes the vow 1 denarius cheaper
  },
}
