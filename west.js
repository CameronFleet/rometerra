// Transtiberim and the roads beyond the river. Local fronts face south.
import { settle } from './extent.js'
const sides = [-1, 1]
const blue = 0x347378
const clay = 0xe28a50
const straw = 0xe3b357
const water = 0x70baba
const slate = 0x66504a

// A shallow tiled pitch with exposed purlins and a line of ridge caps.
function roof({ box, cyl, prism, brick, wine, wood }, x, y, z, w, d, tile = brick) {
  const pitch = Math.atan(0.36)
  for (const s of sides) {
    box(x, y + d * .09, z + s * d / 4, w, .3, d * .54, tile, 0, 0, s * pitch)
    box(x, y - .12, z + s * (d / 2 - .12), w, .26, .28, wine)
    for (let i = 1; i <= 3; i++)
      box(x, y + d * .045 * i - .26, z + s * d * (4 - i) / 8, w - .25, .34, .34, wood)
  }
  // Close the gables behind the beams and pick out the raised tile seams.
  for (const s of sides) {
    prism(x + s * (w / 2 - .66), y, z, d, d * .18, .24, wood, Math.PI / 2)
    const bays = Math.floor(w / 1.35)
    for (let i = 0; i <= bays; i++)
      box(x - w / 2 + .25 + i * (w - .5) / bays, y + d * .09 + .17, z + s * d / 4,
        .1, .09, d * .52, tile === straw ? wood : clay, 0, 0, s * pitch)
  }
  cyl(x, y + d * .18, z, .24, w + .1, wine, 8, 1, Math.PI / 2)
}

function door({ box, cyl, dark, wood, gold, trim }, x, y, z, h = 3.3) {
  box(x, y + h / 2, z, 2.5, h, .18, dark)
  for (const s of sides) {
    box(x + s * 1.34, y + h / 2, z, .26, h, .4, trim)
    box(x + s * .56, y + h * .48, z + .1, 1.06, h * .94, .12, wood)
    for (const f of [.17, .8]) box(x + s * .56, y + f * h, z + .18, 1.08, .12, .08, dark)
    cyl(x + s * .26, y + 1.36, z + .23, .11, .1, gold, 8, 1, 0, 0, Math.PI / 2)
  }
  box(x, y + h, z, 3.25, .35, .5, trim)
}

function column({ cyl, box, ivory, trim }, x, y, z, h, paint = ivory) {
  box(x, y + .15, z, 1.12, .3, 1.12, trim)
  cyl(x, y + .4, z, .53, .2, ivory, 12, .8)
  cyl(x, y + h / 2, z, .4, h - .9, paint, 12, .8)
  cyl(x, y + h - .39, z, .33, .36, trim, 12, 1.6)
  box(x, y + h - .11, z, 1.08, .24, 1.08, ivory)
}

function jar({ cyl, rock, brick, dark }, x, y, z, paint = clay) {
  cyl(x, y + .42, z, .2, .84, paint, 9, 2.2)
  cyl(x, y + .98, z, .44, .28, paint, 9, .43)
  cyl(x, y + 1.24, z, .18, .3, brick, 9)
  cyl(x, y + 1.4, z, .24, .12, paint, 9)
  cyl(x, y + 1.47, z, .16, .03, dark, 9)
  for (const s of sides) rock(x + s * .32, y + 1.1, z, .085, .3, .09, brick, s * .55)
}

function cypress({ rock, cyl, wood, leaf, grow }, x, y, z, h) {
  if (grow) return grow('cypressB', x, y, z, { s: h / 7.6, yaw: x + z })
  cyl(x, y + h * .2, z, .23, h * .4, wood, 7)
  rock(x, y + h * .51, z, h * .14, h * .34, h * .14, leaf[3])
  rock(x, y + h * .73, z, h * .1, h * .29, h * .1, leaf[1])
}

function lookout(k) {
  const { box, cyl, rock, trim, stone, shadow, dark, wood, wine, red, gold } = k
  // Cut tufa bastion on a spur of exposed rock.
  box(0, 2, 0, 23, 4, 16, shadow)
  for (let i = 0; i < 9; i++) {
    rock((i - 4) * 2.7, 1.2, -8, 2.1, 2.7 + i % 3, 2.2, i % 2 ? trim : shadow)
    box((i - 4) * 2.6, 2, 8, 2.52, 4, .5, trim)
  }
  box(0, 4, 0, 24, .48, 17, stone)
  for (const s of sides) {
    for (let i = -3; i <= 3; i++) box(s * 11.4, 4.9, i * 2.5, .9, 1.6, 1.4, trim)
    for (let i = 0; i < 3; i++) box(s * (5.5 + i * 2.5), 4.9, 8, 1.4, 1.6, .9, trim)
  }
  for (let i = 0; i < 12; i++) box(0, (12 - i) * .177, 8.3 + i * .47, 6, (12 - i) * .354, .5, stone)
  box(0, 8.7, -1, 10, 9, 10, trim)
  door(k, 0, 4.24, 4)
  for (const s of sides) {
    for (let i = -1; i <= 1; i++) {
      box(i * 3, 11, -1 + s * 5, .47, 1.9, .12, dark)
      box(s * 5, 11, -1 + i * 3, .12, 1.9, .47, dark)
    }
    for (let i = -2; i <= 2; i++) {
      box(i * 2.3, 12.9, -1, .42, .54, 13, wood)
      box(s * 5.7, 15.35, -1 + i * 2.8, .32, 4, .32, wood)
    }
    box(0, 14, -1 + s * 6, 12.6, 1.3, .34, wine)
    box(s * 6, 14, -1, .34, 1.3, 12, wine)
  }
  box(0, 13.36, -1, 13, .4, 13, dark)
  roof(k, 0, 17.3, -1, 14, 14)
  cyl(0, 21, -1, .13, 5.3, wood)
  cyl(0, 23.7, -1, .27, .56, gold, 8, .08)
  for (let i = 0; i < 6; i++) box(.42 + i * .8, 22.3 - i * .09, -1 + .22 * Math.sin(i), .84, 1.95, .12, i === 0 ? gold : red, -.11, -.24 * Math.cos(i))
}

function dyeWorks(k) {
  const { box, cyl, stone, wood, dark, wine, gold, ivory, red } = k
  box(0, 4.2, -3, 23, 8.4, 9, stone)
  box(0, 1, -3, 23.2, 2, 9.2, blue)
  door(k, 0, 0, 1.63)
  roof(k, 0, 8.4, -3, 25, 11)
  box(0, 4.65, 3.6, 24, .35, 5, wood)
  box(0, 5.9, 6, 24, .16, .2, dark)
  for (let i = -5; i <= 5; i++) {
    const x = i * 2.15
    box(x, 2.32, 5.65, .23, 4.65, .23, wood)
    box(x, 5.3, 6, .15, 1.3, .17, wood)
    if (i % 2) box(x, 6.56, 1.55, 1.45, 2.45, .15, dark)
    if (i === 0) continue
    const paint = [wine, blue, gold, red, ivory][(i + 5) % 5]
    const length = 2.5 + .48 * (i % 3)
    box(x, 5.95 - length / 2, 6.22, 1.74, length, .11, paint)
    box(x, 6.2 - length, 6.29, 1.74, .13, .05, paint === ivory ? wine : ivory)
    cyl(x, .68, 7.45, .78, 1.36, wood, 10, 1.15)
    for (const y of [.32, 1.22]) cyl(x, y, 7.45, .84 + y * .08, .1, dark, 10)
    cyl(x, 1.37, 7.45, .78, .04, paint)
  }
}

function pottery(k) {
  const { box, cyl, brick, wood, dark, trim, stone, shadow } = k
  box(-4, 2.8, -2, 11, 5.6, 9, trim)
  roof(k, -4, 5.6, -2, 12.5, 11)
  door(k, -6.5, 0, 2.5)
  for (const x of [-3.8, 1]) box(x, 2, 3.25, .18, 4, .2, dark)
  for (let i = 0; i < 2; i++) {
    box(-1.4, .55 + i * 1.7, 3.25, 5.2, .22, 1.15, wood)
    for (let j = 0; j < 4; j++) jar(k, -3.2 + j * 1.2, .66 + i * 1.7, 3.25, j % 2 ? stone : clay)
  }
  cyl(6, 1.8, -2, 4, 3.6, brick, 16)
  for (let i = 1; i <= 5; i++) cyl(6, i * .68, -2, 4.05, .12, shadow, 16)
  cyl(6, 5, -2, 4, 2.8, clay, 16, .29)
  cyl(6, 7.1, -2, 1.2, 1.5, brick)
  cyl(6, 7.87, -2, .9, .06, dark)
  box(6, 1, 2, 2.4, 2, .18, dark)
  for (let i = 0; i <= 8; i++) {
    const a = i * Math.PI / 8
    box(6 + 1.42 * Math.cos(a), 1.7 + 1.42 * Math.sin(a), 2.04, .6, .52, .55, trim, a)
  }
  for (let i = 0; i < 7; i++) cyl(4 + i * .64, .3, 4.25, .3, 3.4, wood, 7, 1, 0, 0, Math.PI / 2)
}

function villa(k) {
  const { box, cyl, stone, red, wine, ivory, trim, dark, gold } = k
  box(0, .75, 0, 40, 1.5, 21, trim)
  box(0, 1.54, 0, 40.4, .2, 21.4, ivory)
  for (let i = 0; i < 5; i++) box(0, .16 * (5 - i), 11 + i * .6, 11 + i, .32 * (5 - i), .65, stone)
  box(0, 5.54, -2, 38, 7.8, 15, stone)
  box(0, 2.7, -2, 38.2, 2.14, 15.2, wine)
  roof(k, 0, 9.44, -2, 40, 17)
  door(k, 0, 1.64, 5.64, 4.6)
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const x = s * (4.5 + i * 4)
      box(x, 5.55, 5.55, 3.2, 5.2, .16, red)
      box(x, 5.6, 5.65, 2.68, 4.65, .1, wine)
      box(x, 5.6, 5.74, 1.2, 1.2, .1, gold, Math.PI / 4)
      box(x, 5.6, 5.8, .94, .94, .06, blue, Math.PI / 4)
      box(s * 19, 6, -7 + i * 3.4, .16, 2.6, 1.7, dark)
      box(s * 19, 4.7, -7 + i * 3.4, .6, .24, 2, ivory)
    }
    // Raised dining rooms at the ends of the garden gallery.
    box(s * 14, 11.6, -2, 9, 6, 13, stone)
    for (let i = -1; i <= 1; i++) {
      box(s * 14 + i * 2.5, 13.17, 4.53, 1.6, 1.84, .15, dark)
      box(s * 14 + i * 2.5, 13.17, 4.65, .17, 1.84, .12, trim)
    }
    roof(k, s * 14, 14.6, -2, 10.5, 15)
    for (let i = 0; i < 5; i++) column(k, s * (2.8 + i * 4), 1.64, 9.3, 6.4)
    jar(k, s * 7, 1.64, 10, wine)
  }
  box(0, 8.44, 9.3, 40, .8, 1.32, red)
  for (let i = -15; i <= 15; i++) box(i * 1.27, 8.43, 10, .4, .4, .12, gold, Math.PI / 4)
  box(0, 9.21, 7.85, 40, .36, 5.7, k.brick, 0, 0, .19)
  box(0, 8.7, 10.55, 40, .32, .35, ivory)
}

function fountain(k) {
  const { box, cyl, rock, leaf, ivory, trim, gold, stone } = k
  box(0, .22, 0, 24, .44, 14, trim)
  box(0, .45, 0, 23.6, .12, 13.6, stone)
  for (const s of sides) {
    box(0, .93, s * 4.5, 15, .84, .54, ivory)
    box(s * 7.25, .93, 0, .54, .84, 9, ivory)
    for (const t of sides) {
      cypress(k, s * 10, .51, t * 4.8, 9)
      if (k.grow) for (const u of [2.75, 7.15]) k.grow('hedge', s * u, .5, t * 5.9, { sx: 1.1, sy: .6, sz: .95 })
      else for (let i = 0; i < 8; i++) rock(s * (1.1 + i * 1.1), 1, t * 5.9, .85, .91, .83, leaf[i % 3])
    }
  }
  box(0, 1, 0, 14, .27, 8.5, water)
  cyl(0, 2, 0, .94, 1.9, ivory, 12, .56)
  cyl(0, 3.25, 0, .64, .8, trim, 16, 3.4)
  cyl(0, 3.68, 0, 2.24, .18, ivory, 16)
  cyl(0, 3.78, 0, 2.1, .06, water, 16)
  rock(0, 4.32, 0, .5, .89, .5, gold)
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4
    box(2.27 * Math.sin(a), 2.45, 2.27 * Math.cos(a), .25, 2.68, .1, water, 0, a, -.12)
  }
}

function tomb(k) {
  const { box, cyl, stone, ivory, shadow, trim, dark, gold, leaf } = k
  box(0, 1.4, 0, 16, 2.8, 16, shadow)
  box(0, 2.85, 0, 16.4, .42, 16.4, trim)
  cyl(0, 6, 0, 7.6, 6, stone, 24)
  for (const y of [3.4, 8.2, 9]) cyl(0, y, 0, 7.92, .42, ivory, 24)
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12
    box(7.6 * Math.sin(a), 7.68, 7.6 * Math.cos(a), .6, .6, .22, trim, Math.PI / 4, a)
  }
  cyl(0, 10.35, 0, 7.45, 2.3, k.grow ? 0x94aa62 : leaf[1], 24, .41)
  cypress(k, 0, 11.5, 0, 7.5)
  box(0, 5.5, 7.6, 5, 2.6, .36, trim)
  box(0, 5.5, 7.82, 4.5, 2.1, .12, dark)
  for (const x of [-1.2, 0, 1.2]) {
    cyl(x, 5.8, 7.98, .39, .36, ivory, 9, 1, 0, 0, Math.PI / 2)
    cyl(x, 5.1, 7.98, .56, .6, stone, 8, .42)
  }
  box(0, 1.28, 8, 2.3, 2.56, .28, dark)
  for (const s of sides) {
    cyl(s * 2, .75, 8.65, .52, 1.5, trim)
    cyl(s * 2, 1.65, 8.65, .36, .3, gold, 10, 2)
  }
}

function shrine(k) {
  const { box, cyl, rock, dark, stone, wine, ivory, trim, gold } = k
  box(0, 1, 0, 9, 2, 7, trim)
  box(0, 2, 0, 9.4, .4, 7.4, ivory)
  box(0, 4.8, -1, 8, 5.2, 4, stone)
  box(0, 4.8, 1, 5, 4.8, .2, wine)
  for (const s of sides) {
    column(k, s * 3.6, 2.2, 2.8, 5.2)
    cyl(s * 1.22, 2.68, 1.94, .89, .96, dark)
    cyl(s * 1.22, 4, 1.94, .76, 1.7, ivory, 9, .69)
    rock(s * 1.22, 4.94, 1.94, .87, .64, .5, ivory)
    rock(s * 1.22, 5.83, 1.94, .51, .68, .54, stone)
    box(s * 1.22, 4.74, 2.41, .32, 1.37, .16, trim, s * .84)
    box(s * 2.4, 8.85, 0, 5.35, .34, 8, k.brick, -s * .37)
  }
  box(0, 7.55, 0, 9.5, .48, 7.6, ivory)
  for (let i = 0; i < 6; i++) box(0, 7.93 + i * .28, 0, 8.6 - i * 1.45, .29, 7.35, wine)
  cyl(0, 8.46, 3.74, .54, .18, gold, 12, 1, 0, 0, Math.PI / 2)
  jar(k, 0, 0, 4.16)
}

function fold(k) {
  const { box, cyl, rock, wood, dark, ivory, trim } = k
  // Reed shelter, hurdles and a flock gathered against the winter wind.
  box(0, 2.45, -8, 24, 4.9, .46, trim)
  for (const s of sides) box(s * 11.8, 2.45, -4, .42, 4.9, 8, trim)
  roof(k, 0, 5, -4, 26, 10, straw)
  box(0, 4.78, 0, 24, .46, .48, dark)
  for (let i = -3; i <= 3; i++) {
    cyl(i * 3.85, 2.5, 0, .19, 5, wood, 7)
    cyl(i * 3.85, 1, 9, .15, 2, wood, 7)
  }
  for (const s of sides) {
    for (let i = 1; i < 4; i++) cyl(s * 11.55, 1, i * 2.25, .15, 2, wood, 7)
    for (let i = 1; i <= 4; i++) {
      box(s * 11.55, i * .39, 4.5, .12, .14, 9, wood)
      box(0, i * .39, 9, 23.2, .14, .12, wood)
    }
  }
  for (let i = 0; i < 10; i++) {
    const x = i % 5 * 4 - 8 + Math.sin(i), z = i < 5 ? 2 : 5.8
    const s = i % 3 ? 1 : -1
    rock(x, .96, z, 1.14, .72, .65, i % 4 ? ivory : trim)
    rock(x + s * .98, 1.3, z, .45, .47, .38, dark)
    for (const a of sides) {
      rock(x + s * .93, 1.56, z + a * .37, .14, .14, .26, dark)
      for (const b of sides) box(x + a * .56, .34, z + b * .32, .15, .68, .15, dark)
    }
  }
  for (let i = -2; i <= 2; i++) rock(i * 3, 1, -5, 2, 2, 2, straw)
}

function press(k) {
  const { box, cyl, rock, wood, dark, stone, trim, leaf } = k
  box(-6, 3.45, -2, 12, 6.9, 11, stone)
  roof(k, -6, 6.9, -2, 14, 13)
  door(k, -6, 0, 3.5)
  roof(k, 6.5, 5.6, -2, 13, 12)
  for (const x of [1, 12]) for (const z of [-7, 3]) box(x, 2.8, z, .46, 5.6, .46, wood)
  cyl(5, .5, 1, 2.12, 1, trim)
  for (let i = 0; i < 6; i++) cyl(5, 1.12 + i * .24, 1, 1.33, .21, i % 2 ? wood : straw)
  for (const z of [.25, 1.75]) box(2.2, 2.6, z, .7, 5.2, .7, dark)
  box(6.5, 2.95, 1, 10, .8, .8, wood, .06)
  cyl(10.6, .8, 1, 1.2, 1.6, k.shadow)
  for (const s of sides) cyl(10.6 + s * .3, 2.38, 1, .08, 2, straw)
  for (let i = 0; i < 6; i++) jar(k, i * 1.28 + 2, 0, 5.4)
  for (const x of [-10, -2]) {
    cyl(x, .54, 5.7, .87, 1.08, wood, 10, 1.25)
    for (let i = 0; i < 12; i++) rock(x + .72 * Math.cos(i), 1.07, 5.7 + .72 * Math.sin(i), .29, .26, .26, leaf[i % 4])
    rock(x, 1.18, 5.7, .63, .31, .63, leaf[3])
  }
}

function granary(k) {
  const { box, cyl, rock, wood, dark, trim, stone } = k
  for (const z of [-5, 0, 5]) for (let i = -2; i <= 2; i++) {
    cyl(i * 4.5, .8, z, .54, 1.6, trim, 8, .8)
    cyl(i * 4.5, 1.55, z, .87, .24, stone, 8)
  }
  box(0, 1.8, 0, 21, .36, 13, dark)
  box(0, 4.32, -1, 20, 4.68, 10, wood)
  roof(k, 0, 6.66, -1, 22, 12, straw)
  door(k, 0, 1.98, 4)
  for (const s of sides) {
    for (let i = 0; i < 8; i++) {
      box(s * (2.6 + i), 5.36, 4, .45, 1.72, .16, dark)
      box(s * 10, 5.36, i - 4.5, .16, 1.72, .45, dark)
    }
    for (let i = 0; i < 4; i++) {
      const x = s * (4 + i * 1.55)
      rock(x, 2.82, 5.25, .89, 1.12, .84, stone)
      cyl(x, 3.88, 5.25, .19, .32, trim, 7, 1.7)
    }
  }
  for (let i = 0; i < 6; i++) box(0, 1.73 - i * .31, 6.7 + i * .5, 3.6, .3, .56, wood)
  for (const s of sides) box(s * 1.55, .87, 7.95, .2, .25, 3.44, dark, 0, 0, .55)
}

function ferry(k) {
  const { box, cyl, wood, dark, stone, wine, ivory } = k
  box(-4, 2.7, -2, 8, 5.4, 8, stone)
  door(k, -4, 0, 2)
  roof(k, 0, 5.4, -2, 18, 10)
  for (const x of [1, 8]) {
    for (const z of [-6, 2]) box(x, 2.7, z, .35, 5.4, .35, wood)
    for (const y of [1, 3.1]) box(x, y, 2.4, .28, .28, 1, dark)
  }
  for (let i = 0; i < 5; i++) {
    const y = 1.25 + i * .42
    cyl(4, y, 2.55, .09, 8.6, wood, 8, 1, Math.PI / 2)
    box(7.4, y, 2.55, 1.95, .35, .12, i % 2 ? wine : ivory)
  }
  // Overlapping strakes on a beached ferry skiff.
  for (let i = 0; i < 5; i++) {
    const len = 10 + i * .9
    for (const s of sides) box(0, .22 + i * .25, 5.5 + s * (.69 + i * .14), len, .29, .21, i === 4 ? blue : wood)
    for (const s of sides) box(s * (len / 2 - .28), .2 + i * .25, 5.5, .59, .27, 1.4 + i * .28, dark)
    if (!i) box(0, .15, 5.5, len, .28, 1.4, dark)
  }
  for (let i = -2; i <= 2; i++) box(i * 2.35, 1.4, 5.5, .55, .16, 2.65, wood)
}

function lot(id, name, job, x, z, w, d, draw) {
  return { id: 'west' + id, name, job, x, z, w, d, draw }
}

export const lots = [
  lot('janiculum', 'Janiculum Watch', 'I haul down the red flag and the voters across the river must scatter.', -580, 310, 30, 30, lookout),
  lot('dyers', 'Trans-Tiber Dye Works', 'I know which senator is behind on his bills by the purple drying on my rail.', -350, 175, 28, 20, dyeWorks),
  lot('kiln', 'Potters’ Kiln', 'I tap every jug before it leaves here and keep the dull ones for my roof.', -389, 174, 24, 18, pottery),
  lot('ferry', 'Ferryman’s Shed', 'I keep a spare sweep for the days the current takes the first one.', -259, 161, 20, 16, ferry),
  lot('villa', 'Caesar’s Garden Villa', 'I set the table for twelve each dusk. The master’s in Italy, they say, but not here.', -440, 360, 44, 30, villa),
  lot('gardens', 'Gardens of Caesar', 'I hide the courier’s wax tablets under the loose coping by the cypresses.', -440, 395, 26, 16, fountain),
  lot('plain', 'Vatican Plain Sheepfold', 'I sleep among the ewes when the wolves come down through the reeds.', -650, -490, 28, 22, fold),
  lot('tumulus', 'Via Aurelia Family Tomb', 'I pour wine here for three brothers who never made it back from Spain.', -474, 57, 20, 20, tomb),
  lot('portraits', 'Tomb of the Freed Couple', 'I carved my parents in their best clothes with the coins they saved for my freedom.', -515, 62, 12, 12, shrine),
  lot('olives', 'Aurelian Olive Farm', 'I hang a stone from the beam to squeeze the last lamp oil from the mats.', -702, 209, 30, 18, press),
  lot('grain', 'Western Grain Farm', 'I dust the steps with flour to see who visits my sacks after dark.', -749, 85, 24, 22, granary),
].map(settle) // (a trial of a bigger city: extent.js)
