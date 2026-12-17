// Independent sample points read from the supplied plate at 779 x 1080.
import { writeFileSync } from 'node:fs'
import { hills, river, walls, gates, roads, bridges, aqueducts, segments, island } from '../geography.js'
import { objects, sites } from '../world.js'
const lot = (k) => objects.find((o) => o.kind === k)
const nameOf = (id) => (id === 'capitol' ? 'Jupiter Capitolinus' : sites[id].name)
const table = []
let passed = 0,
  total = 0
function score(name, detail, ok) {
  total++
  if (ok) passed++
  table.push('| ' + name + ' | ' + detail + ' | ' + (ok ? '1' : '0') + ' |')
}
function group(name) {
  table.push('\n## ' + name + '\n', '| Feature | Check | Point |', '| --- | --- | --- |')
}
function point(name, [x, z], u, v, r = 18) {
  const a = 414 + x / 1.5,
    b = 394 + z / 1.5,
    d = Math.hypot(a - u, b - v)
  score(
    name,
    u + ', ' + v + ' → ' + Math.round(a) + ', ' + Math.round(b) + ' · Δ ' + d.toFixed(1) + ' / ' + r,
    d <= r,
  )
}
function line(name, path, samples, r = 14) {
  const seg = segments([path])
  const d = Math.max(
    ...samples.map(([u, v]) =>
      Math.min(
        ...seg.map((q) => {
          const dx = (u - 414) * 1.5 - q.x,
            dz = (v - 394) * 1.5 - q.z
          const t = Math.min(q.l, Math.max(0, dx * q.dx + dz * q.dz))
          return Math.hypot(dx - q.dx * t, dz - q.dz * t) / 1.5
        }),
      ),
    ),
  )
  score(name, samples.length + ' samples · worst Δ ' + d.toFixed(1) + ' / ' + r, d <= r)
}
group('Relief and water')
for (const [name, x, z] of hills) {
  const goal = {
    Capitol: [365, 365],
    Palatine: [460, 480],
    Aventine: [340, 635],
    Caelian: [655, 565],
    Oppian: [615, 360],
    Esquiline: [730, 325],
    Viminal: [544, 232],
    Quirinal: [517, 47],
    Janiculum: [42, 600],
    Velia: [512, 415],
  }[name]
  if (goal) point(name, [x, z], ...goal, 30)
}
line(
  'Tiber · bend',
  river,
  [
    [218, 0],
    [226, 42],
    [215, 90],
    [189, 117],
    [130, 142],
    [51, 166],
    [26, 201],
  ],
  12,
)
line(
  'Tiber · Campus to island',
  river,
  [
    [35, 259],
    [61, 301],
    [107, 339],
    [155, 390],
    [188, 406],
    [244, 414],
  ],
  12,
)
line(
  'Tiber · Aventine to gardens',
  river,
  [
    [290, 443],
    [305, 485],
    [297, 526],
    [263, 572],
    [190, 639],
    [143, 689],
    [130, 730],
  ],
  12,
)
point('Tiber Island', island, 261, 421, 12)
point('Island crossing', bridges[0], 272, 423, 12)
point('Pons Aemilius', bridges[1], 289, 448, 12)
point('Pons Sublicius', bridges[2], 304, 492, 12)
group('Servian circuit and openings')
line(
  'Capitol and western scarp',
  walls[0],
  [
    [330, 408],
    [350, 368],
    [367, 325],
    [396, 318],
    [432, 292],
    [410, 254],
    [406, 180],
  ],
  12,
)
line(
  'Northern ridge',
  walls[0],
  [
    [411, 178],
    [497, 143],
    [533, 104],
    [560, 82],
    [569, 46],
    [619, 24],
    [645, 49],
  ],
  12,
)
line(
  'Agger and eastern return',
  walls[0],
  [
    [653, 69],
    [699, 189],
    [697, 247],
    [684, 305],
    [684, 373],
    [657, 450],
    [646, 536],
  ],
  12,
)
line(
  'Caelian and southern salient',
  walls[0],
  [
    [610, 546],
    [530, 560],
    [475, 606],
    [477, 664],
    [425, 722],
    [395, 735],
    [368, 718],
  ],
  12,
)
line(
  'Aventine and quay',
  walls[0],
  [
    [364, 673],
    [308, 642],
    [299, 594],
    [273, 603],
    [284, 570],
    [322, 522],
  ],
  12,
)
;[
  ['Colline', 643, 39],
  ['Esquiline', 684, 305],
  ['Eastern saddle', 652, 480],
  ['Capena', 501, 575],
  ['SE salient', 464, 682],
  ['Aventine', 367, 676],
  ['Ostian approach', 304, 642],
  ['Lower western', 415, 273],
  ['Upper western', 414, 212],
  ['Capitol ascent', 386, 324],
  ['Quirinal', 495, 145],
  ['Southern Caelian', 587, 550],
  ['Western spur', 432, 287],
  ['River market', 316, 524],
].forEach(([n, x, y], i) => point(n, gates[i], x, y, 12))
group('Road axes and water lines')
line('Flaminia', roads[0], [
  [270, 0],
  [318, 163],
  [361, 307],
  [395, 336],
])
line('Argiletum', roads[1], [
  [430, 358],
  [460, 344],
  [538, 325],
  [594, 329],
  [639, 302],
  [683, 303],
])
line('Aurelia', roads[5], [
  [0, 470],
  [94, 448],
  [187, 449],
  [281, 455],
])
line('Appia', roads[6], [
  [500, 574],
  [547, 634],
  [606, 704],
  [666, 763],
])
line('Ostiensis', roads[8], [
  [301, 587],
  [306, 649],
  [305, 704],
  [327, 762],
])
line('Road through Carinae', roads[13], [
  [485, 374],
  [566, 341],
  [610, 318],
])
line('Via Sacra eastward', roads[4], [
  [426, 412],
  [462, 414],
  [500, 428],
])
line('Aqua Marcia', aqueducts[0], [
  [669, 142],
  [699, 134],
  [741, 165],
  [774, 202],
])
line('Anio Vetus', aqueducts[1], [
  [683, 257],
  [691, 192],
  [712, 184],
  [771, 256],
])
line('Aqua Appia', aqueducts[2], [
  [355, 606],
  [384, 640],
  [445, 607],
  [531, 547],
  [599, 539],
  [691, 493],
  [777, 467],
])
group('Landmarks and proportions')
for (const [id, u, v] of [
  ['northvote', 288, 260],
  ['theatre', 208, 315],
  ['porticus', 240, 314],
  ['northcircus', 239, 366],
  ['moneta', 372, 346],
  ['capitol', 351, 386],
  ['maxima', 351, 493],
  ['southceres', 344, 513],
  ['southdiana', 330, 569],
  ['circus', 412, 530],
  ['southporticus', 229, 651],
  ['westvilla', 135, 634],
  ['westgardens', 134, 648],
]) {
  const q = lot(id)
  point(nameOf(id), [q.x, q.z], u, v)
}
function size(name, actual, ref) {
  const a = actual.map((n) => n / 1.5)
  score(
    name,
    ref.join(' × ') + ' → ' + a.map((n) => n.toFixed(1)).join(' × '),
    a.every((n, i) => Math.abs(n / ref[i] - 1) <= 0.25),
  )
}
for (const [id, w, d] of [
  ['northvote', 28, 66],
  ['circus', 126, 25],
  ['southporticus', 84, 14],
  ['capitol', 14, 17],
]) {
  const q = lot(id)
  size(nameOf(id) + ' footprint', [q.width, q.depth], [w, d])
}
size(
  'Theatre and portico combined',
  [
    lot('porticus').x - lot('theatre').x + (lot('porticus').width + lot('theatre').width) / 2,
    lot('theatre').depth,
  ],
  [73, 34],
)
size(
  'Circus Flaminius span',
  [Math.hypot(lot('northturn').x - lot('northbenches').x, lot('northturn').z - lot('northbenches').z) + 20],
  [91],
)
for (const [id, angle] of [
  ['southporticus', -47],
  ['circus', 35],
  ['northcircus', 30],
]) {
  const a = (-lot(id).yaw * 180) / Math.PI
  score(nameOf(id) + ' bearing', angle + '° → ' + a.toFixed(1) + '°', Math.abs(a - angle) < 10)
}
group('Forum inset · local relationships')
for (const [a, dir, b] of [
  ['records', 'W', 'concord'],
  ['concord', 'W', 'mundus'],
  ['mundus', 'N', 'rostra'],
  ['curia', 'N', 'rostra'],
  ['consentes', 'W', 'saturn'],
  ['saturn', 'W', 'rostra'],
  ['aemilia', 'E', 'curia'],
  ['works', 'S', 'rostra'],
  ['castor', 'E', 'works'],
  ['juturna', 'E', 'castor'],
  ['regia', 'S', 'aemilia'],
  ['vesta', 'S', 'regia'],
  ['publica', 'E', 'vesta'],
  ['atrium', 'S', 'vesta'],
]) {
  const p = lot(a),
    q = lot(b)
  score(nameOf(a), dir + ' of ' + nameOf(b), { N: p.z < q.z, S: p.z > q.z, W: p.x < q.x, E: p.x > q.x }[dir])
}
// Long axes in the inset run roughly 30 degrees clockwise. Check these
// separately from the local adjacency tests for the enlarged street grid.
for (const id of ['works', 'aemilia']) {
  const deg = (-(lot(id).yaw || 0) * 180) / Math.PI
  score(nameOf(id) + ' long axis', 'Inset about 28° clockwise → ' + deg + '°', Math.abs(deg - 28) < 10)
}
const percent = (100 * passed) / total
console.log(
  passed,
  total,
  percent.toFixed(2),
  table.filter((row) => row.endsWith(' 0 |')),
)
writeFileSync(
  'FIDELITY.md',
  `# Rome · registration audit

**${passed} / ${total} checks (${percent.toFixed(1)}%)**. This is a score for the sampled plan features below. It measures agreement with the supplied drawing at game scale. It cannot establish archaeological accuracy or a percentage of all Roman structures.

[Republican plan alongside the in-game overhead](screenshots/compare-republic.png) · [Imperial extent alongside the full world](screenshots/compare-extent.png)

Run \`npm run fidelity\` to recompute this file. With both supplied plates in reference/, \`CAPTURE=1 node tests/compare.js\` renders the comparisons from the game map in WebKit. North is up. The imperial drawing checks coverage only. The playable edges extend past the Republican crop into the Vatican plain, Janiculum farms, northern orchards, eastern fields and southern roads. The later imperial monuments do not transfer.

## Method and limits

The Republican sheet is reduced to 779 × 1080. The main map ends at row 765. Coordinates are plate pixels from the upper left, with game (0,0) at (414,394) and 1.5 game units per pixel on both axes. The printed scale is about 5 metres per pixel. The first pair is the reference, the second the game. Δ is distance in pixels, followed by the limit. Curves use the largest distance from a hand-read sample to the indicated polyline. The limits allow for broad shaded hill crests (30), schematic labels and enlarged site footprints (18), line generalisation (14) and water, walls and gates (12). Each row is one point. Footprint checks require both dimensions within 25%, bearings within 10°. Bearings increase clockwise from east.

The Forum has its own enlarged inset. The two basilicas keep their original east-west orientation to preserve playable doorways and the quest plaza. Its tests use adjacency directions rather than the city scale. The Curia represents the Republican senate house, the basilicas are works in progress, and the voting pens are timber. The later Curia Julia and completed Caesarian forum are excluded. Terrain heights, local paths, lesser buildings and interiors are artistic reconstructions. Aqueduct lines are map annotations. Walls have extra gaps for walkable paths. The overall placement test does not guarantee every road is clear in a straight line.

Visual iteration shortened the theatre complex, narrowed the Circus Maximus, rotated the southern warehouses, enlarged the voting enclosure and moved Ceres and Diana towards the river market. The paired views preserve the map's actual placement and disable pins for legibility.

${table.join('\n')}

## Credits

[Ancient World Mapping Center, Rome in the Late Republic (2011)](https://commons.wikimedia.org/wiki/File:Rome_in_the_Late_Republic.pdf), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The cropped comparison, traced geographic data and adapted cartography share that licence. [Roma Plan](https://commons.wikimedia.org/wiki/File:Roma_Plan.jpg) is public domain. The reference scans stay out of the web build.
`,
)
if (percent < 95) process.exitCode = 1
