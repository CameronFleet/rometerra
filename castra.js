// Local axes throughout. The second batch lifts away to reveal the courtyards.
export function draw(k, kind, w, d, front) {
  const { box: b, cyl: c, rock, statue, block, stone, ivory, trim, shadow, brick,
    red, wine, gold, wood, dark, leaf } = k
  const X = w / 2, Z = d / 2, pi = Math.PI
  const blue = 0x25467c, teal = 0x167975, bronze = 0x48736a, ochre = 0xe39439
  const tile = 0xc94b2d, clay = 0xf18a52, ink = 0x382538, sand = 0xedbf83
  const sides = [-1, 1]
  function row(n, span, place) {
    for (let i = 0; i < n; i++) place(span * (i / (n - 1) - .5), i)
  }
  function paving(x, z, width, depth, color, layer = 0, angle = 0) {
    b(x, .052 + .012 * layer, z, width, .012, depth, color, 0, angle)
  }
  function star(x, z, r, color) {
    for (let i = 0; i < 4; i++)
      paving(x, z, r * (1.4 - .27 * i), r * (1.4 - .27 * i),
        [color, color, ivory, gold][i], i + 2, i * pi / 4)
  }
  function column(x, y, z, h, r, paint) {
    b(x, y + .24, z, 3*r, .48, 3*r, trim)
    c(x, y + .62, z, 1.25*r, .3, ivory)
    c(x, y + h/2, z, r, h - 1.4, paint, 10, .8)
    c(x, y + h - .78, z, r, .24, gold)
    c(x, y + h - .48, z, r, .42, ivory, 8, 1.48)
    b(x, y + h - .13, z, 3*r, .26, 3*r, stone)
  }
  function idol(x, z, h, material = ivory, base = 0) {
    b(x, base + .2, z, 3.2, .4, 3.2, trim)
    b(x, base + 1, z, 2.6, 1.2, 2.6, teal)
    b(x, base + 1, z + 1.31, 1.5, .66, .08, gold)
    b(x, base + 1.76, z, 3, .32, 3, ivory)
    statue(x, base + 1.92, z, h, material)
  }
  function brazier(x, z) {
    c(x, .26, z, .92, .5, stone, 8, .74)
    c(x, 1, z, .42, 1.1, bronze)
    c(x, 1.74, z, .48, .56, gold, 10, 2)
    rock(x, 2.23, z, .68, .66, .65, clay)
    rock(x + .1, 2.51, z, .36, .73, .39, 0xffdf65, -.22)
  }
  // Gilded sun with swept feathers, facing the processional way.
  function wings(x, y, z, r) {
    for (const s of sides)
      for (let i = 0; i < 3; i++)
        b(x + s*r*(1.8 - .24*i), y + r*(.8 - .55*i), z,
          r*(3.3 - .6*i), .44*r, .24, i === 1 ? ochre : gold, s*.32)
    c(x, y, z + .16, r, .32, gold, 12, 1, 0, 0, pi/2)
    c(x, y, z + .35, .64*r, .16, red, 10, 1, 0, 0, pi/2)
  }
  function arch(x, y, z, r, depth) {
    for (let i = -5; i <= 5; i++) {
      const a = i*pi/11
      b(x + r*Math.sin(a), y + r*Math.cos(a), z, r*.32, i ? .88 : 1.34,
        depth, i ? ivory : gold, -a)
    }
  }
  // Two tile planes with a rolled ridge and painted bargeboards.
  function roof(x, y, z, width, depth, rise, color = tile) {
    const a = Math.atan2(2*rise, width), length = Math.hypot(width/2, rise)
    for (const s of sides) {
      b(x + s*width/4, y + rise/2, z, length, .42, depth, color, -s*a)
      b(x + s*width/4, y + rise/2, z + depth/2, length, .54, .32, ivory, -s*a)
    }
    b(x, y + rise, z, .56, .54, depth, clay)
  }
  function sanctuary(width, rear, porch, height) {
    const half = width/2, mid = (rear + porch)/2, len = porch - rear
    if (front) {
      for (const s of sides)
        for (const offset of [3.9, half - 1])
          column(s*offset, 0, porch, height, .78, ivory)
      b(0, height + .48, mid, width + .6, .96, len + 2, stone)
      b(0, height + 1.44, mid, width + 1, .98, len + 2.4, blue)
      row(17, width, (x, i) => b(x, height + 1.51, porch + 1.24,
        .56, .62, .28, i%2 ? ivory : gold))
      b(0, height + 2.16, mid, width + 2, .52, len + 3, ivory)
      for (let i = 0; i < 9; i++)
        b(0, height + 2.63 + i*.46, porch + .63, width*(1 - i/9), .47, 1.4, wine)
      wings(0, height + 3.9, porch + 1.55, 1.32)
      roof(0, height + 2.45, mid, width + 2.6, len + 3.6, 4.5)
      statue(0, height + 7.21, porch + .55, 3.6, gold)
      for (const s of sides) statue(s*half, height + 2.95, porch + .55, 2.8, bronze)
      return
    }
    paving(0, mid, width, len, stone)
    paving(0, mid, 6.6, len, gold, 1)
    paving(0, mid, 5.9, len, wine, 2)
    for (const s of sides) {
      paving(s*7.7, mid, .35, len, teal, 1)
      row(7, len - 2, t => paving(s*7.7, mid + t, .84, .84, gold, 2, pi/4))
    }
    b(0, height/2, rear, width, height, 1, red)
    b(0, height/2, rear + .55, 8, height, .24, blue)
    idol(0, rear + 3, height*.69, gold)
    block(0, rear + 3, 3.2, 3.2)
    for (const s of sides) {
      b(s*(half - 3.2), height/2, mid - 2, .6, height, len - 4, stone)
      b(s*(half - 3.2), 1.6, mid - 2, .8, 3.2, len - 4, wine)
      row(5, len - 3.6, (z, i) => {
        column(s*(half - 1), 0, mid + z - 1.8, height, .72, ivory)
        if (i < 4) {
          b(s*(half - 3.2), height*.62, mid + z, .84, height*.48, 2.6, teal)
          b(s*(half - 3.2), height*.62, mid + z, .88, 1.15, 1.15, gold, 0, 0, pi/4)
        }
      })
      block(s*(half - 2), mid - 2, 4, len - 4)
      column(s*4.5, 0, rear + 1, height, .64, teal)
      brazier(s*4.6, porch - 4)
      b(s*4.9, .62, mid - 1, 2, 1.24, 2.4, trim)
      b(s*4.9, 1.36, mid - 1, 2.3, .26, 2.7, ivory)
      for (let i = 0; i < 4; i++)
        rock(s*4.9 + .49*(i%2), 1.7, mid - 1.4 + .72*Math.floor(i/2), .34, .3, .34, i%2 ? red : gold)
    }
  }

  if (kind === 'temple') {
    sanctuary(w - 4, -Z + 2, Z - 2, 10)
    return
  }
  if (kind === 'imperialforum') {
    sanctuary(w*.45, -Z + 3, -Z + 24, 13)
    for (const s of sides) {
      const x = s*(X - 5)
      if (front) {
        b(x, 9.4, 0, 10, .8, d, ivory)
        b(x, 10, 0, 10, .48, d, tile)
        b(s*(X/2 + 2), 4.5, Z - 1, X - 4, 9, 2, red)
        row(5, X - 8, t => column(s*(X/2 + 2) + t, 0, Z - 1, 9, .65, ivory))
        b(s*(X/2 + 2), 9.6, Z - 1, X - 4, 1.2, 2, ivory)
        continue
      }
      b(x + s*4.4, 4.5, 0, 1, 9, d, ochre)
      b(s*(X/2 + 7), 4.5, -Z + 1, X - 14, 9, 2, stone)
      row(12, d - 6, (z, i) => {
        column(x - s*4, 0, z, 9, .64, i%3 ? ivory : teal)
        b(x + s*3.84, 4.4, z, .27, 7, 5, wine)
        b(x + s*3.65, 4.4, z, .2, 5.8, 4, blue)
        if (i%2) idol(x + s, z, 4.3)
        else b(x, .6, z, 3, 1.2, 4, trim)
      })
      for (const z of [-8, 22]) {
        const u = s*15
        b(u, .68, z, 6, 1.36, 11, ivory)
        b(u, 1.4, z, 5.2, .12, 10.2, teal)
        idol(u, z, 5, bronze, 1.46)
        block(u, z, 6, 11)
      }
      paving(s*9, 10, .42, 58, red, 1)
    }
    if (front) {
      arch(0, 5.4, Z - 1, 4.4, 2)
      b(0, 10.9, Z - 1.45, 16, 1.9, 2, blue)
      wings(0, 10.8, Z - .45, .82)
      for (const s of sides) statue(s*6, 11.85, Z - 1, 4, gold)
    } else {
      paving(0, 0, w, d, trim, -1)
      row(7, 48, z => star(0, z + 11, 3.6, teal))
      for (const s of sides) {
        column(s*12, 0, 33, 14, 1.1, brick)
        statue(s*12, 14, 33, 4.8, gold)
      }
    }
    return
  }

  function standard(x, z, paint) {
    c(x, .37, z, .8, .74, trim)
    c(x, 4, z, .14, 8, bronze)
    b(x, 6.9, z, 3.5, .21, .21, gold)
    b(x, 5.3, z + .14, 2.7, 3.2, .14, paint)
    b(x, 3.73, z + .15, 2.74, .28, .21, gold)
    b(x, 5.32, z + .24, 1.05, 1.05, .14, gold, pi/4)
    wings(x, 7.84, z, .55)
  }
  if (kind === 'fortress') {
    // Brick curtain with travertine string courses and projecting watch towers.
    function curtain(x, z, length, alongZ) {
      function band(t, y, l, h, depth, color) {
        b(x + (alongZ ? 0 : t), y, z + (alongZ ? t : 0),
          alongZ ? depth : l, h, alongZ ? l : depth, color)
      }
      band(0, 5, length, 10, 4, brick)
      band(0, 1, length, 2, 5, shadow)
      band(0, 7, length, .48, 4.4, trim)
      band(0, 10, length, .8, 4.8, stone)
      row(Math.round(length/4), length - 3, t => band(t, 11.3, 2.3, 1.8, 4, brick))
    }
    function tower(x, z) {
      b(x, 7.5, z, 12, 15, 12, brick)
      b(x, 1, z, 13, 2, 13, shadow)
      for (const y of [9, 14.8]) b(x, y, z, 13, .8, 13, stone)
      for (const s of sides) {
        row(3, 8, t => {
          b(x + t, 12.1, z + s*6, .86, 2.6, .16, ink)
          b(x + s*6, 12.1, z + t, .16, 2.6, .86, ink)
          b(x + t, 16.2, z + s*5, 2.1, 2, 2, red)
          b(x + s*5, 16.2, z + t, 2, 2, 2.1, red)
        })
      }
      c(x, 18, z, .15, 6, dark)
      b(x + 1.6, 19.8, z, 3.2, 2.1, .14, wine)
      b(x + 1.6, 19.8, z, .96, .96, .21, gold, pi/4)
    }
    const edge = Z - 7
    for (const s of sides) {
      const z = front ? edge : -edge
      curtain(s*(X/2 + 2), z, X - 10, false)
      for (const x of [12, X/2, X - 7]) tower(s*x, z)
      if (!front) {
        curtain(s*(X - 7), 0, 2*edge, true)
        row(3, edge, t => tower(s*(X - 7), t))
      }
    }
    for (const s of sides) {
      const z = (front ? edge : -edge) + 6.13
      b(s*12, 6.6, z, 5.2, 8.4, .22, wine)
      b(s*12, 2.48, z, 5.3, .35, .31, gold)
      wings(s*12, 7, z + .15, .72)
      b(s*12, 5, z + .13, 1.32, 1.32, .2, gold, pi/4)
    }
    arch(0, 6.8, front ? edge : -edge, 6.3, 6)
    b(0, 14.2, front ? edge : -edge, 14, 1.8, 7, stone)
    wings(0, 14.3, (front ? edge : -edge) + 3.53, .9)
    sanctuary(33, -76, -47, 11)
    if (front) return
    paving(0, 0, w - 12, d - 12, sand, -1)
    paving(0, 0, 13, d, trim)
    paving(0, 0, w - 18, 12, stone, 1)
    star(0, 0, 5.7, wine)
    for (const z of [-39, 12, 74]) star(0, z, 4, red)
    for (const s of sides) {
      for (const z of [-39, 12, 74]) standard(s*9, z, red)
      idol(s*16, -37, 7, bronze)
      block(s*16, -37, 3.2, 3.2)
      // Paired barrack streets, open verandas and shield racks.
      for (const x of [s*43, s*72]) {
        for (const z of [-44, 44]) {
          b(x, 3.3, z, 16, 6.6, 62, stone)
          block(x, z, 16, 62)
          roof(x, 6.7, z, 22, 64, 3.3, Math.abs(x) > 50 ? brick : tile)
          b(x, 1.1, z, 16.3, 2.2, 62, wine)
          b(x, 6.47, z, 22, .5, 63, wood)
          row(8, 56, (t, i) => {
            const u = x - s*8.2
            b(u, 2, z + t, .24, 4, 2.8, dark)
            b(u, 4.1, z + t, .5, .35, 3.5, ochre)
            b(x - s*10, 3.2, z + t - 3, .5, 6.4, .5, wood)
            b(x + s*8.1, 3.8, z + t, .22, 1.7, 2.2, ink)
            if (i%2) {
              b(u - s*.4, 1.6, z + t - 2.8, .3, 2.5, 1.7, red)
              rock(u - s*.58, 1.6, z + t - 2.8, .33, .4, .4, gold)
              c(u - s*.3, 2, z + t - 3.8, .09, 4, wood)
              c(u - s*.3, 4.35, z + t - 3.8, .23, .75, bronze, 5, 0)
            }
          })
        }
      }
      // Mark out the practice lanes and stack spare pila at their heads.
      for (const u of [15, 27]) paving(s*u, 42, .27, 57, ivory)
      for (const z of [23, 36, 49, 62]) {
        paving(s*21, z + 7, 12, .24, ivory)
        b(s*29, .54, z, 1.6, 1.08, 5, dark)
        b(s*29, 2.08, z, .45, .31, 5, wood)
        row(5, 4, t => {
          c(s*29, 2.12, z + t, .1, 4.24, wood)
          c(s*29, 4.65, z + t, .24, .83, bronze, 5, 0)
        })
        block(s*29, z, 1.6, 5)
        const x = s*21
        c(x, 1.9, z, .35, 3.8, dark)
        for (let i = 0; i < 3; i++)
          c(x, 2.85, z + i*.21, 1.62 - i*.51, .3, [wine, stone, red][i], 12, 1, 0, 0, pi/2)
        block(x, z, 3, 1.2)
      }
      for (const z of [-25, -12]) {
        b(s*19, 1.18, z, 8, .4, 3, wood)
        for (const t of sides) {
          b(s*19 + t*3, .55, z, .5, 1.1, 2.6, dark)
          b(s*19, .52, z + t*2.4, 8, .98, .85, wood)
          c(s*19 + t*2, 1.65, z, .43, .56, gold, 8, .7)
        }
        b(s*19, 1.41, z, 2.7, .06, 2, ivory)
        block(s*19, z, 8, 5.7)
      }
    }
    return
  }

  if (kind === 'warehouses') {
    function crate(x, y, z) {
      b(x, y + 1, z, 2, 2, 2, 0xb96d37)
      for (const t of sides) {
        b(x + t*.72, y + 1, z, .18, 2.07, 2.08, dark)
        b(x, y + 1, z + t*.72, 2.06, 2.1, .16, wood)
      }
      b(x, y + 1, z + 1, 2.52, .21, .14, ochre, pi/4)
    }
    function jar(x, z, paint) {
      c(x, .49, z, .27, .87, brick, 8, 2.55)
      c(x, 1.21, z, .69, .58, clay, 8, .56)
      c(x, 1.63, z, .28, .42, paint)
      c(x, 1.87, z, .38, .16, ochre)
      for (const t of sides) rock(x + t*.46, 1.46, z, .17, .36, .13, paint, t*.47)
    }
    // Numbered by bands of pigment, each store opens on the common haulway.
    for (const s of sides) {
      const x = s*(X - 6.5)
      if (front) {
        b(x, 4, Z - 1, 12.8, 8, 1, brick)
        b(x, 4.5, Z - .45, 7, 4.2, .2, teal)
        wings(x, 4.5, Z - .45, .88)
        roof(x, 8, 0, 12.8, d - .5, 2.8, s > 0 ? tile : brick)
        row(21, d - 2, z => {
          for (const t of sides)
            b(x + t*3.2, 9.5, z, 7, .28, .3, clay, -t*.412)
        })
        continue
      }
      b(s*(X - .63), 4, 0, 1, 8, d, stone)
      b(x, 4, -Z + .6, 12, 8, 1, brick)
      b(s*5.6, 7.62, 0, .86, .78, d, wood)
      row(11, d - 2, z => {
        b(x, 4, z, 11, 8, .68, trim)
        b(s*5.6, 4, z, 1, 8, 1, brick)
        b(s*5.6, 1, z, 1.3, 2, 1.3, shadow)
        if (z < Z - 3 && z > -Z + 3) block(x, z, 12, 1)
      })
      row(10, (d - 2)*.9, (z, i) => {
        const paint = [wine, teal, ochre, blue][i%4]
        b(s*(X - 1.2), 2, z, .25, 4, 19, paint)
        b(s*(X - 1.2), 6, z, .28, 1.7, 9, dark)
        row(5, 8, t => b(s*(X - 1.39), 6, z + t, .26, 2, .26, wood))
        b(s*5.58, 6.4, z, .28, 1.7, 17, paint)
        row(6, 15, t => b(s*5.58, 6.42, z + t, .33, .86, .86, gold, 0, 0, pi/4))
        block(x, z - 3, 8, 9)
        for (let j = 0; j < 3; j++) {
          for (let l = 0; l < 3; l++) {
            const u = x + s*(j - 1)*2.4, v = z - 5.6 + l*2.5
            if (i%3 === 0) {
              crate(u, 0, v)
              if (j > l) crate(u, 2.1, v)
            } else if (i%3 === 1) jar(u, v, paint)
            else {
              rock(u, .81, v, 1.26, .94, 1.17, sand)
              rock(u, 1.7, v, .34, .36, .34, trim)
              if (j === 1) rock(u, 2.35, v, 1.2, .84, 1.12, stone)
            }
          }
        }
        // Hoist, drum, suspended rope and receiving pallet.
        const v = z + 5
        b(x, 2.9, v, .66, 5.8, .66, wood)
        b(x - s*2.5, 5.6, v, 6, .5, .53, dark)
        b(x - s*1.42, 4.23, v, 3.93, .3, .35, wood, -s*pi/4)
        c(x, 2, v, .68, 1.7, bronze, 10, 1, 0, 0, pi/2)
        c(x - s*4.7, 3.94, v, .08, 3.4, ochre)
        rock(x - s*4.7, 2.25, v, .24, .34, .24, bronze)
        row(4, 2.7, t => b(x - s*3.5, .2, v + t, 3.6, .34, .72, wood))
      })
    }
    if (front) {
      arch(0, 4, Z - 1, 4.9, 1.6)
      b(0, 9.63, Z - 1, 15, .8, 1.8, stone)
    } else {
      paving(0, 0, w, d, sand)
      for (const s of sides) paving(2.8*s, 0, .29, d, shadow, 1)
    }
    return
  }

  if (kind !== 'circus') return

  const bend = X - Z, start = -X + 11, opening = 5
  const factions = [red, teal, blue, ivory]
  // A bay's positive local z points towards the street. Taper the seating
  // around the eastern turn to keep the inner edge off the racecourse.
  function bay(x, z, angle, span, index, curved = false) {
    const sin = Math.sin(angle), cos = Math.cos(angle)
    const paint = factions[Math.floor(index/3)%4]
    function part(t, y, r, width, height, depth, color, pitch = 0) {
      b(x + t*cos + r*sin, y, z - t*sin + r*cos,
        width, height, depth, color, 0, angle, pitch)
    }
    function breadth(r) {
      return curved ? 2*(r + .8)*Math.tan(span/2) : span
    }
    const outer = Z - .8, width = breadth(outer)
    part(0, 4.9, outer - .6, width, 9.8, 1.2, brick)
    part(0, .62, outer, width, 1.24, .56, shadow)
    part(0, 6.65, outer, width, .52, .66, stone)
    part(0, 9.78, outer, width, .66, .72, ivory)
    for (const s of sides) {
      part(s*width*.24, 2.92, outer, width*.34, 4, .24, ink)
      part(s*width*.24, 4.98, outer, width*.25, 1, .26, ink)
      part(s*width*.24, 5.77, outer, .77, .81, .46, gold)
      part(s*width*.24, 8.15, outer, width*.26, 1.85, .24, wine)
      part(s*width*.24, 8.15, outer, 1, 1, .36, paint)
    }
    part(0, 3.4, outer, .8, 6, .84, trim)
    part(0, 1.1, 15.7, breadth(15.7), 2.2, 1.1, stone)
    part(0, 1.94, 15.25, breadth(15.25), .48, .5, paint)
    for (let j = 0; j < 8; j++) {
      const r = 16.66 + j*1.36
      part(0, 1.24 + j*.44, r, breadth(r), 2.48 + j*.88, 1.4,
        j === 3 ? ochre : j%2 ? stone : trim)
    }
    part(0, 5.6, 21.55, 1.15, .32, 13.2, ivory, -.575)
    // Reefed sections between groups of coloured sails.
    if (index%3 !== 2 && (front || Math.abs(x) > 16)) {
      for (const s of sides) {
        part(s*breadth(26)*.4, 11.62, 26, .24, 5.5, .24, dark)
        part(s*breadth(24)*.25, 12.54, 23.45, breadth(24)*.49, .21,
          7.12, s === 1 ? paint : sand, -.34)
        part(s*breadth(24)*.25, 10.96, 20.11, breadth(24)*.49, .9,
          .2, s === 1 ? paint : sand)
      }
    }
  }
  const facing = front ? 0 : pi
  for (const end of [start, bend]) {
    const count = 10, length = Math.abs(end) - opening
    for (let i = 0; i < count; i++) {
      const x = Math.sign(end)*(opening + (i + .5)*length/count)
      bay(x, 0, facing, length/count, i)
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = (i + .5)*pi/12
    bay(bend, 0, front ? a : pi - a, pi/12, i, true)
  }
  if (front) {
    arch(0, 5.2, Z - 2, 5.33, 3.5)
    b(0, 11.47, Z - 2, 16, 1.8, 4, wine)
    wings(0, 11.49, Z - .35, 1.13)
    for (const s of sides) statue(s*6, 12.37, Z - 2, 4.6, gold)
    return
  }

  paving(0, 0, w - 2*Z, d, sand)
  paving((start - bend)/2, 0, -bend - start, d, sand)
  c(bend, .05, 0, Z, .016, sand, 48)
  for (const s of sides) {
    for (const r of [6, 13]) paving(0, s*r, 205, .16, ivory, 1)
    if (s < 0) block((start + bend)/2, -21.8, bend - start, 13.5)
    else for (const end of [start, bend])
      block((end + Math.sign(end)*opening)/2, 21.8, Math.abs(end) - opening, 13.5)
  }
  for (let i = -5; i <= 5; i++) {
    const a = i*pi/11
    block(bend + 21*Math.cos(a), 21*Math.sin(a), 10, 9)
  }
  // Carceres, with a shallow stagger and bronze grille doors.
  row(10, 46, (z, i) => {
    const x = start - 4 - .004*z*z
    b(x, 4.5, z, 7, 9, 5.15, brick)
    b(x + 3.5, 3.6, z, .3, 6.8, 4.5, dark)
    row(5, 3.8, t => b(x + 3.74, 3.5, z + t, .22, 6.9, .16, bronze))
    for (const y of [1.8, 5.4]) b(x + 3.87, y, z, .22, .29, 4.6, ochre)
    b(x + 3.65, 8, z, .4, 1.68, 4.7, factions[i%4])
    b(x + 3.89, 8, z, .18, .87, .87, gold, 0, 0, pi/4)
    b(x, 9.33, z, 8.1, .7, 5.18, stone)
    if (i%2) statue(x, 9.68, z, 4.7, bronze)
  })
  block(-X + 5.5, 0, 11, 52)
  // Imperial box and couches above the north bank.
  b(0, 4.8, -21.8, 21, 9.6, 13, red)
  b(0, 9.8, -21.8, 22, .56, 13.3, ivory)
  b(0, 6.38, -15.22, 18, 4.6, .3, wine)
  wings(0, 6.2, -14.97, 2.24)
  for (const s of sides) {
    for (const z of [-26, -16]) column(s*9, 10, z, 7, .67, ivory)
    b(s*4, 10.65, -21, 6, 1.23, 3.6, gold)
    b(s*4, 11.42, -21, 6, .52, 3.6, wine)
    b(s*4, 12.15, -22.7, 6, 2, .62, wine)
    statue(s*7, 10.08, -16.4, 4.6, gold)
  }
  b(0, 17.37, -21, 22, .8, 13, gold)
  roof(0, 17.83, -21, 23, 14.5, 3, wine)
  // Two separate euripi. Leave the central crossing open all the way through.
  const tip = bend - 12
  for (const s of sides) {
    const x = s*(tip + opening)/2
    b(x, .61, 0, tip - opening, 1.22, 5.6, trim)
    b(x, 1.26, 0, tip - opening, .15, 5.5, 0x39aca9)
    block(x, 0, tip - opening, 6)
    for (const t of sides) {
      b(x, 1.38, t*2.72, tip - opening, .48, .48, ivory)
      b(x, .85, t*2.81, tip - opening, .33, .12, wine)
    }
    for (const t of [-1, 0, 1]) {
      const u = s*(tip - 1.6 - Math.abs(t)*2.4), v = t*1.59
      c(u, 1.88, v, 1.14, 1.12, bronze)
      c(u, 5.62, v, 1.09, 6.4, gold, 10, .1)
      rock(u, 8.92, v, .28, .28, .28, gold)
    }
    const ob = s*31, h = s === 1 ? 24 : 18
    b(ob, 2.84, 0, 5, 3, 5, bronze)
    b(ob, 4.64, 0, 5.5, .6, 5.5, gold)
    c(ob, 4.94 + h/2, 0, 3, h, 0xb44d38, 4, .57, pi/4)
    c(ob, 6.44 + h, 0, 1.71, 3, gold, 4, 0, pi/4)
    row(9, h*.88, t => {
      const r = 2.13*(1 - .43*(.5 + t/h))
      b(ob, 5 + h/2 + t, r, .76, .76, .25, ochre, pi/4)
    })
    for (const u of [8, 19, 44, 82, 91]) idol(s*u, 0, 4.8, u%2 ? ivory : bronze, 1.34)
    // Seven lap counters, eggs at one end and diving dolphins at the other.
    for (const u of [53, 73]) column(s*u, 1.34, 0, 5, .63, stone)
    b(s*63, 6.74, 0, 23, .82, 2.5, blue)
    row(7, 19, t => {
      const u = s*63 + t
      c(u, 7.39, 0, .58, .5, gold)
      if (s < 0) rock(u, 8.53, 0, .81, 1.17, .81, ivory)
      else {
        rock(u, 8.35, 0, 1.31, .64, .6, bronze, -.38)
        rock(u + 1, 7.89, 0, .56, .21, .29, gold, -.3)
        rock(u - 1.14, 8.85, 0, .32, .24, .92, bronze)
        rock(u - .26, 8.91, 0, .24, .54, .15, bronze, .48)
      }
    })
  }
}
