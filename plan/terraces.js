// Hills as a city stepping upwards: level terraces held by walls, one cart road each, stairs as the short cut, and cliffs
// only where they are meant. New-city metres. Every height is a multiple of 0.65, the step of the house bases.
//   levels: outlines, low to high; a later one lies on top. up = its height. Edges become walls (3.9 at most) or rock.
//   roads: cart roads; `at` gives the height wanted at a point of the line, even climb between.
//   stairs: foot first. Flights of 12 steps climb 1.95 in 4.8 m, of 8 steps 1.3 in 3.2 m, with landings of 2.4 m between (the sizes of gallery/plan/scalae.js).
//   rows: joined houses on a terrace, doors on the lane along its outer edge. green: ground kept for planting, closed.
// To do with the Aventine: a closed rock face about 60 m long, (-187, 311) by the southceres grounds to (-149, 357) by the houses south-east,
// shut at both ends and crossed only by the rock stair (-137, 321) up to (-225, 358). Rule if either end moves: it closes the open slope between the two;
// the stair must save at least 100 m of walking (measured on v2: 217 m round, 95 m by the stair).
const frame = (o, e) => { const n = [-e[1], e[0]]; return (s, d) => [o[0] + e[0] * s + n[0] * d, o[1] + e[1] * s + n[1] * d] } // s along an edge, d outwards
const J = frame([-201.1, -35], [0.5299, 0.848]) // the south-west edge of Jupiter's terrace, from its north corner
const R = (u, v) => [-97 + 0.839 * u + 0.545 * v, -76 - 0.545 * u + 0.839 * v] // the Tabularium's own frame: v towards the Forum
const box = (f, s0, s1, d0, d1) => [f(s0, d0), f(s1, d0), f(s1, d1), f(s0, d1)]
export const terraced = [{
  hill: 'Capitoline', character: 'the citadel: a sheer rock on the Forum side, crowded steps of houses towards the river', basis: 'cliff sourced, terraces our choice',
  levels: [
    { id: 'river-1', up: 3.9, poly: [J(-6, 0), J(-6, 48.2), J(68, 48.2), J(86, 31), J(86, 0)] },
    { id: 'river-2', up: 7.8, poly: [J(0, 0), J(0, 28.9), J(76, 28.9), J(83, 22), J(83, 0)] },
    { id: 'river-3', up: 11.7, poly: box(J, 4, 90, 0, 9.6) },
    { id: 'saddle', up: 19.5, poly: [[-229, -100], [-221, -103], [-172, -128], [-150, -108], [-134, -94], [-131, -78], [-146, -69.4], [-196, -38], [-222, -62]] },
    { id: 'under-jupiter', up: 23.4, poly: [[-146, -69.4], [-149, -74], [-184, -51.5], [-181, -47.4]] },
    { id: 'under-arx', up: 23.4, poly: [[-158, -119], [-143, -153], [-103, -148], [-95, -118], [-106, -94], [-135, -91]] },
    { id: 'arx', up: 27.3, poly: [[-151, -118], [-139, -148], [-103, -148], [-95, -118], [-106, -100], [-132, -98]] },
    { id: 'tabularium-court', up: 3.9, poly: [R(-38, -8), R(-38, 38), R(-5, 38), R(-1, 34), R(-1, 14.5), R(38, 14.5), R(38, -8)] },
    { id: 'consentes-court', up: 7.8, poly: [[-103, -14], [-103, 8], [-86, 8], [-86, -14]] },
    { id: 'jupiter', up: 26, poly: [[-201.1, -35], [-146, -69.4], [-98.3, 6.9], [-153.4, 41.4]] },
    { id: 'stair-head', up: 26, poly: box(J, 84.6, 91.4, -3, 8.4) },
  ],
  rock: [{ id: 'rock-river', poly: box(J, 4, 86, 0, 3), a: J(0, 0), n: [J(0, 3)[0] - J(0, 0)[0], J(0, 3)[1] - J(0, 0)[1]], from: 26, to: 11.7 }],
  roads: [{ id: 'clivus-asyli', name: 'Road to the Asylum (new)', half: 4.1, pts: [[-132, -250], [-143, -243], [-178, -200], [-218, -152], [-229, -100], [-222, -62], [-190.5, -41.6]], at: { 0: 0, 1: 0, 4: 19.5, 6: 26 } },
    { id: 'clivus-capitolinus', name: 'Clivus Capitolinus', half: 3, foot: true, edge: 3.9, pts: [[-42.5, -45], [-73.8, -43], [-82.5, -35], [-82.5, 7.5], [-96.3, 22.5], [-111.9, 38.4]], at: { 0: 0, 5: 13 } }],
  stairs: [
    { id: 'clivus-capitolinus-2', name: 'Clivus Capitolinus, the steps', half: 2.5, pts: [[-111.9, 38.4], [-134.2, 51.6]], foot: 13, top: 19.5 },
    { id: 'clivus-capitolinus-3', half: 2.5, pts: [[-133.1, 49.8], [-129.8, 26.6]], foot: 19.5, top: 26, land: false },
    { id: 'steps-holitorium', name: 'Steps from the Holitorium side', half: 2.5, pts: [J(32, 60.2), J(32, 45.8)], foot: 0, top: 3.9 },
    { id: 'steps-holitorium-2', half: 2.5, pts: [J(32, 40.9), J(32, 26.5)], foot: 3.9, top: 7.8 },
    { id: 'steps-holitorium-3', half: 2.5, pts: [J(32, 21.6), J(32, 7.2)], foot: 7.8, top: 11.7 },
    { id: 'steps-holitorium-4', half: 1.5, pts: [J(34.4, 4.9), J(88.8, 4.9)], foot: 11.7, top: 26 },
    { id: 'steps-arx', name: 'Steps to the Arx', half: 1.5, pts: [[-156.4, -86.7], [-136.3, -107.3]], foot: 19.5, top: 27.3 },
  ],
  lanes: [
    { id: 'river-lane-1', half: 1.4, pts: [J(-1.5, 43.6), J(65, 43.6)], up: 3.9 }, { id: 'river-lane-2', half: 1.4, pts: [J(5, 24.3), J(74, 24.3)], up: 7.8 },
    { id: 'river-link-1', half: 2.4, pts: [J(32, 46), J(32, 40.9)], up: 3.9 }, { id: 'river-link-2', half: 2.4, pts: [J(32, 26.7), J(32, 21.6)], up: 7.8 }, { id: 'river-link-3', half: 1.5, pts: [J(32, 7.4), J(32, 4.9), J(34.6, 4.9)], up: 11.7 },
    { id: 'river-foot', half: 2.2, pts: [J(32, 68), J(32, 60.2)], up: 0 },
    { id: 'iugarius-head', half: 2.2, pts: [[-28, 5], [-66, 5], [-73.2, 10], [-75.4, 17]], up: 0 },
    { id: 'asylum-lane', half: 2.2, pts: [[-229, -100], [-205, -94], [-180, -92], [-156.4, -86.7]], up: 19.5 },
  ],
  rows: [ // groups of joined houses; every other group stands 0.8 m further back
    { from: J(-4.5, 42), to: J(28.4, 42), up: 3.9 }, { from: J(35.6, 42), to: J(66, 42), up: 3.9 },
    { from: J(1, 22.7), to: J(28.4, 22.7), up: 7.8 }, { from: J(35.6, 22.7), to: J(75, 22.7), up: 7.8 },
  ],
  first: 'the temple above its own cliff',
  view: { at: [-106, 3], to: [10, -5], note: 'east corner of the temple terrace, over the Forum: keep clear of tall houses and trees' },
  paved: [{ id: 'foot-holitorium', poly: box(J, 21, 43, 58, 65), y: 0 }],
  pieces: [{ piece: 'fountain', at: J(38.8, 60), y: 0 }, { piece: 'stall', at: J(25, 60), y: 0 }, { piece: 'shrine', at: J(27.5, 4.6), y: 11.7 }].map((p) => ({ ...p, yaw: Math.atan2(-0.848, 0.53) })),
  vines: [box(J, 16, 48, 46, 50)], people: [{ at: J(33, 53), y: 1.95 }, { at: J(31, 33.7), y: 5.85 }, { at: J(33.4, 46.6), y: 3.9 }, { at: J(48.2, 5), y: 15.6 }],
  green: [
    { id: 'cypress-walk', kind: 'cypress', poly: box(J, 4, 25, 3.4, 9) }, { id: 'vines-jupiter', kind: 'vines', poly: [[-146.5, -70.2], [-148.7, -73.4], [-183.4, -51.2], [-181.4, -48.2]] },
    { id: 'pines-road', kind: 'umbrella pine', poly: [[-236, -168], [-227, -160], [-240, -104], [-252, -106]] }, { id: 'pines-road-inside', kind: 'umbrella pine', poly: [[-176, -188], [-168, -180], [-206, -138], [-211, -148]] },
    { id: 'garden-arx', kind: 'kitchen garden', poly: [[-157, -119], [-142.6, -151.6], [-139.6, -147.4], [-152, -118]] },
  ],
}]
