import { sites, venues } from '../../src/city/world.js'
import { actions as route, exit, access } from './rules.js'
import { convert } from './convert.js'
import { approach } from './thresholds.js'
import { street } from '../switch.js'
import { script } from './street.js'

const actors = {
  flavia: { name: 'Flavia', model: 'flavia', look: 'flavia' }, murrius: { name: 'Murrius', look: 'veteran' },
  thief: { name: 'Cutpurse', look: 'fuller:cutpurse' }, runner: { name: 'Runner', look: 'runner' },
  porter: { name: 'Porter', look: 'porter:salt' }, felix: { name: 'Felix', look: 'runner:felix' },
  prima: { name: 'Prima', look: 'livia:prima' }, keeper: { name: 'Bathkeeper', look: 'porter:bathkeeper' },
  ...Object.fromEntries(['gaius', 'dama', 'titus', 'nysa', 'mettius', 'tenant', 'attendant'].map(id => [id, { look: id }])),
}
const places = {
  flavia: { site: 'flavia' }, forum: { site: 'flavia' }, basilica: { venue: 'aemilia' }, baths: { venue: 'baths' }, capitol: { venue: 'capitol' }, quay: { site: 'nia' },
  ...Object.fromEntries(['water', 'grain', 'oven', 'titus', 'gaius', 'kiln', 'loom', 'rostra', 'forge', 'circus'].map(site => [site, { site }])),
}

// The shared host resolves the street contact and goals before loading models.
for (const [key, entry] of Object.entries(places)) {
  const at = entry.site ? sites[entry.site] : venues[entry.venue]
  const stop = approach(key, at)
  Object.assign(entry, { x: stop.x, z: stop.z, radius: .9, name: at.name })
}

// The generic strip's default action must never perform a hand gesture.
// Winning the bout and leaving the opening each settle on a single draft.
const actions = route.map(a => ({
  ...a, needs: { worked: true },
  ...(a.id === 'snatch' && {
    needs: { worked: true, phase: 1, dodged: true },
    awards: [{ key: 'bout', xp: { Brawling: 16 } }],
  }),
  ...(a.id === 'pay' && { exitOpening: true, awards: [{ key: 'rome', unlocks: access }] }),
}))

function skip({ at, flags, paid, data }) {
  const choices = { ...flags, ...data.post }
  if (choices.sign) choices.witness = choices.sign
  return exit({ at, flags: choices, paid }, true)
}

export const story = {
  id: 'post', v: 1, name: 'A Dead Man’s Post', cutOver: 50,
  cuts: {
    aisle: 'Across the Forum, to the baker’s boy', oil: 'Bread under one arm, and no oil for the lamp',
    room: 'Up through the Velabrum, the tablet still warm', run: 'Uphill, as fast as he can',
    river: 'Down to the river, all four of them',
  },
  start: { contact: 'flavia', place: 'flavia' }, actors, places, actions,
  replaces: ['prologue'], convert, skip,
  world: () => import('./world.js'),
  ...(street.post && { street: script }),
  files: ['story.js', 'street.js', 'convert.js', 'wages.js', 'practice.js', 'thresholds.js', 'rules.js', 'fights/first.js', 'fights/view.js', 'city.js', 'sight.js', 'hands.js', 'props.js', 'places.js', 'escort.js', 'world.js', 'scenes/door.js', 'scenes/round.js',
    'scenes/family.js', 'scenes/household.js', 'scenes/stairs.js', 'scenes/shelter.js'].map(f => 'stories/post/' + f),
}
