// The Weight of Water in the real city (stories/street.js plays it). Everything Cameron may want changed about it is here:
// who stands where, what they say, what there is to do. The steps, the pay and the saves are in rules.js and stay as they are.
// The queue is on the open ground before the Porticus Minucia, where Rome hands out its corn (behind it its roof hid them all); the river part is at Nonius's quay, the rest in Ostia.
import { group, part, sack, bowl, gold, oak, red, rope, teal } from './kit.js'
import { cart, desk, lamp, seal, tablet } from './props.js'
import { CX } from '../../src/ostia/ostia.js'
import { QUAYS } from '../../src/ostia/barge.js'
import { work } from './rules.js'
import { journey } from '../../src/map/roads.js'

const port = (x, z, yaw) => ({ x: CX + x, z, ...(yaw !== undefined && { yaw }) })
const quay = (x, z) => ({ x: QUAYS.rome.x + x, z: QUAYS.rome.z + z })
const did = (id, last) => ({ path: work[id].map(k => k.includes('|') ? last : k), seconds: 3, ...(last && { choice: last }) })
const won = { status: 'won', dodged: true }
const STORE = port(27, -93), TEMPLES = port(98.5, -29)

// What they carry, so that one sees who is who.
const shoulder = wet => ({ body }) => { const s = sack(body, .66, 1.7, 0, wet); s.scale.setScalar(.6); s.rotation.x = 1.5 } // (lying on it, beside his head)
const bowls = ({ g }) => { bowl(g, -.34, 1.05, .42).scale.setScalar(.6); const b = bowl(g, .34, 1.05, .42); b.scale.setScalar(.6); seal(b, 0, -.05, .4, true).scale.setScalar(.6) }
const post = (g, lit) => {
  part(g, 'post', oak, 0, .9, 0, .16, 1.8, .16)
  part(g, 'block', oak, .18, 1.72, 0, .5, .09, .12)
  if (lit) lamp(g, .3, 1.95, 0).g.scale.setScalar(.8)
}

// The two fights of the story in the street, by the street's own rules.
const man = (name, look, max, more) => ({ name, look, level: 5, kit: {}, max, acc: 10, def: 10, hit: 1, speed: 4, reach: 1.6, walk: 2, every: [2900, 3700], first: 1500, ...more })
const minders = () => ({ title: 'The minders', street: true, fair: true, slow: 1.2, bite: .13, flee: 14, foes: [
  man('The first minder', 'clodian:bassus', 36, { moves: ['swing', 'charge'] }),
  man('The second minder', 'porter:seizer', 18, { moves: ['charge'], every: [5200, 6400], first: 4200 }),
], phases: [{ at: .5, moves: ['charge', 'haymaker'], say: 'He lowers his shoulder. Step aside.' }] })
const gang = () => ({ title: 'The rope gang', street: true, fair: true, slow: 1.12, bite: .1, flee: 14, foes: [
  man('The end man', 'hilarus:second', 44, { moves: ['grab', 'sweep'] }),
  man('The dockhand', 'runner:mate', 18, { moves: ['swing'], every: [5200, 6400], first: 4400 }),
], phases: [{ at: .5, moves: ['grab', 'smash'], say: 'He swings the hook. Get clear!' }] })

export const script = {
  name: 'The Weight of Water',
  start: { x: -272.6, z: -16.6, yaw: 2.2, who: 'prima' },
  flags: kept => ({ ...kept }),
  people: {
    // (Called out, they run clear of the queue, and the fight waits for them there: meet. First in the list, so both of them are there when it begins.)
    minder: { name: 'Minder', look: 'clodian:bassus', pace: 5.5, stays: at => at < 10 ? { x: -268.5, z: -11.6 } : at < 20 ? { x: -271.6, z: -7.4 } : at < 60 ? 'gone' : null },
    second: { name: 'Minder', look: 'porter:seizer', pace: 5.5, stays: at => at < 10 ? { x: -270.9, z: -10.9 } : at < 20 ? { x: -274.6, z: -8.4 } : at < 60 ? 'gone' : null },
    // (Prima, Flavia and Rufus have places of their own in the Forum.)
    prima: { name: 'Prima', look: 'vendor:prima', instead: 'vendor', stays: at => at < 50 ? { x: -272.6, z: -16.6, yaw: 2.2 } : at < 140 ? null : quay(4.4, -7) },
    clerk: { name: 'Clerk', look: 'scribe', stays: at => at < 140 ? { x: -267.6, z: -17 } : null },
    claimant: { name: 'Claimant', look: 'eques', wear: bowls, stays: at => at < 40 ? { x: -269.4, z: -17.4 } : at < 140 ? null : quay(8.4, -8.6) },
    brother: { name: 'Brother', look: 'porter:brother', wear: shoulder(true), stays: at => at < 40 ? { x: -274.6, z: -17.4 } : null },
    // (The same man, off the river: he comes up the bank to the lamp he steered by.)
    landed: { name: 'Brother', look: 'porter:brother', wear: shoulder(true), stays: at => at < 40 || at >= 140 ? null : at < 50 ? quay(1.2, -7.6) : quay(-.6, -10.4) },
    nysa: { name: 'Nysa', city: 'nia' },
    // (He keeps at Lucius's heels through the fight too: wherever it ends, the two of them are close enough for one picture.)
    philippus: { name: 'Philippus', look: 'porter:weigher', stays: at => at < 80 ? port(89.1, -95.9) : at < 140 ? 'with' : port(-86, -96) },
    carter: { name: 'Carter', look: 'porter:carter', stays: () => port(101, -30.4) },
    gang: { name: 'Dockhand', look: 'hilarus:second', stays: at => at < 140 ? port(-86, -103.6) : at < 150 ? 'gone' : null },
    mate: { name: 'Dockhand', look: 'runner:mate', stays: at => at < 140 ? port(-83.4, -102) : at < 150 ? 'gone' : null },
    flavia: { name: 'Flavia', look: 'flavia', instead: 'flavia', stays: at => at < 140 ? null : quay(7.4, -5) },
    rufus: { name: 'Rufus', look: 'rufus', instead: 'rufus', stays: at => at < 140 ? null : quay(3, -10) },
  },
  items: {
    seal: { name: 'Dolphin seal', icon: 'tablet', from: 30, until: 90, about: 'A dolphin with two tails, off the second bowl.' },
    roll: { name: 'Roll of names', icon: 'scroll', from: 30, until: 170, about: 'Everyone who gets free grain. Aulus is on it, and Aulus is dead.' },
    lamp: { name: 'Nysa’s second lamp', icon: 'lantern', from: 40, until: 50, about: 'For the post by the river. One light’s no good.' },
    wet: { name: 'Wet sack', icon: 'water', from: 70, until: 80, about: 'Red band. It drips down your back.' },
    dry: { name: 'Dry sack', icon: 'grain', from: 160, about: 'Dry all the way through. It’s for Prima.' },
  },
  end: 'Dead Aulus is off the roll, and Prima is on it. The grain is dry again.',
  things: {
    bowl: { at: { x: -269.4, z: -15.4 }, face: { x: -268, z: -15 }, tall: 1.9, parts: [
      { draw(g) { const d = desk(g); d.scale.setScalar(.62); d.position.set(1.5, 0, .2); d.rotation.y = Math.PI / 2; bowl(g, 1.4, .72, -.5).scale.setScalar(.7); for (const z of [1.7, 2.3]) sack(g, 1.7, .5, z) } },
      { until: 30, draw(g) { bowl(g, 1.35, .72, .4).scale.setScalar(.7); seal(g, 1.2, .78, .4, true).scale.setScalar(.5) } },
    ] },
    high: { at: quay(-3, -13), tall: 2.6, parts: [
      { until: 50, draw(g) { const p = group(g, -.9, 0, 0); post(p, false) } },
      { from: 50, draw(g) { const p = group(g, -.9, 0, 0); post(p, true) } },
    ] },
    low: { at: quay(1.6, 9), parts: [
      { until: 40, draw(g) { post(g, false) } },
      { from: 40, draw(g) { post(g, true) } },
    ] },
    ship: { at: port(52, -105.6), tall: 2, parts: [
      { draw(g) { sack(g, .9, .5, -1.3, true, teal); sack(g, -.9, .5, -1.4, true, teal) } },
      { until: 70, draw(g) { sack(g, 0, .5, -1.25, true, red) } },
    ] },
    door: { at: STORE, face: port(27, -90.6), tall: 2.7, parts: [
      { draw(g) { part(g, 'block', oak, 0, 1.1, 3.3, 1.2, 1.5, .1); seal(g, 0, 1.35, 3.18, true).rotation.y = Math.PI } },
      { draw(g) { sack(g, 1.3, .5, 2.4) } },
    ] },
    // Wet heels from the warehouse to the cart, laid along the way he would walk.
    prints: { at: { x: (STORE.x + TEMPLES.x) / 2, z: (STORE.z + TEMPLES.z) / 2 }, parts: [
      { from: 90, until: 130, draw(g) {
        const mid = { x: (STORE.x + TEMPLES.x) / 2, z: (STORE.z + TEMPLES.z) / 2 }, way = [STORE, ...journey(STORE, TEMPLES, 0) || []]
        let left = 2, n = 0
        for (let i = 1; i < way.length; i++) {
          const a = way[i - 1], b = way[i], l = Math.hypot(b.x - a.x, b.z - a.z), yaw = Math.atan2(b.x - a.x, b.z - a.z)
          for (; left < l; left += 1.5) {
            const s = n++ % 2 ? .2 : -.2, x = a.x + (b.x - a.x) * left / l + Math.cos(yaw) * s, z = a.z + (b.z - a.z) * left / l - Math.sin(yaw) * s
            part(g, 'pot', teal, x - mid.x, .03, z - mid.z, .24, .03, .46, 0, 0, yaw)
          }
          left -= l
        }
      } },
    ] },
    cart: { at: TEMPLES, parts: [{ draw(g) { cart(g).g.rotation.y = .3 } }] },
    line: { at: port(-88, -105), parts: [
      { until: 140, draw(g) {
        for (const s of [-1, 1]) part(g, 'post', rope, s * .5, .12, -1.6, .08, 3, .08, 0, Math.PI / 2)
        for (let i = 0; i < 4; i++) part(g, 'pot', red, -.6 + i * .4, .16, -.6 + .13 * Math.sin(i * 2), .27, .26, .3)
      } },
      { from: 140, draw(g) { for (const [x, z] of [[-.9, -1.3], [0, -1.5], [.9, -1.2]]) sack(g, x, .5, z) } },
    ] },
    load: { at: port(-23, -107), face: port(-26, -110), tall: 2, parts: [
      { until: 150, draw(g) { for (const [x, z] of [[1.1, -.9], [1.9, -.2], [1.2, .7]]) sack(g, x, .5, z) } },
    ] },
    crane: { at: quay(3, 3), tall: 2.6, parts: [
      { draw(g) {
        part(g, 'block', oak, 1.6, 2, -.6, .3, 4, .3)
        part(g, 'block', rope, .75, 3.8, -.6, 2.1, .2, .2)
        part(g, 'block', oak, 1.15, 3.2, -.6, .14, 1.4, .14, .8)
        part(g, 'post', rope, -.15, 2.6, -.6, .06, 2.3, .06)
        for (const [x, z] of [[2.6, .3], [3.2, -.5]]) sack(g, x, .5, z)
      } },
      { until: 160, draw(g) { part(g, 'wire', gold, -.15, 1.5, -.6, .4, .46, .6); sack(g, -.15, .75, -.6) } },
      { from: 160, draw(g) { part(g, 'wire', gold, -.15, 1.5, -.6, .4, .46, .6) } },
    ] },
  },
  beats: [
    { steps: ['queue'], who: 'prima', place: 'Porticus Minucia', verb: 'Talk', goal: 'Join Prima in the grain queue',
      say: () => [
        ['Clerk', 'Aulus, son of Gaius?'],
        ['Claimant', 'Here.'],
        ['Prima', 'Uncle Aulus! How was the funeral?'],
        ['Lucius', 'His?'],
        ['Prima', 'I buried him myself. And look, he’s getting a second bowl.'],
      ], buttons: [['Stop the man with two bowls', 'on']],
      proof: { queue: did('queue') }, aloud: true,
      after: [['Minder', 'Plenty left. Go round again.']] },
    { steps: ['minders'], who: 'minder', foes: ['minder', 'second'], place: 'Porticus Minucia', verb: 'Fight', goal: 'Drive off his minders',
      meet: true, room: { x: -272.5, z: -9, r: 6 }, start: 'Tap a minder to fight · walk clear of the red', fight: minders,
      lost: 'Prima · Get your breath back. They’re only paid by the hour.',
      proof: { minders: won }, aloud: true, after: [['Minder', 'Enough!']] },
    { steps: ['seal'], thing: 'bowl', place: 'Porticus Minucia', verb: 'Lift', goal: 'Lift the seal off the second bowl',
      work: { label: 'Prising the seal off', seconds: 2 }, proof: { seal: did('seal') },
      after: [
        ['Prima', 'A dolphin with two tails. Keep it. Here, take the names as well.'],
        ['Brother', 'This grain came up from Ostia, dripping. My sister Nysa’s expecting another boat. She’s at Salt Quay.'],
      ] },
    { steps: ['lamps'], who: 'nysa', place: 'Salt Quay', verb: 'Talk', goal: 'Ask Nysa about the boat from Ostia',
      say: () => [
        ['Nysa', 'That’s my brother out there again. He can’t see the shoal.'],
        ['Nysa', 'One light’s no good. My low lamp’s on its post. Take the other.'],
        ['Nysa', 'Hang it on the high post, by the barge. From his boat they look like one.'],
      ], buttons: [['Take the lamp', 'on']], proof: { lamps: did('lamps') } },
    { steps: ['guide'], thing: 'high', item: 'lamp', place: 'The river bank', verb: 'Hang', goal: 'Hang the lamp on the high post by the river',
      work: { label: 'Hanging the lamp', seconds: 2.2 }, proof: { guide: did('guide') },
      after: [
        ['Brother', 'I saw both lights! I could do with a little less river in the boat.'],
        ['Brother', 'Ask Philippus, at the grain scales in Ostia. Nonius’s barge goes there, just down the bank.'],
      ] },
    { steps: ['scales'], who: 'philippus', place: 'The grain scales, Ostia', verb: 'Talk', goal: 'Take the barge to Ostia and find Philippus',
      say: () => [
        ['Philippus', 'We pay by weight here. This one’s dry as dust. See the red band?'],
        ['Philippus', 'Bring me the one with that band from the ship.'],
      ], buttons: [['Fetch the red band', 'on']], proof: { scales: did('scales') } },
    { steps: ['sack'], thing: 'ship', place: 'The grain ship', verb: 'Lift', goal: 'Fetch the sack with the red band from the ship',
      work: { label: 'Lifting the sack', seconds: 2.2 }, proof: { sack: did('sack') }, aloud: true,
      after: [['Lucius', 'It’s dripping down my back.']] },
    { steps: ['weigh'], who: 'philippus', item: 'wet', place: 'The grain scales', verb: 'Talk', goal: 'Bring the wet sack to the scales',
      say: () => [
        ['Philippus', 'That’s a good weight.'],
        ['Lucius', 'How much of it can you bake?'],
        ['Philippus', 'Ah. Half of it’s river. The dry ones go into that warehouse, under seal.'],
      ], buttons: [['Have a look at the seal', 'on']], proof: { weigh: did('weigh') } },
    { steps: ['copy'], thing: 'door', item: 'seal', place: 'The bonded warehouse', verb: 'Compare', goal: 'Compare the seals at the warehouse',
      work: { label: 'Holding the seals together', seconds: 2.2 }, proof: { copy: did('copy') }, aloud: true,
      after: [['Philippus', 'Two tails on each one! Quick, follow those wet tracks!']] },
    { steps: ['tracks', 'board', 'ride'], who: 'carter', place: 'The four temples', verb: 'Talk', goal: 'Follow the wet tracks to the cart',
      near: ['Lucius', 'There’s the cart.'], within: 14,
      say: () => [
        ['Carter', 'Got room for one more empty sack.'],
        ['Lucius', 'I’ve had no breakfast. I’ll do.'],
        ['Carter', 'Look under the cover, then. And keep your head down.'],
      ], buttons: [['Look under the cover', 'on']],
      work: { label: 'Looking under the cover', seconds: 2.4 },
      proof: { tracks: did('tracks'), board: did('board'), ride: { landed: 'ride' } },
      after: [
        ['Lucius', 'Half of every sack is gone. And they soak the rest!'],
        ['Carter', 'The dry half goes out by the small boats, at the far end of the quay. Four men on a rope.'],
      ] },
    { steps: ['gang', 'haul'], who: 'gang', foes: ['gang', 'mate'], place: 'The small boats', verb: 'Fight', goal: 'Stop the rope gang by the small boats',
      near: ['Philippus', 'That’s them! Stop that rope!'], within: 20, room: { ...port(-85, -103), r: 6 },
      start: 'The hook grabs in a straight line · walk clear of the red', fight: gang,
      lost: 'Philippus · Sit down a moment. That load’s too heavy to run.',
      proof: { gang: won, haul: did('haul') },
      after: [
        ['Philippus', 'They’ve left a list with the load. Read it out.'],
        ['Lucius', 'Aulus! So this is where his grain went.'],
        ['Philippus', 'I’ll buy anything you bring me. Within reason. No water.'],
        ['Philippus', 'Now get these dry sacks home. Nonius is waiting at the landing.'],
      ] },
    { steps: ['load'], thing: 'load', place: 'The barge landing', verb: 'Roll', goal: 'Load the dry sacks onto Nonius’s barge',
      work: { label: 'Rolling the sacks aboard', seconds: 2.8 }, proof: { load: did('load') }, aloud: true,
      after: [['Nonius', 'Sit where I can see you. Last time I counted you as cargo.']] },
    { steps: ['crane'], thing: 'crane', place: 'The quay in Rome', verb: 'Unhook', goal: 'Sail home and unhook the dry sack',
      work: { label: 'Unhooking the sack', seconds: 2 }, proof: { crane: did('crane') }, aloud: true,
      after: [['Lucius', 'Dry all the way through.']] },
    { steps: ['settle', 'basket'], who: 'prima', item: ['roll', 'dry'], place: 'The quay in Rome', verb: 'Talk', goal: 'Take the roll to Prima',
      say: () => [
        ['Flavia', 'Forty-five denarii. Read it loud enough for the back of the queue.'],
        ['Rufus', 'Seventy-five if you let me do the talking.'],
        ['Prima', 'Put it on Flavia’s board and we’ll all hear it. Take his purse and we won’t.'],
      ], buttons: [['Read it out · 45 denarii', 'flavia'], ['Take Rufus’s purse · 75 denarii', 'rufus']],
      proof: { settle: key => did('settle', key), basket: { landed: 'basket' } },
      after: key => [
        ...key === 'rufus' ? [['Lucius', 'You tell them. But I want her name in his place.'], ['Rufus', 'Done. Sir, turn your collar up and go.']] :
          [['Lucius', 'Aulus, son of Gaius. Still drawing two measures a day.'], ['Flavia', 'You, sir, take a shovel. Start with that heap.']],
        ['Prima', 'There. I’m on the roll. Uncle always said I’d get his share.'],
      ] },
  ],
}
