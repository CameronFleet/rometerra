import * as T from 'three'
import { prop, box, rock, cyl, colours, free } from './props.js'
import { letter } from './scenes/household.js'

const { gold, dark, ivory, wood } = colours
const clamp = x => Math.min(1, Math.max(0, x))
const spot = (name, x, y, z, choice, wrong) => ({ name, x, y, z, choice, wrong })
const step = (hint, ...spots) => ({ hint, spots })
const one = (name, x, y, z) => step(name, spot(name, x, y, z))
const people = () => step('Walk to Prima or the keeper', spot('Prima', -2.44, 1.34, -.81, 'heir'), spot('Keeper', 2.44, 1.34, -.81, 'keeper'))
const tow = () => step('Find the stitched eel',
  spot('Sun', -1.57, 1.8, -1.13, null, ['Bather', 'Mine. My wife sewed that sun.']),
  spot('Eel', 0, 1.8, -1.13),
  spot('Cross', 1.57, 1.8, -1.13, null, ['Porter', 'Leave my cross where it is.']))
const queue = () => step('Look for the blue tail',
  spot('Red tie', .11, .45, .58, null, ['Woman', 'That’s my washing.']),
  spot('Blue tail', 1.34, .45, .58),
  spot('Green tie', 2.57, .45, .58, null, ['Boy', 'Careful! There’s eggs in there.']))
const coin = () => one('Count from Flavia’s hand', -.43, 1.23, .36)
const stalk = i => spot('Ear ' + i, -1.2 + i * .8, 1.26, .52)
const stairs = i => {
  const u = i / 6
  if (i % 3) {
    const next = u + 1 / 6
    return step('One step at a time. Stay close.',
      spot('Next tread', .31 + .69 * Math.sin(next * Math.PI * 2), 2.37 - 2.31 * next, -2.08 + 4.38 * next),
      spot('Too far', -1.06, .19, 2.37, null, ['Tenant', 'Don’t run off! Wait for me.']))
  }
  return one(i === 3 ? 'Wait for her. Take her hand.' : 'Stay beside her', 1.43 + .69 * Math.sin(u * Math.PI * 2), 3.29 - 2.31 * u, -2.08 + 4.38 * u)
}
// VIA, the first word of the street address. Each segment accepts a
// continuous stroke or an individual tap, including at the corners.
const path = [[-1.3, 1.36], [-1, .84], [-.7, 1.36], [-.24, 1.36], [-.24, .84],
  [.27, .84], [.65, 1.36], [1.03, .84], [.45, 1.07], [.85, 1.07]]
const jobs = {
  letter: [one('Talk to Flavia', .91, 1.3, -.42)],
  meal: [step('Bread for you, or save it in the bag', spot('Bread', -1, 1.21, .62, 'eat'), spot('Bag', 1.46, .36, .35, 'save'))],
  shield: [one('Lift the painted shield', -.2, 1.12, .8), one('Slip it onto your arm', -1.02, 1.1, 1.23)],
  tag: [one('Pick up the rent tag', -.18, .25, -.41), one('Turn it towards the light', -.18, .8, .44)],
  aisle: [one('Go with Flavia', .91, 1.3, -.42)],
  boy: [one('Find the eel on the flour sack', 1.95, .64, -.33), one('Ask the baker’s boy', .91, .77, -.42)],
  jug: [one('Lower the jug', -.19, .55, .38), one('Lift it by the rim', -.19, .81, .38),
    ...[-.35, .68, 1.7].map((x, i) => step('Short strides. Keep the jug level.',
      ...[-.35, .68, 1.7].slice(i).map(x => spot('Paving ' + x, x, .07, 1.86))))],
  map: [one('Follow Felix to the wheat field', 2.29, 1, .79)],
  hill: [one('Follow Felix uphill', -1.87, .98, .32)],
  wheat: [step('Cut each golden ear', ...Array.from({ length: 4 }, (_, i) => stalk(i)))],
  bake: [one('Tip the jug', -1, 1.5, .58), one('Fold the dough', -.24, 1.26, .46), one('Press it flat', .23, 1.26, .46),
    one('Slide the peel into the oven', 0, 1.34, -.46), one('Lift the golden loaf out', 0, 1.34, -.42)],
  share: [one('Break the loaf', 0, 1.21, .36), one('Give Felix half', 1.56, .97, .79)],
  oil: [one('Slide five asses to Titus', -.84, 1.29, .41), one('Take the flask', -.11, 1.55, .31)],
  follow: [one('Follow Felix', 2.21, .91, 2.2), one('Slip through the curtain', 0, 1.2, -.38)],
  wick: [one('Tip the flask', .49, 1.5, .84), one('Touch the wick', 1.19, 1.14, .65)],
  eel: [tow(), one('Hold the tag to the stitch', -.45, 1.21, .36)],
  sign: [people()],
  bench: [one('Take the damp tag', -.65, 2.08, .04), one('Give Gaius the wet tag', 1.49, 1.32, -.89)],
  press: [...path.map(([x, y]) => one('Trace the letters in the clay', x, y, .83)),
    one('Lift the blank pad', .65, 1.29, .04), one('Press the pads together', -.65, 1.52, .04)],
  fire: [one('Grip the tongs', 0, 1.23, .84), one('Draw the tablet out', 0, 1.21, -.91)],
  room: [one('Ask Dama about the smoke', -2.82, 1.21, 1.52)],
  bucket: [one('Lift the bucket', -1.69, .62, 2.38), one('Pass it to Dama', -2.82, 1.47, 1.52)],
  rescue: Array.from({ length: 6 }, (_, i) => stairs(i)),
  run: [one('Catch the boys at the muster', 1, .86, -.76), one('Show them the tablet', -.57, 1.21, 3.39)],
  lamp: [step('Light the lamp or go to the boys', spot('Lamp', -1.94, 1.38, -.17, 'light'), spot('Boys', 1, .86, -.76, 'pass'))],
  bundle: [queue()],
  river: [one('Go to Nysa at the door', -2.41, 1.29, -.77)],
  beds: [step('Speak to Nysa or show her the seal', spot('Nysa', -2.41, 1.26, -.77, 'speak'), spot('Seal', -1.06, 1.08, .61, 'show')), one('Draw back the bolt', 0, 1.69, -2.14)],
  pay: Array.from({ length: 10 }, coin),
}

export function hands(ctx, set, id, tell, done) {
  const group = new T.Group()
  set.root.add(group)
  const hero = set.cast?.hero || set.hero
  let index = 0, u = 0, to = 0, wait = 0, heat = 0, branch, walking, finished = false
  const steps = jobs[id]
  let ears = new Set(), focus = [], props = []
  const add = (draw, ...pos) => prop(group, draw, ...pos)
  if (id === 'shield') props.push(add(() => {
    cyl(0, 0, 0, .52, .12, 0x266372, 16, 1, 0, 0, Math.PI / 2)
    rock(0, 0, .1, .21, .21, .13, gold)
    for (const s of [-1, 1]) box(s * .32, 0, .08, .19, .08, .03, ivory)
  }))
  if (id === 'wheat') {
    for (const p of steps[0].spots) props.push(add(() => {
      box(0, .51, 0, .058, 1, .07, 0x98a438)
      for (let k = 0; k < 4; k++) for (const s of [-1, 1])
        rock(.084 * s, .97 + k * .14, 0, .084, .17, .1, gold, -.43 * s)
    }, p.x, 0, p.z))
    props.push(add(() => box(0, 0, 0, .79, .069, .13, ivory)))
  }
  if (id === 'bake') {
    props.push(add(() => cyl(0, 0, 0, .035, .57, 0x6ed7ec)))
    props.push(add(() => rock(0, 0, 0, .49, .16, .44, 0xffe5af)))
  }
  if (id === 'press') {
    props.push(add(() => box(0, 1.11, .72, 3.01, .91, .19, 0xbf7242)))
    for (const [i, [x, y]] of path.entries()) {
      const [px, py] = path[i - 1] || path[i]
      if (![0, 3, 5, 8].includes(i)) {
        for (const c of [0xf4b777, 0x633520]) {
          const mark = add(() => box(0, 0, 0, Math.hypot(x - px, y - py), .053, .021, c, Math.atan2(y - py, x - px)),
            (x + px) / 2, (y + py) / 2, c === 0xf4b777 ? .83 : .86)
          mark.userData.stroke = c === 0xf4b777 ? 0 : i + 1
          props.push(mark)
        }
      }
    }
    props.push(add(() => cyl(0, .37, 0, .039, .78, dark, 8, .25, -.61)))
  }
  if (id === 'beds') props.push(add(letter, -1.23, 1.08, .61))
  // A transparent picking volume surrounds each physical target. Give every
  // candidate the same light, including the two wrong towels and bundles.
  const geometry = new T.SphereGeometry(.46, 10, 8)
  const pick = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 })
  const bright = ['lamp', 'room', 'bucket', 'rescue'].includes(id)
  const rim = new T.RingGeometry(bright ? .31 : .34, .38, 32)
  const glow = new T.MeshBasicMaterial({ color: 0xffdf79, transparent: true, opacity: .77, side: T.DoubleSide, depthTest: false })
  // These meshes already inherit the surveyed floor from their station.
  // A second terrain sample would lift the rings above the Capitol.
  glow.defines = { RIGID_BODY: 1 }
  if (bright) glow.opacity = 1
  const markers = Array.from({ length: 4 }, () => {
    const ball = new T.Mesh(geometry, pick)
    // The gold rim is drawn over clothing and props. Its hit volume must
    // sit in front of those same surfaces, even on the far side of a hand.
    ball.raycast = function (ray, hits) {
      if (!this.visible) return
      const first = hits.length
      T.Mesh.prototype.raycast.call(this, ray, hits)
      for (let i = first; i < hits.length; i++) hits[i].distance *= .001
    }
    const ring = new T.Mesh(rim, glow)
    ring.renderOrder = 8
    ball.add(ring)
    group.add(ball)
    return ball
  })
  // The foot of the stair is still tappable if Lucius runs ahead.
  if (id === 'rescue') {
    const shortcut = markers[1].children[0]
    shortcut.material = glow.clone()
    shortcut.material.opacity = .28
  }
  function light(line) {
    const task = steps[index]
    focus = !task || wait > 0 || walking || u < to ? [] : task.spots.filter(p => !ears.has(p))
    markers.forEach((m, i) => {
      const p = focus[i]
      m.visible = !!p
      m.name = p ? 'touch:' + p.name : ''
      m.children[0].raycast = () => {}
      if (p) {
        if (id === 'letter') group.worldToLocal(set.person.g.localToWorld(m.position.set(0, p.y, 0)))
        else if (id === 'follow' && !index) m.position.set(p.x, p.y, set.cast.felix.g.position.z)
        else m.position.set(p.x, p.y, p.z)
        m.scale.setScalar(id === 'press' && index < path.length ? .7 : 1)
      }
    })
    if (task && (line || focus.length)) tell(task.hint, line)
  }
  function accept(p) {
    if (id === 'jug' && index >= 2 && p !== focus[0]) {
      index = 0
      to = u = 0
      return light(['Felix', 'Wet feet! Fill it again. Short steps.'])
    }
    if (p.wrong) return light(p.wrong)
    branch = p.choice || branch
    if (id === 'wheat') {
      ears.add(p)
      to = ears.size / 4
      props.at(-1).position.set(p.x, .72, .63)
      if (ears.size === 4) index++
    } else {
      if (id === 'bake' && index === 4 && heat < 2) return light(['Felix', 'Still pale. Give it a moment.'])
      index++
      to = index / steps.length
      if (id === 'press') to = index <= path.length ? .4 * index / path.length : index === path.length + 1 ? .7 : 1
      if (id === 'rescue' && index === 3) wait = 1.05
    }
    ctx.sound?.('tap')
    light()
  }
  function tap(hit) {
    if (finished || walking || !focus.length) return false
    const m = markers.includes(hit.dragObject) ? hit.dragObject : hit.object
    const pt = hit.point && set.root.worldToLocal(new T.Vector3(hit.point.x, hit.point.y || 0, hit.point.z))
    let p = focus[markers.indexOf(m)]
    if (!p && pt) p = focus.map(p => [p, pt.distanceTo(p)]).sort((a,b) => a[1] - b[1]).find(([,d]) => d < .74)?.[0]
    if (!p) return false
    if ((id === 'eel' && !index) || id === 'sign') {
      const from = hero?.g.position.x ?? -1.33
      walking = { from, p, age: 0, duration: Math.max(.55, Math.abs(p.x - from) * .47) }
      light()
    } else accept(p)
    return true
  }
  function tick(dt, t) {
    if (finished) return
    if (!ctx.still && !bright) glow.opacity = .65 + .26 * Math.sin(t * 5)
    if (walking) {
      const w = walking
      w.age += dt
      const x = w.from + (w.p.x - w.from) * clamp(w.age / w.duration)
      if (hero) {
        hero.g.position.set(x, 0, .48)
        hero.g.rotation.y = w.age < w.duration ? Math.sign(w.p.x - w.from) * 1.57 : Math.PI
        hero.move(t, dt, true)
      }
      if (w.age >= w.duration) {
        walking = null
        lastX = w.p.x
        accept(w.p)
      }
    }
    if (wait > 0) {
      wait = Math.max(0, wait - dt)
      if (!wait) light(['Tenant', 'Ready now. Slowly.'])
    }
    if (u < to) {
      const speed = { press: to <= .4 ? 1.2 : .43, pay: .36, wheat: .48, rescue: .23, bake: .32 }[id] || .48
      u = Math.min(to, u + dt * speed)
      if (u === to) light(wait ? ['Tenant', 'Stop. Let me catch my breath.'] : undefined)
    }
    if (id === 'bake' && index === 4 && u === to) {
      const old = heat
      heat += dt
      if (old < 2 && heat >= 2) light(['Felix', 'Golden! Out it comes.'])
      if (heat > 9) {
        heat = 0
        index = 1
        u = to = .2
        light(['Felix', 'Charcoal. I’ve got more dough.'])
      }
    }
    if (id === 'jug' && u >= .4) {
      const stride = (u - .4) * 5
      const x = -1.35 + stride * 1.02
      if (hero) {
        hero.g.position.set(x, 0, 1.86)
        hero.g.rotation.y = 1.57
        hero.move(t, dt, u < to)
        hero.limbs[2].rotation.x = -1.28
      }
      set.jug.position.set(x + .39, 1.08, 1.63)
      set.jug.rotation.z = ctx.still ? 0 : .19 * Math.sin(stride * Math.PI * 2)
    }
    if (id === 'map' || id === 'hill') {
      const boy = set.cast?.felix || set.person
      const side = id === 'hill' ? -1 : 1
      boy.g.position.set(side * (id === 'hill' ? 1.87 : 2.29) + .75 * side * u, 0, (id === 'hill' ? .32 : .79) - 2.68 * u)
      boy.g.rotation.y = side * 2.31
      boy.move(t, dt, u > 0)
      boy.limbs[2].rotation.x = -1.62
    }
    if (id === 'shield') props[0].position.set(-.2 - .82 * clamp(u * 2), 1.12 + .22 * Math.sin(u * Math.PI * 2), .8 + .43 * clamp(u * 2))
    if (id === 'wheat') {
      for (let i = 0; i < 4; i++) props[i].visible = !ears.has(steps[0].spots[i])
      const blade = props[4]
      blade.visible = u < to
      blade.rotation.z = (to - u) * 5
    }
    if (id === 'bake') {
      const [water, dough] = props
      water.visible = u > .03 && u < .2
      water.position.set(-.54, 1.55, .53)
      dough.visible = u < .73 || index === 4 && heat < 2
      dough.position.set(0, 1.26, .46 - .91 * clamp((u - .6) * 5))
      dough.scale.y = 1.2 - .7 * Math.abs(Math.sin(5 * Math.PI * u))
    }
    if (hero && ['press', 'bake', 'wheat'].includes(id)) hero.g.position.x = id === 'press' ? -2.36 : -2.29
    if (id === 'press') {
      for (const m of props) m.visible = index <= path.length && (m.userData.stroke || 0) <= index
      const [x,y] = path[Math.max(0, Math.min(index - 1, path.length - 1))]
      props.at(-1).position.set(x, y, .91)
      if (index <= path.length) ctx.frame?.(-.52, 1.18, .72, 4.95, .3)
    }
    if (id === 'beds') props[0].visible = !branch

    if (id === 'eel' || id === 'sign') {
      if (hero && walking) lastX = hero.g.position.x
      else if (hero && ctx.portraitBath && index) {
        // Step back from the middle peg as the tag comes forward. Stay
        // by the chosen witness while the letter changes hands.
        if (id === 'eel') hero.g.position.x = T.MathUtils.lerp(lastX, -1.54, Math.min(1, u * 2))
        else hero.g.position.set(lastX * (.8 - .3 * u), 0, .48)
      } else if (hero) hero.g.position.x = lastX
    }
    if (u === 1) {
      finished = true
      done(branch)
    }
  }
  let lastX = hero?.g.position.x
  light()
  return { tap, tick, get progress() { return u }, get choice() { return branch }, dispose() { free(group) } }
}
