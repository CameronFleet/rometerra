// The Double Toll in the real city (stories/street.js plays it): who stands where, what they say, what there is to do.
// The steps, the pay and the saves are in rules.js and stay as they are.
// The big baths are the Baths of Titus here, less than half as far as Caracalla's: he goes there and back on foot.
import { CylinderGeometry, IcosahedronGeometry, OctahedronGeometry, SphereGeometry } from 'three'
import { FOES } from '../../src/arena/arena.js'
import { box, shape } from '../parts/props.js'
import { paths, roads } from './rules.js'

const from = (n, spot) => at => at >= n ? spot : null
const until = (n, spot) => at => at < n ? spot : 'gone'
const RED = 0xc3261b, GOLD = 0xffcb75, WOOD = 0x7a4321, DARK = 0x4c2820

// The red towel over a shoulder, the ball made of washing: one sees at once who is meant.
function towel({ body }) {
  box(body, RED, .24, 1.42, 0, .27, .13, .8)
  for (const z of [-.41, .41]) {
    box(body, RED, .28, 1.14, z, .27, .56, .09)
    box(body, GOLD, .28, .94, z * 1.03, .27, .06, .09)
  }
}
function ball({ body }) {
  shape(body, new IcosahedronGeometry(.25, 1), RED, .5, 1, .28)
  box(body, GOLD, .5, 1, .28, .52, .06, .1)
}
function tunic(g, x, y, z, color, cross) {
  box(g, color, x, y, z, .46, .74, .07)
  for (const s of [-1, 1]) box(g, color, x + s * .3, y + .25, z, .2, .22, .07)
  if (cross) for (const a of [.6, -.8]) box(g, 0x2e8a45, x + .06, y + .1, z + .045, .24, .055, .02).rotation.z = a
}
function pegs(g) {
  box(g, WOOD, 0, 1.9, -1.5, 3, .14, .08)
  for (const [i, color] of [0xf3e3bf, 0xc9a25e, 0xf3e3bf, 0x8fa3ad].entries()) {
    const x = -1.12 + i * .75
    box(g, GOLD, x, 1.9, -1.42, .07, .07, .16)
    tunic(g, x, 1.42, -1.4, color, i === 0 || i === 2)
  }
}
const chest = open => g => {
  box(g, WOOD, 0, .32, -1.3, 1.1, .6, .62)
  for (const x of [-.4, .4]) box(g, DARK, x, .32, -.985, .09, .6, .03)
  const lid = box(g, 0x8d5a28, 0, open ? .95 : .68, open ? -1.62 : -1.3, 1.16, .12, .68)
  if (open) lid.rotation.x = -1.2
  else box(g, GOLD, 0, .56, -.97, .16, .2, .05)
}
function brazier(g) {
  shape(g, new CylinderGeometry(.36, .2, .3, 12), 0x8a5a2c, 0, .75, -1.1)
  for (const [x, z] of [[-.2, -1.2], [.2, -1.2], [0, -.9]]) box(g, DARK, x, .32, z, .05, .64, .05)
}
function coals(g) {
  for (let i = 0; i < 6; i++) {
    const m = shape(g, new OctahedronGeometry(.12, 0), i % 2 ? 0xff7a1c : 0xffb040, Math.sin(i * 2.4) * .17, .94, -1.1 + Math.cos(i * 2.4) * .17)
    m.material.emissive.setHex(0xb03a08)
  }
}
function hook(g) {
  box(g, WOOD, 0, 1.05, -1.4, .1, 2.1, .1)
  box(g, WOOD, 0, 2.05, -1.4, .9, .09, .09)
  tunic(g, 0, 1.5, -1.32, 0x5d7f95)
  for (let i = 0; i < 5; i++) shape(g, new SphereGeometry(.035, 6, 5), GOLD, -.16 + i * .08, 1.15, -1.27)
}

const done = (id, key) => ({ touched: true, path: [...paths[id].split(' '), ...key ? [key] : []] })
const proof = {
  ...Object.fromEntries(Object.keys(paths).map(id => [id, () => done(id)])),
  ...Object.fromEntries(Object.keys(roads).map(id => [id, () => ({ arrived: true, carried: id === 'home' })])),
  collector: () => ({ status: 'won', dodged: true }),
  plug: () => ({ status: 'won', dodged: true }),
  list: key => ({ ...done('list', key), choice: key }),
}

// Where Syrus waits inside at each thing to do. On the door side of the pegs the picture would be taken from behind the tunics.
const INSIDE = { 10: { x: 105.8, z: 39.5 }, 20: { x: 105.7, z: 34.5 }, 30: { x: 106.7, z: 27.3 } }

export const script = {
  name: 'The Double Toll',
  start: { x: 104, z: 50, yaw: .5, who: 'syrus' },
  flags: f => ({ ...f }),
  people: {
    syrus: { name: 'Syrus', look: 'fuller:syrus', stays: at => INSIDE[at] || (at >= 40 && at < 70 ? 'with' : { x: 104, z: 50 }) },
    pylades: { name: 'Pylades', look: 'porter:bathkeeper', stays: at => at < 60 ? { x: 106, z: 25.9 } : { x: 106.2, z: 52.3 } },
    collector: { name: 'Collector', look: 'runner:collector', wear: towel, stays: until(60, { x: 122, z: 50 }) },
    washer: { name: 'Washer', look: 'nia:laundress', stays: from(0, { x: 460, z: -3.6 }) },
    thrower: { name: 'Thrower', look: 'arena', wear: ball, stays: from(0, { x: 463, z: -2 }) },
    catcher: { name: 'Catcher', look: 'runner:groom', stays: from(0, { x: 457, z: -2.4 }) },
    // (On the level forecourt west of the steps: the red never lies in them.)
    plug: { name: 'Bath Plug', look: 'fuller:plug', wear: towel, stays: until(140, { x: 450.4, z: -3 }) },
  },
  items: {
    key: { name: 'Little key', icon: 'fittings', from: 20, until: 30, about: 'It was behind the collar. Syrus paid twice for losing it.' },
    half: { name: 'Half a waxed list', icon: 'tablet', from: 30, until: 70, about: 'Names, and sums. The wax has run.' },
    list: { name: 'The whole list', icon: 'tablet', from: 70, about: 'Who paid, and who paid twice.' },
    coins: { name: 'Coins from the hem', icon: 'basket', from: 120, about: 'They belong to the people on the list.' },
  },
  end: f => f.list === 'sell' ? 'Pylades has his list and you have his money. Syrus undresses in a barrel now.' : 'Everybody on the list knows now. Syrus has his money, and a spare tunic for tomorrow.',
  things: {
    pegs: { tall: 2.7, at: { x: 104.6, z: 41, yaw: Math.PI / 2 }, face: { x: 103.2, z: 41 }, stand: { x: 104.6, z: 41 }, parts: [{ draw: pegs }] },
    chest: { tall: 1.7, at: { x: 107.4, z: 34, yaw: -Math.PI / 2 }, face: { x: 108.7, z: 34 }, stand: { x: 107.4, z: 34 }, parts: [{ until: 30, draw: chest(false) }, { from: 30, draw: chest(true) }] },
    brazier: { tall: 1.9, at: { x: 104.6, z: 27, yaw: Math.PI / 2 }, face: { x: 103.5, z: 27 }, stand: { x: 104.6, z: 27 }, parts: [{ draw: brazier }, { flame: true, draw: coals }] },
    hook: { tall: 2.8, at: { x: 455.5, z: -4 }, face: { x: 455.5, z: -5.4 }, stand: { x: 454.7, z: -4.4 }, parts: [{ draw: hook }] },
  },
  beats: [
    { steps: ['pegs'], who: 'syrus', place: 'The Balneum', verb: 'Talk', goal: 'Help Syrus at the baths',
      say: () => [
        ['Syrus', 'Lost my tunic twice in there. Paid for it three times.'],
        ['Syrus', 'Mine has a crooked green cross. Look on the pegs inside.'],
      ], buttons: [['Go in and look', 'on']] },
    { steps: ['chest'], thing: 'pegs', place: 'The Balneum', verb: 'Search', goal: 'Find the green cross on the pegs inside',
      work: { label: 'Looking through the tunics', seconds: 2.4 },
      after: [
        ['Lucius', 'Two green crosses. And a key, behind the collar.'],
        ['Syrus', 'That’s the key he charged me for losing!'],
        ['Syrus', 'Try the chest, further in, by the cold plunge.'],
      ] },
    { steps: ['heat'], thing: 'chest', item: 'key', place: 'The Balneum', verb: 'Open', goal: 'Try the key on the chest by the cold plunge',
      work: { label: 'Turning the key', seconds: 2 },
      after: [
        ['Lucius', 'A red towel. Half a list is stuck to it with wax.'],
        ['Syrus', 'Warm it over the coals in the next room. Gently.'],
      ] },
    { steps: ['steam'], thing: 'brazier', item: 'half', place: 'The Balneum', verb: 'Warm', goal: 'Warm the wax over the coals',
      work: { label: 'Warming the wax', seconds: 2.6 },
      after: [
        ['Pylades', 'That’s my list of households.'],
        ['Syrus', 'There’s my name. Twice!'],
        ['Pylades', 'The man in the red towel has the rest. He’s outside.'],
      ] },
    { steps: ['chase', 'collector'], who: 'collector', place: 'Outside the Balneum', verb: 'Fight', goal: 'Stop the man with the red towel outside',
      room: { x: 122, z: 50, r: 5 }, within: 15, near: ['Syrus', 'That’s him! He takes the money at the door.'],
      start: 'Tap him to fight · walk clear of the red',
      fight: () => ({ title: 'The collector', fair: true, slow: 1.1, bite: .16,
        foes: [{ ...FOES.ursus, name: 'Collector', look: 'runner:collector', kit: {}, acc: 15, hit: 3, max: 42, moves: ['swing', 'charge'], every: [2800, 3600], first: 2200 }] }),
      lost: 'Syrus · Sit down a moment. He won’t leave without his list.', aloud: true,
      after: [['Collector', 'Take it! I only carry the towels.']] },
    { steps: ['join'], who: 'syrus', item: 'half', place: 'Outside the Balneum', verb: 'Talk', goal: 'Show Syrus the other half of the list',
      say: () => [
        ['Lucius', 'The two halves fit. There’s a red laundry mark on them.'],
        ['Syrus', 'Those towels go to the big baths. They come back wet.'],
        ['Syrus', 'The Baths of Titus, past the Colosseum. Ask the washer. I’ll wait here.'],
      ], buttons: [['Off to the big baths', 'on']] },
    { steps: ['trail', 'ball'], who: 'washer', item: 'list', place: 'Baths of Titus', verb: 'Talk', goal: 'Find the washer at the Baths of Titus',
      say: () => [
        ['Washer', 'My red towels? They’ve made a ball out of my washing.'],
        ['Lucius', 'I’ll get it back for you.'],
      ], buttons: [['Catch the ball', 'on']],
      work: { label: 'Catching the ball', seconds: 2.4 },
      after: [
        ['Thrower', 'Good catch! It’s the Bath Plug’s ball. All of this is his.'],
        ['Washer', 'That’s his tunic, on the hook. It’s very heavy to wash.'],
      ] },
    { steps: ['pool', 'swim', 'hem'], thing: 'hook', place: 'Baths of Titus', verb: 'Look', goal: 'Look at the tunic on the hook',
      work: { label: 'Pulling the loose thread', seconds: 2.4 },
      after: [
        ['Lucius', 'Coins! The whole hem is full of them.'],
        ['Bath Plug', 'My tunic.'],
        ['Lucius', 'Your money?'],
        ['Bath Plug', 'My tunic.'],
      ] },
    { steps: ['yard', 'plug'], who: 'plug', place: 'Baths of Titus', verb: 'Fight', goal: 'Wrestle the Bath Plug for the money',
      room: { x: 450, z: -2.5, r: 5 }, start: 'Tap him to fight · walk clear of the red',
      fight: () => ({ title: 'The Bath Plug', fair: true, slow: 1.1, bite: .15,
        foes: [{ ...FOES.ursus, name: 'Bath Plug', look: 'fuller:plug', kit: {}, acc: 16, hit: 3, max: 48, moves: ['charge', 'swing'], every: [2800, 3600], first: 2200 }],
        phases: [{ at: .5, moves: ['grab', 'smash'], pace: .95, say: 'Mind his grip.' }] }),
      lost: 'Washer · Get your breath back, dear. He’s slow, and he’s still there.', aloud: true,
      after: [['Bath Plug', 'Enough. Take it. Leave me the tunic.']] },
    { steps: ['home', 'list'], who: 'syrus', item: ['list', 'coins'], place: 'The Balneum', verb: 'Talk', goal: 'Take the coins back to Syrus at the Balneum',
      say: () => [
        ['Lucius', 'Your money. It was sewn into his hem.'],
        ['Syrus', 'Every coin! And everybody else’s. What about the list?'],
        ['Pylades', 'Twenty denarii for the list. Nobody needs to know.'],
      ], buttons: [['Pin it up, to warn everybody', 'warn'], ['Sell it to Pylades · 20 denarii', 'sell']] },
  ],
}
for (const beat of script.beats) beat.proof = proof
