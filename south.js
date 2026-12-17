// South of the Forum. All elevations are measured from the local street.
const sides = [-1, 1]
const halfPi = Math.PI / 2
const bronze = 0x54877a
const ochre = 0xe9a64b
const straw = 0xeac579

function gable({ box, brick, wine, trim, ivory }, x, y, z, w, d, rise, tile = brick) {
  const pitch = Math.atan2(rise, w / 2)
  const slope = Math.hypot(w / 2, rise)
  for (let i = 0; i < 9; i++) {
    box(x, y + rise * (i + .5) / 9, z, w * (9 - i) / 9, rise / 9, d - .8, trim)
  }
  for (const s of sides) {
    const cx = x + s * w / 4
    box(cx, y + rise / 2 + .18, z, slope + .2, .42, d, tile, -s * pitch)
    for (const end of sides)
      box(cx, y + rise / 2, z + end * d / 2, slope + .15, .5, .26, ivory, -s * pitch)
  }
  box(x, y + rise + .36, z, .54, .38, d + .4, wine)
}

function gate({ box, dark, wood, gold, trim }, x, y, z, w, h, panel = wood) {
  box(x, y + h / 2, z, w + .6, h, .42, trim)
  box(x, y + h + .18, z, w + 1, .36, .68, trim)
  box(x, y + h / 2, z + .23, w, h, .1, dark)
  for (const s of sides) {
    box(x + s * w / 4, y + h * .48, z + .3, w * .46, h * .96, .1, panel)
    for (const f of [.16, .8])
      box(x + s * w / 4, y + h * f, z + .38, w * .46, .14, .08, dark)
    box(x + s * .24, y + h * .43, z + .42, .17, .3, .14, gold)
  }
}

function jar({ cyl, rock, brick, dark, trim }, x, y, z, clay = brick) {
  cyl(x, y + .36, z, .22, .72, clay, 9, 2)
  cyl(x, y + .9, z, .44, .36, clay, 9, .46)
  cyl(x, y + 1.19, z, .19, .27, clay, 9)
  cyl(x, y + 1.34, z, .24, .09, trim, 9)
  cyl(x, y + 1.39, z, .16, .03, dark, 9)
  for (const s of sides) rock(x + s * .31, y + 1.05, z, .08, .22, .08, clay, s * .5)
}

// The cattle dealers' emblem, Diana's hind and the posting-house horses.
function beast({ box, rock, cyl, dark, gold }, x, y, z, coat, kind) {
  const horse = kind === 'horse'
  const bull = kind === 'bull'
  const h = horse ? 1.65 : 1.3
  rock(x, y + h, z, 1.35, bull ? .83 : .64, .56, coat)
  for (const s of sides) {
    for (const t of sides) {
      box(x + s * .81, y + h / 2, z + t * .32, .21, h, .21, coat, s * .07)
      box(x + s * .85, y + .1, z + t * .32, .25, .2, .24, dark)
    }
    if (bull) cyl(x + 1.5, y + h + .93, z + s * .43, .14, .8, gold, 7, .08, 0, 0, s * .84)
    else rock(x + 1.38, y + h + 1.38, z + s * .18, .1, .26, .09, coat, .32)
  }
  const head = y + h + (bull ? .45 : 1.03)
  rock(x + 1, (head + y + h) / 2, z, .44, bull ? .62 : .91, .39, coat, -.48)
  rock(x + 1.53, head, z, .56, .37, .34, coat, -.45)
  rock(x + 1.91, head - .2, z, .22, .22, .29, dark)
  rock(x - 1.31, y + h - .36, z, .14, .72, .14, dark, -.24)
  if (horse) box(x, y + h + .34, z, 1.1, .68, 1.16, 0x983728)
}

function market(k) {
  const { box, cyl, rock, stone, red, gold, dark, wood, trim, ivory, brick, leaf } = k
  box(0, .25, -1, 32, .5, 16, trim)
  box(0, 3.25, -4, 31, 5.5, 9, stone)
  gable(k, 0, 6, -4, 33, 11, 2)
  gate(k, 0, .5, .5, 3, 4)
  box(0, 1.1, -4, 31.2, 1.2, 9.2, red)
  for (let x = -14; x <= 14; x += 4) {
    box(x, 3.7, -8.55, 2.1, 1.8, .16, dark)
    for (const s of sides) box(x + s * .45, 3.7, -8.67, .18, 1.8, .12, wood)
    box(x, 2.78, -8.7, 2.5, .18, .55, stone)
  }
  for (const s of sides) {
    const x = s * 9.5
    box(x, 2.53, .56, 10, 4, .18, dark)
    for (const dx of [-5, 0, 5]) {
      cyl(x + dx, 2.5, 6, .2, 4, wood, 8)
      box(x + dx, 4.84, 3.2, .22, .25, 6.5, wood, 0, 0, .18)
    }
    const dye = s < 0 ? red : bronze
    for (let i = -5; i <= 5; i++) {
      const c = i % 2 ? dye : ivory
      box(x + i, 5, 3.3, 1, .15, 6.6, c, 0, 0, .18)
      box(x + i, 4.16, 6.51, 1, .55, .16, c)
    }
    box(x, 1.05, 5, 10, 1.1, 1.8, wood)
    box(x, 1.64, 5, 10.4, .16, 2, trim)
    for (let i = -3; i <= 3; i++) {
      if (s > 0) jar(k, x + i * 1.34, 1.72, 5, i % 2 ? brick : ochre)
      else {
        cyl(x + i * 1.34, 1.92, 5, .42, .4, straw, 9, 1.4)
        for (let j = -1; j <= 1; j++)
          rock(x + i * 1.34 + j * .26, 2.15, 5 + j * .15, .24, .24, .25, i % 2 ? leaf[0] : red)
      }
    }
  }
  box(0, .79, 5, 4.6, .58, 2.4, stone)
  box(0, 1.19, 5, 4.9, .22, 2.7, gold)
  beast(k, 0, 1.3, 5, bronze, 'bull')
}

function sanctuary(k, diana) {
  const { box, cyl, rock, ivory, trim, stone, shadow, red, wine, gold, brick } = k
  const w = diana ? 24 : 28
  const h = diana ? 13 : 11
  const paint = diana ? bronze : wine
  const front = 12
  box(0, 1.2, -1, w, 2.4, 30, shadow)
  box(0, 2.46, -1, w + .6, .28, 30.6, ivory)
  for (let i = 0; i < 8; i++)
    box(0, (8 - i) * .1625, 14.65 + i * .65, w - 6, (8 - i) * .325, .65, stone)
  box(0, (h + 2.6) / 2, -3, w - 7, h - 2.6, 19, stone)
  box(0, 3.3, -3, w - 6.8, 1.4, 19.2, paint)
  for (const x of diana ? [0] : [-6, 0, 6])
    gate(k, x, 2.6, 6.62, x ? 3 : 4, x ? 5 : 6, paint)

  function column(x, z) {
    cyl(x, 2.88, z, 1, .56, trim)
    cyl(x, (h + 2.4) / 2, z, .72, h - 3.8, ivory, 12, .82)
    cyl(x, h - .62, z, .69, .28, gold, 12, 1.3)
    box(x, h - .24, z, 1.92, .48, 1.92, stone)
  }
  for (const s of sides) {
    for (let i = 0; i < 3; i++)
      for (const end of sides) column(s * (i + .5) * (w - 4) / 5, end * 13 - 1)
    for (let i = 1; i < 7; i++) column(s * (w / 2 - 2), front - i * 26 / 7)
  }
  box(0, h + .38, -1, w, .76, 30, ivory)
  box(0, h + 1.32, -1, w, 1.12, 30, paint)
  box(0, h + 2.1, -1, w + 1, .44, 31, ivory)
  for (let i = -6; i <= 6; i++) {
    cyl(i * 1.8, h + 1.32, 14.06, .38, .16, gold, 10, 1, 0, 0, halfPi)
    if (i !== 6) box(i * 1.8 + .9, h + 1.32, 14.08, .28, 1, .21, ivory)
  }
  gable(k, 0, h + 2.32, -1, w + 2, 32, 3.8, diana ? bronze : brick)
  for (const s of sides) {
    box(s * (w / 2 - 1), h + 3, -1, .28, .34, 32, paint)
    const x = s * (w / 2 - 2)
    box(x, .92, 16, 2.4, 1.84, 2.4, trim)
    if (diana) beast(k, x, 1.84, 16, bronze, 'hind')
    else {
      cyl(x, 3.45, 16, .34, 3.22, wine, 8, 1.6)
      cyl(x, 5.4, 16, .55, .68, gold, 9, 1.9)
      for (let i = -1; i <= 1; i++)
        rock(x + i * .46, 6.05, 16, .36, .91, .39, i ? brick : gold, -i * .4)
    }
  }
  if (diana) {
    // Crescent relief above the central doors.
    for (let i = -7; i <= 7; i++) {
      const a = i * .23
      box(2 * Math.sin(a), h + 4.92 - 2 * Math.cos(a), 14.74,
        .52, .83 - Math.abs(i) * .1, .3, ivory, a)
    }
  } else {
    for (let i = -2; i <= 2; i++) {
      box(i * .82, h + 3.63, 14.72, .1, 2.25, .2, wine, -i * .34)
      for (const s of sides)
        for (let j = 0; j < 3; j++)
          rock(i * (1 + j * .13) + s * .19, h + 4 + j * .37 - Math.abs(i) * .21,
            14.9, .18, .38, .14, gold, -s * .6)
    }
  }
}

function portico(k) {
  const { box, dark, trim, wood, shadow, stone, ivory, brick, wine } = k
  box(0, .42, 0, 73, .84, 26, trim)
  box(0, 3.42, -2, 72, 5.16, 21, shadow)
  // Parallel barrel vaults with voussoirs framing the loading bays.
  for (let i = -4; i <= 4; i++) {
    const x = i * 8
    box(x, 3.41, 8.56, 6.6, 5.14, .15, dark)
    for (let j = -5; j <= 5; j++) {
      const a = j * Math.PI / 11
      const dx = Math.sin(a), dy = Math.cos(a)
      box(x + 3.64 * dx, 6 + 3.64 * dy, -.5, 1.16, .8, 25, i % 2 ? shadow : brick, -a)
      box(x + 3.6 * dx, 6 + 3.6 * dy, 12.32, 1.14, j ? .88 : 1.24, .7, j ? stone : ivory, -a)
      if (j >= 0) {
        const height = Math.sqrt(16 - (j * .68) ** 2)
        box(x, 6 + height / 2, -2, .68 + j * 1.36, height, 21, dark)
      }
    }
    box(x, 3.42, -12.58, 6.6, 5.16, .24, trim)
    for (const dx of [-1.6, 0, 1.6]) box(x + dx, 4.85, -12.74, .66, 1.6, .16, dark)
    box(x, 3.92, -12.84, 5.2, .26, .44, stone)
    if (i % 2) gate(k, x, .84, 8.7, 4.4, 4.4)
    else {
      box(x, 4.75, 11, 6.5, .36, .4, wood)
      for (let j = -2; j <= 2; j++) box(x + j * 1.23, 4.13, 11, 1.22, .98, .15, j % 2 ? wine : ivory)
      for (let j = -1; j <= 1; j++) {
        box(x + j * 1.6, 1.57, 11, 1.5, 1.46, 1.6, wood)
        box(x + j * 1.6, 1.57, 11.84, 1.94, .19, .12, trim, .76)
      }
    }
  }
  for (let i = -36; i <= 36; i += 8) {
    box(i, 3.42, -.5, 1.38, 5.16, 25, trim)
    box(i, 5.88, 12, 1.76, .44, 1.4, ivory)
    box(i, 1.3, 12, 1.7, .92, 1.55, stone)
  }
  for (const s of sides)
    for (let i = -10; i <= 10; i += 5)
      box(36.8 * s, 2.9, i, 1.2, 5.8, 1.5, stone, s * .17)
}

function warehouses(k) {
  const { box, cyl, stone, shadow, trim, brick, wine, dark, wood, gold } = k
  box(0, .65, -2, 44, 1.3, 26, shadow)
  box(0, 1.4, -2, 44.5, .2, 26.5, stone)
  for (const s of sides) {
    const x = s * 10.5
    box(x, 5.25, -5, 20.9, 7.5, 18, trim)
    gable(k, x, 9, -5, 21, 20, 2.9, wine)
    gate(k, x, 1.5, 4, 5, 5.3)
    for (let i = -3; i <= 3; i++) {
      box(x + i * 2.8, 7.99, 4, 1.4, 1, .2, dark)
      box(x + i * 2.8, 7.99, 4.14, .14, 1, .14, wood)
    }
    for (const dx of [-9, -4, 4, 9]) box(x + dx, 5.25, 4.2, .7, 7.5, .7, shadow)
    for (let j = 0; j < 4; j++)
      box(x, (4 - j) * .1875, 11.65 + j * .74, 6, (4 - j) * .375, .75, trim)
  }
  for (const s of sides) {
    for (let z = -13; z <= 3; z += 4) {
      box(s * 21, 5.2, z, .8, 7.4, .85, shadow)
      box(s * 21, 2, z, 1.3, 1, 1.25, stone)
    }
    for (let i = -2; i <= 2; i++) {
      const x = s * 10.5 + i * 4
      box(x, 5.25, -14, .72, 7.5, .9, shadow)
      box(x + 1.6, 7.5, -14, 1.4, 1.25, .22, dark)
      box(x + 1.6, 7.5, -14.14, .18, 1.25, .12, wood)
    }
  }
  for (let j = 0; j < 6; j++) {
    jar(k, -20 + j * 1.15, 1.5, 9, j % 2 ? brick : shadow)
    box(15 + j % 3 * 2, 2.3 + Math.floor(j / 3) * 1.6, 8, 1.95, 1.6, 2, wood)
    box(15 + j % 3 * 2, 2.3 + Math.floor(j / 3) * 1.6, 8, .25, 1.64, 2.1, dark)
  }
  // Timber derrick, braced boom, pulley and slung load.
  cyl(-3, 7, 9, .48, 11, wood, 9)
  box(.5, 11.6, 9, 10, .55, .58, wood)
  box(.8, 8.55, 9, 9.55, .4, .4, wood, .64)
  for (const y of [5.6, 11.1, 12.1]) cyl(-3, y, 9, .53, .26, dark)
  cyl(5, 11.35, 9, .54, .84, gold, 10, 1, 0, 0, halfPi)
  cyl(5, 8, 9, .08, 6.5, straw, 6)
  for (const s of sides) box(5 + s * .52, 4.15, 9, .14, 1.8, .14, straw, s * .68)
  box(5, 2.65, 9, 2.4, 1.8, 2, wood)
  for (const s of sides) box(5 + s * 1, 2.65, 9, .17, 1.94, 2.14, straw)
}

function stables(k) {
  const { box, cyl, trim, stone, wood, brick, dark, ivory, wine } = k
  box(-9, 4.5, -3, 12, 9, 13, stone)
  box(-9, 1, -3, 12.1, 2, 13.1, wine)
  gable(k, -9, 9, -3, 14, 15, 2)
  gate(k, -9, 0, 3.6, 3, 4)
  for (const x of [-13, -9, -5]) {
    box(x, 6.6, 3.56, 1.8, 2.2, .16, dark)
    for (const s of sides) box(x + s * .94, 6.6, 3.85, .8, 2.2, .16, bronze, 0, s * .78)
  }
  box(-9, 5.26, 4.5, 12, .36, 2.4, wood)
  for (let x = -15; x <= -3; x++) box(x, 5.96, 5.52, .13, 1.2, .13, wood)
  box(-9, 6.6, 5.52, 12.3, .16, .2, wood)
  for (const x of [-14.6, -3.4]) cyl(x, 2.6, 5.4, .23, 5.2, wood, 8)

  box(6, 2.85, -8.7, 18, 5.7, .6, trim)
  box(6, 5.35, -2, 19, .48, 15, brick, 0, 0, .13)
  for (let x = -3; x <= 15; x += 6) {
    box(x, 2.2, 4.6, .4, 4.4, .4, wood)
    box(x, .78, -2, .36, 1.56, 13, wood)
    box(x, 3.87, 4.6, 2.2, .24, .31, wood, x === 15 ? .7 : -.7)
  }
  for (const x of [0, 6, 12]) {
    beast(k, x, 0, 2.2, x === 6 ? ivory : wood, 'horse')
    box(x, .56, 5, 4.6, 1.12, 1.4, trim)
    box(x, 1.13, 5, 4.2, .06, 1, bronze)
  }
  cyl(-13, .28, 8, 1.1, .56, trim, 8)
  cyl(-13, 1.8, 8, .68, 2.5, ivory)
  for (const y of [1.1, 2.7]) cyl(-13, y, 8, .71, .22, wine)
}

function farm(k) {
  const { box, cyl, rock, stone, wood, shadow, dark, trim, leaf, brick } = k
  box(-7, 3, -4, 17, 6, 12, stone)
  gable(k, -7, 6, -4, 19, 14, 2.5)
  gate(k, -7, 0, 2, 3.3, 4)
  for (const x of [-13, -2]) {
    box(x, 3.6, 2, 2, 1.7, .16, dark)
    for (let j = -1; j <= 1; j++) box(x + j * .5, 3.6, 2.1, .15, 1.7, .1, wood)
  }
  cyl(6, 5, -5, 4.45, 10, trim, 16, .86)
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8
    for (const y of [7.6, 9])
      box(3.96 * Math.sin(a), y, -5 + 3.96 * Math.cos(a), .68, .76, .32, dark, 0, a)
  }
  cyl(6, 11.45, -5, 4.7, 3, brick, 16, .05)
  cyl(6, 13.1, -5, .35, .55, wood)
  // Beam press over a stack of woven olive mats.
  cyl(5, .45, 5, 2.25, .9, shadow)
  for (let j = 0; j < 6; j++) cyl(5, 1 + j * .22, 5, 1.45, .22, j % 2 ? straw : wood)
  for (const z of [4.3, 5.7]) box(1, 1.9, z, .52, 3.8, .52, wood)
  box(1, 3.12, 5, .65, .46, 2.4, dark)
  box(7, 2.53, 5, 13, .74, .83, wood, -.04)
  cyl(12, .83, 5, 1.32, 1.66, trim, 9)
  for (const x of [11.6, 12.4]) box(x, 1.79, 5, .16, 1.8, 1.24, dark)
  for (const x of [-15, -12, -9]) {
    cyl(x, .65, 6, 1, 1.3, wood, 10, 1.28)
    for (let i = -2; i <= 2; i++) rock(x + i * .37, 1.31, 6, .41, .42, .76, leaf[i + 2])
  }
  for (let i = 0; i < 4; i++) jar(k, i * 1.25, 0, 8)
}

export const lots = [
  { id: 'southmarket', name: 'River Cattle Market', job: 'I weigh oil beneath the bronze bull while the drovers argue over his price.', x: -117, z: 145, w: 36, d: 22, draw: market },
  { id: 'southceres', name: 'Temple of Ceres', job: 'I carry the first grain of every cargo up these steps before the millers take their share.', x: -120, z: 187, w: 34, d: 40, draw: k => sanctuary(k, false) },
  { id: 'southdiana', name: 'Temple of Diana on the Aventine', job: 'I polish the bronze hinds until I can see the moon twice in their flanks.', x: -110, z: 269, w: 30, d: 40, draw: k => sanctuary(k, true) },
  { id: 'southporticus', name: 'Porticus Aemilia', job: 'I know which vault holds the salt by the way my sandals crunch in the dark.', x: -266, z: 390, w: 108, d: 28, draw: portico },
  { id: 'southwarehouses', name: 'Southern Warehouses', job: 'I mark each Spanish jar with chalk before the crane swings another load over my head.', x: -348, z: 515, w: 48, d: 32, draw: warehouses },
  { id: 'southappia', name: 'Stables on the Appian Way', job: 'I can tell a rider bound for Capua by the spare shoes rattling in his bag.', x: 148, z: 410, w: 36, d: 24, draw: stables },
  { id: 'southfarms', name: 'Southern Olive Farm', job: 'I turn the press at dawn when the pigeons start cooing in the tower.', x: -70, z: 630, w: 36, d: 24, draw: farm },
]
