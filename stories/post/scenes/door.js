import { station } from '../places.js'
import { bag, box, cyl, colours, figure, prop, sleeve } from '../props.js'

const { dark, gold } = colours
const ease = n => (n = Math.min(1, Math.max(0, n)), n * n * (3 - 2 * n))
export const door = {
  seconds: 9,
  lines: [
    { at: 0, until: 3, cue: 'post-door-01', who: 'Murrius', text: 'The eel man says he can fit six jars.' },
    { at: 3, until: 6, cue: 'post-door-02', who: 'Murrius', text: 'Rent by dusk, or he gets your room.' },
    { at: 6, until: 9, cue: 'post-door-03', who: 'Flavia', text: 'Lucius! Ten denarii to deliver this.' },
  ],
  run(ctx, t) {
    ctx.doorPose?.(t)
  },
}

export function doorway(ctx) {
  const { root } = station(ctx, 'forum', 'door')
  const jars = [0, 1, 2].map(() => prop(root, () => {
      const x = 0, z = 0
      cyl(x, .31, z, .22, .59, 0xad4624, 12, 1.65)
      cyl(x, .69, z, .36, .23, 0xd67d39, 12, .55)
      cyl(x, .85, z, .23, .17, 0x974624)
      cyl(x, .94, z, .27, .08, gold)
      cyl(x, .99, z, .2, .025, dark)
  }))
  const carrier = figure(root, 'porter:salt', -3, 2, 1.6)
  carrier.g.name = 'eel seller'
  jars[0].position.set(-2.72, 0, .23)
  jars[1].position.set(-2.19, 0, .89)
  jars[2].name = 'carried jar'
  const landlord = figure(root, 'murrius', -.86, -.58, .22)
  const hero = figure(root, 'hero', -.16, 1.88, 2.74)
  const flavia = figure(root, 'flavia', 1.68, .55, -.67)
  const thief = figure(root, 'fuller:cutpurse', 3.6, 2.6, -1.9)
  thief.g.name = 'green sleeve'
  landlord.g.name = 'murrius'
  sleeve(thief)
  const satchel = prop(root, bag)
  satchel.name = 'satchel'
  const cord = prop(root, () => box(0, 0, 0, 1.7, .055, .055, gold))
  function pose(t) {
    const wide = ctx.still ? 1 : ease((t - 2.6) / 2)
    const receive = ease((t - 5.7) / 1.6)
    const steal = ease((t - 7.45) / 1.55)
    const stretch = ease(t / 1.35) - ease((t - 3) * 2)
    const carry = ease(t / 4.34)
    const lower = ease((t - 4.26) / 1.12)
    const leave = ease((t - 5.4) / 2.43)
    carrier.g.position.set(-3.93 + carry * 2.29 - leave * 2.47, 0, 2.46 - 1.26 * carry + .83 * leave)
    carrier.g.rotation.y = 2.43 + 2.02 * ease((t - 5.4) / .72)
    carrier.move(ctx.still ? 0 : t, 1 / 60, t < 4.34 || leave > 0)
    carrier.body.rotation.x = .63 * Math.sin(Math.PI * lower)
    jars[2].position.set(-3.48 + 2.23 * carry, (.76 + (ctx.still ? 0 : .045 * Math.cos(t * 8))) * (1 - lower), 2.03 - 1.42 * carry)
    landlord.g.position.x = -1.37 + ease(t / 1.42) * .51 + .48 * ease((t - 3.2) / 1.91)
    // Flavia steps forward only once the carrier has put the jar down.
    // Murrius makes way before she speaks.
    flavia.g.position.x = 3.28 - 1.6 * ease((t - 5.6) / 1.4)
    landlord.g.position.x -= 1.83 * ease((t - 4.8) / 1.1)
    landlord.g.position.z = -.58 + .83 * ease((t - 3.4) / 2.12)
    ctx.frame?.(-.78 + wide * 1.43 + receive * .32, 1.26, .15 + wide * .84, 4.77 + wide * 1.67 - receive * .56, .305 + wide * .18)
    for (const a of [landlord, hero, flavia]) {
      const walking = a === flavia ? t > 5.6 && t < 7 : a === landlord && t > 4.8 && t < 5.9
      a.move(ctx.still ? 0 : t, 1 / 60, walking && !ctx.still)
    }
    landlord.head.rotation.x = .52 * (ease(t - 1.35) - ease(t - 2.65))
    landlord.g.rotation.y = .2 + wide * .75
    for (const i of [0, 2]) {
      carrier.limbs[i].rotation.x = -1.06 * (1 - leave)
      carrier.joints[i].rotation.x = -.39 * (1 - leave)
      landlord.limbs[i].rotation.z = (i - 1) * stretch * 1.53
      landlord.limbs[i].rotation.x = -.45
      landlord.joints[i].rotation.x = -.39
      hero.limbs[i].rotation.x = -receive * 1.12
      flavia.limbs[i].rotation.x = -.55 - .7 * receive
    }
    cord.scale.x = .56 + .68 * stretch
    cord.position.set(landlord.g.position.x, .76 + .48 * stretch, -.77)
    cord.rotation.y = landlord.g.rotation.y
    cord.visible = t < 3.6
    hero.g.position.z = 2.04 - .33 * receive
    flavia.g.position.z = -.16 + .86 * receive
    flavia.g.rotation.y = -.41 - .48 * receive
    hero.g.rotation.y = 3.62 - receive * 1.57
    flavia.body.rotation.x = .23 * receive
    const lurk = ease((t - 1.2) / 3.3)
    const round = ease((t - 2.8) / 4.65)
    thief.g.position.set(.69 + 2.07 * lurk + .34 * round - 1.16 * steal, 0, -1.04 + .61 * ease(t / 1.5) + .86 * round + 2.3 * steal)
    thief.g.position.x += 2.37 * (1 - lurk) * ease(t / 2.52)
    thief.g.rotation.y = 1.12 - 2.42 * round - .69 * steal
    thief.move(ctx.still ? 0 : t, 1 / 60, true)
    thief.limbs[2].rotation.x = -.43 - 1.16 * steal
    thief.body.rotation.x = .35 * steal
    satchel.position.set(flavia.g.position.x - .45 - .53 * receive + .65 * steal,
      1.01 + .14 * receive, flavia.g.position.z + .53 + .39 * receive + .65 * steal)
    satchel.rotation.y = -.34 + .65 * steal
  }
  pose(0)
  return { root, pose }
}
