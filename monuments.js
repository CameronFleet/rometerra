import { at } from './geography.js'
import { PLAN } from './city-plan.js'
import { turned } from './city-turn.js'
import { landmarks, outside } from './landmarks.js'
import { great, without } from './great.js'
// Centres and local dimensions measured in plan pixels. Angles turn clockwise from east.
const commissions = [
  [
    'moneta',
    'Temple of Juno Moneta',
    874,
    685,
    15,
    13,
    -32,
    'temple',
    'The moneyers strike silver below the shrine of Juno.',
  ],
  [
    'saturn',
    'Temple of Saturn',
    892,
    745,
    16,
    14,
    0,
    'temple',
    'The public treasury stands at the foot of the Capitoline.',
  ],
  [
    'records',
    'Tabularium',
    877,
    723,
    16,
    7,
    -33,
    'court',
    'The records of the city are kept dry in the hillside vaults.',
  ],
  [
    'concord',
    'Temple of Concord',
    890,
    716,
    8,
    9,
    0,
    'temple',
    'A moment of quiet in the noise of the assembly.',
  ],
  [
    'castor',
    'Temple of Castor and Pollux',
    934,
    774,
    11,
    13,
    0,
    'temple',
    'The twin horsemen are honoured beside the spring.',
  ],
  [
    'atrium',
    'Atrium Vestae',
    961,
    792,
    15,
    8,
    0,
    'court',
    'In the courtyard the Vestals prepare the salted grain for offerings.',
  ],
  [
    'vesta',
    'Shrine of Vesta',
    949,
    777,
    8,
    8,
    0,
    'hearth',
    'The Vestals keep the hearth alight through the night.',
  ],
  [
    'works',
    'Basilica Julia',
    911,
    772,
    19,
    9,
    0,
    'court',
    'In the year of the crossing this court was still a building site.',
  ],

  [
    'colosseum',
    'Amphitheatrum Flavium · Colosseum',
    1108,
    822,
    72,
    56,
    16,
    'colosseum',
    'The sand is fresh. The men beneath the floor are testing the winches for the afternoon show.',
  ],
  [
    'diocletian',
    'Baths of Diocletian',
    1230,
    348,
    97,
    105,
    -37,
    'diocletian',
    'The light moves across those vaults all morning. Listen for the sound of the strigil on the benches.',
  ],
  [
    'caracalla',
    'Baths of Caracalla',
    1116,
    1216,
    103,
    103,
    42,
    'caracalla',
    'Follow the warm tiles. Below us an army of stokers keeps the great pools hot.',
  ],
  [
    'constantine',
    'Baths of Constantine',
    949,
    522,
    74,
    87,
    0,
    'constantine',
    'A breeze comes up the Quirinal. My oil flasks are cool even in the steam.',
  ],
  [
    'trajan',
    'Baths of Trajan',
    1254,
    674,
    58,
    33,
    -18,
    'trajan',
    'I polish the mirrors in the morning before the first wrestlers arrive.',
  ],
  [
    'tituspool',
    'Baths of Titus',
    1196,
    735,
    90,
    62,
    22,
    'titus',
    'The bathers arguing over dice are louder than the crowd in the arena.',
  ],
  [
    'aurea',
    'Domus Aurea · Golden House',
    1200,
    786,
    70,
    22,
    18,
    'aurea',
    'A century from now, Nero will want a house as large as a city.',
  ],
  [
    'ludus',
    'Ludus Magnus',
    1166,
    844,
    27,
    20,
    12,
    'ludus',
    'First a wooden blade, then a blunt one. Only the trainer decides when you are ready.',
  ],
  [
    'palatine',
    'Palatium · Imperial residences',
    980,
    894,
    76,
    68,
    30,
    'palace',
    'I bring a cup of cool water to each door. Some of those doors are taller than my house.',
  ],
  [
    'castrense',
    'Amphitheatrum Castrense',
    1696,
    885,
    27,
    36,
    -12,
    'castrense',
    'Look how the perimeter wall borrows the arcades of the amphitheatre.',
  ],
  [
    'fortress',
    'Castra Praetoria',
    1465,
    237,
    130,
    120,
    -22,
    'fortress',
    'Each shield is checked twice. A lost buckle costs a guard his day off.',
  ],
  [
    'circus',
    'Circus Maximus',
    936,
    981,
    193,
    39,
    35,
    'circus',
    'The green faction has the inside line. Watch them at the turning posts!',
  ],
  [
    'emporium',
    'Emporium · Porticus Aemilia',
    623,
    1159,
    24,
    153,
    46,
    'warehouses',
    'The grain is stacked high and dry. Wine goes in the shade beneath the vaults.',
  ],
  [
    'pantheon',
    'Pantheon',
    697,
    537,
    21,
    21,
    0,
    'pantheon',
    'We let the rain through the eye of the dome. Look for the drains between the stones.',
  ],
  [
    'hadrian',
    'Mausoleum of Hadrian',
    425,
    393,
    26,
    26,
    -5,
    'hadrian',
    'I count the gilded peacocks at the gate every evening. Four. So far.',
  ],
  [
    'augustus',
    'Mausoleum of Augustus',
    683,
    273,
    19,
    19,
    0,
    'mausoleum',
    'A ring of evergreens marks the resting place of a dynasty.',
  ],
  [
    'stadium',
    'Stadium of Domitian',
    602,
    526,
    28,
    79,
    -2,
    'stadium',
    'The runners rub the dust of the track between their fingers before a race.',
  ],
  [
    'marcellus',
    'Theatre of Marcellus',
    764,
    769,
    37,
    26,
    24,
    'theatre',
    'The actors can hear the men unloading the barges between speeches.',
  ],
  [
    'balbus',
    'Theatre of Balbus',
    688,
    734,
    28,
    24,
    205,
    'theatre',
    'The actors hang their painted masks under the portico.',
  ],
  [
    'odeum',
    'Odeum of Domitian',
    603,
    579,
    28,
    21,
    180,
    'theatre',
    'They test a new lyre string against the echo under the seats.',
  ],
  [
    'neronis',
    'Baths of Nero',
    637,
    518,
    29,
    62,
    -3,
    'bath',
    'My sandal keeper can recognise a senator by his soles.',
  ],
  ['agrippa', 'Baths of Agrippa', 699, 575, 30, 49, -4, 'bath', 'This pool has its own spring of gossip.'],
  [
    'philip',
    'Baths of Philip',
    1429,
    711,
    22,
    26,
    24,
    'bath',
    'A pot of sweet oil is the price of a good story.',
  ],
  [
    'nerocircus',
    'Circus of Nero',
    121,
    441,
    24,
    108,
    89,
    'smallcircus',
    'Dust from the Vatican track turns every cloak the same colour.',
  ],
  [
    'hadriancircus',
    'Circus of Hadrian',
    343,
    257,
    26,
    109,
    0,
    'smallcircus',
    'I keep a spare trace for the horses at this bend.',
  ],
  [
    'northcircus',
    'Circus Flaminius',
    746,
    682,
    21,
    99,
    90,
    'smallcircus',
    'The river merchants set up stalls outside the long enclosure.',
  ],
  [
    'naumachia',
    'Naumachia of Augustus',
    575,
    1015,
    15,
    12,
    14,
    'naumachia',
    'They flood the basin to make a sea battle on land.',
  ],
  [
    'sallust',
    'Horti Sallustiani',
    1129,
    204,
    148,
    45,
    -19,
    'horti',
    'Sallust, rich from Africa, laid out this valley garden after 49 BC, then wrote against greed. The domed pavilion is Hadrian’s. The obelisk came later too; its spot and the planting are our guess.',
  ],
  [
    'hortipompey',
    'Horti Pompeiani',
    807,
    208,
    61,
    34,
    -14,
    'horti',
    'Pompey’s own garden. Plutarch says voters once came here to collect their bribes. In 52 BC Pompey hid in his upper gardens behind soldiers. Where they lay is disputed; the layout is our guess.',
  ],
  [
    'lucullus',
    'Horti Luculliani',
    935,
    257,
    56,
    38,
    0,
    'horti',
    'General Lucullus laid out a garden here about 60 BC. This wide curved fountain front came a century later, probably from another owner; part of its wall was found. Stairs and planting are our guess.',
  ],
  [
    'agrippina',
    'Horti Agrippinae',
    195,
    486,
    83,
    37,
    -9,
    'horti',
    'In 2024 a river wall and a colonnade’s foundations were found, probably Agrippina’s garden; Seneca mentions such a colonnade. Later than 49 BC. Columns and planting are our guess; a street replaces the river.',
  ],
  ['domitia', 'Horti Domitiae', 330, 651, 72, 48, 18, 'horti', 'Domitia was either Nero’s aunt or the emperor Domitian’s wife; scholars disagree. Hadrian was buried here. All this is later than 49 BC, and nobody knows how it looked: the trees are our guess.'],
  [
    'maecenas',
    'Horti Maecenatis',
    1419,
    500,
    89,
    56,
    -8,
    'horti',
    'Paupers were buried here before Maecenas, Augustus’ friend, made his garden. Nero is said to have watched Rome burn from its tower. How the tower looked, and whether Maecenas built it, isn’t known.',
  ],
  [
    'pallas',
    'Horti Pallantiani',
    1541,
    732,
    62,
    31,
    20,
    'horti',
    'Probably the garden of Pallas, once a slave, who died one of Rome’s richest men, over a century after 49 BC. Great aqueducts ended behind it. The pools and everything else here are our guess.',
  ],
  [
    'forumtrajan',
    'Forum of Trajan',
    919,
    653,
    42,
    31,
    -42,
    'imperialforum',
    'Look for the spiral of marching soldiers above the booksellers.',
  ],
  [
    'forumaugustus',
    'Forum of Augustus',
    955,
    682,
    36,
    27,
    -46,
    'imperialforum',
    'The ancestors of Rome stand on both sides of the court.',
  ],
  [
    'caesarforum',
    'Forum of Caesar',
    916,
    694,
    26,
    12,
    -43,
    'imperialforum',
    'A horse of bronze keeps watch for Venus.',
  ],
  [
    'nerva',
    'Forum of Nerva',
    965,
    700,
    23,
    9,
    -45,
    'court',
    'The road through the colonnade is hardly wide enough for a litter.',
  ],
  [
    'peace',
    'Templum Pacis',
    993,
    723,
    28,
    24,
    43,
    'imperialforum',
    'I water the flower beds in the court of Peace.',
  ],
  [
    'ulpia',
    'Basilica Ulpia',
    898,
    635,
    55,
    12,
    -43,
    'court',
    'The scribes get the best light at the edge of the court.',
  ],
  [
    'porticus',
    'Portico of Pompey',
    662,
    656,
    51,
    28,
    0,
    'court',
    'Plane trees shade the walk behind the stage.',
  ],
  [
    'northvote',
    'Saepta Julia',
    824,
    576,
    19,
    104,
    -17,
    'court',
    'The tribes queue here to vote. Caesar plans marble pens. For now it’s planks and rope.',
  ],
  [
    'diribitorium',
    'Diribitorium',
    770,
    616,
    85,
    26,
    0,
    'court',
    'I count the tablets into little piles of ten.',
  ],
  ['villa', 'Villa Publica', 762, 648, 71, 16, 0, 'court', 'We record the names and goods of the citizens.'],
  ['navalia', 'Navalia', 494, 646, 59, 34, 45, 'court', 'There is pitch on everything in the shipyard.'],
  ['divi', 'Temple of Divus Traianus', 883, 613, 19, 17, -46, 'temple', 'Incense drifts over the libraries.'],
  [
    'divusclaudius',
    'Temple of Claudius',
    1128,
    910,
    44,
    49,
    -24,
    'temple',
    'From these steps you can hear every cheer in the amphitheatre.',
  ],
  ['medica', 'Minerva Medica', 1618, 681, 16, 19, 35, 'temple', 'The niches catch the evening light.'],
  [
    'sessorium',
    'Sessorium',
    1719,
    840,
    17,
    14,
    23,
    'court',
    'The household sends a runner down to the gate at dusk.',
  ],
  [
    'basilicaconstantine',
    'Basilica of Constantine',
    1009,
    765,
    23,
    11,
    24,
    'court',
    'I read contracts beneath the great vault.',
  ],
  [
    'roma',
    'Temple of Venus and Roma',
    1034,
    797,
    27,
    16,
    21,
    'temple',
    'Two sanctuaries turn their backs on one another.',
  ],
  [
    'octavia',
    'Porticus Octaviae',
    756,
    724,
    22,
    24,
    24,
    'court',
    'The library is quiet even when the fish market is busy.',
  ],
  [
    'minucia',
    'Porticus Minucia',
    781,
    736,
    10,
    15,
    22,
    'court',
    'I mark each grain ticket with a stroke of charcoal.',
  ],
  [
    'philippus',
    'Porticus Philippi',
    735,
    715,
    14,
    20,
    24,
    'court',
    'My master brings his clients to admire the paintings.',
  ],
  ['octavius', 'Porticus Octavia', 662, 678, 47, 8, 1, 'court', 'The red tiles are warm under the birds.'],
  [
    'diana',
    'Temple of Diana',
    863,
    1061,
    14,
    11,
    -24,
    'temple',
    'The women bring garlands from every corner of Latium.',
  ],
  [
    'taurus',
    'Amphitheatre of Statilius Taurus',
    737,
    440,
    26,
    30,
    -5,
    'castrense',
    'On show days the food vendors arrive before the gladiators.',
  ],
  [
    'capitol',
    'Jupiter Capitolinus',
    841,
    744,
    35,
    39,
    -32,
    'temple',
    'The gilded roof flashes all the way down to the river.',
  ],
  [
    'carina',
    'Temple of Quirinus',
    1027,
    453,
    18,
    14,
    -33,
    'temple',
    'The priest asks for a handful of spelt.',
  ],
  ['sol', 'Temple of Sol', 853, 487, 20, 15, -13, 'temple', 'The morning sun turns the whole portico gold.'],
  ['liviawalk', 'Porticus Liviae', 1128, 690, 52, 18, -12, 'court', 'The shade here belongs to everyone.'],
]
export const monuments = commissions.map(([id, name, u, v, w, d, angle, style, job]) => {
  const [x, z] = at(u, v)
  return {
    id,
    name,
    x,
    z,
    w: Math.round(w * 1.5),
    d: Math.round(d * 1.5),
    yaw: (-angle * Math.PI) / 180,
    style,
    job,
  }
})
// The Golden House is not in the bigger city: Nero's successors built the amphitheatre and the baths over it, and those stand.
// The Palatine is open ground there until its villas are in: the name, the pin and the plot stay (old saves know them).
if (PLAN) monuments.splice(monuments.findIndex((o) => o.id === 'aurea'), 1)
// The bigger city: each at the plan's place, size and facing (on whole metres, as their walls are worked out by the metre).
if (PLAN)
  for (const o of monuments) {
    const to = PLAN.landmarks.find((q) => q.id === o.id)
    if (to) Object.assign(o, { x: Math.round(to.x), z: Math.round(to.z), yaw: to.yaw, w: to.w, d: to.d })
    // Today's courts have one door, in front. A forum with more stands as a plain precinct until its model is in. (The circus, the
    // baths, the palace and the theatre keep their own look, and their halls: their other doors come with their models.)
    // Turned with the Forum, some have their way in at another side than today's front: the building stands the other way
    // round then (Castor and the Basilica Julia look on the square), or as a precinct, open where the plan has it.
    const off = to && !great[o.id] && to.ways.map(([, , a]) => Math.abs(Math.atan2(Math.sin(a - to.yaw), Math.cos(a - to.yaw))))
    if (o.id === 'works' || (off?.length === 1 && off[0] > 2.6)) o.yaw += Math.PI
    if (o.id === 'atrium') o.style = 'precinct'
    if (to?.open) Object.assign(o, { style: 'open', name: 'Palatium · Houses of the great' })
    if (to?.ways.length > 1 && /^(forum|caesarforum|nerva$|peace$|ulpia$)/.test(o.id)) o.style = 'precinct'
  }
// Buildings today's city never had: temples in today's plain temple, the rest as precincts, until they are modelled.
// The Senate house and the Basilica Aemilia turn with the Forum: plain stand-ins at the plan's angle (architecture.js), with
// walls, doors and floor, until their models are in. What is said of them stays (world.js).
if (PLAN) for (const [id, job] of [
  ['curia', 'The Senate house by the Comitium burned in 52 BC. Faustus Sulla is rebuilding it. The Curia shown is later.'],
  ['aemilia', 'Money changers and litigants share the northern portico.'],
]) {
  const to = PLAN.landmarks.find((q) => q.id === id)
  monuments.push({ id, name: to.name, x: Math.round(to.x), z: Math.round(to.z), w: to.w, d: to.d, yaw: to.yaw, style: id, job })
}
export const added = PLAN ? PLAN.landmarks.filter((q) => /^(spes|regina|minerva|juno|janus|apollo|columncourt|house-.*)$/.test(q.id)) : []
for (const q of added)
  monuments.push({ id: q.id, name: q.name, x: Math.round(q.x), z: Math.round(q.z), w: q.w, d: q.d, yaw: q.yaw, style: /^Temple/.test(q.name) ? 'temple' : 'precinct', job: q.name + '.' })
// Small sites in the printed key. Nested monuments are represented as votive
// sculptures, altars, fountains and archways at the appropriate point in their precinct.
const key = [
  [
    'IV',
    'Basilica Paulli|Templum Antonini et Faustinae|Templum Romuli|Arcus Augusti|Arcus Fabianus|Colossus Neronis|Meta Sudans',
    [
      [948, 742],
      [961, 749],
      [977, 757],
      [929, 779],
      [965, 765],
      [1064, 804],
      [1063, 829],
    ],
  ],
  [
    'VIII',
    'Jupiter Capitolinus|Juno Moneta|Tabularium|Concordia|Vespasianus|Saturnus|Rostra nova|Basilica Julia|Rostra vetera|Divus Iulius|Castor|Vesta|Porta Carmentalis|Curia Julia|Basilica Argentaria|Venus Genetrix|Minerva|Mars Ultor|Equus Traiani',
    [
      [841, 744],
      [874, 686],
      [879, 724],
      [885, 716],
      [892, 728],
      [895, 744],
      [899, 746],
      [913, 759],
      [923, 740],
      [947, 757],
      [932, 772],
      [947, 776],
      [841, 792],
      [932, 724],
      [920, 706],
      [926, 693],
      [968, 698],
      [967, 673],
      [916, 654],
    ],
  ],
  [
    'IX',
    'Hercules Custos|Bellona|Apollo|Iuppiter|Iuno',
    [
      [809, 672],
      [809, 688],
      [783, 739],
      [753, 724],
      [763, 725],
    ],
  ],
  [
    'X',
    'Mater Deum|Iuppiter Victor|Domus Flavia|Apollo Palatinus|Domus Augustana|Stadium Palatinum|Domus Septimii Severi|Iuppiter Stator|Arcus Titi',
    [
      [917, 846],
      [941, 869],
      [963, 868],
      [980, 898],
      [966, 915],
      [988, 918],
      [995, 951],
      [975, 836],
      [969, 809],
    ],
  ],
  [
    'XI',
    'Spes|Pietas|Iuno Sospita|Porta Flumentana|Portunus|Hercules Victor|Ceres|Hercules|Arcus Constantini · Ianus Quadrifrons|Arcus Septimii Severi',
    [
      [791, 796],
      [793, 803],
      [798, 812],
      [790, 854],
      [805, 861],
      [802, 881],
      [833, 915],
      [816, 920],
      [856, 865],
      [857, 854],
    ],
  ],
]
export const marks = key.flatMap(([region, names, points]) =>
  names.split('|').map((name, i) => [region + ' ' + (i + 1) + ' · ' + name, ...points[i]]),
)
marks.push(
  ['Campus Vaticanus', 236, 296],
  ['Campus Martius', 688, 370],
  ['Campus Tiberinus', 474, 569],
  ['Campus Agrippae', 824, 429],
  ['Ustrina', 717, 269],
  ['Arcus M. Aurelii', 762, 365],
  ['Solarium · Obeliscus', 738, 468],
  ['Columna M. Aurelii', 781, 464],
  ['Templum Divi Hadriani', 772, 491],
  ['Arcus Claudii', 798, 478],
  ['Arcus Diocletiani', 812, 524],
  ['Templum Neptuni', 733, 527],
  ['Templum Minervae', 747, 556],
  ['Isis et Serapis · Campus', 750, 586],
  ['Templum Veneris', 701, 660],
  ['Arcus Tiberii', 625, 685],
  ['Crypta Balbi', 709, 732],
  ['Forum Holitorium', 786, 819],
  ['Aesculapius', 740, 827],
  ['Forum Suarium', 943, 360],
  ['Templum Florae', 1026, 322],
  ['Templum Salutis', 1079, 361],
  ['Templum Sanci · Fides', 931, 448],
  ['Forum Romanum', 912, 746],
  ['Rupes Tarpeia', 860, 777],
  ['Velabrum', 848, 839],
  ['Forum Boarium', 836, 880],
  ['Cloaca Maxima', 793, 902],
  ['Atrium Vestae', 967, 788],
  ['Nova Via', 963, 795],
  ['Roma Quadrata', 936, 830],
  ['Septizodium', 1014, 974],
  ['Arcus Constantini', 1061, 837],
  ['Templum Telluris', 1078, 710],
  ['Subura', 1095, 651],
  ['Agger', 1293, 321],
  ['Templum Mephitis', 1280, 465],
  ['Isidis Patricia', 1252, 503],
  ['Templum Iunonis Lucinae', 1237, 594],
  ['Arcus Gallieni', 1342, 616],
  ['Nymphaeum Alexandri', 1423, 638],
  ['Castellum aquae · Esquiline', 1275, 720],
  ['Spes Vetus', 1605, 754],
  ['Castellum aquae Claudiae', 1677, 798],
  ['Isis et Serapis · Oppius', 1327, 854],
  ['Macellum Magnum', 1124, 997],
  ['Castra Peregrina', 1160, 1031],
  ['Domus Lateranorum', 1474, 967],
  ['Fons Camenarum', 1244, 1046],
  ['Vallis Camenarum', 1173, 1100],
  ['Sacellum Egeriae', 1156, 1122],
  ['Honos et Virtus', 1096, 1082],
  ['Bona Dea', 996, 1086],
  ['Arcus Drusi', 1343, 1389],
  ['Templum Martis', 1386, 1424],
  ['Sepulcrum Scipionum', 1327, 1318],
  ['Sepulcrum Cestii', 815, 1308],
  ['Remuria', 927, 1234],
  ['Saxum Sacrum', 1014, 1142],
  ['Templum Minervae', 865, 1004],
  ['Templum Iuventutis', 912, 1003],
  ['Thermae Decii', 861, 1034],
  ['Thermae Surae', 916, 1044],
  ['Templum Florae · Aventine', 859, 970],
  ['Templum Lunae', 811, 966],
  ['Armilustrium', 760, 1112],
  ['Porta Minucia', 726, 1117],
  ['Templum Iunonis Reginae', 826, 1002],
  ['Fortis Fortunae', 594, 1100],
  ['Horti Caesariani', 526, 1064],
  ['Arx', 347, 906],
  ['Porta Collina', 1265, 238],
  ['Porta Viminalis', 1327, 383],
  ['Porta Salutaris', 1047, 373],
  ['Porta Sanqualis', 893, 465],
  ['Porta Ratumena', 852, 642],
  ['Porta Esquilina', 1331, 611],
  ['Porta Querquetulana', 1394, 836],
  ['Porta Caelimontana', 1366, 918],
  ['Porta Capena', 1065, 1056],
  ['Porta Raudusculana', 1048, 1184],
  ['Porta Lavernalis', 886, 1183],
  ['Porta Navalis', 748, 1167],
  ['Porta Trigemina', 784, 938],
  ['Murus Servii Tullii', 1352, 511],
  ['Campus Esquilinus', 1501, 592],
  ['Collis Hortorum', 1130, 137],
  ['Columna Traiani', 897, 626],
  ['Porta Fontinalis', 873, 664],
  ['Porta Naevia', 1047, 1112],
  ['Porticus Argonautarum', 767, 516],
  ['Domus Vectiliana', 1131, 908],
  ['Castellum aquae · Viminal', 1319, 359],
)
// The bigger city: marks whose real building stands there now (great.js), so no statue or old arch is drawn for them. Which
// building, where in it, in its own metres, and what to say.
const HOUSED = {
  'VIII 1 · Jupiter Capitolinus': ['capitol', [9, 40], 'Sulla began it again after the fire of 83 BC, and Catulus dedicated it in 69 BC. Its front looks out over the Forum.'],
  'VIII 15 · Basilica Argentaria': ['caesarforum', [-13.5, -30], 'A hall of pillars beside Caesar’s forum.'],
  'VIII 16 · Venus Genetrix': ['caesarforum', [3, -10], 'Caesar vowed this temple to Venus, mother of his family.'],
  'VIII 17 · Minerva': ['nerva', [2, -8], 'Her temple closes the end of this long, narrow forum.'],
  'VIII 18 · Mars Ultor': ['forumaugustus', [4, -8], 'Mars the Avenger, before the great wall that keeps out the Subura.'],
  'VIII 19 · Equus Traiani': ['forumtrajan', [4.6, -5], 'The emperor on horseback, in the middle of his square.'],
  'X 9 · Arcus Titi': ['arch-titus', [0, 9], 'It stands on the Sacred Way. Inside, soldiers carry the spoils of Jerusalem.'],
  'IV 2 · Templum Antonini et Faustinae': ['mark1', [0, 5.6], 'An emperor built it for his wife, and in the end shared it with her.'],
  'IV 3 · Templum Romuli': ['mark2', [0, 4.4], 'Nobody is sure whose temple this was. The bronze doors are worth the walk.'],
  'IV 4 · Arcus Augusti': ['mark3', [0, 5], 'Every consul since the kings is listed on its ends, year by year.'],
  'IV 5 · Arcus Fabianus': ['mark4', [0, 5], 'Fabius put it over the Sacred Way after he beat the Allobroges in Gaul.'],
  'XI 9 · Arcus Constantini · Ianus Quadrifrons': ['mark48', [0, 8], 'Four ways in and four ways out. It is younger than you by four hundred years.'],
  'XI 10 · Arcus Septimii Severi': ['mark48', [-7.4, -3], 'Bankers and cattle dealers paid for a small gate in honour of the Emperor Severus. It stood right beside this arch.'],
  'Porta Fontinalis': ['mark138', [0, 10], 'The gate of the springs. Drink before you leave; the next good water is a long walk off.'],
  'Porta Capena': ['mark129', [0, -10], 'The Appian Way starts here, under a gate that drips on everybody alike.'],
  'Templum Veneris': ['theatre', [-73, 0], 'Venus the Victorious, at the top of Pompey’s seats: the rows are the steps to her temple.'],
  'Arcus Constantini': ['arch-constantine', [0, 13], 'Many of its reliefs were taken from older monuments.'],
  'Columna Traiani': ['ulpia', [5.5, -20.6], 'The story of the war in Dacia winds up it in one long band.'],
}
// The same for buildings that are drawn as they are today: the statue that stood for them is gone, and the name on the map
// leads to the building's door. Which building, and what to say.
const SAME = Object.fromEntries(`
IV 1 · Basilica Paulli|aemilia|Paullus has been rebuilding the family’s hall for years.
VIII 1 · Jupiter Capitolinus|capitol|The greatest temple in Rome, above the Forum.
VIII 2 · Juno Moneta|moneta|The mint works beside her temple.
VIII 4 · Concordia|concord|The Senate sometimes meets here.
VIII 5 · Vespasianus|vespasian|Not built yet in your day. One emperor began it for his father, another finished it.
VIII 6 · Saturnus|saturn|The treasury is kept under its steps.
VIII 8 · Basilica Julia|works|Caesar is paying for it.
VIII 9 · Rostra vetera|rostra|The speakers’ platform, with the beaks of captured ships. A few years from now Caesar will move it.
VIII 11 · Castor|castor|The twin horsemen watered their horses beside it.
VIII 12 · Vesta|vesta|The fire in here is never let out.
VIII 14 · Curia Julia|curia|The Senate’s own house.
VIII 19 · Equus Traiani|forumtrajan|The emperor on horseback, in the middle of his square.
IX 3 · Apollo|apollo|Apollo the healer, beside the theatre.
X 3 · Domus Flavia|palatine|The great families live up here. One day an emperor will want the whole hill.
X 5 · Domus Augustana|palatine|A senator’s house costs millions up here. The view is free.
X 6 · Stadium Palatinum|palatine|A long garden, for now. Someone always wants to build on it.
X 7 · Domus Septimii Severi|palatine|From this side of the hill you can hear the Circus.
XI 1 · Spes|spes|The Temple of Hope, one of three in a row.
XI 3 · Iuno Sospita|juno|Juno the Saviour, the middle one of three.
XI 7 · Ceres|southceres|The plebeians’ own temple. Their records are kept here.
Crypta Balbi|balbus|The covered walk behind the theatre.
Aesculapius|island|The god of healing has the island.
Forum Boarium|southmarket|The cattle market by the river.
Atrium Vestae|atrium|The Vestals live here.
Horti Caesariani|westgardens|Caesar’s gardens across the Tiber.
Domus Vectiliana|divusclaudius|It stood on this hill, beside the Temple of Claudius.`.trim().split('\n').map((l) => l.split('|')).map(([name, ...rest]) => [name, rest]))
// What stands at the other marks that were all one and the same statue: a small shrine for a temple or altar that is not
// drawn, a street fountain where people meet, a boundary stone on open land (marks.js finds the spot). `none`: the place
// has enough standing in it already.
const STANDS = Object.fromEntries(Object.entries({
  shrine: 'VIII 5 · Vespasianus|VIII 10 · Divus Iulius|IX 2 · Bellona|IX 4 · Iuppiter|IX 5 · Iuno|X 1 · Mater Deum|X 2 · Iuppiter Victor|X 4 · Apollo Palatinus|X 8 · Iuppiter Stator|XI 8 · Hercules|Isis et Serapis · Campus|Isidis Patricia|Spes Vetus|Isis et Serapis · Oppius|Honos et Virtus|Saxum Sacrum',
  fountain: 'Nova Via|Forum Holitorium|Forum Suarium|Velabrum|Subura|Macellum Magnum|Castra Peregrina|Domus Lateranorum|Vallis Camenarum|Armilustrium|Porticus Argonautarum',
  stone: 'Forum Romanum|Campus Vaticanus|Campus Martius|Campus Tiberinus|Campus Agrippae|Ustrina|Rupes Tarpeia|Roma Quadrata|Agger|Sepulcrum Scipionum|Remuria|Arx|Murus Servii Tullii|Campus Esquilinus|Collis Hortorum',
  none: 'XI 2 · Pietas',
}).flatMap(([kind, names]) => names.split('|').map((name) => [name, kind])))
// Not in the bigger city, where something else stands for the same thing: the arch is the Esquiline gate, the Temple of Flora
// on the Quirinal is a real building, and there is one speakers' platform. Each keeps its number in the list.
const GONE = new Set(PLAN ? ['Arcus Gallieni', 'Templum Florae', 'VIII 7 · Rostra nova'] : [])
const CALLED = PLAN ? { 'VIII 9 · Rostra vetera': 'Rostra' } : {}
// Where the plan's own spot, or the nearest on the street, puts an arch's pier in a roadway, on a crossing or in a house, the arch
// stands a little further along its street, as wide as that is there: [x, z, yaw, the street's half width]. The one place for all of it:
// art.js builds the arch there, and its name, its marker and the way to it go by the same numbers (tests/arch-piers.test.js,
// tests/arch-marks.test.js).
export const BESIDE = PLAN ? {
  mark19: [-178.4, 94.6, 0.69, 2.2, -1], // Porta Carmentalis (-1: one is sent to its outer side, a building stands close on the inner one)
  mark43: [-237.8, 190.8, 1.62, 5.4], // Porta Flumentana
  mark59: [-230.2, -545.2, 0.36, 5.8], // Arcus Claudii
  mark65: [-589, -123.7, 1.25, 4.1], // Arcus Tiberii
  mark81: [163.5, 404.9, 1.05, 2.2], // Septizodium
  mark121: [633.8, -972.5, 2.17, 4.1], // Porta Collina
  mark122: [734.1, -680.1, 2.43, 4.1], // Porta Viminalis
  mark126: [793, -258.4, 1.1, 5.4], // Porta Esquilina
  mark128: [821.6, 321.9, -2.97, 2.2], // Porta Caelimontana
  mark131: [-70, 786.3, 0.1, 4.1], // Porta Lavernalis
  mark133: [-253.7, 369, -0.35, 2.6], // Porta Trigemina
} : {}
// Before an arch, on the side towards the middle of the city, in the middle of the roadway: there one is sent.
const before = (x, z, yaw, scale, side = 1) => {
  const [a, b] = [Math.sin(yaw), Math.cos(yaw)], d = side * (1.65 * scale + 3) * (a * x + b * z > 0 ? -1 : 1)
  return { x: Math.round(x + a * d), z: Math.round(z + b * d) }
}
export const shrines = marks.map(([name, u, v], i) => {
  const [x, z] = turned(...at(u, v))
  const mark = {
    name,
    x,
    z,
    id: 'mark' + i,
    type: 'mark',
    job: 'The ' + name.split(' · ').at(-1) + ' site on the ROMA plan.',
  }
  // 22 Dec 2026: three of them have their real building now, not a statue (landmarks.js). XI 5 was marked "Fortuna
  // Virilis", an old name for the Temple of Portunus, and XI 6 "Portunus", which is the round temple. The list keeps
  // its length and order, so every other mark keeps its id.
  const o = landmarks.find((o) => name.startsWith(o.mark + ' · '))
  if (o) Object.assign(mark, { x: o.x, z: o.z, landmark: o, job: o.job, plan: { x, z }, arrive: outside(o, ...o.arrive) })
  const [id, spot, job] = HOUSED[name] || []
  if (great[id]) Object.assign(mark, { ...without(great[id], ...spot), landmark: great[id], job, plan: { x, z }, arrive: without(great[id], ...spot) })
  const [to, words] = (PLAN && !mark.landmark && SAME[name]) || [], q = to && PLAN.landmarks.find((q) => q.id === to)
  if (q) {
    const [X, Z, a] = q.ways[0]
    Object.assign(mark, { x: q.x, z: q.z, landmark: { id: q.id, name: q.name, yaw: q.yaw }, job: words, plan: { x, z }, arrive: { x: Math.round(X + 2 * Math.sin(a)), z: Math.round(Z + 2 * Math.cos(a)) } })
  } else if (PLAN && STANDS[name]) mark.stands = STANDS[name]
  // A small monument with ground of its own in the plan stands just there, turned as the plan says.
  const own = !great[mark.id] && PLAN?.small.find((q) => q.id === mark.id)
  if (own) Object.assign(mark, { x: own.x, z: own.z, own })
  // (`plan` stays the old spot: what keeps clear of it still does, so no house, tree or rival moves.)
  const by = !mark.landmark && BESIDE[mark.id]
  if (by) Object.assign(mark, { plan: { x: mark.x, z: mark.z }, x: by[0], z: by[1], arrive: before(by[0], by[1], by[2], (2 * by[3] + 0.7) / 4.6, by[4]) })
  else if (own?.opening && !mark.landmark) mark.arrive = before(own.x, own.z, own.yaw, own.opening / 4.6)
  if (GONE.has(name)) mark.gone = true
  if (CALLED[name]) mark.name = CALLED[name]
  return mark
})
