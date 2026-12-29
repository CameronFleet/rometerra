// Second reading of H. Jordan's coloured plate, in native image coordinates.
// Keep this survey independent of the construction catalogue, including its order checks.
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import {
  hills,
  river,
  walls,
  gates,
  gateNames,
  roadNames,
  roads,
  bridges,
  bridgeNames,
  aqueducts,
  aquaNames,
  segments,
  island,
  regions,
  regionAt,
  servian,
} from '../src/map/geography.js'
import { objects, sites, venues, walkable, nearest } from '../src/city/world.js'
import { shrines } from '../src/landmarks/monuments.js'
import { SCALE } from '../src/map/extent.js'
const PX = 1.5 * SCALE // metres a plan pixel: positions grow with the city, the lots' own sizes do not
const toPrint = ([x, z]) => [x / PX + 924, z / PX + 756]
const pairs = (s) =>
  s
    .trim()
    .split(/\s+/)
    .map((p) => p.split(',').map(Number))
const pretty = (p) => p.map(Math.round).join(', ')
let group
const groups = []
function section(name) {
  group = { name, n: 0, hits: 0, rows: [] }
  groups.push(group)
}
function record(name, check, ok) {
  group.n++
  if (ok) group.hits++
  group.rows.push('| ' + name + ' | ' + check + ' | ' + (ok ? '1' : '0') + ' |')
  if (!ok) console.log('Miss', name, check)
}
function point(name, p, [u, v], r, ok = true, extra = '') {
  const xy = toPrint(p)
  const d = Math.hypot(xy[0] - u, xy[1] - v)
  record(
    name,
    [u, v].join(', ') + ' → ' + pretty(xy) + ' · Δ ' + d.toFixed(1) + ' / ' + r + extra,
    ok && d <= r,
  )
}
function line(name, path, samples, r) {
  const seg = segments([path])
  const pp = pairs(samples)
  const d = Math.max(
    ...pp.map(([u, v]) =>
      Math.min(
        ...seg.map((q) => {
          const x = (u - 924) * PX - q.x,
            z = (v - 756) * PX - q.z
          const t = Math.max(0, Math.min(q.l, x * q.dx + z * q.dz))
          return Math.hypot(x - t * q.dx, z - t * q.dz) / PX
        }),
      ),
    ),
  )
  record(name, pp.length + ' readings · worst Δ ' + d.toFixed(1) + ' / ' + r, d <= r)
}
section('Tiber, crossings and heights')
line(
  'Tiberis',
  river,
  '544,58 570,122 599,170 629,224 639,261 634,317 613,358 564,393 513,412 446,426 394,444 364,480 367,522 402,590 442,640 497,706 551,757 606,794 642,803 695,803 737,820 770,855 772,901 755,952 713,1012 653,1065 594,1121 548,1176 535,1240 537,1311 555,1381 574,1440',
  10,
)
point('Insula Tiberina', island, [725, 821], 4)
pairs('426,431 368,458 552,758 735,805 715,837 773,858 741,977').forEach((p, i) =>
  point('Pons ' + bridgeNames[i], bridges[i], p, 5),
)
pairs(
  '820,129 1045,465 1193,487 1400,692 1270,942 844,1093 983,894 849,736 304,706 76,337 1165,716 1230,574',
).forEach((p, i) => point(hills[i][0], hills[i].slice(1), p, 16))
section('Enclosures and thresholds')
line(
  'Aurelian circuit',
  walls[0],
  '599,129 617,104 669,83 722,60 804,31 810,95 838,139 909,202 993,149 1058,144 1106,110 1151,106 1246,96 1353,166 1399,191 1503,148 1557,273 1476,309 1484,370 1566,541 1689,738 1682,761 1779,833 1757,877 1725,890 1694,886 1553,965 1480,993 1452,1001 1394,1052 1325,1066 1277,1099 1279,1141 1308,1192 1365,1243 1372,1292 1362,1312 1395,1363 1349,1400 1259,1411 1166,1378 1118,1387 996,1256 963,1297 887,1301 835,1296 814,1309 684,1416 590,1445 558,1351 544,1285 553,1213 616,1144 727,1035 776,966 789,852 769,813 709,787 635,792 590,772 490,681 412,580 380,519 378,470 435,443 545,421 597,392 635,347 654,308 655,236',
  11,
)
line(
  'Trans Tiberim wall',
  walls[1],
  '541,772 508,738 462,770 428,825 379,859 310,902 313,935 395,962 470,1000 504,1033 502,1108 513,1155 541,1178',
  9,
)
line(
  'Servian trace and Agger',
  servian,
  '1048,369 1091,331 1140,281 1219,205 1266,240 1324,383 1354,514 1332,610 1367,916 1360,995 1261,1047 1157,1038 1063,1059 1047,1106 1049,1185 914,1260 888,1184 756,1178 708,1072 782,936',
  13,
)
pairs(
  '668,83 994,150 1246,95 1353,168 1567,542 1685,758 1550,964 1276,1097 1369,1294 1347,1401 1257,1410 832,1300 531,1170 309,918 461,770 431,445',
).forEach((p, i) =>
  record(
    'Porta ' + gateNames[i],
    pretty(p) + ' → ' + pretty(toPrint(gates[i])) + ' · open tile',
    walkable(...gates[i]) && Math.hypot(...toPrint(gates[i]).map((v, j) => v - p[j])) <= 5,
  ),
)
section('The fourteen regions')
const anchors = pairs(
  '1269,1207 1348,947 1321,754 1029,718 1377,554 1122,387 866,356 879,800 641,594 1011,861 812,938 1019,1180 717,1207 574,929',
)
const checks = [
  '1214,1140 1329,1337',
  '1192,967 1444,960',
  '1188,740 1249,844',
  '1031,754 998,709',
  '1480,595 1635,711',
  '1215,342 1467,242',
  '808,346 913,322',
  '841,742 910,747',
  '609,520 691,534',
  '966,890 1008,937',
  '831,881 943,987',
  '1109,1220 928,1192',
  '619,1169 825,1106',
  '541,991 401,899',
]
regions.forEach((r, i) => {
  const pp = [anchors[i], ...pairs(checks[i])]
  const hit = pp.filter(([u, v]) => regionAt((u - 924) * PX, (v - 756) * PX) === r).length
  record(r.num + ' · ' + r.name, pp.map(pretty).join(' / ') + ' · ' + hit + ' of 3 inside', hit === 3)
})
section('Roads and water supply')
const routeChecks = [
  '660,56 669,84 698,171 745,309 798,476 844,625',
  '1208,1200 1248,1328 1256,1411',
  '1042,1040 1147,1125 1207,1199 1298,1310 1348,1400',
  '885,1181 833,1299 786,1434',
  '53,989 304,915 471,865 513,851 682,865 788,858',
  '884,466 1046,380 1264,236 1354,166 1515,51',
  '1240,53 1247,96 1266,236',
  '1136,641 1328,610 1565,541 1790,460',
  '1330,611 1442,657 1686,759 1785,764',
  '1146,828 1391,837 1685,760 1776,814',
  '1208,1200 1370,1293 1564,1385',
  '745,871 672,1000 530,1170 479,1211 442,1423',
  '163,225 274,432 462,770 508,849',
  '927,328 939,222 994,150 1097,55',
  '57,580 268,432 425,414 437,490 777,478',
  '53,998 305,928 394,937',
  '1347,630 1590,620 1790,612',
  '1367,918 1552,966 1648,1044',
  '1057,687 1046,567 1088,481 1326,381 1791,183',
  '972,712 1054,679 1130,643 1276,469',
  '1030,956 1130,968 1199,994',
  '947,776 901,811 875,851',
  '933,753 979,777 1059,819',
  '896,746 850,800 790,850',
  '938,739 986,690 1080,655',
  '1129,639 1239,500 1326,383',
  '1145,853 1198,992',
]
routeChecks.forEach((p, i) => line(roadNames[i] + (i === 5 ? ' / Alta Semita' : ''), roads[i], p, 13))
const waterChecks = [
  '1043,54 994,152 940,222 930,326 861,420 877,464 807,488 719,520',
  '1778,831 1683,760 1566,543 1326,381 1318,355',
  '1565,543 1485,637 1425,638 1346,629 1356,514 1325,381',
  '1778,839 1683,760 1476,900 1366,917 1198,996',
  '1385,1366 1344,1388 1250,1393 1151,1364 1068,1267',
  '1684,762 1483,904 1367,991 1217,1030 1115,1037',
  '310,928 398,937 515,992 574,1014',
  '1790,1049 1702,1042 1554,967 1393,1078 1280,1095',
]
waterChecks.forEach((p, i) =>
  line('Aqua ' + aquaNames[i] + (i === 3 ? ' / Neronianus' : ''), aqueducts[i], p, 14),
)
section('Buildings and precincts')
const plans = {
  // Independent ruler readings. W,D follow the local building axes. Gardens,
  // palace compounds and dashed conjectural sites have no single bounding box.
  colosseum: [1107, 822, 71, 55, 16],
  diocletian: [1230, 349, 98, 106, -37],
  caracalla: [1116, 1217, 101, 106, 43],
  constantine: [946, 522, 84, 100, 0],
  trajan: [1255, 672, 61, 35, -17],
  tituspool: [1198, 739, 94, 66, 23],
  aurea: [1202, 775],
  ludus: [1165, 844],
  palatine: [977, 890],
  castrense: [1696, 885, 29, 40, -14],
  fortress: [1466, 238, 144, 137, -23],
  circus: [936, 981, 194, 42, 35],
  emporium: [624, 1157, 26, 157, 44],
  pantheon: [697, 536, 21, 22, 0],
  hadrian: [425, 393, 27, 27, -5],
  augustus: [683, 272, 18, 18, 0],
  stadium: [602, 526, 28, 79, -2],
  marcellus: [765, 769, 38, 27, 24],
  balbus: [687, 734, 29, 23, 204],
  odeum: [603, 580, 28, 22, 180],
  neronis: [636, 519, 31, 67, -3],
  agrippa: [698, 569, 31, 60, -4],
  philip: [1429, 710, 22, 29, 24],
  nerocircus: [121, 440, 23, 111, 88],
  hadriancircus: [343, 257, 27, 112, 0],
  northcircus: [746, 682, 22, 101, 90],
  naumachia: [576, 1014, 15, 11, 14],
  sallust: [1127, 209],
  hortipompey: [808, 212],
  lucullus: [932, 253],
  agrippina: [192, 486],
  domitia: [328, 652],
  maecenas: [1422, 505],
  pallas: [1544, 732],
  forumtrajan: [914, 651, 46, 33, -43],
  forumaugustus: [955, 680, 40, 30, -45],
  caesarforum: [918, 693, 29, 14, -42],
  nerva: [966, 702, 27, 10, -44],
  peace: [992, 724, 30, 26, 45],
  ulpia: [899, 634, 57, 13, -44],
  porticus: [662, 655, 53, 30, 0],
  northvote: [824, 577, 20, 104, -17],
  diribitorium: [770, 616, 88, 29, -1],
  villa: [762, 648, 71, 19, -1],
  navalia: [493, 646, 61, 35, 45],
  divi: [882, 613, 23, 20, -45],
  divusclaudius: [1127, 910, 52, 60, -23],
  medica: [1618, 680, 17, 20, 38],
  sessorium: [1718, 841, 16, 15, 26],
  basilicaconstantine: [1008, 765, 25, 13, 25],
  roma: [1034, 798, 28, 17, 22],
  octavia: [756, 724, 23, 27, 24],
  minucia: [782, 737, 10, 15, 23],
  philippus: [735, 715, 15, 23, 24],
  octavius: [663, 678, 51, 10, 0],
  diana: [863, 1061, 15, 12, -22],
  taurus: [737, 439, 27, 34, -4],
  capitol: [841, 744, 38, 43, -32],
  carina: [1027, 454, 19, 14, -34],
  sol: [853, 488, 22, 15, -16],
  liviawalk: [1130, 690, 56, 19, -12],
  theatre: [620, 655, 23, 31, 0],
}
// THE SECOND TABLE. Rivers, hills, regions, walls and roads are always measured against the plate, scaled. A monument that
// was changed on purpose for the bigger city is measured against the approved plan (landmarks.json) instead, and its row
// must say why: its true size, a neighbour it made room for, a better source.
//   id: [x, z, width, depth, yaw in radians, 'why it no longer follows the plate'],     (metres on the bigger map)
const approved = {}
for (const [id, row] of Object.entries(approved)) {
  assert.ok(plans[id], id + ' is not on the plate')
  assert.ok(typeof row[5] === 'string' && row[5].length > 10, id + ': the table must say why it changed')
}
// Where a distinct building exists, score the model in place of its marker.
const modelAt = {
  0: 'aemilia',
  8: 'moneta',
  9: 'records',
  10: 'concord',
  12: 'saturn',
  14: 'works',
  15: 'rostra',
  17: 'castor',
  18: 'vesta',
  20: 'curia',
  46: 'southceres',
  68: 'island',
  76: 'southmarket',
  78: 'atrium',
  119: 'westvilla',
}
for (const o of objects.filter((o) => o.style))
  assert.ok(plans[o.kind] || Object.values(modelAt).includes(o.kind), o.kind)
for (const [id, target] of Object.entries(plans)) {
  const o = objects.find((o) => o.kind === id)
  if (approved[id]) {
    const [x, z, w, d, yaw, why] = approved[id]
    const off = Math.hypot(o.x - x, o.z - z),
      turn = Math.abs(Math.atan2(Math.sin((o.yaw || 0) - yaw), Math.cos((o.yaw || 0) - yaw)))
    const size = Math.max(Math.abs(o.width / w - 1), Math.abs(o.depth / d - 1))
    record(sites[id].name, 'approved plan · Δ ' + off.toFixed(1) + ' m / 2 · ' + why, off <= 2 && size <= 0.05 && turn <= 0.05)
    continue
  }
  const [, , w, d, a] = target
  const W = o.width / 1.5,
    D = o.depth / 1.5,
    A = (-(o.yaw || 0) * 180) / Math.PI
  const v = venues[id]
  const open = v && walkable(v.x, v.z)
  const size = w ? Math.max(Math.abs(W / w - 1), Math.abs(D / d - 1)) : 0
  const angle = w ? Math.abs(A - a) : 0
  point(
    sites[id].name,
    [o.x, o.z],
    target,
    w ? 7 : 12,
    open && size <= 0.2 && angle <= 9,
    (w
      ? ' · ' +
        w +
        '×' +
        d +
        ' @ ' +
        a +
        '° → ' +
        Math.round(W) +
        '×' +
        Math.round(D) +
        ' @ ' +
        Math.round(A) +
        '°'
      : ' · diffuse / dashed') + (open ? '' : ' · no interior'),
  )
}
section('Numbered sites in the lower-left key')
const read = pairs(`
947,741 960,749 976,756 929,777 965,766 1063,804 1063,830
841,744 874,686 878,725 885,716 891,728 896,743 899,747 913,759 924,741 946,757 933,771 947,776 840,793 932,724 919,707 927,693 968,698 967,673 915,654
810,673 810,687 784,740 753,723 763,726
917,845 941,869 963,867 979,899 966,915 986,918 995,951 975,836 969,810
791,797 792,806 798,813 790,856 805,861 801,880 834,915 817,920 857,866 857,853
236,294 691,373 478,568 824,428 718,268 762,364 738,468 781,461 770,491 799,479
813,523 732,528 749,556 751,586 700,660 625,686 708,730 786,819 740,828 944,363
1026,323 1079,360 931,448 914,747 861,777 850,840 833,879 794,899 963,787 961,797
939,827 1015,975 1062,837 1077,711 1095,653 1291,323 1282,466 1252,502 1237,594 1342,615
1424,637 1274,719 1605,754 1677,797 1327,854 1128,995 1157,1028 1473,966 1244,1043 1172,1101
1155,1124 1096,1082 998,1087 1344,1388 1386,1424 1327,1317 815,1308 928,1232 1016,1140 863,1006
914,1002 862,1033 916,1043 862,965 811,965 759,1114 725,1117 826,1002 594,1100 526,1060
345,905 1264,236 1326,382 1046,375 893,465 852,641 1330,610 1393,837 1367,918 1063,1055
1049,1186 887,1184 745,1166 784,936 1354,509 1497,590 1134,138 896,626 874,665 1047,1112
766,515 1131,910 1318,355`)
assert.equal(shrines.length, read.length)
shrines.forEach((o, i) => {
  if (i === 50) section('Other small sites, inner gates and localities')
  const building = objects.find((q) => q.kind === modelAt[i])
  const p = building || o
  const reachable = nearest(o)
  const approach = Math.hypot(reachable.x - o.x, reachable.z - o.z) / PX
  const r = i < 50 ? 5 : 7
  point(
    o.name,
    [p.x, p.z],
    read[i],
    r,
    approach <= r,
    (building ? ' · building' : '') +
      (approach > r ? ' · walk stops ' + approach.toFixed(1) + ' px away' : ''),
  )
})
const total = groups.reduce((n, g) => n + g.n, 0)
const hits = groups.reduce((n, g) => n + g.hits, 0)
const summary = hits + ' / ' + total + ' (' + ((100 * hits) / total).toFixed(2) + '%)'
const out = `# ROMA · imperial plan audit

**${summary}** on the feature checklist. This is a layout score. It does not measure pixel similarity, archaeological certainty or the accuracy of individual façades.

[Native-scale comparison](screenshots/compare-imperial.png) · H. Jordan rev., ROMA, public domain, [scan](https://commons.wikimedia.org/wiki/File:Roma_Plan.jpg). Left is the supplied German plate. Right is the live atlas renderer with player and destination pins hidden. Both panels cover the full 1840 × 1463 image, north up, one image pixel to 1.5 world units. The outer frame and text of the plate are outside the drawn geography. Run \`CAPTURE=1 node tests/compare.js\` with the supplied reference and \`npm run fidelity\` to regenerate.

| Group | Pass | Total |
| --- | ---: | ---: |
${groups.map((g) => '| ' + g.name + ' | ' + g.hits + ' | ' + g.n + ' |').join('\n')}

The ruler readings in tests/fidelity.js are a separate manual transcription from the same scan. Each row earns one point or zero. Positions show target → projected game centre in image pixels, then distance / allowance. Values are rounded for display only. Each line must hit every sampled bend within the listed radius. Each region must contain all three printed points. The test samples routes and region membership, so it cannot establish continuous boundary agreement. Shared aqueduct channels and roads with two names are counted once. The road table covers the printed routes. Local infill lanes are outside the score.

Where the plate provides a footprint, both local dimensions must agree within 20%, orientation within 9° and the centre within seven pixels. These lots must have a walkable arrival tile. Gardens, the Palatine complex and fragmentary outlines get a centre check only. Heights are schematic. The small key and locality rows measure the physical model centre where there is a dedicated building (marked “building”), otherwise the named index site. An index destination outside walking distance of its marker also loses the point. These include votive statues, memorial columns, fountains, small sanctuaries and gates, often within larger buildings. They do not assert a full reconstruction or a distinct interior at each number. Repeated names indicate separate legend entries or separate sites. Latin is normalised, with some descriptive names in English. The engraved question marks indicate uncertain identifications.

${groups.map((g) => '## ' + g.name + '\n\n| Feature | Check in plan pixels | Point |\n| --- | --- | ---: |\n' + g.rows.join('\n')).join('\n\n')}
`
writeFileSync('FIDELITY.md', out)
console.log(summary)
if (hits / total < 0.95) process.exitCode = 1
