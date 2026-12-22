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
    { id: 'saddle', up: 19.5, poly: [[-250, -104], [-221, -106], [-172, -128], [-150, -108], [-134, -94], [-131, -78], [-146, -69.4], [-196, -38], [-226, -56]] },
    { id: 'under-jupiter', up: 23.4, poly: [[-146, -69.4], [-149, -74], [-184, -51.5], [-181, -47.4]] },
    { id: 'under-arx', up: 23.4, poly: [[-158, -119], [-143, -153], [-103, -148], [-95, -118], [-106, -94], [-135, -91]] },
    { id: 'arx', up: 27.3, poly: [[-151, -118], [-139, -148], [-103, -148], [-95, -118], [-106, -100], [-132, -98]] },
    { id: 'tabularium-court', up: 3.9, poly: [R(-38, -8), R(-38, 38), R(-5, 38), R(-1, 34), R(-1, 14.5), R(38, 14.5), R(38, -8)] },
    { id: 'consentes-court', up: 8.45, poly: [[-103, -14], [-103, 8], [-86, 8], [-86, -14]] },
    { id: 'clivus-turn', up: 19.5, poly: [[-126.4, 52.4], [-126.4, 59.6], [-130.4, 63.6], [-142.8, 63.6], [-146.8, 59.6], [-146.8, 52.4], [-144, 49], [-129, 48]] },
    { id: 'jupiter', up: 26, poly: [[-201.1, -35], [-146, -69.4], [-98.3, 6.9], [-153.4, 41.4]] },
    { id: 'stair-head', up: 26, poly: box(J, 84.6, 94, -3, 9) },
  ],
  rock: [{ id: 'rock-river', poly: box(J, 4, 86, 0, 3), a: J(0, 0), n: [J(0, 3)[0] - J(0, 0)[0], J(0, 3)[1] - J(0, 0)[1]], from: 26, to: 11.7 }],
  roads: [{ id: 'clivus-asyli', name: 'Road to the Asylum (new)', half: 4.1, pts: [[-132, -250], [-137.6, -246.4], [-190, -210], [-240, -162], [-250, -104], [-226, -56], [-190.5, -41.6]], at: { 0: 0, 1: 0, 4: 19.5, 6: 26 } },
    { id: 'clivus-capitolinus', name: 'Clivus Capitolinus', half: 3, foot: true, edge: 3.9, pts: [[-42.5, -45], [-73.8, -43], [-82.5, -35], [-82.5, 7.5], [-96.3, 22.5], [-104.7, 38.2], [-107.3, 43.1]], at: { 0: 0, 5: 13, 6: 13 } }],
  stairs: [
    { id: 'clivus-capitolinus-2', name: 'Clivus Capitolinus, the steps', half: 2.5, pts: [[-107.3, 43.1], [-128.2, 53.2]], foot: 13, top: 19.5, land: false },
    { id: 'clivus-capitolinus-3', half: 2.5, pts: [[-138.5, 53], [-135.2, 29.8]], foot: 19.5, top: 26, land: false },
    { id: 'steps-holitorium', name: 'Steps from the Holitorium side', half: 2.5, pts: [J(27, 60.2), J(27, 45.8)], foot: 0, top: 3.9 },
    { id: 'steps-holitorium-2', half: 2.5, pts: [J(27, 40.9), J(27, 26.5)], foot: 3.9, top: 7.8 },
    { id: 'steps-holitorium-3', half: 2.5, pts: [J(27, 21.6), J(27, 7.2)], foot: 7.8, top: 11.7 },
    { id: 'steps-holitorium-4', half: 1.5, pts: [J(34.4, 4.9), J(86.4, 4.9)], foot: 11.7, top: 26, land: false },
    { id: 'steps-arx', name: 'Steps to the Arx', half: 1.5, pts: [[-156.4, -86.7], [-136.3, -107.3]], foot: 19.5, top: 27.3 },
    // Between the end of the Tabularium and the rock under Jupiter's terrace. No ancient name is certain: the Gemonian steps and the "steps of Moneta" climbed near here.
    { id: 'steps-asylum', name: 'Steps from the Forum to the Asylum', half: 1.5, pts: [[-124.4, -43.86], [-135.85, -62.18]], foot: 3.9, top: 11.7, steps: 48, flights: 4, at: [[0, 3.9], [4.8, 5.85], [9.6, 7.8], [12, 7.8], [16.8, 9.75], [21.6, 11.7]] },
    { id: 'steps-asylum-2', half: 1.5, pts: [[-137.2, -67], [-137.2, -88.6]], foot: 11.7, top: 19.5, steps: 48, flights: 4, at: [[0, 11.7], [4.8, 13.65], [9.6, 15.6], [12, 15.6], [16.8, 17.55], [21.6, 19.5]] },
  ],
  lanes: [
    { id: 'river-lane-1', half: 1.4, pts: [J(-1.5, 43.6), J(65, 43.6)], up: 3.9 }, { id: 'river-lane-2', half: 1.4, pts: [J(5, 24.3), J(74, 24.3)], up: 7.8 },
    { id: 'river-link-1', half: 2.4, pts: [J(27, 46), J(27, 40.9)], up: 3.9 }, { id: 'river-link-2', half: 2.4, pts: [J(27, 26.7), J(27, 21.6)], up: 7.8 }, { id: 'river-link-3', half: 1.5, pts: [J(27, 7.4), J(27, 4.9), J(34.6, 4.9)], up: 11.7 },
    { id: 'river-foot', half: 2.2, pts: [J(27, 68), J(27, 60.2)], up: 0 },
    { id: 'iugarius-head', half: 2.2, pts: [[-28, 5], [-66, 5], [-73.2, 10], [-75.4, 17]], up: 0 },
    { id: 'asylum-lane', half: 2.2, pts: [[-250, -104], [-229, -100], [-205, -94], [-180, -92], [-156.4, -86.7]], up: 19.5 },
    { id: 'asylum-steps-foot', half: 1.6, pts: [[-107, -48], [-115, -45.5], [-121.5, -40.5], [-124.4, -43.86]], up: 3.9 }, { id: 'asylum-steps-turn', half: 1.6, pts: [[-135.85, -62.18], [-137.2, -64.6], [-137.2, -67]], up: 11.7 }, { id: 'asylum-steps-head', half: 1.6, pts: [[-137.2, -88.6], [-138.4, -91], [-144, -90], [-156.4, -86.7]], up: 19.5 },
    { id: 'jupiter-ridge', half: 1.3, pts: [[-159.5, 40.9], [-157, 42], [-153.8, 39.8], [-152.8, 36], [-149, 30.5], [-144, 27], [-138, 27]], up: 26 }, // from the long stair along the ridge to the temple
  ],
  rows: [ // groups of joined houses; every other group stands 0.8 m further back
    { from: J(-4.5, 42), to: J(23.4, 42), up: 3.9 }, { from: J(30.6, 42), to: J(66, 42), up: 3.9 },
    { from: J(1, 22.7), to: J(23.4, 22.7), up: 7.8 }, { from: J(30.6, 22.7), to: J(75, 22.7), up: 7.8 },
  ],
  first: 'the temple above its own cliff',
  closed: [{ at: [-137, -102], why: 'planted step under the Arx' }, { at: [-123, -92], why: 'planted step under the Arx' }, { at: [-201, -31], why: 'planted strip by the cypresses' }],
  view: { at: [-106, 3], to: [10, -5], note: 'east corner of the temple terrace, over the Forum: keep clear of tall houses and trees' },
  paved: [{ id: 'foot-holitorium', poly: box(J, 16, 38, 58, 65), y: 0 }],
  pieces: [{ piece: 'fountain', at: J(33.8, 60), y: 0 }, { piece: 'stall', at: J(20, 60), y: 0 }, { piece: 'shrine', at: J(21, 4.6), y: 11.7 }].map((p) => ({ ...p, yaw: Math.atan2(-0.848, 0.53) })),
  vines: [box(J, 11, 43, 46, 50)], people: [{ at: J(28, 53), y: 1.95 }, { at: J(26, 33.7), y: 5.85 }, { at: J(28.4, 46.6), y: 3.9 }, { at: J(48.2, 5), y: 15.6 }],
  green: [
    { id: 'bank-herbs', kind: 'low shrubs', poly: box(J, 4, 24, 3.4, 9) }, { id: 'vines-jupiter', kind: 'vines', poly: [[-146.5, -70.2], [-148.7, -73.4], [-183.4, -51.2], [-181.4, -48.2]] },
    { id: 'pines-road', kind: 'umbrella pine', poly: [[-236, -168], [-227, -160], [-240, -104], [-252, -106]] }, { id: 'pines-road-inside', kind: 'umbrella pine', poly: [[-176, -188], [-168, -180], [-206, -138], [-211, -148]] },
    { id: 'garden-arx', kind: 'kitchen garden', poly: [[-157, -119], [-142.6, -151.6], [-139.6, -147.4], [-152, -118]] },
  ],
}, {
  hill: 'Palatine', character: 'the rich hill: great houses and their pines above a sheer edge, on the Forum side and over the Circus', basis: 'great houses sourced, planting guessed', first: 'umbrella pines above villa walls, on a cliff',
  box: [-60, 60, 262, 412], thin: 0.45,
  levels: [ // the ground is cut away below the edge: a shelf at the foot of the cliff, the top standing sheer above it
    { id: 'circus-shelf', up: 9.1, poly: [[38, 300], [57, 317], [77, 331], [73, 336], [50, 324], [32, 306]] },
    { id: 'circus-brow', up: 24.7, poly: [[42, 290], [38, 300], [57, 317], [77, 331], [84, 318], [62, 303]] },
    { id: 'velabrum-shelf', up: 7.8, poly: [[-26, 162], [-22, 196], [-14, 222], [-20, 224], [-31, 198], [-34, 162]] },
    { id: 'velabrum-brow', up: 23.4, poly: [[-12, 162], [-26, 162], [-22, 196], [-14, 222], [2, 214], [-6, 190]] },
  ], rock: [],
  roads: [
    { id: 'clivus-victoriae', name: 'Clivus Victoriae (new line)', half: 4.1, pts: [[130, 35], [140, 68], [112, 90], [60, 99], [24, 109], [8, 129], [-2, 149], [9.1, 155.4]], at: { 0: 0, 7: 23.4 } },
    { id: 'clivus-palatinus', name: 'Clivus Palatinus', half: 3, foot: true, pts: [[140, 68], [147.5, 96], [148.3, 103.3]], at: { 0: 3.5, 1: 6.4, 2: 6.4 } },
  ],
  stairs: [
    { id: 'steps-palatine', name: 'Steps to the great houses', half: 2.5, pts: [[144, 106], [84.9, 141.2]], foot: 6.4, top: 24.6 },
    { id: 'steps-circus', name: 'Steps from the Circus', half: 2.5, pts: [[-38.4, 210.6], [26, 274.1]], foot: 0, top: 24.05 },
  ],
  lanes: [{ id: 'quintus-door', half: 2, pts: [[24, 158], [22.8, 163.8]], up: 23.4 }, { id: 'palatine-walk', half: 2.2, pts: [[9.1, 155.4], [13, 157.4], [24, 158], [40, 151], [66, 146], [80, 144]], up: [23.4, 24.6] }, { id: 'circus-walk', half: 2.2, pts: [[30, 278], [36, 284], [60, 305]], up: [24.05, 24.6] }],
  rows: [], green: [],
  view: { at: [24, 122], to: [0, -10], note: 'open edge over the Forum' }, people: [], pieces: [], paved: [],
}, {
  hill: 'Aventine', character: 'the plain people’s hill: a street of steps with a shop at every landing, laurels and vegetable plots behind', basis: 'laurel wood and temples sourced, the street of steps our choice', first: 'the street of steps',
  box: [-392, 400, 232, 862], levels: [], rock: [], roads: [], stairs: [],
  streets: [{ id: 'steps-aventine', name: 'The street of steps', from: [-213, 427], to: [-237.3, 502.6], foot: 0, top: 13.65, open: ['2a', '4b'] }],
  lanes: [{ id: 'steps-aventine-foot', half: 2.4, pts: [[-213, 427], [-206, 408], [-197, 390]], up: 0 }, { id: 'southdiana-foot', half: 2.2, pts: [[-31, 690], [-36, 700], [-39, 712]], up: [3.8, 0] }],
  rows: [], green: [], view: { at: [-330, 640], to: [-420, 600], note: 'over the river and the docks' }, closed: [{ at: [-200, 446], why: 'gardens behind the street of steps' }], people: [], pieces: [], paved: [],
}, {
  hill: 'Quirinal', character: 'old families and gardens: vines in rows on the steep sides, myrtles and a private wood above', basis: 'wood and pomegranates sourced, the vines our choice', first: 'vines on the steep side',
  box: [-20, -780, 420, -236], levels: [], rock: [], roads: [],
  stairs: [{ id: 'steps-quirinal', name: 'Steps by the vines', half: 2.5, pts: [[214.5, -334], [208.3, -396.9]], foot: 0, top: 16.9 }],
  lanes: [{ id: 'steps-quirinal-foot', half: 2.4, pts: [[214.5, -331], [231, -334]], up: 0 }, { id: 'quirinal-walk', half: 2.2, pts: [[208, -400], [204, -412], [193, -440]], up: [16.9, 17.2] }, { id: 'quirinal-tip', half: 2.2, pts: [[141.5, -272], [141, -300], [142, -345], [152, -385]], up: [19.2, 16.7] }],
  rows: [], green: [{ id: 'vines-quirinal-1', kind: 'vines', poly: [[232, -372], [222, -350], [218, -400], [232, -440], [262, -480], [268, -470]] }, { id: 'vines-quirinal-2', kind: 'vines', poly: [[62, -642], [96, -618], [150, -668], [262, -722], [262, -742], [150, -700], [90, -672]] }],
  view: { at: [178, -262], to: [240, -120], note: 'over the Subura' }, closed: [{ at: [117, -663], why: 'vineyard' }], people: [], pieces: [], paved: [],
}, {
  hill: 'Viminal', character: 'the smallest: low and soft, basket-makers among pollard willows', basis: 'willows sourced (the name), the rest our choice', first: 'the willows in the hollow',
  box: [290, -622, 600, -310], levels: [], rock: [], roads: [],
  stairs: [{ id: 'steps-viminal', name: 'Steps to the Viminal', half: 1.5, pts: [[334.83, -492.80], [341.43, -489.91]], foot: 4.2, top: 6.15 },
    { id: 'steps-viminal-2', name: 'Steps to the Viminal', half: 1.5, pts: [[347.66, -487.18], [354.25, -484.29]], foot: 6.15, top: 8.1 },
    { id: 'steps-viminal-3', name: 'Steps to the Viminal', half: 1.5, pts: [[360.48, -481.56], [367.07, -478.67]], foot: 8.1, top: 10.05 },
    // The steep back lane (once 17%): steps between the doors, level ground before each door.
    { id: 'steps-patricius', name: 'Steps in the lane', half: 1.5, pts: [[365.26, -370.95], [373.33, -380.89]], foot: 7.15, top: 10.4 },
    { id: 'steps-patricius-2', name: 'Steps in the lane', half: 1.5, pts: [[376.36, -384.61], [383.42, -393.31]], foot: 10.4, top: 13.0 },
    { id: 'steps-patricius-3', name: 'Steps in the lane', half: 1.5, pts: [[387.07, -397.81], [391.61, -403.40]], foot: 13.0, top: 14.95 }],
  lanes: [{ id: 'viminal-walk-1', half: 2.2, pts: [[341.43, -489.91], [347.66, -487.18]], up: [6.15, 6.15] }, { id: 'viminal-walk-2', half: 2.2, pts: [[354.25, -484.29], [360.48, -481.56]], up: [8.1, 8.1] }, { id: 'viminal-walk-3', half: 2.2, pts: [[367.07, -478.67], [371.01, -476.95]], up: [10.05, 10.05] },
    { id: 'viminal-foot', half: 2.2, pts: [[334.83, -492.80], [330, -495], [322, -499], [314, -503]], up: [4.2, 4.9] },
    { id: 'patricius-walk-1', half: 2.2, pts: [[361.23, -365.98], [362.87, -368.00]], up: [6.8, 7.15] },
    { id: 'patricius-walk-2', half: 2.2, pts: [[362.87, -368.00], [365.26, -370.95]], up: [7.15, 7.15] },
    { id: 'patricius-walk-3', half: 2.2, pts: [[373.33, -380.89], [376.36, -384.61]], up: [10.4, 10.4] },
    { id: 'patricius-walk-4', half: 2.2, pts: [[383.42, -393.31], [387.07, -397.81]], up: [13.0, 13.0] },
    { id: 'patricius-walk-5', half: 2.2, pts: [[391.61, -403.40], [394.00, -406.35]], up: [14.95, 14.95] },
    { id: 'patricius-walk-6', half: 2.2, pts: [[394.00, -406.35], [395.26, -407.90]], up: [14.95, 15.3] }],
  rows: [], green: [{ id: 'willows', kind: 'willow', open: true, poly: [[318, -528], [352, -541], [356, -531], [322, -518]] }],
  view: { at: [372, -452], to: [250, -350], note: 'over the valley to the Quirinal' }, people: [], pieces: [], paved: [],
}, {
  hill: 'Esquiline', character: 'edge of town: small old groves in dry grass between the houses', basis: 'groves sourced', first: 'groves on a bare shoulder',
  box: [290, -335, 862, 62], levels: [], rock: [], roads: [],
  stairs: [{ id: 'steps-titus-baths', name: 'Steps to the Baths of Titus', half: 2.5, pts: [[449.8, 19.9], [457.9, -0.1]], foot: 10.4, top: 16.25 }, { id: 'steps-esquiline', name: 'Steps to the Esquiline', half: 2.5, pts: [[303, -12.4], [352.3, -17.2]], foot: 0.4, top: 13.4 }],
  lanes: [{ id: 'titus-baths-foot', half: 2.2, pts: [[449.8, 19.9], [448.4, 23.4], [440, 21]], up: 10.4 }, { id: 'esquiline-foot', half: 2.4, pts: [[300, -12.1], [286, -10.6]], up: [0.4, 0] }, { id: 'esquiline-walk', half: 2.2, pts: [[356, -17.6], [372, -19], [392, -14]], up: [13.4, 11] }],
  rows: [], green: [{ id: 'grove-esquiline', kind: 'grove', open: true, poly: [[545, -46], [700, -46], [700, -22], [545, -18]] }, { id: 'grove-shoulder', kind: 'grove', poly: [[316, -8], [350, -11], [372, 4], [352, 18], [328, 8]] }],
  view: { at: [362, -30], to: [180, -60], note: 'over the Subura and the Forum' }, people: [], pieces: [], paved: [],
}, {
  hill: 'Caelian', character: 'the oak hill: dense dark oaks, and an old quarry at its foot', basis: 'oaks sourced, the quarry likely', first: 'dark oaks above a quarry',
  box: [258, 200, 860, 600], levels: [], rock: [], roads: [],
  stairs: [{ id: 'steps-caelian', name: 'Steps through the oaks', half: 2.5, pts: [[455, 536], [448.6, 491.9]], foot: 2, top: 13.05 }],
  lanes: [{ id: 'caelian-foot', half: 2.2, pts: [[455.4, 539], [462, 552], [486, 566]], up: [2, 1.5] }, { id: 'caelian-walk', half: 2.2, pts: [[448, 488.5], [446, 474], [450, 462]], up: [13.05, 14] }],
  rows: [], green: [{ id: 'oaks-south', kind: 'oaks', poly: [[376, 488], [438, 494], [446, 532], [400, 528], [372, 508]] }, { id: 'oaks-west', kind: 'oaks', poly: [[286, 236], [316, 236], [312, 262], [320, 330], [286, 330]] }],
  pieces: [{ piece: 'quarry', at: [281, 285], y: 0, yaw: -1.571 }],
  view: { at: [322, 345], to: [200, 330], note: 'over the valley to the Palatine and the Circus' }, closed: [{ at: [377, 492], why: 'oak slope' }], people: [], paved: [],
}]
