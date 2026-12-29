import * as T from 'three'
import { horseFrames, seat } from '../../../src/people/horse-model.js'
import { kit } from '../../../art.js'
import { box, cyl, colours, prop, rock } from '../props.js'
import { clamp, towel, letter } from './household.js'

const { dark, trim, wood, gold, ivory } = colours
export function shutters(heir, pose) {
  return {
    seconds: 18,
    lines: [
      heir ? { at: 0, who: 'Prima', text: 'Budge up. I want the edge.' } :
        { at: 0, who: 'Bathkeeper', text: 'Neighbours too. Come in, all of you.' },
      { at: 5, who: 'Mettius', text: 'Water! The horse first.' },
      { at: 9, who: 'Mettius', text: 'Caesar’s taken Ariminum.' },
      { at: 13, who: 'Lucius', text: 'Leave this one open.' },
    ],
    run(ctx, t) { pose(t) },
  }
}
export function shelter({ root, actor, party, ctx, flags }) {
  const { hero, witness, tenant, felix } = party
  const heir = flags.witness !== 'keeper'
  const nysa = actor('nysa', 'nia', -2.41, -.77, .84)
  const flavia = actor('flavia', 'flavia', -.82, -.33, -.48)
  const door = [-1, 1].map(s => prop(root, () => {
    for (let i = 0; i < 6; i++) box(-s * (.12 + .24 * i), 1.53, 0, .228, 3.06, .14, wood)
    for (const y of [.4, 2.57]) box(-s * .72, y, .09, 1.43, .16, .091, dark)
    cyl(-s * 1.26, 1.29, .16, .102, .11, gold, 9, 1, 0, 0, Math.PI / 2)
  }, s * 1.46, 0, -2.35))
  // A lit threshold against the existing facade. The leaves fold outwards,
  // keeping the bunk visible in front of even a closed city door.
  for (const leaf of door) leaf.name = 'shelter leaf'
  const interior = prop(root, () => {
    box(0, 1.52, -.03, 2.92, 3.04, .06, 0x5e3822)
    for (const side of [-1,1]) {
      box(1.53 * side, 1.56, .04, .17, 3.12, .32, dark)
      cyl(side * 1.59, 2.13, .33, .18, .14, 0xa16a2a, 10, 1.29)
      rock(side * 1.59, 2.33, .33, .115, .21, .12, 0xffac22)
      rock(side * 1.59, 2.32, .43, .065, .15, .053, 0xfff7bf)
    }
    box(0, 3.12, .06, 3.31, .21, .33, wood)
  }, 0, 0, -2.39)
  interior.name = 'lit threshold'
  const bolt = prop(root, () => box(0, 0, 0, 1.51, .14, .13, gold), 0, 1.69, -2.14)
  const bunk = prop(root, () => {
    for (const x of [-1.22, 1.22]) box(x, .84, 0, .11, 1.68, 1.06, wood)
    for (const y of [.48, 1.58]) {
      box(0, y, 0, 2.41, .15, 1.08, trim)
      box(0, y + .15, 0, 2.29, .22, 1.01, ivory)
    }
  }, 0, 0, -1.88)
  const cloth = prop(root, towel)
  const paper = prop(root, letter)
  const palm = prop(root, () => {
    rock(0, 0, 0, .245, .098, .185, 0xdb865b)
    for (let i = 0; i < 4; i++) rock(-.126 + .079 * i, .02, .16, .049, .052, .145, 0xe5986c)
    rock(.175, .055, .075, .078, .083, .136, 0xe5986c, -.23)
  }, -.43, 1.11, .36)
  palm.name = 'Flavia’s palm'
  const tray = prop(root, () => {
    box(.4, .98, -.19, 2.19, .085, 1.39, wood)
    box(0, 1.036, 0, 1.22, .026, .74, 0x592b1d)
    for (const x of [-.54,.54]) box(x, .47, 0, .12, .94, .64, wood)
  }, -1.55, 0, .81)
  tray.name = 'counting table'
  const slip = prop(root, letter, -.73, 1.062, 1)
  slip.name = 'pay slip'
  slip.scale.setScalar(.48)
  slip.rotation.x = -Math.PI / 2
  const pay = Array.from({ length: 10 }, (_, i) => {
    const coin = prop(root, () => {
      cyl(0, 0, 0, .107, .044, 0xeae3d0, 16)
      cyl(0, .024, 0, .081, .009, 0xbebaa9, 14)
      rock(.013, .034, 0, .042, .009, .059, 0xfff6dc)
    })
    coin.name = 'denarius ' + (i + 1)
    return coin
  })
  const rider = actor('mettius', 'mettius', 0, 0)
  const horse = new T.Group()
  root.add(horse)

  horse.rotation.y = -Math.PI / 2
  const trough = prop(root, () => {
    box(0, .41, 0, 1.39, .82, 1.12, trim)
    box(0, .831, 0, 1.18, .04, .91, 0x68b7c7)
  }, -2.86, 0, 2.2)
  return ({ id, u, choice, film = 0 }) => {
    const end = id === 'pay'
    const time = end ? 18 : film
    const arrived = id === 'river' ? u : 1
    const tell = id === 'beds' ? u : 0
    const open = clamp((time - .41) / 2.64)
    const brake = clamp((time - 4.6) / 2.74)
    const reach = clamp((time - 7.31) / 1.61)
    const look = clamp((time - 13) / 2.31)
    const lag = 3.65 * (1 - arrived)
    hero.g.position.set(-.97 - .39 * reach, 0, 1.24 + lag)
    if (end) {
      hero.g.position.set(-2.63, 0, .14)
      hero.buckler.visible = false
    }
    hero.g.rotation.y = end ? 1.09 : -2.66 + 2.92 * (reach - look)
    hero.limbs[2].rotation.x = -1.46 * (reach - look)
    nysa.g.visible = !end
    nysa.limbs[2].rotation.x = -arrived + tell
    slip.visible = palm.visible = tray.visible = flavia.g.visible = end
    if (end) {
      flavia.g.position.set(-.88, 0, -.49)
      flavia.g.rotation.y = .14
      flavia.limbs[2].rotation.x = -.96
      flavia.joints[2].rotation.x = -.69
      // Anchor the model by the animated wrist, so the stack and the hand
      // stay together throughout the count, including on a rotated quay.
      const wrist = root.worldToLocal(flavia.joints[2].localToWorld(new T.Vector3(0, -.29, 0)))
      flavia.g.position.x += palm.position.x - wrist.x
      flavia.g.position.z += palm.position.z - .08 - wrist.z
      palm.position.y = Math.max(1.135, wrist.y)
      tenant.g.visible = witness.g.visible = felix.g.visible = false
    }
    tenant.g.position.set(3.15, 0, lag + 1.68 - 3.26 * open)
    tenant.g.rotation.y = -2.04 + .64 * open
    felix.g.rotation.y = -1.85 - .81 * open
    felix.g.position.set(2.67, 0, -.91 + lag - open * .93)
    witness.g.position.set(1.09 - open * .59, 0, .68 + lag - open * 2.16)
    witness.g.rotation.y = -1.33 - open * 2.02
    witness.limbs[0].rotation.x = -1.64 * Math.sin(open * Math.PI)
    paper.visible = id === 'beds' && choice === 'show'
    paper.position.set(-1.23, 1.08 + .33 * tell, .61)
    paper.rotation.x = -.18
    for (const [i, coin] of pay.entries()) {
      coin.visible = end
      const pass = clamp(u * 10 - i)
      const high = palm.position.y + .107 + (9 - i) * .045
      coin.position.set(-.43 + pass * (-1.58 + (i % 5) * .23),
        high + pass * (1.08 - high) + .29 * Math.sin(Math.PI * pass),
        .36 + pass * (.29 + .32 * Math.floor(i / 5)))
    }
    bolt.visible = !open
    bolt.position.x = -1.08 + arrived * 1.08 - 1.16 * clamp(2 * tell - 1)
    for (const [i, panel] of door.entries()) panel.rotation.y = (i ? 1 : -1) * open * (heir ? 1.46 : 2.68)
    cloth.visible = heir && open > 0
    cloth.position.set(.48 - open * .66, 1.02 + .34 * open + .71 * Math.sin(open * Math.PI), -.71 - .75 * open)
    bunk.visible = !!open
    trough.visible = time > 3.6 && !end
    horse.visible = rider.g.visible = time >= 4.6 && !end
    if (horse.visible && !horse.children.length) {
      for (const [[geometry]] of horseFrames('bay', { trot: true })) horse.add(new T.Mesh(geometry, kit.rigid))
    }
    const trot = Math.floor(brake * 26) % 8
    horse.children.forEach((m, i) => { m.visible = i === trot })
    const skid = ctx.still ? 1 : 1 - (1 - brake) ** 2
    horse.position.set(6.6 - 6.44 * skid, 0, 2.56)
    horse.rotation.x = .081 * Math.sin(brake * 3.14)
    rider.g.position.copy(horse.position)
    rider.g.position.y = seat - .59 + Math.sin(trot * Math.PI / 4) * .035
    rider.g.rotation.y = -1.56
    rider.body.rotation.x = -.37 * Math.sin(Math.PI * brake)
    for (const i of [1, 3]) {
      rider.limbs[i].rotation.x = -1.31
      rider.limbs[i].rotation.z = i === 1 ? -.76 : .76
      rider.joints[i].rotation.x = 1.24
    }
    ctx.closeShutters?.(root, clamp((time - 13) / 2))
    const follow = ctx.still ? 0 : clamp((time - 3.4) / 2) - look
    root.userData.setup = id + (time >= 5 ? '-horse' : '')
    root.userData.subjects = end ? [[-2.63, 1.53, .14], [-.43, 1.22, .36], [-1.55, 1.1, .81], [-.9, 1.77, -.3]] :
      [[hero.g.position.x, 1.33, hero.g.position.z], [-2.41, 1.42, -.77], [-1.06, 1.08, .61], [0, 1.69, -2.14],
        [1.09, 1.43, .68], [0, 1.45, 2.56]]
    if (end) ctx.frame?.(-1.42, 1.18, .49, 3.92, .94)
    else ctx.frame?.(0, 1.35, .16 + 1.3 * follow + .58 * lag, 8.54, .46)
  }
}
