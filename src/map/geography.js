import { regionAt as outsideAt } from './regions.js'
import { MAP, SCALE, GRID, city, plain } from './extent.js'
import { PLAN, planHeight, bedHeight } from '../city/city-plan.js'
import { unpack } from '../city/plan-code.js'
import { quarter } from './quarters.js'
import { round, unround } from '../city/city-turn.js'
import { stairs, rampAt, onStair, UNDER } from '../terrain/stairs.js'
import { walls as terraceWalls, byWall, groundBy } from '../terrain/retaining.js'
// H. Jordan, ROMA. One coordinate system for walks, rendering and the atlas.
export const bounds = MAP.bounds
export const at = (u, v) => [Math.round((u - 924) * 1.5 * SCALE), Math.round((v - 756) * 1.5 * SCALE)]
const project = (a) => a.map((p) => at(...p))
const banks = project([
  [523, -18],
  [545, 64],
  [573, 126],
  [630, 219],
  [645, 259],
  [640, 314],
  [611, 367],
  [553, 405],
  [444, 427],
  [394, 444],
  [361, 472],
  [365, 524],
  [400, 594],
  [479, 689],
  [557, 765],
  [607, 798],
  [641, 808],
  [694, 800],
  [735, 818],
  [774, 858],
  [771, 903],
  [757, 960],
  [709, 1020],
  [595, 1120],
  [547, 1175],
  [532, 1245],
  [537, 1320],
  [585, 1490],
])
export const river = banks.flatMap(([x, z], i) =>
  !i || i === banks.length - 1
    ? [[x, z]]
    : [i - 1, i + 1].map((j) => [x * 0.85 + banks[j][0] * 0.15, z * 0.85 + banks[j][1] * 0.15]),
)
export const island = at(726, 821)
// A place on the river's edge, in map 1's metres: it stays as far from the water, because the river keeps its width.
export function bank(x, z) {
  if (SCALE === 1) return [x, z]
  let best = null
  for (let i = 0; i + 1 < river.length; i++) {
    const [a, b, c, d] = [...river[i], ...river[i + 1]].map(plain),
      l2 = (c - a) ** 2 + (d - b) ** 2,
      t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / l2)),
      [u, v] = [a + t * (c - a), b + t * (d - b)],
      off = Math.hypot(x - u, z - v)
    if (!best || off < best.off) best = { off, u, v }
  }
  return [Math.round(best.u * SCALE + x - best.u), Math.round(best.v * SCALE + z - best.v)]
}
export const bridgeNames = [
  'Aelius',
  'Neronianus',
  'Aurelius',
  'Fabricius',
  'Cestius',
  'Aemilius',
  'Theodosius',
]
export const decks = [
  [428, 431, 82, 58],
  [367, 459, 22, 62],
  [552, 759, -49, 56],
  [734, 805, -60, 54],
  [716, 836, -60, 54],
  [775, 859, -4, 62],
  [740, 976, 27, 57],
].map(([u, v, a, length]) => {
  const [x, z] = at(u, v),
    angle = (a * Math.PI) / 180
  return { x, z, angle, length, dx: Math.cos(angle), dz: Math.sin(angle) }
})
export const bridges = decks.map(({ x, z }) => [x, z])
export function onBridge(x, z, margin = 0) {
  return decks.some(
    (q) =>
      Math.abs((x - q.x) * q.dx + (z - q.z) * q.dz) <= q.length / 2 + margin &&
      Math.abs((z - q.z) * q.dx - (x - q.x) * q.dz) <= 5 + margin,
  )
}
// 20 Dec (Cameron, round 3): a gate or arch at a bridgehead stands on the bridge's own axis, just off the land
// end of the deck, so the bridge, the opening and the road through it make one straight line. Returns that spot
// for a point within r of a deck end (yaw: the deck's heading in the models' frame).
export function bridgehead(x, z, r = 22, off = 5) {
  let best = null
  for (const q of decks)
    for (const s of [1, -1]) {
      const ex = q.x + (s * q.dx * q.length) / 2,
        ez = q.z + (s * q.dz * q.length) / 2
      const d = Math.hypot(ex - x, ez - z)
      if (d < r && (!best || d < best.d))
        best = { d, x: ex + s * q.dx * off, z: ez + s * q.dz * off, yaw: Math.atan2(q.dx, q.dz), deck: q }
    }
  return best
}
export const hills = [
  ['Pincius', 820, 132, 110, 135, 16],
  ['Quirinal', 1050, 469, 124, 200, 14],
  ['Viminal', 1192, 486, 96, 148, 11],
  ['Esquiline', 1398, 694, 218, 187, 15],
  ['Caelian', 1269, 940, 202, 112, 16],
  ['Aventine', 847, 1090, 117, 115, 17],
  ['Palatine', 981, 899, 84, 81, 12],
  ['Capitoline', 850, 737, 49, 66, 9],
  ['Janiculum', 312, 699, 120, 287, 23],
  ['Vatican', 77, 340, 97, 133, 17],
  ['Oppius', 1167, 714, 94, 68, 7],
  ['Cispius', 1233, 580, 90, 56, 7],
].map(([name, u, v, w, d, h]) => [name, ...at(u, v), Math.round(w * 1.5), Math.round(d * 1.5), h])
export const walls = [
  [
    [598, 129],
    [617, 103],
    [670, 83],
    [723, 60],
    [803, 29],
    [812, 101],
    [837, 139],
    [910, 203],
    [947, 174],
    [992, 150],
    [1060, 144],
    [1110, 109],
    [1146, 108],
    [1154, 100],
    [1247, 96],
    [1353, 166],
    [1373, 189],
    [1402, 192],
    [1499, 148],
    [1557, 272],
    [1476, 311],
    [1482, 372],
    [1508, 433],
    [1565, 542],
    [1610, 614],
    [1662, 696],
    [1694, 740],
    [1684, 760],
    [1780, 835],
    [1759, 878],
    [1727, 891],
    [1694, 885],
    [1552, 964],
    [1480, 997],
    [1455, 1000],
    [1463, 1014],
    [1394, 1052],
    [1324, 1067],
    [1277, 1098],
    [1277, 1143],
    [1308, 1193],
    [1366, 1241],
    [1371, 1293],
    [1363, 1312],
    [1378, 1343],
    [1394, 1364],
    [1349, 1403],
    [1258, 1411],
    [1198, 1393],
    [1168, 1378],
    [1121, 1388],
    [996, 1256],
    [963, 1300],
    [885, 1303],
    [836, 1296],
    [814, 1311],
    [687, 1414],
    [589, 1447],
    [558, 1350],
    [545, 1283],
    [554, 1215],
    [614, 1141],
    [727, 1032],
    [775, 965],
    [791, 851],
    [770, 815],
    [708, 786],
    [637, 793],
    [590, 770],
    [489, 681],
    [412, 580],
    [379, 522],
    [378, 469],
    [433, 445],
    [541, 422],
    [598, 390],
    [637, 350],
    [657, 303],
    [658, 235],
    [598, 129],
  ],
  [
    [541, 772],
    [510, 739],
    [460, 770],
    [428, 827],
    [375, 863],
    [307, 900],
    [312, 934],
    [397, 963],
    [471, 1004],
    [503, 1038],
    [499, 1104],
    [515, 1153],
    [541, 1176],
  ],
].map(project)
const portals = {
  Flaminia: [668, 84],
  Pinciana: [992, 150],
  Salaria: [1247, 96],
  Nomentana: [1354, 167],
  Tiburtina: [1566, 542],
  Praenestina: [1685, 760],
  Asinaria: [1551, 963],
  Metrovia: [1277, 1098],
  Latina: [1370, 1293],
  Appia: [1349, 1403],
  Ardeatina: [1257, 1411],
  Ostiensis: [832, 1299],
  Portuensis: [532, 1169],
  Aurelia: [309, 916],
  Septimiana: [461, 769],
  'Aurelia nova': [431, 445],
}
// gateNames are the plate's labels (its gates are those of the Aurelian Wall,
// AD 271-275), kept for the plate-fidelity report. In January 49 BC there was
// no wall here: a road left the city by a gate of the Servian Wall. So each
// arch is called after the Servian gate its road left by, with the road
// (docs/ROADS.md lists the sources; * = uncertain or conjectural).
export const gateNames = Object.keys(portals),
  gates = project(Object.values(portals))
export const SERVIAN_GATES = {
  Flaminia: ['Porta Fontinalis', 'Via Flaminia'], // older view: Ratumena
  Pinciana: ['Porta Salutaris', 'north road'], // * conjectural; the Pinciana is imperial
  Salaria: ['Porta Collina', 'Via Salaria'],
  Nomentana: ['Porta Collina', 'Via Nomentana'],
  Tiburtina: ['Porta Esquilina', 'Via Tiburtina'], // some say Viminalis
  Praenestina: ['Porta Esquilina', 'Via Praenestina'], // and the Labicana
  Asinaria: ['Porta Caelimontana', 'Caelian road'], // * the Asinaria is imperial
  Metrovia: ['Porta Querquetulana', 'Tusculan road'], // * the gate's site is disputed
  Latina: ['Porta Capena', 'Via Latina'],
  Appia: ['Porta Capena', 'Via Appia'],
  Ardeatina: ['Porta Naevia', 'Via Ardeatina'],
  Ostiensis: ['Porta Trigemina', 'Via Ostiensis'],
  Portuensis: ['Porta Flumentana', 'Via Campana'], // over the river
  Aurelia: ['Porta Flumentana', 'Via Aurelia'], // over the river
  Septimiana: ['Porta Flumentana', 'river road'], // * no gate across the river in 49 BC
  'Aurelia nova': ['Porta Triumphalis', 'Vatican road'], // * the Triumphalis's site is debated
}
// What the game calls each arch: "Porta Capena · Via Appia".
export const gateLabels = gateNames.map((n) => SERVIAN_GATES[n].join(' · '))
const routes = {
  'Via Flaminia / Lata': [
    [644, 0],
    [700, 170],
    [742, 307],
    [812, 523],
    [849, 640],
    [893, 716],
  ],
  Ardeatina: [
    [1208, 1201],
    [1247, 1324],
    [1257, 1411],
    [1261, 1463],
  ],
  Appia: [
    [1014, 1024],
    [1064, 1057],
    [1147, 1124],
    [1208, 1201],
    [1302, 1310],
    [1349, 1403],
    [1366, 1463],
  ],
  Ostiensis: [
    [886, 1182],
    [832, 1299],
    [770, 1463],
  ],
  Aurelia: [
    [0, 1017],
    [312, 916],
    [461, 865],
    [509, 851],
    [688, 863],
    [844, 855],
    [876, 849],
  ],
  Nomentana: [
    [875, 467],
    [945, 460],
    [1042, 388],
    [1264, 236],
    [1354, 167],
    [1579, 0],
  ],
  Salaria: [
    [1231, 0],
    [1247, 96],
    [1264, 236],
  ],
  Tiburtina: [
    [1116, 642],
    [1230, 618],
    [1329, 609],
    [1566, 542],
    [1840, 442],
  ],
  Praenestina: [
    [1329, 609],
    [1444, 667],
    [1685, 760],
    [1840, 777],
  ],
  Labicana: [
    [1111, 824],
    [1390, 836],
    [1685, 760],
    [1840, 845],
  ],
  Latina: [
    [1208, 1201],
    [1370, 1293],
    [1664, 1449],
  ],
  Portuensis: [
    [748, 866],
    [688, 976],
    [625, 1070],
    [532, 1169],
    [477, 1210],
    [454, 1290],
    [439, 1442],
  ],
  Triumphalis: [
    [166, 222],
    [274, 432],
    [461, 769],
    [509, 851],
  ],
  Pinciana: [
    [860, 421],
    [931, 327],
    [926, 272],
    [937, 217],
    [992, 150],
    [1151, 0],
  ],
  'Aurelia nova': [
    [0, 619],
    [268, 432],
    [426, 414],
    [436, 490],
    [770, 482],
    [877, 463],
  ],
  'Aurelia vetus': [
    [0, 1020],
    [306, 927],
    [401, 940],
  ],
  'Praenestina vetus': [
    [1328, 610],
    [1348, 629],
    [1840, 608],
  ],
  Asinaria: [
    [1370, 918],
    [1551, 963],
    [1702, 1093],
  ],
  'Vicus Longus': [
    [1054, 684],
    [1047, 575],
    [1087, 485],
    [1324, 380],
    [1840, 159],
  ],
  Subura: [
    [969, 716],
    [1054, 684],
    [1139, 642],
    [1280, 460],
  ],
  'Clivus Scauri': [
    [1020, 953],
    [1135, 966],
    [1200, 995],
    [1277, 1098],
  ],
  'Vicus Tuscus': [
    [947, 771],
    [900, 812],
    [877, 852],
    [887, 940],
  ],
  'Via Sacra': [
    [894, 731],
    [972, 772],
    [1057, 811],
    [1167, 995],
  ],
  'Vicus Iugarius': [
    [897, 748],
    [857, 797],
    [789, 854],
  ],
  Argiletum: [
    [934, 740],
    [994, 680],
    [1121, 644],
  ],
  'Vicus Patricius': [
    [1127, 641],
    [1219, 528],
    [1325, 382],
  ],
  'Vicus Capitis Africae': [
    [1142, 849],
    [1200, 995],
  ],
  'Vicus Pallacinae': [
    [269, 432],
    [435, 491],
    [540, 604],
    [629, 684],
    [818, 761],
  ],
  'Vicus Tiberinus': [
    [599, 129],
    [657, 237],
    [655, 313],
    [631, 371],
    [565, 417],
    [432, 446],
    [379, 470],
    [385, 524],
    [454, 622],
    [576, 748],
    [629, 684],
  ],
  'Vicus Trans Tiberim': [
    [686, 867],
    [691, 821],
    [711, 838],
    [738, 794],
    [768, 756],
  ],
  'Vicus Portae': [
    [428, 431],
    [436, 490],
    [547, 611],
    [580, 704],
    [551, 760],
    [461, 769],
  ],
  'Clivus Publicius': [
    [793, 940],
    [859, 996],
    [887, 1182],
    [1110, 1020],
  ],
}
export const roadNames = Object.keys(routes),
  roads = Object.values(routes).map(project)
const waters = {
  Virgo: [
    [1046, 49],
    [993, 151],
    [940, 217],
    [927, 270],
    [931, 326],
    [861, 421],
    [877, 465],
    [797, 489],
    [715, 522],
  ],
  'Marcia / Tepula / Iulia': [
    [1793, 837],
    [1686, 760],
    [1567, 542],
    [1326, 380],
    [1317, 354],
  ],
  'Anio Vetus': [
    [1771, 845],
    [1685, 760],
    [1566, 543],
    [1487, 637],
    [1424, 638],
    [1348, 631],
    [1334, 604],
    [1355, 523],
    [1348, 437],
    [1327, 382],
  ],
  'Claudia / Anio Novus': [
    [1796, 850],
    [1684, 761],
    [1496, 891],
    [1365, 918],
    [1200, 995],
    [1061, 969],
  ],
  Antoniniana: [
    [1391, 1363],
    [1342, 1390],
    [1243, 1395],
    [1144, 1356],
    [1100, 1302],
    [1066, 1263],
  ],
  Appia: [
    [1685, 760],
    [1370, 990],
    [1220, 1030],
    [1106, 1037],
    [892, 999],
    [799, 951],
  ],
  Alsietina: [
    [305, 926],
    [393, 934],
    [520, 994],
    [572, 1014],
  ],
  Crabra: [
    [1796, 1049],
    [1697, 1041],
    [1645, 1023],
    [1552, 961],
    [1477, 993],
    [1390, 1080],
    [1282, 1098],
    [1176, 1108],
    [1144, 1074],
  ],
}
export const aquaNames = Object.keys(waters),
  aqueducts = Object.values(waters).map(project)
export const segments = (lines) =>
  lines.flatMap((line) =>
    line.slice(1).map(([X, Z], i) => {
      const [x, z] = line[i],
        l = Math.hypot(X - x, Z - z)
      return { x, z, X, Z, l, dx: (X - x) / l, dz: (Z - z) / l }
    }),
  )
export const water = segments([river]),
  paths = segments(roads)
export function near(arr, x, z, r) {
  for (let i = 0; i < arr.length; i++) {
    const q = arr[i]
    if (
      x < Math.min(q.x, q.X) - r ||
      x > Math.max(q.x, q.X) + r ||
      z < Math.min(q.z, q.Z) - r ||
      z > Math.max(q.z, q.Z) + r
    )
      continue
    const d = Math.max(0, Math.min(q.l, (x - q.x) * q.dx + (z - q.z) * q.dz))
    if ((q.x + d * q.dx - x) ** 2 + (q.z + d * q.dz - z) ** 2 < r * r) return true
  }
  return false
}
export const ramparts = []
for (const q of segments(walls)) {
  const n = Math.ceil(q.l / 8)
  for (let j = 0; j < n; j++) {
    const x = q.x + (q.dx * q.l * (j + 0.5)) / n,
      z = q.z + (q.dz * q.l * (j + 0.5)) / n
    if (!onBridge(x, z, 8) && !gates.some(([a, b]) => Math.hypot(x - a, z - b) < 12))
      ramparts.push({ x, z, yaw: Math.atan2(-q.dz, q.dx), width: q.l / n + 0.4, tower: j % 6 === 0 })
  }
}
// Boundaries follow the coloured precincts. Narrow transition strips use the adjacent civic centre.
export const regions = [
  [
    'I',
    'Porta Capena',
    1280,
    1212,
    [
      [1041, 1045],
      [1199, 1041],
      [1262, 1046],
      [1394, 1052],
      [1277, 1098],
      [1277, 1143],
      [1308, 1193],
      [1371, 1245],
      [1363, 1312],
      [1394, 1364],
      [1349, 1403],
      [1257, 1411],
      [1230, 1303],
      [1208, 1201],
      [1041, 1045],
    ],
  ],
  [
    'II',
    'Caelimontium',
    1337,
    947,
    [
      [1130, 856],
      [1438, 856],
      [1685, 760],
      [1550, 964],
      [1380, 1054],
      [1220, 1040],
      [1087, 1041],
      [1041, 1045],
      [1059, 837],
    ],
  ],
  [
    'III',
    'Isis et Serapis',
    1315,
    751,
    [
      [1090, 616],
      [1206, 645],
      [1382, 655],
      [1580, 823],
      [1438, 856],
      [1281, 864],
      [1080, 851],
      [1059, 837],
    ],
  ],
  [
    'IV',
    'Templum Pacis',
    1022,
    716,
    [
      [902, 609],
      [994, 686],
      [1088, 616],
      [1059, 837],
      [954, 782],
      [904, 738],
      [850, 704],
    ],
  ],
  [
    'V',
    'Esquiliae',
    1376,
    554,
    [
      [1088, 616],
      [1324, 380],
      [1478, 312],
      [1490, 388],
      [1566, 542],
      [1685, 760],
      [1780, 835],
      [1759, 878],
      [1694, 885],
      [1580, 823],
      [1382, 655],
      [1206, 645],
    ],
  ],
  [
    'VI',
    'Alta Semita',
    1122,
    385,
    [
      [992, 150],
      [1060, 144],
      [1110, 109],
      [1247, 96],
      [1354, 167],
      [1402, 192],
      [1499, 148],
      [1557, 272],
      [1324, 380],
      [1088, 616],
      [994, 686],
      [902, 609],
      [891, 554],
      [911, 423],
      [980, 380],
      [1012, 370],
    ],
  ],
  [
    'VII',
    'Via Lata',
    864,
    355,
    [
      [741, 307],
      [992, 150],
      [1012, 370],
      [980, 380],
      [911, 423],
      [891, 554],
      [902, 609],
      [851, 646],
    ],
  ],
  [
    'VIII',
    'Forum Romanum',
    861,
    790,
    [
      [850, 644],
      [901, 609],
      [985, 693],
      [918, 740],
      [954, 765],
      [954, 782],
      [890, 856],
      [789, 851],
      [772, 811],
      [812, 729],
    ],
  ],
  [
    'IX',
    'Circus Flaminius',
    645,
    593,
    [
      [598, 129],
      [617, 103],
      [724, 58],
      [803, 29],
      [812, 101],
      [910, 203],
      [741, 307],
      [850, 644],
      [812, 729],
      [772, 811],
      [710, 787],
      [637, 793],
      [570, 762],
      [470, 668],
      [379, 522],
      [378, 469],
      [541, 422],
      [638, 348],
      [658, 235],
    ],
  ],
  [
    'X',
    'Palatium',
    1015,
    857,
    [
      [954, 782],
      [1059, 837],
      [1027, 1001],
      [917, 924],
      [889, 854],
    ],
  ],
  [
    'XI',
    'Circus Maximus',
    816,
    934,
    [
      [789, 851],
      [890, 856],
      [917, 924],
      [1027, 1001],
      [1041, 1045],
      [997, 1085],
      [790, 951],
      [774, 939],
    ],
  ],
  [
    'XII',
    'Piscina Publica',
    1019,
    1180,
    [
      [997, 1085],
      [1041, 1045],
      [1208, 1201],
      [1230, 1303],
      [1257, 1411],
      [1118, 1385],
      [997, 1255],
      [963, 1300],
      [885, 1303],
      [887, 1183],
    ],
  ],
  [
    'XIII',
    'Aventinus',
    716,
    1206,
    [
      [790, 951],
      [997, 1085],
      [887, 1183],
      [885, 1303],
      [836, 1296],
      [687, 1414],
      [589, 1447],
      [545, 1283],
      [554, 1215],
      [727, 1032],
    ],
  ],
  [
    'XIV',
    'Trans Tiberim',
    584,
    931,
    [
      [541, 772],
      [510, 739],
      [460, 770],
      [428, 827],
      [375, 863],
      [307, 900],
      [312, 934],
      [397, 963],
      [503, 1038],
      [515, 1153],
      [541, 1176],
      [712, 1026],
      [762, 927],
      [768, 849],
      [676, 791],
      [590, 785],
    ],
  ],
].map(([num, name, u, v, outline]) => ({ num, name, point: at(u, v), outline: project(outline) }))
let lastFirst // regions, last first, with their boxes
export function regionAt(x, z) {
  return (lastFirst ??= regions
    .map((r) => ({ r, x0: Math.min(...r.outline.map((p) => p[0])), x1: Math.max(...r.outline.map((p) => p[0])), z0: Math.min(...r.outline.map((p) => p[1])), z1: Math.max(...r.outline.map((p) => p[1])) }))
    .reverse())
    .find((q) => {
      if (x < q.x0 || x > q.x1 || z < q.z0 || z > q.z1) return false
      const p = q.r.outline
      let inside = false
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [a, b] = p[i],
          [c, d] = p[j]
        if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside
      }
      return inside
    })?.r
}
export function district(x, z) {
  const outside = outsideAt(x, z) // M3: a region names its own ground
  if (outside) return outside.district(x, z)
  if (PLAN) return quarter(x, z)
  // Named local quarters inside the larger regions on the printed plan.
  // Use the same boundaries for the arrival HUD and remote quest cards.
  const a = plain(x),
    b = plain(z)
  if (a >= -33 && a <= 42 && b >= 40 && b <= 83) return 'Gardens'
  if (a >= -215 && a <= -137 && b >= 49 && b <= 117) return 'Salt Quay'
  if (a >= -232 && a < -172 && b >= 12 && b < 49) return 'Tiber bank'
  if (a >= -113 && a < -54 && b >= 11 && b <= 96) return 'Velabrum'
  if (a >= -143 && a < -93 && b >= 115 && b <= 161) return 'Forum Boarium'
  if (a >= -202 && a < -143 && b >= 146 && b <= 216) return 'Forum Boarium' // the two temples by the river (landmarks.js)
  if (a >= -153 && a < -90 && b >= -56 && b <= 10) return 'Capitoline'
  if (a >= -242 && a <= -178 && b >= -590 && b <= -535) return 'Campus Martius'
  if (a >= -58 && a <= 51 && b >= -76 && b < 40) return 'Forum Romanum'
  if (a < -625 && b < -440) return 'Vaticanus'
  if (a < -815 && b < 235) return 'Janiculum'
  if (Math.hypot(x - island[0], z - island[1]) < 37) return 'Insula Tiberina'
  if (a > 52 && a < 242 && b > -186 && b < 72) return 'Subura'
  if (near(water, x, z, 25)) return 'Ripa Tiberis'
  const r = regionAt(x, z)
  return r ? r.name : b > 430 ? 'Via Appia' : x < 0 ? 'Via Aurelia' : 'Via Tiburtina'
}
// One height sample per printed pixel, interpolated identically on CPU and GPU. Two bytes a point, counted in GRID.step
// metres (extent.js); the only definition of the grid's width, height, pitch and top is GRID.
// Terrace foundations before grading the approaches, so a long slab stays level.
export const contour = new Uint16Array(GRID.width * GRID.height)
// Asked millions of times while the city is built: Safari reads a plain number much faster than a frozen object's.
const { pitch: PITCH, col: COL, row: ROW, width: ACROSS_ALL, height: DOWN_ALL, step: STEP } = GRID
// A place on the grid, in columns and rows (and parts of them), and a grid point's place in metres.
export const colAt = (x) => x / PITCH + COL
export const rowAt = (z) => z / PITCH + ROW
export const xOf = (col) => (col - COL) * PITCH
export const zOf = (row) => (row - ROW) * PITCH
// before: what else shapes the ground before the streets are laid in it.
export function terraces(objects, before) {
  if (PLAN?.ground) {
    // The bigger city's ground comes finished (tools/new-city/convert.mjs): each point as its difference from what its
    // neighbours to the left and above would make it.
    const from = unpack(PLAN.ground, new Int32Array(contour.length)), w = GRID.width
    for (let i = 0; i < w; i++) contour[i] = from[i] + (i ? contour[i - 1] : 0)
    for (let row = w; row < from.length; row += w) {
      let corner = contour[row - w], left = (contour[row] = (from[row] + corner) & 65535) // (as it is kept: two bytes)
      for (let i = row + 1; i < row + w; i++) {
        const above = contour[i - w]
        left = contour[i] = (from[i] + left + above - corner) & 65535
        corner = above
      }
    }
    return
  }
  const pitch = GRID.width,
    right = GRID.width - 1,
    foot = GRID.height - 1,
    up = GRID.up
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
  function sweep(x, z, w, d, fn) {
    const l = clamp(Math.floor((x - w) / PITCH) + COL, 0, right),
      r = clamp(Math.ceil((x + w) / PITCH) + COL, 0, right)
    const t = clamp(Math.floor((z - d) / PITCH) + ROW, 0, foot),
      b = clamp(Math.ceil((z + d) / PITCH) + ROW, 0, foot)
    for (let j = t; j <= b; j++)
      for (let i = l; i <= r; i++) fn(j * pitch + i, xOf(i) - x, zOf(j) - z)
  }
  if (PLAN) for (let j = 0, i = 0; j < GRID.height; j++) for (let k = 0; k < GRID.width; k++, i++) contour[i] = Math.round(planHeight(xOf(k), zOf(j)) * up)
  else for (const [, x, z, w, d, h] of hills)
    sweep(x, z, w, d, (i, a, b) => {
      const t = Math.max(0, 1 - (a / w) ** 2 - (b / d) ** 2)
      contour[i] = Math.max(contour[i], Math.round(up * h * t * t * (3 - 2 * t)))
    })
  const weight = new Uint8Array(contour.length)
  const locked = new Uint8Array(contour.length)
  const plans = objects
    .filter((o) => o.shop || o.plot || o.style || o.width > 14)
    .map((o) => [
      o,
      // (the bigger city's plan says how high each great building's floor is)
      PLAN ? (o.style && PLAN.landmarks.find((q) => q.id === o.kind)?.floor) ?? elevation(o.x, o.z) : ['tituspool', 'aurea'].includes(o.kind)
        ? 2
        : ['records', 'concord'].includes(o.kind)
          ? 4
          : elevation(o.x, o.z),
    ])
  // The Temple of Vespasian is walked on the building's own floor, though the old map has no large building of that name: level at the plan's floor all the same.
  if (PLAN) for (const q of PLAN.landmarks) if (q.id === 'vespasian') plans.push([{ x: q.x, z: q.z, width: q.w, depth: q.d, yaw: q.yaw, style: 'level' }, q.floor])
  for (const [{ x, z, width: w, depth: d, yaw = 0, style }, h] of plans) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      span = Math.hypot(w, d) / 2 + 38
    sweep(x, z, span, span, (i, a, b) => {
      if (!h && !contour[i] && !style) return
      const r = Math.max(Math.abs(a * c - b * s) - w / 2, Math.abs(a * s + b * c) - d / 2)
      if (style && r <= (PLAN ? 0.75 : 2.13)) locked[i] = 1
      const t = clamp(1 - (r - (PLAN ? 1.5 : 3)) / (PLAN ? (style ? 7 : 4) : style ? 30 : 9), 0, 1) // (the plan's hills are already shaped to its buildings)
      const k = Math.floor(t * 240) + (style ? 10 : 0)
      if (!t || weight[i] >= k) return
      weight[i] = k
      contour[i] = Math.round(contour[i] * (1 - t) + h * up * t)
    })
  }
  before?.()
  const kept = PLAN && beds(sweep, locked, objects.filter((o) => o.style === 'colosseum'))
  // Two adjacent level terraces can disagree by several metres at
  // their boundary. Diffuse only steep seams into a short graded ramp.
  const seams = [],
    sheer = 0.6 * up
  for (let i = pitch; i < contour.length - pitch; i++)
    if (Math.abs(contour[i] - contour[i + 1]) > sheer || Math.abs(contour[i] - contour[i + pitch]) > sheer)
      seams.push(i)
  const affected = []
  for (const i of seams)
    for (let y = -10; y <= 10; y++)
      for (let x = -10; x <= 10; x++) {
        const j = i + y * pitch + x
        if (j > pitch && j < contour.length - pitch && !locked[j] && weight[j] !== 255) {
          weight[j] = 255
          affected.push(j)
        }
      }
  const surface = new Float32Array(contour)
  const next = new Float32Array(affected.length)
  for (let step = 0; step < 21; step++) {
    for (let k = 0; k < affected.length; k++) {
      const i = affected[k]
      next[k] =
        (surface[i] * 2 + surface[i - 1] + surface[i + 1] + surface[i - pitch] + surface[i + pitch]) / 6
    }
    for (let k = 0; k < affected.length; k++) surface[affected[k]] = next[k]
  }
  for (const i of affected) contour[i] = Math.round(surface[i])
  // Last, each house of the bigger city stands level at the height of the ground before its door. (On the low side its
  // base goes down to the ground: paving.js.)
  if (PLAN) {
    const lots = objects.filter((o) => o.plot).map((o) => [o, Math.round(elevation(...frontOf(o)) * up)])
    for (const [{ x, z, width: w, depth: d, yaw = 0 }, h] of lots) {
      const c = Math.cos(yaw), s = Math.sin(yaw), span = Math.hypot(w, d) / 2
      sweep(x, z, span, span, (i, a, b) => {
        if (Math.abs(a * c - b * s) > w / 2 - 0.05 || Math.abs(a * s + b * c) > d / 2 - 0.05 || kept(i)) return
        contour[i] = h
      })
    }
    // The court of the Dei Consentes too, last of all: Jupiter's terrace begins close behind it, and keeps its height.
    for (const { x, z, w, d, floor } of PLAN.landmarks.filter((q) => q.id === 'consentes')) sweep(x, z, w, d, (i, a, b) => { if (Math.abs(a) <= w / 2 + 0.3 && Math.abs(b) <= d / 2 + 0.3) contour[i] = Math.round(floor * up) })
    // Under a house nobody enters the ground goes over from the floor's height to that outside well within its walls, not
    // across them: there it stood out of the base in teeth, the map's squares lying askew to the house.
    const RIM = 2.2, squares = new Map(), square = (x, z) => Math.floor(x / 32) + ',' + Math.floor(z / 32)
    for (const [o] of lots) { const k = square(o.x, o.z); squares.has(k) ? squares.get(k).push(o) : squares.set(k, [o]) }
    const built = (x, z) => [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => squares.get(square(x + i * 32, z + j * 32))?.some(({ x: X, z: Z, width: w, depth: d, yaw = 0 }) => {
      const c = Math.cos(yaw), s = Math.sin(yaw), a = x - X, b = z - Z
      return Math.abs(a * c - b * s) < w / 2 && Math.abs(a * s + b * c) < d / 2
    })))
    const rims = []
    for (const [{ x, z, width: w, depth: d, yaw = 0, shop }] of lots) {
      if (shop) continue
      const c = Math.cos(yaw), s = Math.sin(yaw), span = Math.hypot(w, d) / 2
      sweep(x, z, span, span, (i, a, b) => {
        const u = a * c - b * s, v = a * s + b * c, du = w / 2 - Math.abs(u), dv = d / 2 - Math.abs(v)
        if (du < 0.05 || dv < 0.05 || Math.min(du, dv) > RIM || kept(i)) return
        const U = du < dv ? Math.sign(u) * (w / 2 + 0.8) : u, V = du < dv ? v : Math.sign(v) * (d / 2 + 0.8),
          X = x + U * c + V * s, Z = z - U * s + V * c
        if (!built(X, Z)) rims.push([i, Math.round(elevation(X, Z) * up)])
      })
    }
    for (const [i, h] of rims) contour[i] = h
  }
}
// The place just before the middle of a house's front.
export const frontOf = ({ x, z, depth, d = depth, yaw = 0 }) => [x + (d / 2 + 0.4) * Math.sin(yaw), z + (d / 2 + 0.4) * Math.cos(yaw)]
// The bigger city's streets lie in beds: level across, footways and the house fronts included, following the bed's own
// line along, and the ground beside is cut or filled to them with a sloped bank. (Run by the converter only.)
const EDGE = 4.5 // metres beyond the footway that are still level with it
function beds(sweep, locked, rings) {
  const n = contour.length, up = GRID.up
  const near = new Float32Array(n).fill(1e9), // metres outside the nearest street's edge (less than nought: on it)
    own = new Float32Array(n), // the nearest street's height
    sum = new Float32Array(n), weight = new Float32Array(n)
  const cut = new Uint8Array(n) // beside a street whose hill is already cut to it
  const held = new Uint8Array(n) // a stair's own ground
  const flank = new Uint8Array(n) // under a stair or beside it: cut away for it, but never heaped up to it (its side is masonry)
  const past = new Uint8Array(n) // beyond a street's very end: a stair may begin there
  const lay = (ax, az, bx, bz, half, kept, first, last, height) => {
    const l2 = bx * bx + bz * bz || 1, l = Math.sqrt(l2), REACH = kept ? 6 : 26
    sweep(ax + bx / 2, az + bz / 2, Math.abs(bx) / 2 + half + REACH, Math.abs(bz) / 2 + half + REACH, (i, a, b) => {
      const t = Math.max(0, Math.min(1, ((a + bx / 2) * bx + (b + bz / 2) * bz) / l2)),
        off = Math.hypot(a + bx / 2 - t * bx, b + bz / 2 - t * bz), out = off - half
      if (out > REACH) return
      const y = height(t * l)
      if (out < near[i]) (near[i] = out), (own[i] = y), (cut[i] = kept ? 1 : 0), (past[i] = (first && t === 0) || (last && t === 1) ? 1 : 0)
      if (out >= EDGE) return
      const w = (1 - Math.max(0, out) / EDGE) ** 2 / (off * off + 0.05)
      sum[i] += w * y
      weight[i] += w
    })
  }
  for (const r of PLAN.roads) if (!r.stairs)
    for (let k = 1; k < r.pts.length; k++) {
      const [ax, az] = r.pts[k - 1], bx = r.pts[k][0] - ax, bz = r.pts[k][1] - az, l = Math.hypot(bx, bz) || 1, m = Math.ceil(l / 1.5)
      const ys = Array.from({ length: m + 1 }, (_, q) => (r.own ? r.y[k - 1] + ((r.y[k] - r.y[k - 1]) * q) / m : bedHeight(ax + (bx * q) / m, az + (bz * q) / m)))
      lay(ax, az, bx, bz, r.half, r.own, k === 1, k === r.pts.length - 1, (s) => { const v = (s / l) * m, q = Math.min(m - 1, Math.floor(v)); return ys[q] + (ys[q + 1] - ys[q]) * (v - q) })
    }
  for (let i = 0; i < n; i++) if (weight[i]) own[i] = sum[i] / weight[i]
  // Stairs are cut into whatever is there, their streets' beds last, so that a street runs level past a stair's foot.
  for (const o of stairs) for (const q of o.segs) {
    const c = Math.abs(q.dx) * q.l / 2 + o.half + 6, d = Math.abs(q.dz) * q.l / 2 + o.half + 6
    sweep(q.x + (q.dx * q.l) / 2, q.z + (q.dz * q.l) / 2, c, d, (i, a, b) => {
      const s = (a + (q.dx * q.l) / 2) * q.dx + (b + (q.dz * q.l) / 2) * q.dz
      if (s < 0 || s > q.l || (near[i] < 0 && !past[i])) return
      const out = Math.abs((a + (q.dx * q.l) / 2) * -q.dz + (b + (q.dz * q.l) / 2) * q.dx) - o.half - 0.6
      if (out > 0 && out >= near[i]) return
      near[i] = out + 0.001 + EDGE // (its bank starts at its side wall)
      own[i] = rampAt(o, q.s + s) - UNDER
      flank[i] = q.s + s > 2.4 && q.s + s < o.len - 2.4 ? 1 : 0 // (its ends are level with their streets)
      if (out <= 0) (near[i] = EDGE - 0.01), (held[i] = 1)
    })
  }
  // The ground at a stair's foot and head is level with it, as far round as the stair is wide.
  for (const o of stairs) for (const [q, s, h] of [[o.segs[0], 0, rampAt(o, 0)], [o.segs.at(-1), o.segs.at(-1).l, rampAt(o, o.len)]]) {
    const x = q.x + q.dx * s, z = q.z + q.dz * s, r = o.half + 1.6
    sweep(x, z, r, r, (i, a, b) => {
      const past = (a * q.dx + b * q.dz) * (s ? 1 : -1)
      if (near[i] < 0 || past < -0.2 || Math.hypot(a, b) > r || stairs.some((k) => k !== o && onStair(x + a, z + b)?.o === k)) return
      near[i] = Math.min(near[i], 0.5)
      held[i] = 1
      flank[i] = 0
      own[i] = h
    })
  }
  for (let i = 0; i < n; i++) {
    if (locked[i] || near[i] > 1e8) continue
    const want = Math.max(0, own[i] * up), gap = contour[i] - want, out = near[i] - EDGE
    if (flank[i] && gap <= 0) { if (out <= 0) locked[i] = 1; continue }
    if (out <= 0) (contour[i] = Math.round(want)), (locked[i] = 1)
    else {
      // The bank: no steeper than about 2 in 3, so the higher the cut the wider it is.
      const wide = cut[i] ? 2 : Math.max(2, (Math.abs(gap) / up) * 1.5), t = out / wide
      if (t < 1) contour[i] = Math.round(want + gap * t * t * (3 - 2 * t))
    }
  }
  // Terrace walls and cliffs (retaining.js): the ground is level with the foot before each and with the top behind it.
  // The nearest decides; a street's own strip is left as it lies.
  const by = new Float32Array(n).fill(1e9)
  for (const w of terraceWalls) for (const q of w.segs)
    sweep(q.x + (q.dx * q.l) / 2, q.z + (q.dz * q.l) / 2, (Math.abs(q.dx) * q.l) / 2 + 5, (Math.abs(q.dz) * q.l) / 2 + 5, (i, a, b) => {
      const at = byWall(q, a + q.x + (q.dx * q.l) / 2, b + q.z + (q.dz * q.l) / 2)
      if (!at || held[i] || near[i] < GRID.pitch || Math.abs(at.back - 0.75) >= by[i]) return
      if (near[i] < GRID.pitch * 1.5 && groundBy(at) > own[i] + 0.05) return // (so near a street it may be cut away, but not raised)
      by[i] = Math.abs(at.back - 0.75)
      contour[i] = Math.max(0, Math.round(groundBy(at) * up))
      locked[i] = 1
    })
  // The amphitheatre stands in a paved ring of its own, 7.8 m wide: dead level, and outside it nothing
  // rises by more than one in five, nor by more than one in two further off.
  for (const { x, z, width, depth, yaw = 0 } of rings) {
    const c = Math.cos(yaw), s = Math.sin(yaw), p = width / 2 + 7.8, q = depth / 2 + 7.8, h = Math.round(elevation(x, z) * up)
    sweep(x, z, p + 45, p + 45, (i, a, b) => {
      const u = a * c - b * s, v = a * s + b * c, k = Math.hypot(u / (p + 1.5), v / (q + 1.5)), out = Math.hypot(u, v) * (1 - 1 / Math.max(1, k))
      if (k < 1) (contour[i] = h), (locked[i] = 1)
      else {
        const most = h + (out < 16 ? out * 0.2 : 3.2 + (out - 16) * 0.5) * up
        if (contour[i] > most) contour[i] = Math.round(most) // (a street on the bank goes with it)
      }
    })
  }
  // Last, nothing lies over a stair: the ground is cut back to just outside its side walls.
  for (const o of stairs) for (const q of o.segs) {
    const x = q.x + (q.dx * q.l) / 2, z = q.z + (q.dz * q.l) / 2, more = o.half + 1.6
    // (where it turns on a landing, past the corner as well: the landing's outer corner lies beside neither length)
    const turns = (at) => (o.runs.some((r) => r.bend && Math.abs(r.bend - at) < 0.01) ? 1.2 : 0), first = turns(q.s), last = turns(q.s + q.l)
    sweep(x, z, (Math.abs(q.dx) * q.l) / 2 + more + first + last, (Math.abs(q.dz) * q.l) / 2 + more + first + last, (i, a, b) => {
      const s = a * q.dx + b * q.dz + q.l / 2
      if (s < -first || s > q.l + last || Math.abs(b * q.dx - a * q.dz) > more || (near[i] < 0 && !past[i])) return
      contour[i] = Math.min(contour[i], Math.max(0, Math.round((rampAt(o, q.s + s) - UNDER) * up)))
      locked[i] = 1
      held[i] = 1
    })
  }
  return (i) => near[i] < 0 || held[i] || by[i] < 1.6 // what no house may level: streets, stairs, the edge of a wall
}
// Is the ground dead level over this box? (Most of the plan is: a quick answer for drape.js, from 12 m squares.)
let levels = null
const ACROSS = Math.floor((GRID.width - 1) / 8),
  DOWN = Math.floor((GRID.height - 1) / 8)
export function level(x0, z0, x1, z1) {
  levels ??= Int16Array.from({ length: ACROSS * DOWN }, (_, k) => {
    const i = (k % ACROSS) * 8,
      j = Math.floor(k / ACROSS) * 8,
      h = contour[j * GRID.width + i]
    for (let b = j; b <= j + 8; b++) for (let a = i; a <= i + 8; a++) if (contour[b * GRID.width + a] !== h) return -1
    return h
  })
  const a0 = Math.floor(colAt(x0) / 8),
    a1 = Math.floor(colAt(x1) / 8),
    b0 = Math.floor(rowAt(z0) / 8),
    b1 = Math.floor(rowAt(z1) / 8)
  if (a0 < 0 || b0 < 0 || a1 >= ACROSS || b1 >= DOWN) return false
  const h = levels[b0 * ACROSS + a0]
  if (h < 0) return false
  for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) if (levels[b * ACROSS + a] !== h) return false
  return true
}
// Does the ground rise and fall by less than `most` metres over a box w by d about a place? What is flat may lie there.
export function even(x, z, w, d, most = 0.15) {
  let lo = Infinity, hi = -Infinity
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const h = elevation(x + (i * w) / 2, z + (j * d) / 2)
    if (h < lo) lo = h
    if (h > hi) hi = h
  }
  return hi - lo < most
}
// The big flags the Forum and the ground round it are laid with (art.js draws them, 9.7 by 5.25 m, in rows, wherever the ground is
// level). Row j, stone i: its middle in fifths of a metre, before the Forum's turn, and whether it is one of the lawn's.
export function flagStone(i, j) {
  const z = j * 1.05, x = i * 1.94 + (j % 2) * 0.97
  if (x < -24.23 || (PLAN && !even(...round(x * 5, z * 5), 9.6, 5.2))) return null
  return { x, z, grass: z > 6.6 && x > -10 && x < 7 && z < 18.6 && Math.abs(x - 1) > 1.45 && Math.abs(z - 10.5) > 0.67 }
}
export const FLAGGED = { i: [-13, 13], j: [-33, 41] }
// Does a stone flag (not the lawn) lie within `more` metres of a place? What grows wild keeps off it.
export function onFlags(x, z, more = 0) {
  const [u, v] = unround(x, z), a = u / 5, b = v / 5, m = more / 5, J = Math.round(b / 1.05)
  for (let j = Math.max(FLAGGED.j[0], J - 1); j <= Math.min(FLAGGED.j[1], J + 1); j++) {
    if (Math.abs(j * 1.05 - b) > 0.525 + m) continue
    const I = Math.round((a - (j % 2) * 0.97) / 1.94)
    for (let i = Math.max(FLAGGED.i[0], I - 1); i <= Math.min(FLAGGED.i[1], I + 1); i++) {
      if (Math.abs(i * 1.94 + (j % 2) * 0.97 - a) > 0.97 + m) continue
      const q = flagStone(i, j)
      if (q && !q.grass) return true
    }
  }
  return false
}
export function elevation(x, z) {
  const a = colAt(x),
    b = rowAt(z)
  if (a < 0 || a >= ACROSS_ALL - 1 || b < 0 || b >= DOWN_ALL - 1) return 0
  const i = Math.floor(b) * ACROSS_ALL + Math.floor(a),
    u = a % 1,
    v = b % 1
  return (
    ((contour[i] * (1 - u) + contour[i + 1] * u) * (1 - v) +
      (contour[i + ACROSS_ALL] * (1 - u) + contour[i + ACROSS_ALL + 1] * u) * v) *
    STEP
  )
}
// Surviving inner line printed on the plate. A pavement trace, with the
// gates memorialised by arches, not a second impassable fortification.
export const servian = project([
  [894, 465],
  [916, 424],
  [976, 382],
  [1046, 372],
  [1065, 366],
  [1054, 341],
  [1120, 304],
  [1151, 248],
  [1141, 234],
  [1212, 203],
  [1240, 207],
  [1265, 238],
  [1326, 383],
  [1354, 461],
  [1353, 549],
  [1330, 610],
  [1363, 834],
  [1367, 920],
  [1363, 990],
  [1336, 1023],
  [1280, 1054],
  [1242, 1042],
  [1158, 1034],
  [1084, 1037],
  [1059, 1060],
  [1046, 1115],
  [1048, 1189],
  [943, 1268],
  [909, 1261],
  [886, 1185],
  [853, 1164],
  [788, 1161],
  [774, 1177],
  [754, 1179],
  [707, 1072],
  [754, 996],
  [786, 935],
  [789, 854],
  [834, 789],
  [812, 732],
  [856, 645],
])
