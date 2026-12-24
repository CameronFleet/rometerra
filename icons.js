// Small enamel illustrations. All paths use a common 64-unit grid.
const ink = '#40241e',
  honey = '#ffce62',
  light = '#fff0bc',
  rust = '#b8542c',
  red = '#c43124',
  leather = '#864225',
  blue = '#56babc',
  green = '#819f40'
const path = (d, f = light, s = ink, w = 2) =>
  '<path d="' + d + '" fill="' + f + '" stroke="' + s + '" stroke-width="' + w + '"/>'
const circle = (x, y, r, f, s = ink, w = 2) =>
  '<circle cx="' +
  x +
  '" cy="' +
  y +
  '" r="' +
  r +
  '" fill="' +
  f +
  '" stroke="' +
  s +
  '" stroke-width="' +
  w +
  '"/>'
const line = (d, s = honey, w = 2) => path(d, 'none', s, w)
const jewel = (x, y, r = 2) => circle(x, y, r, honey, ink, 1)
const leaf = (x, y, a, c = honey) =>
  '<g transform="translate(' +
  x +
  ' ' +
  y +
  ') rotate(' +
  a +
  ')">' +
  path('M0 0Q-9-8 1-17Q8-7 0 0', c, ink, 1) +
  '</g>'
const wreath = Array.from({ length: 5 }, (_, i) =>
  leaf(26 - i * 3, 20 - i * 0.33, 78 - i * 17, i % 2 ? honey : '#ffec89'),
).join('')
const portrait =
  circle(32, 32, 33, '#8f271d') +
  circle(32, 32, 29, '#ba3f27', '#dc8043', 1) +
  path('M1 66L7 50L22 42L24 29L41 32L40 44L58 52L65 68', '#be653e') +
  path('M17 21L23 10L43 11L48 23L47 28L52 35L48 36L47 44L42 47L31 44L23 37L19 31', '#eea45e', ink, 1.5) +
  path('M43 15L47 26L43 28L44 33L41 35L37 40L38 45L31 43L23 34L22 19', '#d57844', 'none') +
  path(
    'M44 24L41 20L37 23L34 20L33 29L28 34L25 30L22 40L15 35L11 26L13 15L20 8L26 8L31 4L43 7L49 13L51 19L47 23',
    '#3d2420',
    ink,
    1.5,
  ) +
  path('M14 23L16 14L22 10L19 17L31 9L28 15L39 10L31 19L23 19L17 28', '#76402a', 'none') +
  path('M28 31Q21 24 21 31Q21 37 27 37', '#f0a05b', ink, 1) +
  line('M24 31L26 33M37 26L44 28M44 39L47 39', ink, 1.6) +
  circle(42, 30, 1.46, ink, 'none') +
  wreath +
  path('M2 63L8 49L21 41L36 50L50 48L60 54L64 66', red) +
  path('M11 53L22 46L42 56L53 51L45 60L27 54L15 59', '#f05329', 'none') +
  path('M38 64L45 53L52 54L54 65', light) +
  circle(43, 53, 4, honey) +
  circle(43, 53, 2, rust, 'none')
const coin =
  circle(32, 32, 26, '#ba6319') +
  circle(32, 29, 25, honey, '#fce28c') +
  circle(32, 29, 19, '#e29b2e', '#ab5e1d') +
  path('M21 42L27 35L22 27L23 20L32 16L39 19L40 26L44 31L40 33L38 37L33 37L35 42', light, '#b77420')
const bag =
  path('M24 15V8Q31 2 40 9V17', leather) +
  path('M8 27L13 16L46 14L55 25L59 50L49 56L16 56L6 49', leather) +
  path('M12 22L48 20L51 52L16 55', '#c06a35') +
  path('M14 34L18 47L44 48L48 29', '#a24923', 'none') +
  path('M8 27Q6 15 14 13L44 10Q54 11 54 25L35 36L25 36Z', '#e39343') +
  line('M12 23L15 17L44 14', '#ffcb6b', 3) +
  path('M26 13L34 12L36 43L27 44Z', leather) +
  path('M24 29L37 28L38 38L25 39Z', honey) +
  line('M29 33H34', ink, 3) +
  jewel(16, 41) +
  jewel(45, 40)
const medal =
  path('M21 32L11 59L25 54L30 61L36 33M43 32L54 59L41 54L35 61L28 33', red) +
  Array.from(
    { length: 6 },
    (_, i) => leaf(23 - i * 2.9, 45 - i * 4, -75 + i * 13) + leaf(41 + i * 2.9, 45 - i * 4, 75 - i * 13),
  ).join('') +
  circle(32, 27, 18, honey) +
  circle(32, 27, 14, rust, '#ffe283') +
  path('M32 12L36 22L47 26L36 30L32 41L28 30L17 26L28 22Z', light, '#ad5417')
const scroll =
  path('M14 8H53Q61 10 58 21H43V49Q43 56 35 56H10Z', '#c48a4e') +
  path('M10 43L15 14Q16 8 22 8H51Q47 10 46 18L42 50L32 54H11', light) +
  path('M6 43H33Q31 54 38 56H11Q4 55 6 43', '#e9ad5d') +
  line('M20 17H40M19 23H36M18 29H31M17 35H26', '#a15e30', 2.4) +
  path('M38 41L36 59L44 54L50 57L48 40', red) +
  circle(43, 39, 10, red) +
  circle(43, 39, 6, rust, '#ff9041') +
  jewel(43, 39)
const map =
  path('M4 15L23 7L41 14L58 7L61 49L42 57L23 50L4 57Z', light) +
  path('M23 9L41 16L42 55L23 48', '#df9d52', 'none') +
  path('M7 24L13 26L18 38L31 42L39 37L59 40', 'none', blue, 5) +
  path('M7 23L15 14L23 21L18 29M37 51L45 42L55 45L51 50', green, 'none') +
  line('M14 45L21 39M24 34L29 28M33 26L39 23', ink, 2.5) +
  line('M40 14L52 27M51 14L41 27', red, 4)
const gear =
  Array.from(
    { length: 8 },
    (_, i) => '<g transform="rotate(' + 45 * i + ' 32 32)">' + path('M25 16L27 4H37L39 16', honey) + '</g>',
  ).join('') +
  circle(32, 32, 22, honey) +
  circle(32, 32, 16, '#b47231') +
  circle(32, 32, 10, ink, light, 3)
const pot =
  path('M20 7H44L41 15L42 21Q61 24 49 44L39 57H25L15 44Q3 24 22 21L23 15Z', rust) +
  path('M20 23Q7 25 17 42L25 51L22 38L25 23', '#fa9954', 'none') +
  line('M20 15H43M13 30H51M16 42H48M24 55H40', honey, 4) +
  line('M14 34L20 39L26 34L32 39L38 34L44 39L50 34', ink, 3)
const wheat =
  line('M13 57L47 10', '#bb7024', 5) +
  Array.from(
    { length: 4 },
    (_, i) => leaf(19 + i * 7, 49 - i * 9, -6) + leaf(19 + i * 7, 49 - i * 9, 89),
  ).join('') +
  leaf(44, 18, 39)
const bread =
  path('M5 40Q6 15 37 12Q60 9 58 33Q56 49 22 53Q5 55 5 40', '#dc8032') +
  line('M16 23Q25 21 26 33M28 16Q36 17 38 28M40 15Q49 16 49 24', light, 5)
const lamp =
  path('M5 26L21 32Q59 24 57 40Q53 56 32 55L21 49Z', rust) +
  path('M12 32Q-2 15 21 4Q16 17 24 22Q26 32 12 32', honey) +
  circle(39, 39, 6, ink, honey)
const icons = {
  portrait,
  coin,
  bag,
  medal,
  scroll,
  map,
  gear,
  grain: wheat,
  water: path('M32 4Q67 45 42 56Q16 64 12 42Q10 31 32 4', blue) + line('M22 32Q16 42 25 48', light, 4),
  figs:
    leaf(33, 15, 62, green) +
    leaf(26, 20, -50, green) +
    circle(31, 25, 12, '#995180') +
    circle(17, 33, 11, '#683e70') +
    circle(45, 32, 11, '#813c6c') +
    path('M32 18 Q15 38 31 41 Q47 37 32 18Z', '#ed7e74', '#ffd68d', 3) +
    path('M5 35H59L51 56H13Z', '#c87a32') +
    line('M8 40H56M12 49H52M20 40L22 55M32 40V55M44 40L42 55', honey, 3),
  olives:
    leaf(33, 25, 69, green) +
    leaf(29, 24, -49, green) +
    circle(24, 37, 12, green) +
    circle(40, 45, 11, '#525036'),
  fish:
    path('M8 36Q16 9 45 28L58 15L56 50L45 39Q24 57 8 36', blue) +
    jewel(19, 32) +
    line('M30 24Q41 34 30 45', light),
  bread,
  clay:
    path('M5 47L15 23L38 9L58 33L54 49L28 56Z', rust) + path('M7 46L15 24L38 10L28 41', '#ec9461', 'none'),
  tablet:
    path('M12 10L53 6L56 52L14 58Z', rust) +
    line('M18 21L38 19M19 28L45 25M20 35L34 33', honey, 3) +
    circle(42, 42, 7, red),
  lamp,
  stew:
    path('M5 29H59Q56 56 32 56Q9 54 5 29', rust) +
    line('M18 24Q10 16 18 8M32 25Q24 16 32 7M46 25Q38 16 46 8', light, 4) +
    line('M8 37H56', honey, 4),
  vase: pot,
  feast: bag,
  Harvest: wheat,
  Cooking: bread,
  Pottery: pot,
  Oratory:
    path('M8 25H56L51 33H13Z M15 34H49V53H15Z M9 53H55V60H9Z', rust) +
    path('M22 34V52M32 34V52M42 34V52', 'none', honey, 5) +
    path('M16 21L10 13M32 18V5M48 21L55 13', 'none', honey, 5),
  basket: bag,
  sandals:
    path('M14 9H36L34 33L56 42V53H9L14 32Z', leather) +
    line('M16 14L33 22L15 31L32 37L20 49', honey, 4) +
    leaf(15, 37, -40),
  cloak: path('M24 9L39 11L58 53L31 58L7 48Z', '#863b88') + circle(31, 14, 7, honey),
}
Object.assign(icons, {
  Brawling: medal,
  Streetwise: map,
  Scribing: scroll,
  Weaving: icons.cloak,
  Medicine: icons.olives,
  herbs: icons.olives,
  flax: wheat,
  band: scroll,
  cloth: icons.cloak,
  sail: icons.cloak,
  tonic: icons.water,
  salve: pot,
  kit: bag,
  wraps: scroll,
  pads: icons.cloak,
})
export const icon = (k) =>
  '<svg viewBox="0 0 64 64" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
  icons[k] +
  '</svg>'

// Two-tone dies for the thumb strip. The lighter cut marks sit over the bronze face.
const dies = {
 quests:['M7 4H25Q29 4 28 10H23V25Q23 29 18 29H5Q1 29 3 23H7Z','M7 23H18Q16 28 20 28M23 10V7Q23 4 26 4M11 10H19M11 15H19M11 19H16'],
  eat: [
    'M4 17C4 7 15 3 23 7Q30 10 27 20L23 24H9Q4 22 4 17Z',
    'M6 15Q15 20 27 14M10 9L22 22M19 6L12 22M5 19Q16 24 26 18',
  ],
  equip: [
    'M6 13Q7 4 18 5Q26 6 26 17L23 20V27L17 25L16 18H10L9 25L5 21Z',
    'M4 15H27M7 11H24M13 10Q13 7 16 5M16 16L19 22L22 20M6 9Q9 1 23 3L28 7',
  ],
  use: [
    'M11 4H21L19 10Q27 14 21 21L16 29L11 21Q5 14 13 10Z',
    'M10 4H22M12 9H20M11 10Q2 6 9 17M21 10Q30 6 23 17M10 14H22M11 19H21M13 16L16 18L19 16',
  ],
  run: [
    'M5 22L16 13L24 15L27 22Q18 29 5 25ZM17 12L10 4Q22 4 24 12Z',
    'M5 22Q18 25 26 19M11 19L16 23M15 15L20 21M10 4L18 8M11 11L16 12M4 16H9',
  ],
  walk: [
    'M4 21Q8 20 17 12L17 5H24V22Q17 27 5 25Z',
    'M5 22L24 19M10 18L14 21M14 15L19 20M17 12L24 16M17 8L24 11M17 5H25',
  ],
  map: [
    'M4 7L12 4L20 7L28 4V25L20 28L12 25L4 28Z',
    'M12 5V25M20 7V27M5 21L10 16L15 17L20 12L26 14M7 10H10M23 21H26M24 9L26 11',
  ],
  bag: [
    'M5 11H27L28 26H4ZM10 10Q10 2 16 3Q22 3 22 10Z',
    'M5 12L10 18H22L27 12M9 22H23M13 17L16 14L19 17L16 20Z',
  ],
  skills: [
    'M11 6H21L20 15L16 21L12 15Z M12 27H20L16 22Z',
    'M16 22V26M11 23Q3 19 4 9M4 15L2 11M6 19L3 18M6 18L8 14M10 22L10 18M21 23Q29 19 28 9M28 15L30 11M26 19L29 18M26 18L24 14M22 22L22 18M14 10H18',
  ],
  music: [
    'M9 4C4 9 5 18 11 22H21C27 18 28 9 23 4L20 7C23 11 22 15 19 17H13C10 15 9 11 12 7ZM10 22H22V28H10Z',
    'M8 8H24M13 9V21M16 9V21M19 9V21M12 25H20',
  ],
  cog: [
    'M13 3H19L20 7L23 8L27 7L30 12L27 15V18L30 21L27 26L23 25L20 26L19 30H13L12 26L9 25L5 26L2 21L5 18V15L2 12L5 7L9 8L12 7Z',
    'M21 16.5A5 5 0 1 1 11 16.5A5 5 0 1 1 21 16.5Z',
  ],
  menu: ['M3 11L16 4L29 11ZM6 14H26V24H6Z', 'M4 12H28M10 14V24M16 14V24M22 14V24M5 24H27M3 27H29M15 9H17'],
}
export function die(key) {
  const [face, cut] = dies[key]
  return (
    '<svg viewBox="0 0 32 32" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65" aria-hidden="true"><path fill="#a54c21" stroke="#ffcb7b" d="' +
    face +
    '"/><path stroke="#ffe0a0" d="' +
    cut +
    '"/></svg>'
  )
}
Object.assign(icons, {
  head:
    path('M9 35Q7 9 32 9T55 35L48 55L41 52L42 34H22L23 52L15 55Z', honey) +
    line('M8 33Q32 24 56 33', rust, 5) +
    path('M13 15Q28 -4 51 10L49 16Q31 8 19 22Z', red),
  armour:
    path('M19 7L28 13H36L45 7L59 25L49 32L45 28L48 55H16L19 28L15 32L5 25Z', rust) +
    line('M22 14L22 49M42 14L42 49M17 38H47', honey, 4),
  legs:
    path('M11 13L26 9L29 53L14 57ZM37 9L53 13L50 57L35 53Z', honey) +
    line('M13 23L26 21M51 23L38 21M15 46L28 43M49 46L36 43', leather, 4),
  hands:
    path('M19 52L10 34Q6 20 18 27L16 16Q18 5 27 12Q34 5 39 13Q48 8 50 17L52 33L43 53Z', leather) +
    line('M16 39L48 44M18 47L43 51M25 14L27 27M38 14L37 26', honey, 4),
  weapon:
    path('M16 40L41 10L57 6L54 20L25 48Z', light) +
    line('M19 44L8 56', rust, 8) +
    line('M10 34L31 54', honey, 6) +
    line('M26 38L52 12', '#b28155', 3),
  shield:
    path('M10 9Q32 2 54 9V39Q52 50 32 59Q12 50 10 39Z', red, honey, 4) +
    line('M16 16L48 44M48 16L16 44', honey, 4) +
    circle(32, 29, 9, honey),
  ring: circle(32, 37, 19, 'none', honey, 8) + path('M19 8L42 8L47 18L32 29L15 18Z', red, honey, 3),
  cape: icons.cloak,
  feet: icons.sandals,
})
Object.assign(icons, {
  cingulum:
    path('M7 18H57V34H50V53H43V34H36V57H28V34H21V53H14V34H7Z', leather) +
    line('M9 22H55M9 30H55M17 37V48M32 36V52M47 37V48', honey, 3) +
    circle(32, 26, 8, honey) +
    jewel(32, 26),
  hasta:
    line('M10 56L43 21', rust, 7) + path('M30 26L38 11L59 4L53 24L38 33Z') + line('M33 31L56 7', honey, 3),
  pilum:
    line('M8 57L35 30', rust, 8) +
    line('M32 33L54 11', light, 4) +
    path('M45 11L60 4L54 20L52 13Z', light) +
    line('M27 27L38 38', honey, 5),
  sling:
    line('M9 54Q51 47 51 17Q33 3 8 51', honey, 4) +
    path('M31 10Q58 1 55 31L44 34L29 20Z', leather) +
    circle(43, 19, 7, light),
  glandes:
    path('M8 39Q8 12 35 12Q35 39 8 39Z M26 52Q27 26 55 25Q55 50 26 52Z', light) +
    line('M17 28L25 20M35 43L45 34', rust, 3),
  trident:
    line('M30 57L32 7M14 8L16 25L31 32L48 26L51 8', honey, 5) +
    path('M7 12L13 3L20 11Z M26 11L32 2L38 11Z M45 11L52 3L58 13Z', light),
  pugio:
    path('M16 37L30 20L53 11L44 35L27 47Z') +
    line('M20 43L9 55', rust, 9) +
    line('M11 31L33 53', honey, 6) +
    jewel(8, 56, 5),
  posca: path('M9 17H48L42 52H15Z', rust) + line('M48 24Q66 27 44 41M15 29H42', honey, 5),
  wine:
    path('M10 13H54Q54 32 36 38V49L46 55H18L28 49V38Q10 32 10 13Z', honey) +
    path('M15 18H49Q32 48 15 18Z', '#8f2841'),
  oil:
    path('M23 6H41L38 20Q62 32 34 57H30Q2 32 26 20Z', green) + line('M23 12H41M19 33H45M20 40H44', honey, 4),
})
// M1: the four new skills and the new goods.
const anvil =
  path('M8 22H46Q58 22 58 30H40L36 40H44V50H18V40H26L22 30H8Z', '#7d8a90') + line('M14 14L22 20M30 10V18M44 13L38 20', honey, 3)
Object.assign(icons, {
  Missile: icons.sling,
  Pietas: icons.lamp,
  Athletics: icons.sandals,
  Metalwork: anvil,
  libum: icons.bread,
  scrap: anvil,
  rivets: path('M14 20H50V30H14Z M22 30V48M42 30V48', '#b07832') + circle(22, 50, 4, honey) + circle(42, 50, 4, honey),
})
// M2-W4: gear tiers 0-3, the forge, imports and the ladder goods.
const ingot = (c, edge) =>
  path('M6 42L17 25H49L58 42Z', c) + path('M6 42H58V50H6Z', edge) + line('M20 29H46', light, 2)
const jar = (c) => path('M24 8H40V15Q52 22 48 40Q45 54 32 56Q19 54 16 40Q12 22 24 15Z', c) + line('M24 15H40', honey, 4)
const roll = (c, end) =>
  path('M10 22H48V44H10Z', c) + path('M48 22Q57 33 48 44Q40 33 48 22Z', end) + line('M18 28H40M18 38H40', ink, 1.5)
const robe = (c, trim) =>
  path('M19 7L28 13H36L45 7L59 25L49 32L45 28L48 55H16L19 28L15 32L5 25Z', c) + line('M17 50H47M22 14V48M42 14V48', trim, 3)
Object.assign(icons, {
  copper: ingot('#d0703f', '#8f3f22'),
  tin: ingot('#d6dbe0', '#8d949c'),
  ironbar: ingot('#7d8a96', '#46505a'),
  bloom: path('M10 40Q8 22 24 18Q36 10 48 20Q60 30 52 44Q40 54 24 50Q12 50 10 40Z', '#5f5a58') + circle(22, 34, 3, '#3b3634') + circle(40, 28, 4, '#3b3634') + circle(38, 42, 3, '#3b3634'),
  charcoal: [[18, 40], [32, 34], [46, 42], [26, 50], [40, 52]].map(([x, y]) => path('M' + (x - 8) + ' ' + y + 'L' + (x - 3) + ' ' + (y - 8) + 'L' + (x + 6) + ' ' + (y - 6) + 'L' + (x + 8) + ' ' + (y + 3) + 'L' + x + ' ' + (y + 7) + 'Z', '#2e2a2c')).join(''),
  bronzebar: ingot('#e2a447', '#a5652a'),
  fittings:
    path('M10 14H38V42H10Z M17 21H31V35H17Z', honey) + line('M24 28H50', rust, 4) + circle(48, 46, 5, honey) + circle(52, 18, 4, honey),
  madder: line('M20 8L24 56M32 8L30 56M44 8L38 56', '#a2392a', 6) + line('M16 14H48', honey, 4),
  myrtle: leaf(30, 52, -30, '#3f5a32') + leaf(34, 52, 20, '#3f5a32') + leaf(32, 40, -5, '#4f6d3c') + leaf(26, 46, -60, '#3f5a32') + circle(40, 20, 4, light) + circle(24, 26, 3, light),
  ash: [0, 1, 2].map((i) => path('M8 ' + (24 + i * 10) + 'H54V' + (32 + i * 10) + 'H8Z', i % 2 ? '#c9a77a' : '#b08a5e') + circle(54, 28 + i * 10, 4, '#e7cfa5')).join(''),
  wool: circle(24, 36, 12, '#efe6d2') + circle(38, 30, 13, '#f6eedc') + circle(42, 42, 10, '#e6dcc4'),
  honey: jar('#e0a42e'),
  cheese: path('M8 40L32 20L56 40V48H8Z', '#f1d98a') + circle(24, 42, 3, '#d9b95d') + circle(40, 40, 2, '#d9b95d'),
  garum: jar('#9a5a2c') + line('M22 34H42', honey, 3),
  redcloth: robe('#b43226', honey),
  felt: path('M10 26H54V44H10Z', '#8f7f6a') + line('M14 32H50M14 38H50', '#6f6150', 2),
  subarmalis: robe('#e9dcc0', '#b49a73') + line('M20 22H44M20 30H44M20 38H44M20 46H44', '#b49a73', 1.5),
  padded: robe('#b43226', '#e6c88f') + line('M20 22H44M20 30H44M20 38H44M20 46H44', '#7a2018', 1.5),
  antidote: path('M26 6H38V16Q50 24 48 40Q46 56 32 57Q18 56 16 40Q14 24 26 16Z', '#5b8a3b') + line('M22 36H42', honey, 3) + leaf(36, 14, 30, green),
  poultice: roll('#c99b5f', '#8d6232'),
  dressing: roll(light, '#e6c88f') + circle(30, 33, 5, honey),
  puls: path('M6 30H58Q55 54 32 54Q9 54 6 30Z', rust) + path('M10 30Q32 18 54 30Z', '#efd9a3') + line('M8 37H56', honey, 3),
  patina: path('M4 38Q32 56 60 38L56 34H8Z', '#c86a3a') + path('M14 30Q24 20 40 28L50 22L48 36L40 32Q26 40 14 30', blue) + jewel(22, 28),
  ration: bread + line('M14 30H50', '#a55a20', 2),
  savillum: path('M6 40Q32 24 58 40L54 48H10Z', '#e8b04a') + path('M14 38Q32 30 50 38', 'none', '#fff0bc', 3),
  case: bag + circle(46, 44, 6, green),
  antefix: path('M14 56V30Q14 8 32 8Q50 8 50 30V56Z', '#c4602f') + circle(32, 30, 9, honey) + line('M20 48H44', light, 3),
  amphora:
    path('M26 6H38V14Q52 20 48 36L34 60H30L16 36Q12 20 26 14Z', rust) +
    line('M26 12Q14 12 20 26M38 12Q50 12 44 26', rust, 4) +
    line('M22 30H42', honey, 3),
  lantern:
    path('M18 16H46V52H18Z', '#e9c37a') + line('M18 16V52M46 16V52M32 16V52M14 16H50M14 52H50', '#b07832', 3) +
    path('M32 26Q40 36 32 44Q24 36 32 26', '#ff9a2e') + line('M32 6V16', ink, 3),
  mould: path('M8 12H56V52H8Z', rust) + circle(32, 32, 13, '#9c4223', honey, 3) + path('M26 34Q32 22 38 34Q32 40 26 34', honey, ink, 1),
  coolus:
    path('M12 36Q12 10 32 10Q52 10 52 36Z', '#d8973f') +
    path('M8 36H56L52 42H12Z', '#a5652a') +
    path('M44 34L56 46L48 50L40 40Z', '#c27f35') +
    path('M14 36L20 54L28 50L24 36Z', '#c27f35') +
    circle(32, 9, 4, honey) +
    line('M18 26Q32 20 46 26', light, 2),
  gladius:
    path('M30 4L36 14L35 30L37 44L33 48L31 48L27 44L29 30L28 14Z', light) +
    line('M32 8V44', '#b1ccdb', 1.5) +
    path('M22 48H42V52H22Z', honey) +
    path('M28 52H36V58H28Z', rust) +
    circle(32, 60, 4, honey),
  scutum:
    path('M32 3Q54 3 54 32Q54 61 32 61Q10 61 10 32Q10 3 32 3Z', red, honey, 3) +
    line('M32 7V57', honey, 4) +
    circle(32, 32, 8, '#d8973f') +
    circle(32, 32, 3, light, ink, 1),
  mail:
    robe('#7d8a96', '#b8c6d0') +
    path('M10 22L26 12L32 20L38 12L54 22L48 28L32 24L16 28Z', '#a7b6c2') +
    line('M20 34H44M20 40H44M20 46H44', '#46505a', 1.5),
})
// M2-W4: two M1 goods that had no picture (Titus's provisions rows showed "undefined").
Object.assign(icons, {
  beans: [[20, 30], [34, 24], [44, 38], [28, 44], [40, 50]].map(([x, y]) => path('M' + (x - 7) + ' ' + y + 'Q' + x + ' ' + (y - 9) + ' ' + (x + 7) + ' ' + y + 'Q' + x + ' ' + (y + 9) + ' ' + (x - 7) + ' ' + y + 'Z', '#2b2233')).join(''),
  rattle: line('M30 58L32 34', '#844128', 5) + circle(32, 22, 13, '#c98a3c') + line('M22 22H42', honey, 3) + circle(32, 22, 4, ink, 'none'),
})
