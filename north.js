// Separate footprints leave the racing ground, voting approaches and drill field open.
import { SCALE, settle } from './extent.js'
const sides = [-1, 1]
const vertical = Math.PI / 2

function banner({ box, cyl, wood, gold, wine }, x, y, z, h, cloth) {
  cyl(x, y + h / 2, z, .105, h, wood, 8)
  cyl(x, y + h, z, .24, .75, gold, 6, 0)
  box(x, y + h - .45, z, 2.2, .13, .16, gold)
  box(x, y + h - 1.65, z + .13, 1.8, 2.4, .08, cloth)
  box(x, y + h - 2.8, z + .13, 1.85, .24, .12, gold)
  cyl(x, y + h - 1.55, z + .2, .55, .08, gold, 8, 1, 0, 0, vertical)
  box(x, y + h - 1.55, z + .26, .51, .51, .08, wine, .785)
}

function door({ box, cyl, dark, wood, gold, trim }, x, y, z, w, h) {
  box(x, y + h / 2, z, w, h, .18, dark)
  box(x, y + h, z, w + .8, .34, .52, trim)
  for (const s of sides) {
    box(x + s * w / 2, y + h / 2, z, .24, h, .36, trim)
    const a = x + s * w * .235
    box(a, y + h * .46, z + .1, w * .43, h * .92, .1, wood)
    for (const f of [.18, .76]) box(a, y + h * f, z + .17, w * .42, .14, .09, dark)
    cyl(x + s * .28, y + h * .42, z + .25, .14, .15, gold, 8, 1, 0, 0, vertical)
  }
}

// A tile ridge running along Z.
function roof({ box, brick, wine }, x, y, z, w, d, rise) {
  const pitch = Math.atan2(rise, w / 2)
  for (const s of sides) {
    box(x + s * w / 4, y + rise / 2, z, Math.hypot(w / 2, rise), .36, d, brick, -s * pitch)
    box(x + s * w / 2, y, z, .32, .51, d, wine)
  }
  box(x, y + rise, z, .52, .52, d, wine, .785)
}

function stands(k, width, cloth) {
  const { box, cyl, wood, dark, trim, gold, wine, ivory, red } = k
  const end = width / 2 - 1
  for (let i = 0; i < 6; i++) {
    const z = 4.5 - i * 1.55
    const h = 1.2 + i * .82
    box(0, h, z, width - 1, .29, 1.57, trim)
    box(0, h - .42, z + .68, width - 1, .74, .16, wood)
    for (const s of sides) {
      box(s * width / 4, h + .34, z, width / 2 - 2, .42, .65, dark)
      box(s * end, h / 2, z, .36, h, .36, dark)
    }
    box(0, h - .44, z + 1.08, 2, .32, .75, trim)
  }
  for (let x = -end; x <= end; x += 4) {
    box(x, 5, -4, .28, 10, .28, wood)
    box(x, 4.35, 1, .24, 8.7, .24, dark)
    box(x, 9.3, -1.5, .19, .22, 5.8, wood, 0, 0, .25)
    cyl(x, 8.95, 1, .23, .55, gold, 6, 0)
    if (x < end) {
      const c = (x + end) % 8 ? ivory : cloth
      box(x + 2, 9.51, -1.5, 4, .15, 6.2, c, 0, 0, .25)
      box(x + 2, 8.39, 1.49, 4, .67, .12, c)
      box(x + 2, 4.55, -4, 4, .25, .25, dark)
      box(x + 2, 2, -4, 4, .26, .24, wood, .68)
    }
  }
  for (const s of sides) {
    banner(k, s * (end - 1), 1.3, 5, 5.6, red)
    box(s * width / 4, 1, 5.37, width / 2 - 2, 1.5, .1, wine)
    box(s * width / 4, .36, 5.45, width / 2 - 2, .13, .1, gold)
  }
}

function voting(k) {
  const { box, cyl, stone, wood, trim, dark, wine, gold, red, ivory } = k
  // The old wooden sheepfolds, with a narrow voting bridge for each tribe.
  for (let i = -3; i <= 3; i++) {
    const x = i * 4
    for (let j = -4; j <= 4; j++) box(x, .95, j * 5, .27, 1.9, .27, wood)
    for (const y of [.57, 1.38]) box(x, y, 0, .16, .21, 40, trim)
    box(x, 2, 20, .36, 4, .36, dark)
    cyl(x, 4.16, 20, .34, .55, gold, 6, .25)
    if (i === 3) break
    const a = x + 2
    box(a, .43, 17, 2.1, .86, 8, wood)
    for (let j = 0; j < 3; j++) box(a, .13 + j * .14, 22.25 - j * .51, 2.2, .26 + j * .28, .54, stone)
    for (const s of sides) {
      box(a + s, 1.18, 20.7, .16, 2.3, .16, dark)
      box(a + s, 1.58, 14, .16, 1.6, .16, dark)
      box(a + s, 2.28, 17.4, .18, .15, 7.1, trim)
    }
    box(a, 3.68, 20, 4, .45, .36, i % 2 ? wine : red)
    for (let j = 0; j < i + 4; j++) box(a + (j - (i + 3) / 2) * .31, 3.68, 20.2, .11, .32, .07, ivory)
    cyl(a, 1.44, 15, .49, 1.16, trim, 10, 1.24)
    cyl(a, 2.06, 15, .64, .12, dark)
    box(a, 2.14, 15, .67, .04, .13, gold)
    box(a, 1, -20, 4, 2, .22, wood)
  }
  for (const s of sides) banner(k, 12 * s, 0, -20, 7, red)
}

function muster(k) {
  const { box, cyl, rock, red, wine, ivory, trim, shadow, dark, wood, gold, brick } = k
  box(0, .44, 0, 25, .88, 15, wood)
  for (let i = 0; i < 3; i++) box(0, .15 * (i + 1), 9 - i * .6, 5, .3 * (i + 1), .65, trim)
  box(0, 2.6, -6, 18, 3.5, .25, shadow)
  for (const s of sides) {
    box(9 * s, 2.6, -.5, .24, 3.5, 11, trim)
    box(s * 5.85, 2.6, 5, 6.4, 3.5, .19, ivory)
    box(s * 2.66, 2.6, 5.16, .46, 3.5, .28, wine)
    for (let j = -3; j <= 3; j++)
      box(s * 4.75, 5.84, j * 1.8 - .5, 10.02, .24, 1.81, j % 3 ? trim : ivory, -s * .32)
    box(s * 9.42, 4, -.5, .23, .7, 12.6, red)
    banner(k, s * 10.8, .88, 6, 8, red)
    // Stacked oval shields and a rack of pila.
    for (let i = 0; i < 4; i++) {
      const x = s * (4 + i * 1.33)
      cyl(x, 3.03, 5.7, .065, 4.3, dark, 6)
      cyl(x, 5.49, 5.7, .16, .67, gold, 5, 0)
      rock(x, 1.99, 6.2, .75, 1.18, .24, gold)
      rock(x, 1.99, 6.26, .68, 1.1, .24, i % 2 ? wine : red)
      rock(x, 1.99, 6.5, .22, .22, .17, gold)
    }
    box(s * 6, 3.45, 5.64, 5.6, .22, .32, wood)
    for (const z of [-6, 5]) cyl(s * .18, 4.18, z, .14, 6.6, dark)
  }
  box(0, 7.44, -.5, .45, .35, 13, wine)
  box(0, 1.4, 6.42, 3.3, 1.06, 1.24, dark)
  box(0, 1.98, 6.42, 3.65, .18, 1.5, brick)
  for (let i = 0; i < 4; i++) cyl(-1 + i * .35, 2.22, 6.4, .15, 1, ivory, 8, 1, 0, 0, vertical)
  box(.89, 2.14, 6.42, .86, .14, .64, trim, 0, .32)
}

function quirinal(k) {
  const { box, cyl, rock, stone, ivory, trim, gold, wine, red, shadow, dark } = k
  box(0, 1.36, -3, 25, 2.72, 31, shadow)
  box(0, 2.78, -3, 25.6, .44, 31.6, stone)
  for (let i = 0; i < 10; i++) box(0, .15 * (i + 1), 18.5 - i * .64, 14, .3 * (i + 1), .68, stone)
  box(0, 8.2, -6, 17, 10.4, 19, stone)
  box(0, 4.1, -6, 17.2, 2.2, 19.2, wine)
  door(k, 0, 3, 3.64, 5, 8)
  for (const x of [-10, -6, -2, 2, 6, 10]) {
    for (const z of [-16, -11.5, -7, -2.5, 2, 6.5, 11]) {
      if (Math.abs(x) < 10 && z !== 11 && z !== -16) continue
      box(x, 3.24, z, 2.24, .48, 2.24, trim)
      cyl(x, 3.68, z, 1.06, .4, ivory)
      cyl(x, 8.18, z, .84, 8.62, ivory, 12, .79)
      cyl(x, 12.64, z, .74, .58, trim, 12, 1.38)
      box(x, 13.12, z, 2.1, .4, 2.1, ivory)
    }
  }
  box(0, 13.97, -2.5, 23, 1.32, 29.6, wine)
  box(0, 14.75, -2.5, 24, .36, 30, ivory)
  for (let i = 0; i < 10; i++) box(0, 15.08 + i * .36, -2.5, 22.8 - i * 2.28, .38, 29, red)
  roof(k, 0, 15, -2.5, 25, 31, 4)
  for (const s of sides) {
    for (let x = -10; x <= 10; x += 2) box(x, 14, -2.5 + s * 14.85, .6, .96, .22, gold)
    box(0, 16.64, -2.5 + s * 14.58, 2.22, 2.22, .26, gold, .785)
    cyl(0, 16.64, -2.5 + s * 14.78, .87, .26, dark, 10, 1, 0, 0, vertical)
    for (const t of sides) {
      box(t * 4, 16.25, -2.5 + s * 14.65, 4.4, .42, .24, gold, -t * .23)
      cyl(t * 11, 16.15, -2.5 + s * 14, .62, 1.42, trim, 8, .5)
      rock(t * 11, 17, -2.5 + s * 14, .53, .7, .53, gold)
    }
    const a = s * 9
    box(a, 1.56, 15, 3.6, 3.12, 5, trim)
    box(a, 3.22, 15, 3.9, .35, 5.25, ivory)
    cyl(a, 4.1, 16, .54, 1.4, dark, 8, 1.3)
    cyl(a, 5, 16, .72, .55, gold, 10, 1.74)
    for (const t of [-1, 0, 1]) rock(a + t * .44, 5.48, 16, .42, .92 - Math.abs(t) * .4, .47, t ? red : gold, t * .31)
  }
}

function fullery(k) {
  const { box, cyl, rock, trim, brick, ivory, stone, red, wine, wood, dark, shadow } = k
  const blue = 0x40666b
  box(0, 4.4, -2, 22, 8.8, 12, stone)
  box(0, 1.1, -2, 22.3, 2.2, 12.2, brick)
  for (let i = 0; i < 6; i++) box(0, 8.95 + i * .31, -2, 21 - i * 3.7, .32, 12, trim)
  roof(k, 0, 8.8, -2, 23, 13, 1.95)
  for (const z of [-8, 4]) {
    for (let i = -2; i <= 2; i++) {
      const x = i * 4.4
      box(x, 6.4, z, 2.1, 2.46, .32, dark)
      box(x, 5.18, z, 2.52, .24, .68, trim)
      for (const s of sides) box(x + s * 1.54, 6.4, z, .91, 2.39, .33, wood)
    }
  }
  door(k, 0, 0, 4.1, 2.7, 3.55)
  for (const s of sides) {
    box(6.6 * s, 1.91, 4.15, 7.4, 3.82, .19, dark)
    box(6.6 * s, 4.28, 5.87, 8.56, .26, 4.5, wine, 0, 0, .17)
    for (const x of [2.6, 10.5]) box(x * s, 2, 7.8, .24, 4, .24, wood)
    for (let i = 0; i < 3; i++) {
      const x = s * (4 + i * 2.49)
      cyl(x, .63, 6.66, 1, 1.26, shadow, 10, 1.11)
      cyl(x, 1.28, 6.66, .94, .06, s < 0 ? blue : wine)
      for (const t of sides) rock(x + t * .35, 1.4, 6.8, .48, .25, .43, i === 1 ? red : ivory)
    }
    box(10.5 * s, 5.5, 7.8, .19, 4, .19, wood)
    for (const z of [-6, -2, 2]) box(11 * s, 6.5, z, .24, 2, 1.4, dark)
  }
  box(0, 7.28, 7.8, 21, .1, .1, dark)
  for (let i = -4; i <= 4; i++) {
    const h = i % 2 ? 2.4 : 1.84
    box(i * 2.3, 7.28 - h / 2, 7.8, 1.96, h, .14, i % 3 ? ivory : blue)
    box(i * 2.3, 7.53 - h, 7.8, 1.98, .19, .17, i % 3 ? wine : trim)
  }
}

function olive(k, x, z, h) {
  const { cyl, rock, wood, leaf } = k
  if (k.grow) return k.grow(x > 0 ? 'oliveB' : 'oliveA', x, 0, z, { s: (h + 4) / 5.4, yaw: x })
  cyl(x, h / 2, z, .57, h, wood, 7, .52)
  for (const s of sides) {
    cyl(x + s * .82, h - .3, z, .23, 2.66, wood, 6, .63, -s * .91)
    rock(x + s * 1.62, h + .84, z, 2.38, 1.72, 2.44, leaf[s + 2], s * .25)
  }
  rock(x, h + 2.05, z, 2.73, 1.94, 2.56, leaf[0])
}

function press(k) {
  const { box, cyl, rock, dark, wood, trim, brick, wine, gold, stone, leaf } = k
  for (const x of [-8, 0, 8]) olive(k, x, -5, x ? 3.7 : 5)
  for (const s of sides) {
    box(5 * s, 2.62, 2, .68, 5.24, .78, dark)
    box(5 * s, 2.62, 6, .68, 5.24, .78, dark)
    box(5 * s, 5, 4, .85, .54, 5.77, wood)
    for (const z of [1, 3.5, 6]) {
      cyl(8 * s, 1, z, .74, 1.53, brick, 9, 1.28)
      cyl(8 * s, 1.98, z, .95, .46, brick, 9, .49)
      cyl(8 * s, 2.23, z, .53, .17, wine)
      cyl(8 * s, 2.35, z, .45, .14, trim)
    }
  }
  roof(k, 0, 5.25, 4, 13, 7, 1.7)
  box(0, 4.96, 4, 11, .51, .86, dark)
  cyl(-2, .49, 4, 2, .98, stone)
  for (let i = 0; i < 5; i++) cyl(-2, 1.11 + i * .24, 4, 1.39, .23, i % 2 ? wood : trim)
  box(-.45, 2.53, 4, 9.7, .8, 1, wood, .075)
  cyl(3.8, 1, 4, .55, 1.32, dark, 10, 1, vertical)
  for (const x of [3.35, 4.25]) {
    box(x, 1.95, 4, .14, 2.21, .15, trim)
    box(x, .5, 4, .31, 1, .39, wood)
  }
  box(4.56, 1, 4, .19, .21, 4.1, wood, 0, 0, .32)
  box(-2, .86, 6.24, .51, .21, 1.51, trim)
  cyl(-2, .4, 7.46, .78, .8, brick, 10, 1.23)
  cyl(-2, .8, 7.46, .84, .06, gold)
  for (const x of [1, 2.74]) {
    cyl(x, .5, 7, .66, 1, trim, 9, 1.24)
    rock(x, 1, 7, .8, .38, .8, leaf[3])
  }
}

function targets({ box, cyl, trim, red, wood, dark, ivory }) {
  for (let i = -2; i <= 2; i++) {
    const x = i * 4
    box(x, 1.6, 0, .34, 3.2, .34, wood)
    box(x, 1.28, -.83, .23, 3, .28, dark, 0, 0, .56)
    for (const [j, c] of [trim, red, ivory, red].entries())
      cyl(x, 2.34, .35 + j * .1, 1.26 - j * .34, j ? .12 : .48, c, 12, 1, 0, 0, vertical)
    box(x + .11 * i, 2.46, 1.4, .07, .07, 1.67, wood, 0, .14 * i, .16)
  }
}

function turningPosts({ box, cyl, rock, trim, wine, gold, stone }) {
  box(0, .42, 0, 10, .84, 4, trim)
  box(0, .96, 0, 9.6, .26, 3.8, stone)
  for (const x of [-3, 0, 3]) {
    cyl(x, 3.49, 0, 1.33, 4.8, wine, 10, .15)
    cyl(x, 1.76, 0, 1.24, .37, gold, 10, .94)
    rock(x, 6.08, 0, .42, .42, .42, gold)
  }
}

function lot(id, name, job, x, z, w, d, draw) {
  return { id: 'north' + id, name, job, x, z, w, d, draw }
}

export const lots = [
  lot('circus', 'Circus Flaminius', 'I can feel the boards kick under my sandals when the horses round the posts.',
    -270, -40, 36, 14, k => stands(k, 34, k.red)),
  lot('benches', 'Riverward Benches', 'I save the shaded bench for the oarsmen who haul our timber up the Tiber.',
    -312, -64, 28, 14, k => stands(k, 26, k.leaf[1])),
  lot('turn', 'Turning Posts', 'I gild the knobs each winter and spend the games watching for a flying wheel.',
    -226, -24, 12, 6, turningPosts),
  lot('vote', 'Voting Enclosure', 'I tally the tribes by lamplight while the last wax tablets rattle into the baskets.',
    -192, -201, 42, 96, voting),
  lot('muster', 'Field Muster', 'I read the rolls twice today and still the old soldiers of Gaul stood silent.',
    -336, -329, 28, 20, muster),
  lot('targets', 'Javelin Range', 'I pull the bent irons out of the straw before the next rank throws.',
    -374, -341, 22, 6, targets),
  lot('quirinal', SCALE > 1 ? 'Temple of Flora' : 'Quirinal Temple of Quirinus', // (there Quirinus has his own, beside it)
    'I carry the first coals up these steps while the roofs below are white with frost.',
    160, -475, 28, 40, quirinal),
  lot('viminal', 'Viminal Fullery', 'I tread wool till my ankles ache and hang the senators’ stripes high above the vats.',
    205, -245, 26, 20, fullery),
  lot('orchards', 'Northern Orchards', 'I keep the last bitter oil of winter for the lamps along the Flaminian Way.',
    -75, -610, 26, 20, press),
].map(settle) // (a trial of a bigger city: extent.js)
