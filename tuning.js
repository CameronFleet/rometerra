// M2 (W3): every number for Athletics and Pietas training in one object, so W1's model
// (tools/progression-sim.js) can retune them in one place. Placeholders until W1's table
// lands; the targets are spec §7.2 (about 2,500 XP/h at levels 1-10, 4,500 at 10-25).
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
  courses: {
    // XP for one run at par; faster pays up to `fast` x, slower down to `slow` x.
    circus: { xp: 45, par: 55, level: 1 },
    campus: { xp: 80, par: 70, level: 10 },
    fast: 1.3,
    slow: 0.5,
    firstClear: 2, // the first finish of a course pays this many times
  },
  shortcuts: {
    xp: 6, // Athletics XP each time a shortcut is taken (small: travel, not training)
    speed: { climb: 6, rope: 8, scaffold: 9, stair: 8, gap: 10, roofs: 14, swim: 6 }, // metres a second along the line (a run is 9.5-14)
  },
  pietas: {
    // Street-shrine offerings: item -> XP (lamps and cakes, spec §7.3 band 1-10).
    offerings: { lamp: 30, libum: 15, wine: 12, oil: 8, beans: 6 },
    daily: 2, // the day's first offering at a crossroads shrine pays this many times
    dailyFavour: 2, // and raises Favour with the god of your last vow by this much
    rite: { compitalia: { xp: 70, level: 10, rounds: 5, bpm: 72 }, parentalia: { xp: 95, level: 15, rounds: 6, bpm: 76 } },
    riteCooldown: 90, // seconds before the same shrine's rite pays again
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
