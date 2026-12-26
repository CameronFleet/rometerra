import * as T from 'three'
import { station } from '../places.js'
import { box, cyl, rock, prop, colours, figure, bag } from '../props.js'

const { ivory, gold, dark, wood, brick, trim } = colours
export const dialogue = {
  letter: [['Flavia', 'The letter’s for Balbus.'], ['Lucius', 'He died yesterday.'], ['Flavia', 'His children didn’t. That seal gets them beds.']],
  meal: [['Flavia', 'I made those this morning. Mind your teeth.']],
  shield: [['Porter', 'Keep the shield. I’ve got the basket.']],
  tag: [['Lucius', 'The address is gone.'], ['Flavia', 'Show that eel to Felix, the bread boy.']],
  aisle: [['Flavia', 'Rostra means prows. These came from Antium.']],
  boy: [['Felix', 'I know that eel. Ask me after breakfast.']],
  map: [['Felix', 'Keep the forge on your right. See the wheat?']],
  share: [['Felix', 'Balbus has that eel on his bath towel.'], ['Flavia', 'It’s dark in there. Five asses for oil.']],
}
export function eel() {
  for (let i = 0; i <= 10; i++) {
    const x = (i - 5) * .069
    rock(x, .11 * Math.sin(i * .65), .075, .069, .057, .035, i < 8 ? gold : 0x24557a)
  }
  rock(-.36, .025, .11, .024, .024, .023, dark)
}
function bread() {
  rock(0, 0, 0, .48, .125, .43, 0xd9862f)
  for (let j = -1; j <= 1; j++) box(.17 * j, .112, 0, .052, .024, .48, 0xffcf67, 0, -.35)
}
export function street(place, ctx) {
  const { root, fixtures } = station(ctx, place)
  const local = ['forum', 'basilica', 'rostra'].includes(place)
  const flavia = place === 'forum' || place === 'rostra'
  const person = figure(root, flavia ? 'flavia' : 'runner:felix', local ? .91 : 2.29, local ? -.42 : .79, -.91, flavia ? 1 : .79)
  person.g.name = flavia ? 'flavia' : 'felix'
  const hero = figure(root, 'hero', -.86, 2.49, 2.76)
  if (place === 'forum') {
    prop(root, bag, 1.46, .36, .35)
    figure(root, 'porter:salt', -2.72, -1.94, .52)
  }
  const target = { x: local ? .91 : 0, z: local ? -.67 : .26 }
  const tag = prop(root, () => {
    box(0, 0, 0, .96, .57, .12, 0x944721)
    eel()
  }, -.58, .24, -.41)
  if (place === 'basilica') {
    prop(root, () => rock(0, .55, 0, .69, .76, .66, 0xddd0a2), 1.95, 0, -.95)
    tag.position.set(1.95, .64, -.33)
  }
  const peel = prop(root, () => {
    box(0, 0, 0, .94, .04, .83, wood)
    box(-.45, 0, .56, .115, .09, 1.41, wood, 0, -.66)
  })
  const jug = prop(root, () => {
    cyl(0, 0, 0, .29, .55, 0xc4723a, 9, 1.18)
    cyl(0, .28, 0, .39, .07, 0xf8c67d)
    cyl(0, .32, 0, .29, .036, 0x4baabf)
  })
  const loaf = prop(root, bread)
  const half = prop(root, bread)
  const ring = new T.Mesh(new T.RingGeometry(.64, .74, 32), new T.MeshBasicMaterial({ color: 0xffc62d, side: T.DoubleSide }))
  ring.material.defines = { RIGID_BODY: 1 }
  ring.rotation.x = -Math.PI / 2
  root.add(ring)
  function render(id, t, dt, action, moving) {
    const u = action
    const h = hero.g.position
    const lift = id === 'tag' && u > 0
    ctx.frame?.(lift ? -.22 : 0, 1, .42, lift ? 4.21 : id === 'walk' ? 8.28 : local ? 6.56 : 6.82, id === 'walk' ? .8 : .49)
    if (!moving && id !== 'walk') {
      hero.g.rotation.y = local ? 1.91 : id === 'share' ? 1.37 : 2.43
    }
    hero.buckler.visible = !!ctx.s.kit.shield
    hero.move(ctx.still ? 0 : t, dt, moving, action > 0)
    if (action > 0) hero.limbs[0].rotation.x = -1.4
    person.move(ctx.still ? 0 : t, dt, false)
    if (place === 'basilica' || id === 'share') person.rig.position.y = -.43 * (1 - u)
    if (id === 'share') {
      person.g.position.x = 2.29 - 1.47 * u
      person.limbs[0].rotation.x = -1.24 * u
    }
    if (fixtures.station && place === 'grain') fixtures.station.scale.y = 1 - .77 * u
    if (place === 'forum') {
      tag.rotation.x = -.94 + u * .71
      tag.position.set(-.18, .24 + 1.12 * u, -.41 + 1.69 * u)
      tag.scale.setScalar(1 + .32 * u)
    }
    if (lift) tag.rotation.y = Math.PI * 2 * Math.max(0, u * 2 - 1)
    tag.visible = place === 'forum' || place === 'basilica'
    jug.visible = id === 'jug' || id === 'map' || id === 'bake' && u < .4
    jug.position.set(-.19, .36 + (id === 'map' ? .8 : u * .8), .38)
    if (id === 'bake') {
      jug.position.set(-1 + .24 * Math.sin(5 * u * Math.PI), 1.54 + .24 * Math.sin(5 * u * Math.PI), .58)
      jug.rotation.z = -1.48 * Math.sin(5 * Math.PI * Math.min(.2, u))
    }
    loaf.visible = ['meal', 'bake', 'share'].includes(id)
    loaf.position.set(id === 'share' ? .61 * u : id === 'meal' ? h.x : 0, 1.21 + (id === 'meal' ? .36 * u : 0), id === 'meal' ? h.z - .56 : .36 - (id === 'bake' ? Math.sin(Math.PI * u) : 0))
    peel.visible = id === 'bake'
    peel.position.copy(loaf.position)
    peel.position.y -= .116
    if (id === 'bake') {
      const inOven = Math.min(1, Math.max(0, 5 * (u - .6)), 5 * (1 - u))
      loaf.position.set(0, 1.31, .46 - .91 * inOven)
      loaf.visible = u >= .8
      peel.position.set(0, 1.17, loaf.position.z)
      loaf.scale.y = .36 + .64 * u
    }
    else loaf.scale.y = 1
    half.visible = id === 'share' && u > .08
    if (id === 'share') {
      half.scale.set(.51, .9, .82)
      loaf.scale.set(1 - Math.min(.5, u * 4), .9, .82)
      half.position.set(-.07 - .62 * u, 1.21 - .09 * u, .38 + .59 * u)
      loaf.position.set(.09 + .46 * u, 1.21 + .08 * u, .38 + .66 * u)
    }
    ring.visible = id === 'walk'
    if (ring.visible) ring.position.set(person.g.position.x, .034, person.g.position.z)
  }
  return { root, render, hero, target, jug, person }
}
