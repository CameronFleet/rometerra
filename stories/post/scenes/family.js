import { station } from '../places.js'
import { figure } from '../props.js'
import { merchant, baths, clay } from './household.js'
import { stairs, muster } from './stairs.js'
import { shelter } from './shelter.js'

const scenes = { titus: merchant, baths, gaius: clay, kiln: clay, loom: stairs, capitol: muster, quay: shelter }
export const actions = {
  oil: 1.74, follow: 2.26, wick: 1.67, eel: 1.27, sign: 1.48, bench: .43, press: 2.34,
  fire: 2.75, room: 1.53, bucket: 1.87, rescue: 4.22, hill: .1, run: 2.73, lamp: 1.41,
  bundle: 1.89, river: 2.31, beds: 1.78, pay: 2.53,
}
export const choices = {
  sign: [['Prima signs', 'heir'], ['Keeper signs', 'keeper']],
  lamp: [['Light lamp', 'light'], ['Walk on', 'pass']],
  beds: [['Speak for them', 'speak'], ['Show letter', 'show']],
}
export const before = {
  sign: [['Prima', 'I’m the eldest. I can sign for all four of us.'], ['Bathkeeper', 'If I sign, all the neighbours get beds too.']],
  lamp: [['Attendant', 'A light for someone?']],
}
export const after = {
  oil: [['Titus', 'For a lamp? Good. I wouldn’t eat it.']],
  follow: [['Felix', 'That row. Mind the wet bit.'], ['Lucius', 'Which bit’s dry?']],
  wick: [['Bathkeeper', 'Balbus? Look for the stitching.']],
  eel: [['Prima', 'I did the blue bit. Father ran out of yellow.']],
  heir: [['Prima', 'Can I take his towel now?']],
  keeper: [['Bathkeeper', 'I’ll need more blankets.']],
  bench: [['Gaius', 'Careful. The ink’s running.']],
  press: [['Gaius', 'First one’s backwards. Read the other one.'], ['Lucius', 'The weavers’ stair. By the loom.']],
  room: [['Dama', 'The cloth’s on fire! Bucket, quick!']],
  bucket: [['Dama', 'Get her down the other stair!']],
  rescue: [['Tenant', 'My boys?'], ['Dama', 'Safe. They’re up on the Capitol.']],
  hill: [['Dama', 'Uphill from the loom. Downhill’s the Circus.']],
  light: [['Lucius', 'For Balbus.']],
  bundle: [['Tenant', 'There they are. Both of them.']],
  river: [['Nysa', 'Balbus is on my list. Where is he?']],
  show: [['Lucius', 'Read the line below his name.'], ['Nysa', 'It says his household too. In you come.']],
  pay: [['Flavia', 'Your rent.'], ['Lucius', 'Where will the eels sleep?'], ['Flavia', 'Six to a jar.']],
}
export function reply(id, choice, flags) {
  if (choice === 'speak') return [
    ['Lucius', 'He died. His family’s here.'],
    flags.witness === 'keeper' ? ['Bathkeeper', 'And the neighbours. I signed for them too.'] : ['Prima', 'I’m his daughter. That’s my mark.'],
  ]
  return after[choice || id] || []
}

export function family(ctx, place, flags) {
  const { root } = station(ctx, place)
  const cast = {}
  function actor(name, look, x, z, yaw = 0, size = 1) {
    const person = figure(root, look, x, z, yaw, size)
    person.g.name = name
    cast[name] = person
    return person
  }
  // Rebuild the party from durable evidence on every arrival. Nobody can be
  // stranded waiting for pathfinding on a previous floor or a discarded set.
  actor('hero', 'hero', -1.26, 1.24, 2.48)
  actor('felix', 'runner:felix', 1.83, 1.14, -1.24, .77)
  if (!['titus', 'baths'].includes(place))
    actor('witness', flags.witness === 'keeper' ? 'porter:bathkeeper' : 'livia:prima', 2.56, -.31, -.81)
  if (['loom', 'capitol', 'quay'].includes(place)) actor('tenant', 'vendor:tenant', 2.08, -.92, -.62)
  if (flags.ask) {
    actor('prima', 'livia:prima', -2.44, -.81, .41)
    actor('keeper', 'porter:bathkeeper', 2.44, -.81, -.41)
    cast.witness.g.visible = false
    return { root, cast, render() { ctx.frame?.(0, 1.18, .2, 7.41, .46) } }
  }
  const pose = scenes[place]({ root, actor, party: cast, place, ctx, flags })
  const render = (id, t, dt, progress, choice, film) => {
    const u = progress
    for (const a of Object.values(cast)) a.move(ctx.still ? 0 : t, dt, u > 0 && u < 1)
    cast.hero.buckler.visible = !!ctx.s.kit.shield
    if (place !== 'quay') ctx.frame?.(0, 1.18, .2, 7.41, .46)
    pose({ id, t, u, flags: ctx.data.flags || flags, choice, film })
  }
  return { root, render, cast, target: { x: 0, z: 0 } }
}
