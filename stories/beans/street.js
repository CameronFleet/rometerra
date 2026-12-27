// Nine Black Beans in the real city (stories/street.js plays it), all of it outside the Esquiline gate, round the fuller's house and the
// shrine at the pits. Everything Cameron may want changed about it is here: who stands where, what they say, what there is to do.
// The steps, the pay and the saves are in rules.js and stay as they are.
import { DoubleSide, CylinderGeometry, SphereGeometry } from 'three'
import { box, group, shape } from '../parts/props.js'
import { definition } from '../parts/bout.js'
import { guest, robbers } from './fights.js'
import { cloth, heap, letter, relief, shroud, stone, word } from './linen.js'
import { colours, lamp, pool, sole } from './set.js'
import { path } from './rules.js'

// What the engine asks of a step: everything he laid a hand on, in order, and what he chose.
const did = id => (key, ctx) => {
  const all = path(id, ctx.s).split(' ')
  return key ? { touched: true, path: [...all, key], choice: key } : { touched: true, path: all }
}
const plain = id => (_, ctx) => did(id)(null, ctx)

function bout(spec, health, phases, bite) {
  const def = definition({ ...spec, phases, opponents: health.map((max, i) => ({ ...spec.opponents[i], max })) })
  return Object.assign(def, { flee: 10, radius: 6, bite })
}
// The Ninth Guest wears a sheet until somebody has had a fight with him. He is a stout man, so under it only his legs are drawn: they
// walk below the hem, nothing else of him can come through.
function sheeted(fig) {
  const linen = shroud(fig.g, { h: 2.4, r: .5, hem: .66, sleeves: true, color: 0xb3c9dd })
  linen.position.y = .45
  fig.body.visible = false
  const move = fig.move
  let last
  fig.move = (t, dt, walk) => {
    if (last !== undefined && t - last > 4) { linen.visible = false; fig.body.visible = true }
    last = t
    linen.sleeves.forEach((arm, i) => arm.rotation.z = (i ? 1 : -1) * (.7 + .35 * Math.sin(t * 2.2 + i)))
    move(t, dt, walk)
  }
}
const wet = ({ body }) => { // the robbers' loot: his good linen over the shoulder
  // (Bent round his back, a hand's breadth outside his own cloak; his purse hangs over it.)
  const cape = shape(body, new CylinderGeometry(.36, .55, .82, 12, 1, true, Math.PI - .95, 1.9), colours.sheet, 0, 1.02, 0)
  cape.material.side = DoubleSide
  cape.scale.x = 1.25
}
const tablet = g => { const s = stone(g, 0, 1.45, 0); s.scale.setScalar(1.35); box(g, 0xcdbb9b, 0, .1, -.1, 2.7, .2, 1.1) }
// The cloth still on the stone, both faces come through.
const printed = g => {
  const c = group(g, 0, 1.45, .06)
  c.scale.setScalar(1.35)
  cloth(c).draw(1, (u, v) => [u, v, .04 + relief(u, v)], () => 1, () => .4)
}
const beans = (g, i) => { for (let k = 0; k < 5; k++) shape(g, new SphereGeometry(.1, 10, 8), colours.bean, .24 * Math.sin(k * 1.3 + i), .06, .24 * Math.cos(k * 1.3 + i)).scale.x = 1.4 }
const feet = g => { for (const [x, z, y] of [[-.42, .5, .3], [-.14, .62, -.1], [.16, .6, .1], [.44, .48, -.3]]) { const f = box(g, 0x6b4327, x, .07, z, .15, .13, .32); f.rotation.y = y } }
const washing = (g, named) => {
  for (const x of [-1.5, 1.5]) box(g, colours.oak, x, 1.35, 0, .12, 2.7, .12)
  box(g, colours.oak, 0, 2.62, 0, 3.2, .07, .07)
  if (!named) return
  box(g, colours.sheet, 0, 1.6, 0, 2.3, 2, .04)
  for (const x of [-1, 1]) box(g, colours.dark, x, 2.62, .05, .07, .22, .1)
  const name = word(g, 'SEXTVS', .5)
  name.position.set(0, 1.95, .04)
  const nine = word(g, 'VIIII', .42)
  nine.position.set(0, 1.25, .04)
}
const tub = g => {
  shape(g, new CylinderGeometry(.75, .66, .8, 22), colours.oak, 0, .4, 0)
  for (const y of [.18, .66]) shape(g, new CylinderGeometry(.78, .78, .06, 22), colours.bronze, 0, y, 0)
  shape(g, new CylinderGeometry(.68, .68, .04, 22), colours.water, 0, .82, 0)
}
const lights = [[780.4, -268.6], [783.4, -267], [786.4, -265.6], [789.4, -264.4]]
const trail = [[790.4, -279], [787.4, -277.6], [784, -276.6], [780.4, -275.4], [777, -272.8], [774.2, -271], [771.4, -269]]
const M = { x: 792, z: -284.4 }, sheet = { x: 769, z: -266 }, pits = { x: 796, z: -256 }

export const script = {
  name: 'Nine Black Beans',
  start: { x: 787.6, z: -281.4, who: 'minucius' },
  flags: kept => ({ ...kept }),
  people: {
    minucius: { name: 'Minucius', look: 'fuller:minucius', stays: at => at < 10 ? { x: 787.6, z: -281.4 } : at < 20 ? { x: 789.2, z: -282.4 } : 'with' },
    mason: { name: 'Stonecutter', look: 'porter:mason', stays: () => ({ x: 794.8, z: -282.8 }) },
    robber: { name: 'The man with the purse', look: 'looter', wear: wet, stays: at => at < 30 ? null : at < 50 ? { x: 770.4, z: -264.4 } : 'gone' },
    partner: { name: 'His partner', look: 'fuller:cutpurse', stays: at => at < 30 ? null : at < 50 ? { x: 767.2, z: -264.2 } : 'gone' },
    boy: { name: 'Sextus', role: 'a boy from the Esquiline', look: 'runner:beansboy', size: .64, stays: at => at < 30 ? null : at < 60 ? { x: 772.4, z: -266.4 } : at < 130 ? 'with' : { x: 783.4, z: -269.8 } },
    ghost: { name: 'The Ninth Guest', look: 'fuller:plug', wear: sheeted, sheds: true, stays: at => at < 80 ? null : pits },
  },
  items: {
    purse: { name: 'His mother’s purse', icon: 'coin', from: 50, until: 60, about: 'It belongs to Sextus’s mother.' },
    linen: { name: 'Wet sheet', icon: 'cloth', from: 60, until: 80, about: 'Minucius’s good sheet, with ink on it.' },
    light: { name: 'Lit taper', icon: 'lantern', from: 100, until: 110, about: 'For the lamps on the path to the pits.' },
    ledger: { name: 'The robbers’ book', icon: 'tablet', from: 130, about: 'Households, and what they own.' },
  },
  end: f => (f.choice === 'lamp' ? 'A tenth lamp burns by the nine, for the dead.' : 'Three masks hang under Sextus’s name, cut deep.') +
    ' Three men in sheets. Four rows of footprints.',
  things: {
    memorial: { at: { x: M.x, z: M.z }, parts: [{ draw: tablet }, { from: 20, until: 140, draw: printed }] },
    face: { tall: 3.4, at: { x: M.x, z: M.z + 2 }, face: M, stand: { x: M.x, z: M.z + 2.8 }, reach: 1.7 },
    ...Object.fromEntries(trail.map(([x, z], i) => ['beans' + i, { at: { x, z }, parts: [{ draw(g) { beans(g, i) } }] }])),
    ghostly: { at: sheet, parts: [
      { until: 40, draw(g) { const s = shroud(g, { h: 2.9, r: .75, hem: 1.05 }); s.position.y = .12; feet(g) } },
      { from: 40, until: 60, draw(g) { heap(g, 0, .02, .4, 2) } },
    ] },
    hem: { tall: 3.3, at: { x: sheet.x, z: sheet.z - 2 }, face: sheet, reach: 1.8 },
    tub: { at: { x: 746, z: -283 }, parts: [{ draw: tub }] },
    line: { at: { x: 749.4, z: -284.4 }, parts: [{ until: 80, draw(g) { washing(g, false) } }, { from: 80, draw(g) { washing(g, true) } }] },
    vat: { tall: 1.9, at: { x: 746, z: -281.2 }, face: { x: 746, z: -283 }, reach: 1.7 },
    shrine: { tall: 3.4, at: { x: 781.4, z: -270.4 }, face: { x: 782.3, z: -273.3 }, reach: 2 },
    ...Object.fromEntries(lights.map(([x, z], i) => ['light' + i, { at: { x, z }, parts: [
      { draw(g) { shape(g, new CylinderGeometry(.05, .09, .9, 8), colours.dark, 0, .45, 0); lamp(g, 0, .9, 0, 3).flame.visible = false } },
      { from: 110, draw(g) { lamp(g, 0, .9, 0, 3); pool(g, 0, 0, 1.4, .04) } },
    ] }])),
    path: { tall: 1.9, at: { x: 783.4, z: -265.4 }, face: { x: 783.4, z: -267 }, reach: 1.7 },
    prints: { at: { x: 779.2, z: -268.4 }, parts: [{ from: 130, draw(g) { for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) sole(g, -.9 + i * .6 + (k % 2 ? .1 : -.1), 1.1 - k * .55, Math.PI, 0x27527c, .04).scale.setScalar(1.7) } }] },
  },
  beats: [
    { steps: ['press'], who: 'minucius', verb: 'Talk', goal: 'Talk to Minucius, the fuller',
      say: () => [
        ['Minucius', 'I’ve washed that stone three times. Every night, another name.'],
        ['Lucius', 'What’s it say this time?'],
        ['Minucius', 'Nobody can read it. Here, take a wet cloth.'],
        ['Minucius', 'Press it on the stone. The ink will come off on it.'],
      ], buttons: [['Take the wet cloth', 'on']], proof: { press: plain('press') } },
    { steps: ['peel'], thing: 'face', place: 'The memorial', verb: 'Press', goal: 'Press the wet cloth on the memorial',
      near: ['Stonecutter', 'Hold it flat. Let the stone come through.'], within: 6,
      work: { label: 'Pressing the cloth on the stone', seconds: 2.8 }, proof: { peel: plain('peel') },
      after: [
        ['Lucius', 'Two faces. And something low down.'],
        ['Stonecutter', 'I left a space there for their youngest.'],
        ['Stonecutter', 'He was here just now, with a bag of beans.'],
        ['Minucius', 'Black beans! Look, all along the ground. Follow them.'],
      ] },
    { steps: ['trail', 'sheet'], thing: 'hem', place: 'The pale sheet', verb: 'Pull', goal: 'Follow the black beans',
      near: ['Minucius', 'That’s my good sheet! Why has it got four feet?'],
      work: { label: 'Pulling off the sheet', seconds: 2 }, proof: { trail: { arrived: true }, sheet: plain('sheet') },
      after: [['Sextus', 'That’s my mother’s purse! He’s got it!'], ['Minucius', 'And that’s my good sheet.']] },
    { steps: ['robbers'], who: 'robber', foes: ['robber', 'partner'], place: 'The robbers', verb: 'Fight', goal: 'Get the purse back',
      room: { x: 769, z: -265, r: 7 }, start: 'Tap the man with the purse · walk clear of the red',
      fight: () => {
        const def = bout(robbers, [24, 16], [{ at: .5, moves: ['charge', 'slash'], say: 'He’s in a hurry now. Step across his rush.' }], .11)
        def.foes[1].look = 'fuller:cutpurse'
        Object.assign(def.foes[1], { hit: 1, every: [5200, 6400] }) // (he only helps: real taps are slower than reckoned ones)
        return def
      },
      lost: 'Minucius · Up you get. They can’t run far in wet linen.',
      proof: { robbers: () => ({ status: 'won', dodged: true }) }, aloud: true,
      after: [['Sextus', 'He dropped it! He dropped the purse!']] },
    { steps: ['cart'], who: 'boy', item: 'purse', place: 'The robbers', verb: 'Talk', goal: 'Give the boy his mother’s purse',
      say: () => [
        ['Lucius', 'Here. Give it back to your mother.'],
        ['Sextus', 'I tried to follow them. I ran out of beans.'],
        ['Minucius', 'Look at the ink on this sheet! That’s writing.'],
        ['Minucius', 'Bring it to the tub by my house. You too, boy.'],
      ], buttons: [['Pick up the wet sheet', 'on']], proof: { cart: plain('cart') } },
    { steps: ['rinse', 'peg'], thing: 'vat', item: 'linen', place: 'Minucius’s house', verb: 'Rinse', goal: 'Rinse the sheet in the fuller’s tub',
      work: { label: 'Rinsing, wringing, pegging it up', seconds: 3.2 }, proof: { rinse: plain('rinse'), peg: plain('peg') },
      after: [
        ['Minucius', 'It comes through backwards. There, on the line.'],
        ['Sextus', 'Sextus. That’s me.'],
        ['Minucius', 'Yes. I can see you.'],
        ['Lucius', 'And a nine. Who writes a boy’s name with a nine?'],
        ['Sextus', 'There’s another sheet, by the pits! It’s walking!'],
      ] },
    { steps: ['drips', 'vow'], thing: 'shrine', place: 'Shrine at the pits', verb: 'Look', goal: 'Follow it to the shrine at the pits',
      say: () => [
        ['Lucius', 'The drips stop here. And nine black beans.'],
        ['Minucius', 'My father threw nine black beans for the dead.'],
        ['Lucius', 'That’s in May, Minucius.'],
        ['Minucius', 'You tell them to come back in May. Take a light.'],
      ], buttons: [['Promise the shrine a full lamp', 'vow'], ['Just take the light', 'road']],
      proof: { drips: { arrived: true }, vow: did('vow') },
      after: key => key === 'vow' ? [['Lucius', 'If we get back safely, I’ll bring oil.']] : null, aloud: true },
    { steps: ['wicks'], thing: 'path', item: 'light', place: 'The path to the pits', verb: 'Light', goal: 'Light the lamps on the path to the pits',
      work: { label: 'Lighting the lamps', seconds: 2.8 }, proof: { wicks: plain('wicks') },
      after: [
        ['Lucius', 'Did you hear that? Something moaned.'],
        ['Minucius', 'That was me.'],
        ['Lucius', 'Both times?'],
      ] },
    { steps: ['guest'], who: 'ghost', place: 'The pits', verb: 'Fight', goal: 'Stop the Ninth Guest at the pits',
      near: ['Minucius', 'It’s got feet! Ghosts haven’t got feet!'], within: 12, room: { x: pits.x, z: pits.z, r: 7 },
      start: 'His sheet’s off · tap him, and walk clear of the red',
      fight: () => {
        const def = bout(guest, [48], [
          { at: .67, moves: ['coins', 'swing'], say: 'A mask! There’s a man in there!' },
          { at: .34, moves: ['grab', 'swing', 'coins'], say: 'He’s puffing. Keep at it!' },
        ], .25)
        Object.assign(def.foes[0], { look: 'fuller:plug', hit: 1 })
        return def
      },
      lost: 'Minucius · Get your breath back. He’s only a man.',
      proof: { guest: () => ({ status: 'won', dodged: true }) } , aloud: true,
      after: [['The Ninth Guest', 'All right, all right! I give up!']] },
    { steps: ['book'], who: 'ghost', place: 'The pits', verb: 'Talk', goal: 'Ask the Ninth Guest what he’s doing here',
      say: () => [
        ['The Ninth Guest', 'Nobody looks at a ghost. They run. Then we go in.'],
        ['Lucius', 'You dropped a book. Households, and what they own.'],
        ['Lucius', '“Sextus. One purse. Two blankets.”'],
        ['Minucius', 'So that’s whose names they were. I owe that boy an apology.'],
      ], buttons: [['Take the book', 'on']], proof: { book: plain('book') },
      after: [['Sextus', 'Lucius? Come to the shrine. There are footprints.']] },
    { steps: ['prints', 'choice'], who: 'boy', place: 'Shrine at the pits', verb: 'Talk', goal: 'Look at the footprints with Sextus',
      say: f => [
        ...f.vow === 'vow' ? [['Lucius', 'Here’s the oil I promised. A full lamp.']] : [],
        ['Sextus', 'How many men were there?'],
        ['Lucius', 'Three.'],
        ['Sextus', 'Count the footprints again.'],
        ['Lucius', 'One, two, three. Four.'],
        ['Sextus', 'You saw them. What were they?'],
      ], buttons: [['Men in sheets. Here are their masks', 'masks'], ['Leave a lamp for the dead', 'lamp']], proof: { prints: plain('prints'), choice: did('choice') } },
  ],
}
