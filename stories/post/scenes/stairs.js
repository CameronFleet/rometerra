import { box, cyl, rock, colours, prop } from '../props.js'
import { eel } from './round.js'
import { clamp, lamp, flame } from './household.js'

const { wood, dark, ivory, gold, brick } = colours
function bundle(tail) {
  rock(0, 0, 0, .64, .45, .43, 0xc89256)
  for (const x of [-.38, .38]) box(x, 0, .01, .088, .72, .71, wood)
  box(0, 0, .43, .92, .48, .048, ivory)
  if (tail) eel()
}

// A single path parameter drives both hands. At a turn the pair waits
// together for the next tap. No collision timeout can strand the tenant.
export function stairs({ root, actor, party, ctx }) {
  // A portable timber stair is part of the rescue. The city already owns
  // the loom and its walls. The rehearsal supplies its own fixed treads.
  if (!ctx.preview) prop(root, () => {
    for (let i = 0; i < 12; i++) {
      const z = -2.08 + .365 * i, h = 2.31 * (1 - i / 12)
      box(.87, h - .055, z, 3.27, .11, .39, i % 2 ? 0x9c5f35 : 0xb67a49)
      for (const side of [-1, 1]) box(.87 + 1.45 * side, h / 2, z, .13, h, .26, wood)
    }
    box(.87, 2.25, -2.89, 3.32, .12, 1.32, wood)
    for (const side of [-1, 1]) box(.87 + side * 1.45, 1.13, -3.39, .16, 2.26, .16, dark)
  }).name = 'rescue stair'
  const dama = actor('dama', 'hilarus:dama', -2.82, 1.52, .86)
  const { hero, tenant, felix, witness } = party
  const clothZ = ctx.preview ? -3.45 : -1.83
  const burning = prop(root, () => {
    for (let i = -3; i <= 3; i++) {
      const x = i * .21, h = .32 + .25 * Math.cos(2 * i)
      rock(x, h, 0, .23, h + .21, .15, 0xe4470e)
      rock(x, h * .66, .11, .13, h * .75, .11, 0xffac28)
    }
  }, -2.25, 2.45, clothZ)
  burning.name = 'burning cloth'
  const pail = prop(root, () => {
    cyl(0, 0, 0, .34, .61, wood, 11, 1.19)
    for (const h of [-.22, .22]) cyl(0, h, 0, .41, .041, dark)
    cyl(0, .31, 0, .37, .027, 0x52cbed)
    for (const side of [-1, 1]) box(.37 * side, .4, 0, .05, .55, .05, gold)
    box(0, .66, 0, .79, .07, .07, gold)
  })
  pail.name = 'water bucket'
  const splash = Array.from({ length: 13 }, () => prop(root, () => rock(0, 0, 0, .089, .14, .091, 0x62c8e8)))
  const smoke = Array.from({ length: 8 }, () => prop(root, () => rock(0, 0, 0, .51, .5, .48, 0x8a7c71)))
  const pack = prop(root, () => bundle(false))
  pack.scale.setScalar(.77)
  return ({ id, u, t, flags }) => {
    const stairs = id === 'rescue', atFoot = id === 'hill' || flags.rescued && !stairs
    // An older save may already have brought her down. Never stage a
    // second rescue while that player follows the address to the Capitol.
    const walk = atFoot ? 1 : stairs ? u : 0
    const water = id === 'bucket' ? u : 0
    const stream = clamp((water - .48) * 2.24)
    const lift = clamp(water * 2)
    pail.visible = !(stairs || atFoot)
    pail.position.set(-1.69 - lift * .65, .51 + lift * .79 + .64 * Math.sin(Math.PI * stream), 2.38 - .54 * lift)
    pail.rotation.x = -1.86 * Math.sin(Math.PI * stream)
    burning.visible = !stairs && !atFoot && stream < .89
    burning.scale.y = (ctx.still ? 1 : 1 + .12 * Math.sin(t * 11)) * (1 - clamp((stream - .64) * 4))
    dama.limbs[0].rotation.x = -1.71 * Math.sin(Math.PI * water)
    for (const [i, drop] of splash.entries()) {
      const f = clamp(stream * 1.33 - .02 * i)
      drop.visible = f > 0 && f < 1
      drop.position.set(-2.34 + f * ((i % 5) - 2) * .29, 1.95 + f + 1.57 * Math.sin(f * Math.PI), 1.84 + f * (clothZ - 1.84))
    }
    for (const [i, puff] of smoke.entries()) {
      const age = ((ctx.still ? 0 : t * .29) + i / smoke.length) % 1
      puff.visible = !atFoot
      puff.position.set(-2.25 + .42 * Math.sin(age * 5), 3.36 + 2.16 * age, clothZ - .22)
      puff.scale.setScalar((.42 + .76 * Math.sin(age * Math.PI)) * (stairs ? .48 : 1))
    }
    hero.buckler.visible = !(stairs || atFoot) && !!ctx.s.kit.shield
    const y = (1 - walk) * 2.31
    const z = -2.08 + 4.38 * walk
    const x = .87 + .69 * Math.sin(walk * Math.PI * 2)
    tenant.g.position.set(x + .56, y, z)
    tenant.g.rotation.y = atFoot ? .86 : 0
    if (stairs || atFoot) {
      hero.g.position.set(x - .56, y, z)
      hero.g.rotation.y = atFoot ? -1.3 : 0
      hero.limbs[2].rotation.z = .29
      tenant.limbs[0].rotation.z = -.29
      hero.limbs[2].rotation.x = tenant.limbs[0].rotation.x = -.51
    } else {
      hero.g.position.set(-.54, 0, 2.74)
      hero.g.rotation.y = -2.14
    }
    felix.g.position.set(atFoot ? -1.87 : -1.42, 0, atFoot ? .32 : -.56)
    witness.g.position.set(2.99, 0, 1.58)
    const pass = clamp((walk - .87) / .13)
    pack.position.set(x + 1.02 + .66 * pass, y + .91, z + .34 - .58 * pass)
    if (ctx.city && globalThis.innerWidth > 1.9 * globalThis.innerHeight) ctx.frame(0, 1.93, .58, 8.35, .38)
    else if (ctx.city) ctx.frame(0, 1.97, .28, globalThis.innerWidth < globalThis.innerHeight ? 8.85 : 6.91, .49)
    else ctx.frame?.(0, 2, 0, 8.64, .43)
  }
}

export function muster({ root, actor, party, ctx }) {
  const { hero, felix, tenant, witness } = party
  actor('attendant', 'priest:attendant', -2.97, -1.67, .73)
  const tablet = prop(root, () => {
    box(0, 0, 0, .93, .56, .12, 0xb5502b)
    eel()
  })
  tablet.name = 'fired address'
  const boys = [-1, 1].map((s, i) => actor('boy' + i, i ? 'runner:boy' : 'runner:beansboy', 1.63 + s * .56, -.76, -.36, .64))
  for (const [i, name] of ['veteran', 'porter', 'vendor', 'livia', 'titus'].entries())
    actor('crowd' + i, name, (i - 2) * 1.41, -3.35 - .41 * (i % 2), .17 * (2 - i), .94)
  prop(root, () => {
    cyl(0, .54, 0, .3, 1.08, ivory)
    cyl(0, 1.07, 0, .54, .11, gold)
  }, -1.94, 0, -.17)
  prop(root, lamp, -1.94, 1.12, -.17).name = 'muster lamp'
  const light = prop(root, flame, -1.94, 1.37, -.17)
  const taper = prop(root, () => box(0, 0, 0, .061, .68, .061, gold, .52))
  const packs = [0, 1, 2].map(i => prop(root, () => bundle(false), .11 + i * 1.23, .45, .15))
  for (const i of [0, 2]) prop(packs[i], () => box(0, 0, .49, .66, .11, .03, i ? 0x46754b : brick, i ? .3 : -.3))
  const tail = prop(packs[1], eel, 0, 0, .47)
  tail.scale.setScalar(.94)
  return ({ id, u, choice, flags, t }) => {
    const climb = id === 'run' ? u : 1
    const lift = id === 'bundle' ? u : 0
    const reach = id === 'lamp' && choice === 'light' ? u : 0
    light.visible = flags.lamp === 'light' || reach > .56
    if (!ctx.still) light.scale.y = .9 + .13 * Math.cos(t * 12)
    taper.visible = reach > 0 && reach < 1
    taper.position.set(-1.41 - .41 * Math.sin(reach * Math.PI), 1.23, .25)
    const lag = 4.29 * (1 - climb)
    hero.g.position.set(-1.03 - .04 * lift, 0, 1.26 + lag)
    tablet.visible = id === 'run'
    tablet.position.set(-.57 + .83 * clamp(climb * 2 - 1), 1.21, 1.25 + lag)
    if (tablet.visible) hero.limbs[2].rotation.x = -1.18
    hero.g.rotation.y = id === 'lamp' ? -2.53 : 2.76
    hero.limbs[0].rotation.x -= reach * 1.17
    felix.g.position.set(3.7, 0, 1.63 + lag)
    felix.limbs[0].rotation.x = id === 'bundle' ? -1.42 : -.1
    witness.g.position.set(-3.71, 0, -.83 + lag)
    tenant.g.position.set(3.68, 0, -.38 + lag - lift * .31)
    tenant.g.rotation.y = Math.PI
    packs[1].position.set(1.34 - .47 * lift, .45 + .96 * lift, .15 + .99 * lift)
    packs[1].rotation.x = -.3 * lift
    for (const [i, boy] of boys.entries()) {
      boy.g.position.set(1.62 + (i ? 1 : -1) * .71 + .46 * lift, 0, -.83 + lift * 1.53)
      boy.g.rotation.y = i ? -.71 : .71
    }
    if (ctx.city && id === 'run') ctx.frame(0, 1.12, 2.44, 6.92, .66)
    else if (ctx.city && id === 'lamp') ctx.frame(-.4, 1.12, .26, 5.95, .55)
    else ctx.frame?.(.22 * lift, 1.12, .43 + lag * .71, 8.29 - lift * .43, .58)
  }
}
