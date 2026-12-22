// The proposed changes to the city plan, as data. map.mjs reads the game's own files, lays these on top and draws both.
// Nothing here is in the game. Metres, the game's axes: x east, z south, yaw as in monuments.js.
// basis: 'measured' = real size read from a source that was opened, or from the outline on OpenStreetMap; references come with the schedule
//        'rough'    = from general knowledge, still to be checked; do not model from it
// The plan the city follows is a map at HALF size: distances between landmarks are 0.5 of the real ones (median of 98 pairs).
const F = Math.PI / 4 // the imperial forums stand square to one another at 45 degrees
// A rectangle given in the forums' own axes: a runs north-east, b runs south-east.
export const block = (a0, a1, b0, b1) => {
  const a = (a0 + a1) / 2, b = (b0 + b1) / 2, r = Math.SQRT1_2
  return { x: (a + b) * r, z: (b - a) * r, w: a1 - a0, d: b1 - b0, yaw: F }
}
export const HALF = 0.5

// Landmarks: what changes, and (keep) what was looked at and stays. real = [across, deep] in metres.
export const landmarks = {
  // The forum valley
  works: { x: -30, z: 24, w: 52, d: 25, real: [101, 49], basis: 'measured', shape: 'hall', why: 'the long south side of the Forum; today it is under a third of its size' },
  aemilia: { x: 38, z: -48.5, w: 44, d: 23, real: [99, 27], basis: 'measured', shape: 'hall', why: 'with its row of shops it closes the north side' },
  castor: { x: 15, z: 30, w: 20, d: 27, real: [40, 55], basis: 'measured', shape: 'temple', why: 'half size like its neighbours' },
  caesarforum: { ...block(40, 77, -124, -57), real: [75, 160], basis: 'measured', shape: 'caesar', why: 'long and narrow, temple at the far end' },
  forumaugustus: { ...block(77, 146, -95, -30), real: [125, 118], basis: 'measured', shape: 'augustus', why: 'turned so the temple stands against the north-east wall, as it did' },
  nerva: { ...block(84, 156, -30, -3), real: [120, 45], basis: 'measured', shape: 'nerva', why: 'a corridor: the old Argiletum with walls' },
  peace: { ...block(86, 148, -3, 59), real: [137, 134], basis: 'measured', shape: 'peace', why: 'turned so the temple faces north-west, as it did' },
  forumtrajan: { ...block(78, 170, -170, -95), real: [185, 130], basis: 'rough', shape: 'trajan', why: 'the biggest square of all, with its two half-circles' },
  ulpia: { ...block(80, 166, -200, -170), real: [170, 60], basis: 'measured', shape: 'ulpia', why: 'closes the north-west side of the square' },
  divi: { ...block(108, 134, -262, -234), real: null, basis: 'rough', shape: 'temple', why: 'its place is disputed; it only steps back to make room for the column court' },
  // The rest of the heart
  roma: { w: 58, d: 40, x: 160, z: 72, real: [145, 100], basis: 'rough', shape: 'twin', why: 'the largest temple in Rome, today smaller than Jupiter’s' },
  basilicaconstantine: { w: 44, d: 28, x: 129, z: 15, real: [100, 65], basis: 'rough', shape: 'hall', why: 'the biggest vault in Rome' },
  colosseum: { keep: true, real: [189, 156], basis: 'rough', why: 'already a little over half size; keep' },
  records: { keep: true, real: [73.6, 18], basis: 'rough', why: 'stays at 0.7 until the Capitoline is reshaped; then full length may fit' },
  circus: { keep: true, real: [621, 140], basis: 'rough', why: 'near half size already, and the running course round it stays' },
  // The plain
  pantheon: { w: 36, d: 50, z: -334, real: [58, 84], basis: 'measured', shape: 'pantheon', why: 'drum and porch at 0.6, so the room under the dome feels right' },
  theatre: { w: 78, d: 52, x: -470, z: -151, yaw: Math.PI / 2, real: [150, 100], basis: 'rough', shape: 'theatre', why: 'the largest theatre in Rome, today a third of its size' },
  porticus: { w: 90, d: 67, x: -398, z: -140, real: [180, 135], basis: 'rough', shape: 'court', why: 'half size, joined to the theatre' },
  octavius: { x: -393, z: -98, real: null, basis: 'rough', shape: 'court', why: 'steps aside for the Portico of Pompey' },
  marcellus: { w: 65, d: 50, real: [130, 100], basis: 'rough', shape: 'theatre', why: 'half size' },
  stadium: { w: 53, d: 138, z: -358, real: [106, 275], basis: 'rough', shape: 'stadium', why: 'half size' },
  augustus: { w: 44, d: 44, real: [89, 89], basis: 'rough', shape: 'round', why: 'half size' },
  hadrian: { w: 45, d: 45, real: [89, 89], basis: 'rough', shape: 'round', why: 'half size' },
  // The great baths and the hills
  trajan: { w: 150, d: 112, x: 508, z: -120, real: [330, 315], basis: 'rough', shape: 'baths', why: 'today a quarter of its size, and smaller than the Baths of Titus next door' },
  tituspool: { w: 62, d: 54, x: 384, z: -14, real: [125, 105], basis: 'rough', shape: 'baths', why: 'too large today; it was the small one' },
  caracalla: { keep: true, real: [337, 328], basis: 'rough', why: 'the walled gardens are near half size already; keep' },
  diocletian: { w: 180, d: 172, real: [376, 361], basis: 'rough', shape: 'baths', why: 'half size' },
  divusclaudius: { w: 90, d: 100, real: [180, 200], basis: 'rough', shape: 'precinct', why: 'the great terrace on the Caelian, half size' },
}
// New landmarks the plan needs.
export const added = [
  { kind: 'columncourt', name: 'Trajan’s Column and libraries', ...block(98, 148, -230, -200), real: null, basis: 'rough', shape: 'column', why: 'the column in its narrow court' },
  { kind: 'spes', name: 'Temple of Hope', x: -205, z: 62, w: 6.5, d: 13, yaw: -1.2, real: [11, 25], basis: 'measured', shape: 'temple' },
  { kind: 'juno', name: 'Temple of Juno Sospita', x: -199, z: 73, w: 8.5, d: 16, yaw: -1.2, real: [15, 30], basis: 'measured', shape: 'temple' },
  { kind: 'janus', name: 'Temple of Janus', x: -193, z: 85, w: 8, d: 14, yaw: -1.2, real: [15, 26], basis: 'measured', shape: 'temple' },
]
// Open squares. now = the open ground today, as near as it can be read; next = proposed. Polygons in game metres.
export const squares = [
  { id: 'romanum', name: 'Forum Romanum', next: [[-38, -36], [58, -36], [35, 6], [6, 10], [-38, 10]], real: [130, 50] },
  { id: 'boarium', name: 'Forum Boarium', next: [[-168, 150], [-98, 152], [-104, 178], [-160, 182]], real: null },
  { id: 'holitorium', name: 'Forum Holitorium', next: [[-190, 44], [-168, 52], [-180, 96], [-196, 98]], real: null },
]
// Roads that would run differently. Everything else stays where it is.
export const roads = {
  argiletum: { note: 'carts go round the forums; people walk through the Forum of Nerva', pts: [[296, -168], [120, -113], [140, -86], [153, -60], [165, 8]] },
  'argiletum-foot': { note: 'on foot, through the Forum of Nerva', foot: true, pts: [[120, -113], [98, -122], [40, -64], [16, -36], [22, -6]] },
  'vicus-iugarius': { note: 'round the long Basilica Julia', pts: [[-20, 8], [-60, 8], [-68, 24], [-100, 62], [-202, 147]] },
}
// The hills. top = height above the valley in game metres; real = [summit, foot] above the sea: the summits
// are today's, from the Italian Wikipedia articles on each hill; the feet (9 to 14) are estimates still to be checked.
// ring = edge of the level top, in pixels of the printed plan (1.5 m each); skirt = how far the slope runs out, metres.
export const hills = [
  { name: 'Capitoline', part: 'Capitolium', top: 21, skirt: 11, real: [44.7, 12], basis: 'measured', ring: [[796, 744], [836, 716], [866, 746], [874, 765], [842, 786], [816, 778]] },
  { name: 'Capitoline', part: 'Arx', top: 23, skirt: 11, real: [48, 12], basis: 'measured', ring: [[840, 706], [866, 676], [884, 672], [892, 688], [878, 700], [850, 715], [836, 716]] },
  { name: 'Capitoline', part: 'saddle', top: 15, skirt: 9, real: [35.9, 12], basis: 'measured', ring: [[838, 712], [858, 706], [874, 716], [866, 732], [846, 730]] },
  { name: 'Palatine', top: 24, skirt: 16, real: [51, 12], basis: 'measured', ring: [[950, 818], [985, 828], [1040, 858], [1026, 960], [986, 950], [940, 904], [908, 856], [918, 832]] },
  { name: 'Aventine', top: 24, skirt: 26, real: [46.6, 9], basis: 'measured', ring: [[742, 1022], [790, 1006], [830, 1014], [904, 1046], [900, 1100], [850, 1150], [778, 1146], [732, 1080]] },
  { name: 'Aventine', part: 'the lesser', top: 20, skirt: 28, real: null, basis: 'rough', ring: [[918, 1200], [972, 1176], [1020, 1152], [1032, 1118], [1016, 1092], [980, 1118], [930, 1160]] },
  { name: 'Caelian', top: 22, skirt: 28, real: [50, 12], basis: 'measured', ring: [[1104, 880], [1140, 866], [1168, 926], [1236, 914], [1350, 914], [1350, 992], [1280, 1036], [1160, 1022], [1084, 1012], [1078, 972]] },
  { name: 'Quirinal', top: 24, skirt: 26, real: [50.9, 12], basis: 'measured', ring: [[934, 454], [974, 410], [1080, 372], [1156, 306], [1212, 226], [1248, 218], [1254, 290], [1170, 340], [1090, 470], [1044, 530], [1012, 622], [990, 626], [940, 560]] },
  { name: 'Viminal', top: 20, skirt: 24, real: null, basis: 'rough', ring: [[1112, 504], [1226, 436], [1282, 424], [1246, 490], [1168, 572], [1124, 576], [1098, 536]] },
  { name: 'Esquiline', part: 'Oppian', top: 23, skirt: 24, real: [58.3, 14], basis: 'measured', ring: [[1104, 690], [1130, 674], [1214, 652], [1300, 664], [1336, 712], [1330, 776], [1250, 780], [1130, 768], [1102, 734]] },
  { name: 'Esquiline', part: 'Cispian', top: 20, skirt: 20, real: null, basis: 'rough', ring: [[1190, 606], [1258, 578], [1312, 558], [1300, 606], [1200, 618]] },
  { name: 'Esquiline', part: 'the plateau', top: 18, skirt: 60, real: null, basis: 'rough', ring: [[1366, 520], [1490, 560], [1560, 640], [1490, 700], [1390, 690], [1350, 640]] },
]
// The ways up the Capitoline and Palatine, along the ground: [points], how wide, what kind.
export const climbs = [
  { name: 'Clivus Capitolinus', kind: 'ramp', from: 'the Forum', to: 'Jupiter’s steps', rise: 21, pts: [[-36, -32], [-62, -30], [-72, 8], [-92, 14], [-104, 4]] },
  { name: 'Steps from the Holitorium side', kind: 'steps', from: 'the vegetable market', to: 'Jupiter’s terrace', rise: 21, pts: [[-150, 40], [-134, 22], [-124, 14]] },
  { name: 'Clivus Palatinus', kind: 'ramp', from: 'the Sacred Way', to: 'the palace', rise: 24, pts: [[104, 40], [92, 74], [78, 104], [70, 140]] },
  { name: 'Steps from the Circus', kind: 'steps', from: 'the cattle market', to: 'the huts', rise: 24, pts: [[-50, 128], [-28, 138], [-6, 142]] },
]
