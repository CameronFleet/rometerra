import { box, cyl, rock, colours, prop } from '../props.js'
import { eel } from './round.js'

const { dark, wood, brick, ivory, gold, trim } = colours
const blue = 0x28627a
export const clamp = n => Math.min(1, Math.max(0, n))
export function lamp() {
  cyl(0, .09, 0, .25, .18, brick, 12, 1.22)
  cyl(0, .21, 0, .31, .08, gold, 12, .72)
  cyl(0, .27, 0, .062, .13, dark)
}
export function flame() {
  rock(0, .19, 0, .13, .23, .11, 0xff9528)
  rock(0, .16, .05, .091, .16, .09, 0xfff5a3)
}
export function towel() {
  box(0, 0, 0, 1.03, 1.38, .09, ivory)
  for (const y of [-.49, -.56, .48]) box(0, y, .054, 1.03, .034, .012, blue)
  for (let i = -4; i <= 4; i++) box(i * .11, -.72, 0, .06, .11, .07, trim)
  eel()
}
export function letter() {
  box(0, 0, 0, 1.22, .79, .06, ivory)
  for (let i = 0; i < 4; i++) box(-.08, .25 - i * .125, .045, .76 - i * .07, .033, .015, wood)
  cyl(.39, -.19, .062, .13, .066, 0xb4311f, 9, 1, 0, 0, Math.PI / 2)
}
function oil() {
  rock(0, .23, 0, .24, .27, .23, 0x667e43)
  cyl(0, .49, 0, .084, .22, 0x49633c)
  cyl(0, .62, 0, .11, .07, gold)
}
function tablet(fired) {
  box(0, 0, 0, 1.16, .76, .19, fired ? 0xb8552d : 0xc88d66)
  for (const y of [-.29, .29]) box(0, y, .11, 1.08, .063, .046, 0xe38447)
}
function address() {
  eel()
  for (let i = -3; i < 4; i++) box(i * .108, -.18, .055, .036, .08, .042, dark, i % 2 * .67)
}

export function merchant({ root, actor, party }) {
  const titus = actor('titus', 'titus', .55, -.97, -.4)
  const flask = prop(root, oil)
  const money = Array.from({ length: 5 }, () => prop(root, () => cyl(0, 0, 0, .11, .058, gold, 10)))
  prop(root, () => {
    box(0, .97, 0, 3.21, .21, 1.12, wood)
    for (const x of [-1.31, 1.31]) box(x, .47, 0, .15, .94, .79, dark)
    for (let j = -1; j < 2; j++) cyl(1.22, 1.39, .29 * j, .16, .61, brick, 9, .67)
  })
  party.hero.g.position.set(-1.26, 0, 1.17)
  party.felix.g.position.set(2.04, 0, 1.34)
  return ({ u }) => {
    for (const [i, coin] of money.entries()) {
      const p = clamp(u * 2 - i * .15)
      coin.position.set(-.84 + .97 * p, 1.14 + .3 * Math.sin(p * Math.PI) + i * .067, .41)
    }
    flask.position.set(.45 - 1.12 * u, 1.09 + .25 * Math.sin(u * Math.PI), .31)
    titus.limbs[0].rotation.x = -1.25 * u
    party.hero.limbs[2].rotation.x = -1.08 * u
  }
}

export function baths({ root, actor, party, ctx }) {
  const keeper = actor('keeper', 'porter:bathkeeper', 2.44, -.72, -.66)
  const prima = actor('prima', 'livia:prima', -2.4, -.78, .69)
  const curtain = prop(root, () => {
    for (let i = 0; i < 8; i++) box(i * .65, 0, 0, .66, 2.99, .14, i % 2 ? 0x366e67 : 0x41847b)
  }, -2.26, 1.56, -.38)
  prop(root, () => {
    box(0, 2.53, -1.57, 6.03, .21, .29, wood)
    for (let i = -4; i <= 4; i++) cyl(.66 * i, 2.55, -1.27, .082, .52, gold, 8, 1, 0, 0, Math.PI / 2)
    for (const x of [-1.57, 1.57]) {
      box(x, 1.79, -1.24, .91, 1.43, .12, x < 0 ? 0x973c2b : blue)
      if (x < 0) {
        rock(x, 1.82, -1.13, .24, .24, .061, gold)
        for (let i = 0; i < 8; i++) box(x, 1.82, -1.14, .74, .045, .04, gold, i * .4)
      } else for (const angle of [-.79, .79]) box(x, 1.81, -1.13, .85, .13, .04, ivory, angle)
      box(x, 1.29, -1.15, .93, .11, .04, trim)
    }
    cyl(1.19, .42, .65, .16, .84, wood)
    cyl(1.19, .84, .65, .38, .09, gold)
  })
  const cloth = prop(root, towel, 0, 1.8, -1.23)
  const wet = Array.from({ length: 3 }, () => prop(root, () => rock(0, 0, 0, .033, .079, .033, 0x6fc8d7)))
  const shade = prop(root, () => box(0, 1.77, -.96, 4.29, 1.58, .04, 0x273639))
  const flameTip = prop(root, flame, 1.19, 1.18, .65)
  prop(root, lamp, 1.19, .9, .65)
  const flask = prop(root, oil)
  const tag = prop(root, () => {
    box(0, 0, 0, .94, .55, .11, 0x914922)
    eel()
  })
  const page = prop(root, letter)
  const mark = prop(root, () => rock(0, 0, 0, .073, .11, .041, blue))
  return ({ id, u, t, choice }) => {
    const entering = id === 'follow'
    const signing = id === 'sign'
    const lit = !entering && (id !== 'wick' || u > .58)
    const hand = choice === 'heir' ? -1 : 1
    const narrow = ctx.portraitBath
    const landscape = ctx.city && globalThis.innerWidth > 1.9 * globalThis.innerHeight
    if (entering) party.felix.g.position.set(2.21 - 2.27 * u, 0, landscape ? 1.26 - 1.16 * u : 2.2 - 2.1 * u)
    else if (narrow) party.felix.g.position.set(1.58, 0, 1.78)
    else party.felix.g.position.set(2.21, 0, 1.26)
    // Leave clear space above both shoulders for the stitches and witnesses.
    if (narrow) party.hero.g.position.set(-1.28, 0, entering ? 2.28 - .53 * u : 1.75)
    else if (landscape && entering) party.hero.g.position.set(-1.33, 0, 1.77 - .4 * u)
    else party.hero.g.position.set(signing ? -.89 : -1.33, 0, entering ? 2.85 - 1.42 * u : 1.37)
    curtain.visible = entering
    curtain.scale.x = entering ? 1 - .97 * u : .03
    shade.visible = !lit
    flameTip.visible = lit
    if (!ctx.still) flameTip.scale.y = 1 + .13 * Math.sin(t * 13)
    flask.visible = id === 'wick'
    flask.position.set(.49 + .26 * u, 1.31 + .27 * Math.sin(u * Math.PI), .84)
    flask.rotation.z = -1.69 * Math.sin(Math.PI * u)
    cloth.position.z = -1.23 + (id === 'eel' ? .94 * u : 0)
    for (const [i, drop] of wet.entries()) {
      drop.visible = lit
      drop.position.set((i - 1) * .32, .98 - ((ctx.still ? .25 : t * .88) + i / 3) % 1, cloth.position.z)
    }
    tag.visible = id === 'eel'
    tag.position.set(-.93 + .96 * u, 1.09 + .24 * u, .62 - .51 * u)
    page.visible = signing
    mark.visible = signing && u > .64
    page.position.set(.91 * hand * u, 1.29, .25)
    mark.position.set(page.position.x - .17, 1.1, .33)
    for (const [s, a] of [[-1, prima], [1, keeper]]) {
      const approach = signing && s === hand ? u : 0
      a.g.position.set(s * (2.44 - approach * 1.18), 0, -.81 + .42 * approach)
      a.limbs[s < 0 ? 2 : 0].rotation.x = -1.38 * approach
    }
    if (narrow) ctx.frame(0, 1.15, entering ? .6 : .27, entering ? 8.36 : 6.03, entering ? .83 : .81)
    else if (ctx.city && (id === 'eel' || signing || landscape))
      ctx.frame(0, 1.27, 0, 5.35, .51)
    else if (id === 'eel' && u > .5 && !ctx.still) ctx.frame?.(0, 1.38, -.11, 7.02 - u * 3.37, .32)
  }
}

export function clay({ root, actor, party, place }) {
  const gaius = actor('gaius', 'gaius', 1.49, -.89, -.84)
  const kiln = place === 'kiln'
  party.hero.g.position.set(-1.59, 0, 1.37)
  party.felix.g.position.set(2.76, 0, .84)
  party.witness.g.position.set(-2.68, 0, -1.06)
  if (!kiln) prop(root, () => {
    box(0, .92, 0, 3.4, .16, 1.49, wood)
    for (const x of [-1.33, 1.33]) box(x, .45, 0, .18, .9, 1.11, dark)
  })
  const pad = prop(root, () => tablet(kiln))
  const first = prop(pad, address, 0, 0, .05)
  first.scale.x = kiln ? 1 : -1
  const copy = prop(root, tablet)
  const second = prop(copy, address, 0, 0, .05)
  const tag = prop(root, () => {
    box(0, 0, 0, .96, .57, .12, 0x944721)
    eel()
  })
  const tongs = prop(root, () => {
    for (const x of [-.52, .52]) box(x, 0, .81, .06, .064, 1.81, dark, 0, -.41 * x)
  })
  return ({ id, u }) => {
    const press = id === 'press'
    const rise = Math.sin(Math.PI * u)
    // A damp tag leaves a reversed mark. Pressing blank clay into
    // that impression turns the address the right way round again.
    const stamp = press ? clamp(u / .4) : 0
    const turn = press ? clamp((u - .4) / .6) : 0
    const lift = Math.sin(turn * Math.PI)
    const fold = Math.sin(turn * 2 * Math.PI)
    if (press) {
      gaius.g.position.x = 1.49 - .88 * lift
      gaius.g.rotation.y = -.84 - .36 * lift
    }
    tag.visible = !kiln && !press
    tag.position.set(-.65 + (id === 'bench' ? u * 1.71 : 0), 2.08 - (id === 'bench' ? u * .68 : .73 * Math.sin(stamp * Math.PI)), .04)
    tag.rotation.x = -.56 - 3.93 * Math.sin(stamp * Math.PI)
    first.visible = kiln || stamp >= 1
    second.visible = turn >= .5
    pad.position.set(kiln ? 0 : -.65, kiln ? 1.21 : 1.14, kiln ? .51 - 1.42 * rise : .04)
    pad.rotation.x = -1.36 + (kiln ? u * .79 : 0)
    copy.visible = !kiln
    copy.position.set(.65 - 1.3 * lift, 1.14 + .28 * lift + .51 * Math.abs(fold) + .54 * turn ** 6, .04)
    copy.rotation.x = -1.36 + .88 * turn ** 5
    copy.rotation.y = Math.PI * lift
    tongs.visible = kiln
    tongs.position.copy(pad.position)
    gaius.body.rotation.x = .44 * rise
    gaius.limbs[0].rotation.x = -1.18 * (press ? lift : rise)
    party.hero.limbs[2].rotation.x = -1.19 * rise
  }
}
