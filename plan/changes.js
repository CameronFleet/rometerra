// The proposed changes to the city plan, as data. map.mjs reads the game's own files, lays these on top and draws both.
// Nothing here is in the game. Metres, the game's axes: x east, z south, yaw as in monuments.js.
// basis: 'measured' = real size read from a source that was opened, or from the outline on OpenStreetMap; references come with the schedule
//        'rough'    = from general knowledge, still to be checked; do not model from it
// The plan the city follows today is a map at HALF size: distances between landmarks are 0.5 of the real ones (median of 98 pairs).
// With SCALE (below) that becomes 0.625, and so do the buildings that change: real x 0.5 here, times SCALE.
const F = Math.PI / 4 // the imperial forums stand square to one another at 45 degrees
// A rectangle given in the forums' own axes: a runs north-east, b runs south-east.
export const block = (a0, a1, b0, b1) => {
  const a = (a0 + a1) / 2, b = (b0 + b1) / 2, r = Math.SQRT1_2
  return { x: (a + b) * r, z: (b - a) * r, w: a1 - a0, d: b1 - b0, yaw: F }
}
export const HALF = 0.5

// Landmarks: what changes, and (keep) what was looked at and stays. real = [across, deep] in metres.
export const landmarks = {
  northquirinal: { name: 'Temple of Flora', keep: true, why: 'Platner and Ashby put a temple of Flora on the slope of the Quirinal; this exact spot is ours' },
  // The forum valley
  works: { x: -30, z: 24, w: 52, d: 25, real: [101, 49], basis: 'measured', shape: 'hall', why: 'the long south side of the Forum; today it is under a third of its size' },
  aemilia: { x: 38, z: -48.5, w: 44, d: 23, real: [99, 27], basis: 'measured', shape: 'hall', why: 'with its row of shops it closes the north side' },
  castor: { x: 15, z: 30, w: 20, d: 27, real: [40, 55], basis: 'measured', shape: 'temple', why: 'half size like its neighbours' },
  caesarforum: { ...block(40, 77, -124, -57), real: [75, 160], basis: 'measured', shape: 'caesar', why: 'long and narrow, temple at the far end' },
  forumaugustus: { ...block(77, 146, -95, -30), real: [125, 118], basis: 'measured', shape: 'augustus', why: 'turned so the temple stands against the north-east wall, as it did' },
  nerva: { ...block(84, 156, -30, -3), real: [120, 45], basis: 'measured', shape: 'nerva', why: 'a corridor: the old Argiletum with walls' },
  peace: { ...block(86, 148, -3, 59), real: [137, 134], basis: 'measured', shape: 'peace', why: 'turned so the temple faces north-west, as it did' },
  forumtrajan: { ...block(77, 170, -170, -95), real: [185, 130], basis: 'rough', shape: 'trajan', why: 'the biggest square of all, with its two half-circles' },
  ulpia: { ...block(80, 166, -200, -170), real: [170, 60], basis: 'measured', shape: 'ulpia', why: 'closes the north-west side of the square' },
  divi: { ...block(108, 134, -262, -234), real: null, basis: 'rough', shape: 'temple', why: 'its place is disputed; it only steps back to make room for the column court' },
  // The rest of the heart
  roma: { w: 58, d: 40, x: 160, z: 72, real: [145, 100], basis: 'measured', shape: 'twin', why: 'the largest temple in Rome, today smaller than Jupiter’s' },
  basilicaconstantine: { w: 44, d: 28, x: 129, z: 15, real: [100, 65], basis: 'measured', shape: 'hall', why: 'the biggest vault in Rome' },
  colosseum: { keep: true, real: [189, 156], basis: 'measured', why: 'already a little over half size; keep' },
  records: { real: [73.6, 18.7], basis: 'measured', why: 'full length: see size, below' },
  circus: { keep: true, real: [600, 140], basis: 'measured', why: 'near half size already, and the running course round it stays' },
  // The plain
  pantheon: { w: 36, d: 50, z: -334, real: [58, 84], basis: 'measured', shape: 'pantheon', why: 'drum and porch at 0.6, so the room under the dome feels right' },
  theatre: { w: 78, d: 52, x: -470, z: -151, yaw: Math.PI / 2, real: [157, 100], basis: 'measured', shape: 'theatre', why: 'the largest theatre in Rome, today a third of its size' },
  porticus: { w: 90, d: 67, x: -399, z: -151, real: [180, 135], basis: 'rough', shape: 'court', why: 'half size, joined to the theatre' },
  octavius: { x: -393, z: -98, real: null, basis: 'rough', shape: 'court', why: 'steps aside for the Portico of Pompey' },
  marcellus: { w: 65, d: 50, real: [130, 100], basis: 'measured', shape: 'theatre', why: 'half size' },
  stadium: { w: 53, d: 138, z: -358, real: [106, 276], basis: 'measured', shape: 'stadium', why: 'half size' },
  augustus: { w: 44, d: 44, real: [87, 87], basis: 'measured', shape: 'round', why: 'half size' },
  hadrian: { w: 45, d: 45, real: [89, 89], basis: 'rough', shape: 'round', why: 'half size' },
  // The great baths and the hills
  trajan: { w: 150, d: 112, x: 508, z: -120, real: [330, 315], basis: 'measured', shape: 'baths', why: 'today a quarter of its size, and smaller than the Baths of Titus next door' },
  tituspool: { w: 62, d: 60, x: 384, z: -14, real: [125, 120], basis: 'measured', shape: 'baths', why: 'too large today; it was the small one' },
  caracalla: { keep: true, real: [337, 328], basis: 'measured', why: 'the walled gardens are near half size already; keep' },
  diocletian: { w: 180, d: 172, real: [380, 365], basis: 'measured', shape: 'baths', why: 'half size' },
  divusclaudius: { w: 90, d: 100, x: 311, z: 244, real: [180, 200], basis: 'measured', shape: 'precinct', why: 'the great terrace on the Caelian, half size' },
}
// New landmarks the plan needs.
export const added = [
  { kind: 'columncourt', name: 'Trajan’s Column and libraries', ...block(98, 148, -230, -200), real: null, basis: 'rough', shape: 'column', why: 'the column in its narrow court' },
  { kind: 'spes', name: 'Temple of Hope', x: -205, z: 62, w: 6.5, d: 13, yaw: -1.2, real: [11, 25], basis: 'measured', shape: 'temple' },
  { kind: 'regina', ground: 15.6, name: 'Temple of Juno Regina', x: -222, z: 430, w: 16, d: 24, yaw: 0.95, real: null, basis: 'rough', shape: 'temple' },
  { kind: 'minerva', name: 'Temple of Minerva', x: -118, z: 482, w: 14, d: 20, yaw: 0.42, real: null, basis: 'rough', shape: 'temple' },
  { kind: 'juno', name: 'Temple of Juno Sospita', x: -199, z: 73, w: 8.5, d: 16, yaw: -1.2, real: [15, 30], basis: 'measured', shape: 'temple' },
  { kind: 'janus', name: 'Temple of Janus', x: -193, z: 85, w: 8, d: 14, yaw: -1.2, real: [15, 26], basis: 'measured', shape: 'temple' },
  { kind: 'house-cicero', name: 'Cicero’s house', x: 48.80, z: 154.40, w: 28.80, d: 36.80, yaw: 1.047, real: null, basis: 'rough', shape: 'house', why: 'one of the grand houses on the Palatine you can walk into' },
  { kind: 'house-quintus', ground: 23.4, name: 'Quintus Cicero’s house', x: 10.40, z: 144.80, w: 22.40, d: 27.20, yaw: 2.618, real: null, basis: 'rough', shape: 'house', why: 'one of the grand houses on the Palatine you can walk into' },
  { kind: 'house-scaurus', name: 'House of Scaurus', x: 29.60, z: 185.60, w: 36.80, d: 44.80, yaw: 1.047, real: null, basis: 'rough', shape: 'house', why: 'one of the grand houses on the Palatine you can walk into' },
  { kind: 'house-hortensius', name: 'House of Hortensius', x: 96.80, z: 123.20, w: 22.40, d: 28.80, yaw: 1.047, real: null, basis: 'rough', shape: 'house', why: 'one of the grand houses on the Palatine you can walk into' },
  { kind: 'house-clodia', name: 'House of Clodia', x: 130.40, z: 135.20, w: 25.60, d: 33.60, yaw: 1.047, real: null, basis: 'rough', shape: 'house', why: 'one of the grand houses on the Palatine you can walk into' },
  { kind: 'house-caelius', name: 'House of Caelius', x: 84.80, z: 144.80, w: 14.40, d: 20.80, yaw: 1.047, real: null, basis: 'rough', shape: 'house', why: 'one of the grand houses on the Palatine you can walk into' },
  { kind: 'pantheoncourt', name: 'Colonnaded forecourt of the Pantheon', x: -340.00, z: -389.92, w: 44.00, d: 51.20, yaw: Math.PI, real: null, basis: 'rough', shape: 'court', why: 'a long paved court with colonnades hid most of the drum; its length is a guess, up to the Via Aurelia Nova' },
  { kind: 'neptune', name: 'Basilica of Neptune', x: -340.00, z: -302.64, w: 36.00, d: 16.48, yaw: Math.PI, real: [45, 19], basis: 'measured', shape: 'hall', why: 'joined the back of the Pantheon to the baths' },
]
// Open squares. now = the open ground today, as near as it can be read; next = proposed. Polygons in game metres.
export const squares = [
  { id: 'romanum', name: 'Forum Romanum', next: [[-38, -36], [58, -36], [35, 6], [6, 10], [-38, 10]], real: [130, 50] },
  { id: 'boarium', name: 'Forum Boarium', next: [[-168, 150], [-98, 152], [-104, 178], [-160, 182]], real: null },
  { id: 'colosseum-west', name: 'Open ground before the west gate', next: [[224.4, 70.0], [216.9, 96.2], [196.9, 90.5], [204.4, 64.3]], real: null },
  { id: 'capitol-terrace', name: 'Terrace of Jupiter', next: [[-128, 12], [-92, -10], [-84, 6], [-100, 26], [-120, 30]], real: null },
  { id: 'tabularium-foot', name: 'Foot of the Capitoline', next: [[-90, -40], [-52, -66], [-36, -60], [-38, -28], [-62, -26], [-80, -30]], real: null },
  { id: 'armilustrium', name: 'Armilustrium', next: [[-166, 404], [-138, 414], [-150, 446], [-176, 436]], real: null },
  { id: 'holitorium', name: 'Forum Holitorium', next: [[-190, 44], [-168, 52], [-180, 96], [-196, 98]], real: null },
]
// Roads that would run differently. Everything else stays where it is.
export const roads = {
  'vicus-pallacinae': { cls: 'street', note: 'swings out from the Capitoline, so the hill can step down to it in terraces', pts: [[-928, -492.6], [-869.3, -458.9], [-863.7, -456.6], [-806.3, -433.4], [-800.7, -431.1], [-733, -397], [-576, -228], [-481.9, -125], [-479, -122.1], [-442, -108], [-392, -93.2], [-278.2, -34.7], [-244.4, -19.6], [-194.4, 1], [-193.6, 27.2], [-165.6, 54.4], [-108.3, 68.9]] },
  'vicus-tiberinus': { cls: 'street', note: 'a little inside the river wall all the way', pts: [[-376.0, -1000.8], [-400.0, -880.0], [-385.6, -780.8], [-385.6, -676.8], [-416.0, -598.4], [-480.0, -534.4], [-568.8, -486.4], [-731.2, -452.0], [-804.8, -420.8], [-803.2, -354.4], [-752.8, -275.2], [-657.6, -226.4], [-587.2, -156.8], [-500.0, -68.0], [-442.0, -108.0]] },
  'vicus-longus-out': { note: 'goes straight through the wall and keeps clear of it outside', pts: [[602.4, -564.8], [816, -617.6], [849.6, -623.2], [1374.4, -895.2]] },
  'via-labicana': { note: 'shares the gate; parts from the Via Praenestina outside, clear of the wall', pts: [[660.8, 118.4], [699.2, 120], [1142.4, 6.4]] },
  'via-praenestina-2': { note: 'parts from the Via Praenestina a little further out', pts: [[688, -179.6], [1374.4, -222.4]] },
  'via-aurelia-2': { cls: 'via', note: 'leaves the Via Aurelia inside the gate and comes back to it', pts: [[-888.0, 230.4], [-788.0, 276.0], [-694.0, 164.0]] },
  'pons-approach-3': { cls: 'street', note: 'straight through the wall to the street behind it', pts: [[-250.6, 343.0], [-232.8, 350.4]] },
  'vicus-patricius': { cls: 'street', note: 'forks north, with houses between it and the Clivus Suburanus', pts: [[305.0, -172.0], [344.0, -264.0], [448.0, -384.0], [602.0, -561.0]] },
  'via-latina': { cls: 'via', note: 'parts from the Via Appia at once', pts: [[426.0, 668.0], [472.0, 680.0], [608.5, 772.8], [669.0, 806.0], [1110.0, 1040.0]] },
  'vicus-portae': { cls: 'street', note: 'leaves the Vicus Pallacinae for its bridge', pts: [[-552.0, -190.4], [-534.4, -88.0], [-526.4, -32.0], [-540.0, -16.0], [-576.0, 26.4], [-593.6, 36.8], [-680.0, 36.0], [-694.0, 20.0]] },
  argiletum: { note: 'carts go round the forums; people walk through the Forum of Nerva', pts: [[305, -172], [264, -172], [120, -113], [140, -86], [153, -60], [165, 8]] },
  'argiletum-foot': { note: 'on foot, through the Forum of Nerva', foot: true, pts: [[120, -113], [104, -121.5], [101.6, -119], [100.2, -110.2], [82.5, -92.4], [77.7, -97.1], [47.7, -71.1], [40, -64], [13, -65], [13, -34], [20, -6]] },
  'via-flaminia-urbs': { cls: 'artery', note: 'passes east of the Arx, between the hill and Caesar\u2019s forum, where the Clivus Argentarius ran', pts: [[-376, -1001], [-336, -879], [-273, -673], [-153, -353], [-106, -199], [-98, -160], [-68, -126], [-24, -80], [-26, -36]] },
  'via-sacra': { cls: 'artery', note: 'passes the south side of the Colosseum, clear of its paved ring', pts: [[336, 175], [320, 170.2], [220, 141.4], [201, 128], [200, 83], [196, 40], [194.5, 38.4], [184.2, 27.8], [177, 20.4], [166.6, 9.8], [165, 8], [118, -12], [60, 0], [22, -4], [-22, -8], [-29, -33], [-46, -36]] },
  subura: { cls: 'artery', note: 'leaves the Argiletum at the corner of the Temple of Peace', pts: [[144, -78], [195, -108], [199, -110]] },
  'vicus-iugarius': { note: 'from the west end of the Basilica Julia; a lane leads on to the Forum below the Clivus', pts: [[-60.3, 13.6], [-62.4, 23], [-100, 62], [-202, 147]] },
}
// ---- The bigger city. Everything above is written in today's metres, then every place, road, wall and the river
// is multiplied by SCALE about (0, 0). Buildings grow with it too, except those listed in `size`. People, doors,
// shops and the width of the streets stay as they are.
export const SCALE = 1.25
// Local exceptions, on top of the one factor: sizes and places in the NEW city's metres.
export const size = {
  records: { w: 73.6, d: 18.7, x: -97, z: -76, ground: 4, apron: 3, why: 'full length at last: 73.6 m, as measured' },
  curia: { w: 24, d: 30, why: 'today it is bigger than the real one (18 x 27); this keeps room for the meeting inside' },
  tituspool: { x: 474, z: -40, ground: 16.25, why: 'clear of the Golden House below it' },
  concord: { x: -73, z: -62, yaw: 0.576, w: 28.5, d: 21, why: 'backs on to the Tabularium, as it did' },
  moneta: { x: -110, z: -128, w: 23, d: 20, why: 'steps back from the edge so the road below keeps its width' },
  northcircus: { x: -351.5, z: -139, w: 40, d: 177, why: 'between the new cart road to the Asylum and the Portico of Pompey' },
  palatine: { x: 132, z: 272, w: 108, d: 104, yaw: -0.5236, why: 'draft: the palace of a later century keeps the south-east half, so the grand houses get the rest' },
  pantheon: { w: 45, d: 66, x: -425, z: -422, yaw: Math.PI, why: 'true proportions at 0.8; its porch looks north, on to its forecourt' },
  colosseum: { w: 135, d: 111, clear: 10, ring: 7, why: 'true proportions at 0.71' },
  circus: { w: 362.5, d: 84.5, why: 'true proportions, 600 x 140' },
  diana: { ground: 14, why: 'stands on a terrace beside its street, not on the crest' },
  capitol: { w: 53, d: 62, clear: 8, terrace: { side: 6, back: 4, front: 24, wall: 5 }, why: 'full size, 53 x 62' },
  caracalla: { w: 241, d: 234, why: 'true proportions at 0.71, so the hot room is 25 m across' },
  saturn: { w: 18, d: 32, why: 'deeper than wide, as it was: 22.5 x 40 at 0.8' },
  castor: { w: 22, d: 33.75, why: 'true proportions at 0.68' },
  rostra: { w: 16, d: 6.7, why: 'true proportions at 0.67, 24 x 10' },
  balbus: { w: 59.5, d: 38, why: 'the same scale as the Theatre of Marcellus' },
  neronis: { w: 110, d: 69.5, x: -509, z: -446, yaw: Math.PI + 0.0524, why: 'long side to the street, facing north, as it was: 190 x 120 at 0.58' },
  agrippa: { w: 56.25, d: 75, x: -421.3, z: -330, why: 'gives the Pantheon room behind; its south wall stays' },
  ludus: { w: 56.25, d: 37.5, why: 'true proportions, 90 x 60' },
  castrense: { w: 58, d: 67.5, why: 'true proportions, 88 x 75.8 across the axes' },
  emporium: { w: 36, d: 287.5, why: 'true proportions, 487 x 60' },
  minerva: { w: 14.6, d: 30, why: 'true proportions, 22 x 45' },
  naumachia: { w: 160, d: 107, why: 'a lake for sea fights, not a pond: 0.3 of the real 536 x 357' },
  publica: { x: 77, z: 22.3, w: 21, d: 26, yaw: Math.PI, why: 'Caesar\u2019s house, big enough for a grand courtyard house, with its door on the Sacred Way beside the Regia; the Vestals are behind it' },
  portunus: { w: 13.8, d: 27.8, why: 'already at full size' },
  hercules: { w: 20.9, d: 20.9, why: 'already at full size' },
}
// Room kept for buildings of the game that are not landmarks. In the NEW city's metres.
export const lots = [{ id: 'aventine', x: -155, z: 702, w: 52, d: 24, yaw: 0, why: 'the house on the Aventine' }, { id: 'view-titus', x: 266.6, z: 62.3, w: 10, d: 50, yaw: 0.904, open: true, why: 'kept open: the view from the Arch of Titus to the Colosseum' }]
// Kept free of ordinary houses, in the NEW city's metres.
export const reserved = [{ id: 'grand-houses', name: 'grand houses', pts: [[58, 122], [150, 128], [196, 160], [190, 196], [118, 196], [60, 250], [76, 318], [58, 324], [-14, 232], [-20, 168], [20, 138]] }]
// Streets the bigger city needs, in today's metres like the rest. Names marked (new) are ours, the others are ancient.
export const lanes = {
  'via-labicana-2': { name: 'Via Labicana', cls: 'via', pts: [[1248, 18.1], [1374.4, 134.4]] },
  'vicus-armilustri': { name: 'Vicus Armilustri', cls: 'street', pts: [[-97, 360], [-150, 420], [-196, 505], [-214, 580], [-196, 655]] },
  'aventine-ridge': { name: 'Aventine ridge lane (new)', cls: 'lane', pts: [[-150, 420], [-112, 412], [-86, 408]] },
  'aventine-middle': { name: 'Middle lane (new)', cls: 'lane', pts: [[-196, 505], [-66, 530]] },
  'aventine-docks': { name: 'Dock steps lane (new)', cls: 'lane', pts: [[-196, 276], [-209.6, 313.6], [-249.6, 374.4], [-306, 470], [-330, 560], [-302, 640], [-322, 730]] },
  'aventine-east': { name: 'Lane above the Circus (new)', cls: 'lane', pts: [[-97, 360], [-20, 420], [44, 470], [60, 555.5]] },
  'aventine-south': { name: 'South lane (new)', cls: 'lane', pts: [[-214, 580], [-60, 600]] },
}
// The hills, in the NEW city. ring = foot of the level top in pixels of the printed plan, [u, v, run]: run is how far
// the slope reaches out from there, in metres, so a small run is a cliff and a long one a spur. rim = height at the
// ring, top = height of the crest, crest = how far in from the ring it is reached. Heights in metres above the valley.
// real = [summit, foot] above the sea. Summits: today's, from the Italian Wikipedia article on each hill. Foot 13: the
// travertine paving of the Forum lies at 12.5 to 14 m (Journal of Roman Studies, 'The Sullan Forum'); the Aventine's
// foot 9 is the river plain. Tops are about 0.8 of the real rise. Outlines follow the printed plan; which sides were
// steep: basis 'sourced' where an opened source says so, 'rough' where it is our reading of the land.
export const hills = [
  { name: 'Capitoline', part: 'Capitolium', rim: 24, top: 26, crest: 30, real: [44.7, 13], basis: 'measured', sides: 'sourced', ring: [[796, 744, 14], [836, 716, 14], [866, 746, 10], [874, 765, 9], [842, 786, 7], [816, 778, 8]] },
  { name: 'Capitoline', part: 'Arx', rim: 25, top: 28, crest: 18, real: [48, 13], basis: 'measured', sides: 'sourced', ring: [[834, 700, 16], [850, 676, 12], [869, 677, 9], [874, 694, 8], [868, 706, 8], [852, 715, 14], [836, 716, 16]] },
  { name: 'Capitoline', part: 'saddle', rim: 18, top: 18, crest: 10, real: [35.9, 13], basis: 'measured', sides: 'rough', ring: [[832, 712, 34], [858, 706, 10], [874, 716, 8], [866, 732, 8], [846, 730, 14]] },
  { name: 'Palatine', rim: 24, top: 26, crest: 62, real: [51, 13], basis: 'measured', sides: 'rough', ring: [[950, 818, 24], [985, 828, 30], [1040, 858, 70], [1034, 910, 40], [1026, 960, 26], [986, 950, 16], [940, 904, 15], [908, 856, 16], [918, 832, 20]] },
  { name: 'Aventine', rim: 22, top: 30, crest: 90, real: [46.6, 9], basis: 'measured', sides: 'sourced', ring: [[742, 1022, 14], [790, 1000, 22], [830, 1010, 40], [890, 1050, 60], [886, 1100, 60], [844, 1156, 80], [778, 1156, 60], [730, 1090, 16]] },
  { name: 'Aventine', part: 'the lesser', rim: 14, top: 22, crest: 50, real: null, basis: 'rough', sides: 'rough', ring: [[918, 1200, 60], [972, 1176, 50], [1020, 1152, 45], [1032, 1118, 45], [1016, 1092, 60], [980, 1118, 50], [930, 1160, 50]] },
  { name: 'Caelian', gentle: [0.14, 1.8], rim: 15, top: 22, crest: 80, real: [50, 13], basis: 'measured', sides: 'rough', ring: [[1104, 880, 40], [1140, 866, 40], [1168, 926, 60], [1236, 914, 70], [1330, 930, 160], [1330, 980, 160], [1270, 1020, 70], [1160, 1012, 45], [1094, 1002, 35], [1084, 960, 35]] },
  { name: 'Quirinal', rim: 20, top: 30, crest: 60, real: [50.9, 13], basis: 'measured', sides: 'rough', ring: [[934, 454, 30], [974, 410, 34], [1080, 372, 60], [1156, 306, 60], [1212, 226, 150], [1248, 218, 180], [1254, 290, 150], [1170, 340, 50], [1090, 470, 40], [1044, 530, 40], [1008, 612, 26], [990, 616, 22], [940, 560, 26]] },
  { name: 'Viminal', gentle: [0.2, 2], rim: 16, top: 25, crest: 45, real: null, basis: 'rough', sides: 'rough', ring: [[1112, 504, 40], [1226, 436, 60], [1282, 424, 170], [1256, 480, 120], [1168, 562, 45], [1128, 568, 40], [1104, 536, 40]] },
  { name: 'Esquiline', part: 'Oppian', gentle: [0.1, 1.9], rim: 20, top: 30, crest: 70, real: [58.3, 13], basis: 'measured', sides: 'rough', ring: [[1112, 696, 40], [1140, 680, 45], [1214, 660, 60], [1300, 664, 160], [1330, 712, 170], [1320, 766, 120], [1250, 772, 50], [1140, 762, 36], [1110, 734, 40]] },
  { name: 'Esquiline', part: 'Cispian', gentle: [0.15, 2], rim: 18, top: 26, crest: 34, real: null, basis: 'rough', sides: 'rough', ring: [[1190, 602, 45], [1258, 578, 50], [1312, 558, 150], [1300, 606, 150], [1200, 616, 45]] },
  { name: 'Esquiline', part: 'the plateau', rim: 20, top: 25, crest: 120, real: null, basis: 'rough', sides: 'rough', ring: [[1366, 540, 120], [1470, 570, 150], [1530, 640, 170], [1480, 700, 150], [1390, 700, 130], [1350, 640, 120]] },
]
// The ways up on foot or by cart that are not streets already, in today's metres.
export const climbs = [] // all the ways up are in terraces.js now

// ---- The five forums with walls. Each is one landmark; parts are in its own frame as shares of its width and depth:
// u runs north-east, v runs south-east, both from -0.5 to 0.5. facing is the way a front or a door looks: ne, sw, se, nw.
// Which doors: 'known' where an opened source has them, 'guess' where it is ours. No carts in any of them; they go round.
export const forums = {
  pantheoncourt: {
    parts: [{ id: 'west-porch', name: 'Colonnade', u: [0.4, 0.5], v: [-0.5, 0.5] }, { id: 'east-porch', name: 'Colonnade', u: [-0.5, -0.4], v: [-0.5, 0.5] }],
    doors: [{ at: [0, 0.5], facing: 'n', wide: 10, basis: 'guess' }],
    foot: [[[0, 0.5], [0, -0.5]]] },
  caesarforum: {
    parts: [{ id: 'temple', name: 'Temple of Venus Genetrix', u: [-0.18, 0.18], v: [-0.45, -0.2], facing: 'se', floor: 3 }, { id: 'west-porch', name: 'Double colonnade and shops', u: [-0.5, -0.27], v: [-0.5, 0.5] }, { id: 'east-porch', name: 'Double colonnade', u: [0.27, 0.5], v: [-0.5, 0.5] }],
    doors: [{ at: [-0.3265, 0.5], facing: 'se', wide: 2.4, basis: 'guess' }, { at: [-0.2573, 0.5], facing: 'se', wide: 2.4, basis: 'guess' }, { at: [0.3827, 0.5], facing: 'se', wide: 2.4, basis: 'guess' }, { at: [0.4519, 0.5], facing: 'se', wide: 2.4, basis: 'guess' }, { at: [-0.5, 0.0364], facing: 'sw', wide: 4, basis: 'guess' }, { at: [-0.5, -0.4251], facing: 'sw', wide: 2.4, basis: 'guess', note: 'into the bankers’ hall' }, { at: [0.4995, 0.4179], facing: 'ne', wide: 4, basis: 'guess', to: 'forumaugustus' }, { at: [0.4995, -0.3701], facing: 'ne', wide: 3.2, basis: 'guess', to: 'forumtrajan', note: '4.4 m high' }],
    foot: [[[-0.29, 0.5], [-0.29, 0.4], [0, 0.4], [0, 0.036], [-0.5, 0.036]], [[0.42, 0.5], [0.42, 0.418], [0.5, 0.418]], [[0, 0.4], [0.42, 0.418]]] },
  forumaugustus: {
    parts: [{ id: 'temple', name: 'Temple of Mars the Avenger', u: [0.12, 0.46], v: [-0.13, 0.13], facing: 'sw', floor: 3.5 }, { id: 'north-hall', name: 'Colonnade with a half-round court', u: [-0.46, 0.46], v: [-0.5, -0.2] }, { id: 'south-hall', name: 'Colonnade with a half-round court', u: [-0.46, 0.46], v: [0.2, 0.5] }],
    doors: [{ at: [-0.4986, 0.0], facing: 'sw', wide: 4, basis: 'guess', to: 'caesarforum' }, { at: [-0.4986, 0.1698], facing: 'sw', wide: 5, basis: 'guess', note: 'the city gate' }, { at: [-0.1275, -0.4985], facing: 'nw', wide: 5, basis: 'likely', to: 'forumtrajan' }, { at: [-0.1275, 0.4985], facing: 'se', wide: 3.2, basis: 'guess', to: 'nerva' }, { at: [0.4986, -0.1846], facing: 'ne', wide: 5, basis: 'known', note: 'triple arch, steps up to the Subura' }, { at: [0.4986, 0.1785], facing: 'ne', wide: 3, basis: 'known', note: 'single arch, steps up to the Subura' }],
    foot: [[[-0.5, 0], [-0.3, 0], [-0.3, 0.17], [0.5, 0.178]], [[-0.5, 0.17], [-0.3, 0.17]], [[-0.128, 0.5], [-0.128, 0.17]], [[-0.3, 0], [-0.3, -0.185], [0.5, -0.185]], [[-0.128, -0.5], [-0.128, -0.185]]] },
  nerva: {
    parts: [{ id: 'temple', name: 'Temple of Minerva', u: [0.2, 0.4], v: [-0.2, 0.2], facing: 'sw', floor: 2 }],
    doors: [{ at: [-0.4889, 0.0], facing: 'sw', wide: 4, basis: 'likely' }, { at: [-0.4822, -0.2904], facing: 'sw', wide: 3, basis: 'likely' }, { at: [-0.4822, 0.2904], facing: 'sw', wide: 3, basis: 'likely' }, { at: [0.5, 0.157], facing: 'ne', wide: 4, basis: 'likely', note: 'horseshoe court, to the Subura' }, { at: [-0.2411, -0.4978], facing: 'nw', wide: 3.2, basis: 'guess', to: 'forumaugustus' }, { at: [-0.0822, 0.4978], facing: 'se', wide: 3.6, basis: 'known', to: 'peace' }],
    foot: [[[-0.5, 0], [0.1, 0], [0.15, 0.35], [0.4, 0.35], [0.5, 0.157]], [[-0.241, 0], [-0.241, -0.5]], [[-0.082, 0], [-0.082, 0.5]]] },
  peace: {
    parts: [{ id: 'temple', name: 'Temple of Peace', u: [-0.13, 0.13], v: [0.2, 0.47], facing: 'nw', floor: 1 }, { id: 'garden', name: 'Beds of roses and low water', u: [-0.4, 0.4], v: [-0.46, 0.2] }],
    doors: [{ at: [-0.0465, -0.4955], facing: 'nw', wide: 3.6, basis: 'known', to: 'nerva' }, { at: [-0.4826, 0.2903], facing: 'sw', wide: 4, basis: 'guess', note: 'to the Sacred Way' }, { at: [0.4826, 0.2903], facing: 'ne', wide: 4, basis: 'guess', note: 'to the Subura' }],
    foot: [[[-0.046, -0.5], [-0.046, -0.4], [-0.42, -0.4], [-0.42, 0.29], [-0.5, 0.29]], [[-0.046, -0.4], [0.42, -0.4], [0.42, 0.29], [0.5, 0.29]]] },
  forumtrajan: {
    parts: [{ id: 'south-court', name: 'Three-part hall and court', u: [-0.31, 0.31], v: [0.3, 0.5] }, { id: 'west-exedra', name: 'Half-round court', u: [-0.5, -0.31], v: [-0.38, 0.22] }, { id: 'east-exedra', name: 'Half-round court', u: [0.31, 0.5], v: [-0.38, 0.22] }, { id: 'rider', name: 'The emperor on horseback', u: [-0.03, 0.03], v: [0.04, 0.12], facing: 'nw' }],
    doors: [{ at: [-0.224, 0.5], facing: 'se', wide: 5, basis: 'likely', to: 'forumaugustus' }, { at: [-0.5, 0.229], facing: 'sw', wide: 3.2, basis: 'guess', to: 'caesarforum' }, { at: [0.5, -0.4779], facing: 'ne', wide: 3.2, basis: 'likely', note: 'beside the basilica, sill 0.34, 4.4 m high' }, { at: [-0.5, -0.4779], facing: 'sw', wide: 3.2, basis: 'likely', note: 'beside the basilica, sill 0.34, 4.4 m high' }, { at: [0, -0.5], facing: 'nw', wide: 10, basis: 'known', to: 'ulpia' }],
    foot: [[[-0.224, 0.52], [-0.224, 0.25], [0.05, 0.25], [0.05, -0.5]], [[-0.5, 0.229], [-0.224, 0.229]], [[-0.52, -0.4779], [0.52, -0.4779]]] },
  ulpia: { parts: [], doors: [{ at: [0, 0.5], facing: 'se', wide: 10, basis: 'known', to: 'forumtrajan' }, { at: [0, -0.5], facing: 'nw', wide: 4, basis: 'likely', to: 'columncourt' }], foot: [[[0, 0.5], [0, -0.5]]] },
  columncourt: { parts: [], doors: [{ at: [0, 0.5], facing: 'se', wide: 4, basis: 'likely', to: 'ulpia' }, { at: [0, -0.5], facing: 'nw', wide: 6, basis: 'guess' }], foot: [[[0, 0.5], [0.12, 0], [0, -0.5]]] },
}

// Where two of the forums meet they share ONE wall, on this line. In the forums' own axes, new-city metres:
// x = (a + b) / 1.41421, z = (b - a) / 1.41421. Model the wall once, 1 m thick, centred on the line; both sides are seen.
export const sharedWalls = [
  { between: ['caesarforum', 'forumaugustus'], from: { a: 96.25, b: -118.75 }, to: { a: 96.25, b: -71.25 } },
  { between: ['caesarforum', 'forumtrajan'], from: { a: 96.25, b: -155 }, to: { a: 96.25, b: -118.75 } },
  { between: ['forumaugustus', 'forumtrajan'], from: { a: 96.25, b: -118.75 }, to: { a: 182.5, b: -118.75 } },
  { between: ['forumaugustus', 'nerva'], from: { a: 105, b: -37.5 }, to: { a: 182.5, b: -37.5 } },
  { between: ['nerva', 'peace'], from: { a: 107.5, b: -3.75 }, to: { a: 185, b: -3.75 } },
  { between: ['forumtrajan', 'ulpia'], from: { a: 100, b: -212.5 }, to: { a: 207.5, b: -212.5 } },
  { between: ['ulpia', 'columncourt'], from: { a: 122.5, b: -250 }, to: { a: 185, b: -250 } },
]
