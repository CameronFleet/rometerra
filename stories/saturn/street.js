// Dust at Saturn in the real city (stories/street.js plays it): who stands where, what they say, what there is to do.
// The steps, the pay and the saves are in story.js and stay as they are.
import * as T from 'three'
import { FOES } from '../../src/arena/arena.js'
import { box, shape } from '../parts/props.js'
import { batches } from './props.js'

const from = (n, spot, before = null) => at => at >= n ? spot : before
const until = (n, spot) => at => at < n ? spot : 'gone'
// Out in the open square, clear of the Basilica Julia: Ursus and his brother (or the stranger) are fought there. They walk down there when the talk is over.
const SQUARE = { x: -34, z: -23 }
// Round Corax, Aquila and Lucius: the passers-by go round them while they talk.
const DOOR = { x: -40.6, z: -7.8, r: 4 }
const enlisted = f => f.crew === 'oratory' // Ursus is on Corax's watch list; else he had to be fought
let known = {} // what he has chosen so far: who is to be stopped follows from it

// A lamp on a stand, and its flame.
const flame = (g, x, y, z, r, tall = 2.2) => {
  for (const [k, color, glow, dz] of [[1, 0xff7a1c, 0xe04a08, 0], [.58, 0xffd860, 0xe8a820, r * .45]]) {
    const m = shape(g, new T.OctahedronGeometry(r * k, 0).scale(1, tall, 1).translate(0, r * k * tall * .8, 0), color, x, y, z + dz)
    m.material.emissive.setHex(glow)
  }
}
const lampAt = [[-1.4, -1.4], [1.4, -1.4]]
function lamps(g) {
  for (const [x, z] of lampAt) {
    shape(g, new T.CylinderGeometry(.05, .15, 1.15, 8), 0x8a5a2c, x, .57, z)
    shape(g, new T.CylinderGeometry(.26, .12, .15, 10), 0xc98b3a, x, 1.2, z)
  }
}
// The mixed shelf: five rails of stamped bars, five rows of sealed sacks. Three cradles and one peg are bare.
function shelf(g) {
  const b = batches(g), z = -1.6
  for (const x of [-2, -.05, 1.9]) b.add('block', 0x5b2f1f, x, 1.05, z, .12, 2.1, .5)
  b.add('block', 0x3c2118, -.05, 1.05, z - .24, 4, 2.1, .05)
  for (let r = 0; r < 5; r++) {
    const y = .28 + (4 - r) * .39
    b.add('block', 0xa05d32, -.05, y - .1, z, 4, .06, .5)
    for (let i = 0; i < (r < 4 ? 10 : 5); i++) b.add('ingot', i % 2 ? 0xd9d6cc : 0xc3c2bc, -1.87 + i * .187, y, z + .08, .14, .13, .36)
    for (let i = 0; i < (r < 4 ? 5 : 4); i++) {
      b.add('pot', i % 2 ? 0xc79a5b : 0xb98a4c, .2 + i * .36, y + .04, z + .1, .27, .26, .27)
      b.add('block', 0xb22c1d, .2 + i * .36, y + .15, z + .16, .08, .07, .08)
    }
  }
  b.build()
  g.traverse(m => { if (m.material) m.material.defines = { RIGID_BODY: 1 } })
}
// The packet on a cord in the reeds, and the reeds.
function reeds(g) {
  for (let i = 0; i < 22; i++) {
    const h = .9 + (i * 7 % 5) * .16, m = shape(g, new T.CylinderGeometry(.012, .03, h, 5), i % 3 ? 0x6f8b3d : 0x93a24c, 1.05 + (i * 13 % 9) * .09, h / 2, -.95 + i * .09)
    m.rotation.z = ((i * 5 % 7) - 3) * .04
  }
}
function packet(g) {
  box(g, 0xe6d3a4, .95, .16, 0, .4, .14, .3).rotation.y = .4
  box(g, 0xb22c1d, .95, .24, 0, .09, .03, .32).rotation.y = .4
}
// The red hem, the sack, the torch: one sees at once who is meant.
const redHem = ({ body }) => { shape(body, new T.CylinderGeometry(.47, .5, .12, 14, 1, true), 0xd21f1a, 0, .57, 0).material.side = T.DoubleSide }
function sack({ body }) {
  shape(body, new T.SphereGeometry(.34, 10, 8), 0xb98a4c, .42, .84, .1).scale.set(1, 1.15, .9)
  box(body, 0xb22c1d, .42, 1.24, .1, .16, .08, .16)
}
function torch({ body }) {
  shape(body, new T.CylinderGeometry(.035, .045, .8, 7), 0x5b2f1f, .52, 1.15, .3)
  flame(body, .52, 1.52, .3, .15)
}

// What the story asks as evidence for each step (hands.js): the things laid hands on, in their order.
const by = (...touches) => ({ touches, seconds: 3 })
// What is remembered of it, for later visits (convert.js, the desk and the lost page).
const kept = (ctx, more) => ({ checkpoint: { record: { ...ctx.data.record, ...more } } })
const full = { bars: 31, sacks: 31, dust: false, trace: 0 }
const desk = choice => ({ aquila: choice, desk: choice === 'named' ? 'sealed' : 'repaying' })
const filing = choice => ({ choice, ...by(choice === 'named' ? 'margin' : 'tally', 'seal') })
const names = [['Name Aquila', 'named'], ['Only file the figures', 'covered']]

const proof = {
  watch: () => by('brazier', 'left-wick', 'right-wick'),
  crew: key => ({ choice: key, ...(key === 'oratory' ? by('tablet', 'ursus') : by('bar', 'doorway')) }),
  defend: () => ({ status: 'won', ...by('column', 'sleeve') }),
  threshold: () => by('bar-end', 'upper-hook'),
  enter: (_, ctx) => ({ ...by('loop'), ...kept(ctx, { lantern: true }) }),
  lamp: (_, ctx, f) => f.lantern ? { carried: true } : by('loop'),
  gold: () => by('cord', 'wax', 'underside'),
  silver: () => by('left-five', 'right-five', 'book'),
  // The count is kept rail by rail; the last bare peg closes it.
  rack: (_, ctx) => {
    ctx.checkpoint({ record: { ...ctx.data.record }, rails: { ...full, gaps: 1 } })
    const rails = { ...full, gaps: 3 }
    return { last: { type: 'point', kind: 'sacks', row: 4, slot: 4 }, checkpoint: { record: { ...ctx.data.record, ...rails }, rails } }
  },
  dust: (_, ctx) => {
    const record = { ...ctx.data.record }, rails = { ...full, gaps: 3 }
    ctx.checkpoint({ record, rails: { ...rails, trace: 5 } })
    return { last: { type: 'touch', x: .99, y: 1.48 }, checkpoint: { record: { ...record, ...rails, dust: true } } }
  },
  hire: (_, ctx) => ({ ...by('slip', 'hand', 'wax-left', 'wax-right'), ...kept(ctx, { junior: true }) }),
  hide: (key, ctx) => ({ choice: key, ...(key === 'oil' ? by('book', 'handle', 'jar') : by('book', 'roll', 'shelf')), ...kept(ctx, { lostPage: key === 'oil' ? 'buyer' : 'witnesses' }) }),
  slip: (_, ctx) => ({ ...by('seal', 'twin'), ...kept(ctx, { inspected: true }) }),
  runner: () => by('first-arch', 'red-hem'),
  sparrow: () => ({ status: 'won' }),
  recover: (key, ctx, f) => f.april ? { ...filing(key), ...kept(ctx, desk(key)) } : by('sack', f.hide === 'oil' ? 'jar' : 'roll', 'spine'),
  sack: () => by('book'),
  dolphin: () => by('inked-hand'),
  plea: (key, ctx) => ({ choice: key, ...(key === 'guard' ? by('plea', 'guard') : by('plea', 'stylus', 'first-name', 'last-name', 'sheet')), ...kept(ctx, { saved: key === 'guard' ? 'original' : 'names' }) }),
  bridge: () => by('steps', 'arch', 'reeds'),
  torch: () => ({ status: 'won' }),
  packet: () => by('root', 'cord', 'packet', 'margin'),
  aquila: (key, ctx, f) => f.aquila ? { choice: f.aquila, filed: true } : { ...filing(key), ...kept(ctx, desk(key)) },
  iron: (_, ctx) => ({ ...by('ink', 'ring'), ...kept(ctx, { scriba: true, purse: true }) }),
  balance: (_, ctx, f) => f.purse ? { carried: true } : by('purse'),
  close: () => by('upper-step'),
}

export const script = {
  name: 'Dust at Saturn',
  start: { x: -41.5, z: -9, yaw: .9, who: 'corax' },
  flags: (f, data) => (known = { ...f, ...data?.record }),
  people: {
    corax: { name: 'Corax', look: 'runner:corax', stays: from(0, { x: -41.5, z: -9 }) },
    // (Where Lucius comes up between them from the square, and neither of them is ever behind him or behind the other.)
    aquila: { name: 'Aquila', look: 'aquila', instead: 'aquila-saturn', stays: from(0, { x: -38, z: -5.5 }) },
    ursus: { name: 'Ursus', look: 'clodian:ursus', pace: 5.5, stays: (at, f) => at < 20 || at < 30 && enlisted(f) ? { x: -48.6, z: -6 } : at < 30 ? { x: -33, z: -22.4 } : enlisted(f) ? { x: -47.4, z: -8.6 } : 'gone' },
    brother: { name: 'Brother', look: 'clodian:brother', pace: 5.5, stays: (at, f) => at < 20 || at < 30 && enlisted(f) ? { x: -50.6, z: -7.4 } : at < 30 ? { x: -35.6, z: -23.6 } : enlisted(f) ? { x: -49.2, z: -7.4 } : 'gone' },
    stranger: { name: 'Stranger', look: 'looter', pace: 5.5, stays: (at, f) => at < 20 || at < 30 && !enlisted(f) ? { x: -54.4, z: -8.4 } : at < 30 ? { ...SQUARE } : 'gone' },
    clerk: { name: 'False clerk', look: 'scribe', stays: at => at < 90 ? { x: -30, z: -1.6 } : at < 130 ? { x: -42.4, z: -5.4 } : 'gone' },
    second: { name: 'Second clerk', look: 'scribe:crier', stays: at => at < 90 ? { x: -28.2, z: -3 } : at < 130 ? { x: -44.2, z: -5.4 } : 'gone' },
    counter: { name: 'Counting clerk', look: 'gaius:vinnius', stays: from(0, { x: 26.2, z: -11.6 }) },
    writer: { name: 'Writer', look: 'hilarus:copyist', stays: from(0, { x: 28, z: -9.8 }) },
    // (Between the two banners in the Forum: neither hangs before the fight.)
    hem: { name: 'Red hem', look: 'runner:mate', wear: redHem, stays: until(130, { x: 5.6, z: -27.2 }) },
    sparrow: { name: 'Sparrow', look: 'nia:sparrow', wear: sack, stays: until(150, { x: 3, z: -26 }) },
    // (He stays till Lucius has gone: nobody leaves in the middle of a talk.)
    paccius: { name: 'Paccius', look: 'fuller:pamphilus', stays: at => at < 200 ? { x: -6.4, z: -40 } : null },
    // (At the end clear of the stone block at the foot of the bridge: it hid him to the chin.)
    // (By the Rostra wide of Paccius, so that his face is clear of him from every side.)
    philargyrus: { name: 'Philargyrus', look: 'porter:philargyrus', stays: at => at < 190 ? { x: -10.4, z: -41.5 } : at < 210 ? { x: -306, z: 197.4 } : { x: -305.4, z: 205 } },
    guard: { name: 'Guard', look: 'levy', stays: (at, f) => at < 190 || f.plea !== 'guard' ? { x: -3.8, z: -36.1 } : at < 210 ? { x: -308.4, z: 196 } : { x: -307.6, z: 206.4 } },
    torch: { name: 'Man with the torch', look: 'clodian:2', wear: torch, stays: until(210, { x: -308.6, z: 204 }) },
    cord: { name: 'Man with the cord', look: 'milonian:3', stays: until(210, { x: -311, z: 206 }) },
  },
  items: {
    slip: { name: 'Dolphin slip', icon: 'scroll', from: 100, until: 190, about: 'A sale, stamped with a dolphin. It lay in the dust under the gap.' },
    sack: { name: 'Sack of silver', icon: 'basket', from: 150, until: 170, about: 'Rome’s. It goes back to Corax.' },
    list: { name: 'Copied names', icon: 'tablet', from: 190, until: 230, when: f => f.plea === 'copy', about: 'Paccius’s witnesses, in your own hand.' },
    packet: { name: 'Wet packet', icon: 'scroll', from: 220, until: 230, about: 'Aquila’s writing, right up to the edge.' },
  },
  end: f => (f.aquila === 'covered' ? 'Aquila is paying it back, coin by coin.' : 'Aquila’s desk is sealed until the hearing.') + ' You wear the iron ring of a clerk of Rome.',
  things: {
    shelf: { tall: 2.6, at: { x: -36.4, z: -5.4 }, face: { x: -36.4, z: -7 }, stand: { x: -36.4, z: -5.6 }, parts: [{ from: 80, draw: shelf }] },
    lamps: { at: { x: -42.6, z: -13 }, parts: [{ draw: lamps }, { from: 10, flame: true, draw(g) { for (const [x, z] of lampAt) flame(g, x, 1.26, z, .12) } }] },
    reeds: { tall: 1.9, at: { x: -302, z: 204 }, face: { x: -301, z: 204 }, stand: { x: -302.4, z: 204.2 }, parts: [{ draw: reeds }, { until: 220, draw: packet }] },
  },
  beats: [
    { steps: ['watch'], who: 'corax', room: DOOR, place: 'Temple of Saturn', verb: 'Talk', goal: 'Help Corax guard the treasury',
      say: () => [
        ['Corax', 'Rome’s money is behind that door. We’re on watch.'],
        ['Aquila', 'And a whole night to account for.'],
        ['Corax', 'Light the two lamps by the door. Mind the wind.'],
      ], buttons: [['Light the lamps', 'on']],
      work: { label: 'Lighting the watch lamps', seconds: 2.4 }, aloud: true,
      after: [['Ursus', 'We’ll mind the door. You can go home.']] },
    { steps: ['crew'], who: 'ursus', place: 'Temple of Saturn', verb: 'Talk', goal: 'Keep Ursus away from the door',
      say: () => [
        ['Ursus', 'We’ll mind the door. You can go home.'],
        ['Lucius', 'Corax needs the door held. Or more names on his watch list.'],
      ], buttons: [['Hold the door', 'fight'], ['Put him on watch', 'oratory']],
      after: key => key === 'oratory' ?
        [['Lucius', 'Four witnesses. I’ll put your names down.'], ['Ursus', 'Five. But he’s not one of ours. Look at him run!']] :
        [['Lucius', 'Try the next temple.'], ['Ursus', 'Not up here. Come out into the square.']] },
    { steps: ['defend'], get who() { return enlisted(known) ? 'stranger' : 'ursus' }, get foes() { return enlisted(known) ? ['stranger'] : ['ursus', 'brother'] },
      place: 'The Forum', verb: 'Fight', get goal() { return enlisted(known) ? 'Stop the stranger in the square' : 'Meet Ursus out in the square' },
      meet: true, room: { ...SQUARE, r: 7 },
      start: 'Tap him to fight · walk clear of the red',
      fight: f => enlisted(f) ?
        { title: 'The stranger', fair: true, slow: 1.25, bite: .17, foes: [{ ...FOES.tearer, name: 'Stranger', look: 'looter', acc: 10, hit: 1, max: 39, moves: ['swing', 'charge'] }] } :
        { title: 'Ursus in the square', fair: true, slow: 1.25, bite: .15, foes: [{ ...FOES.ursus, acc: 10, hit: 1, max: 22, moves: ['haymaker', 'charge'] }, { ...FOES.brother, acc: 9, hit: 1, max: 10, every: [5200, 6400] }] },
      lost: 'Corax · Get your breath back. He’s still there.', aloud: true,
      after: (_, f) => enlisted(f) ? [['Stranger', 'Wrong door.']] : [['Ursus', 'All right. It’s a rotten night for it anyway.']] },
    { steps: ['threshold', 'enter', 'lamp', 'gold', 'silver'], who: 'corax', room: DOOR, place: 'Temple of Saturn', verb: 'Talk', goal: 'Go back to Corax',
      say: () => [
        ['Corax', 'Now we count. A hand with this shelf, Aquila.'],
        ['Aquila', 'These are writing hands.'],
        ['Corax', 'You, then, Lucius. We’ll count it out here, in the light.'],
      ], buttons: [['Carry the shelf out', 'on']],
      work: { label: 'Carrying the shelf out', seconds: 2.8 }, aloud: true,
      after: [['Corax', 'The book says 48 bars and 25 sacks. Count them.']] },
    { steps: ['rack', 'dust'], thing: 'shelf', place: 'Temple of Saturn', verb: 'Count', goal: 'Count the bars and the sacks',
      work: { label: 'Counting the silver', seconds: 3.2 },
      after: [
        ['Corax', 'Forty-five bars. Twenty-four sacks.'],
        ['Lucius', 'Three bars and a sack short. And the dust is thick.'],
        ['Corax', 'So they went before tonight.'],
        ['Lucius', 'There’s a slip in the dust. A sale, with a dolphin on it.'],
      ] },
    { steps: ['hire', 'hide'], who: 'corax', room: DOOR, item: 'slip', place: 'Temple of Saturn', verb: 'Talk', goal: 'Show Corax the dolphin slip',
      say: () => [
        ['Corax', 'Keep that. Sixty denarii. You’re a junior clerk now.'],
        ['False clerk', 'The account book, please. We have orders.'],
        ['Corax', 'Then you’ll have a seal. No? Lucius, hide the book!'],
      ], buttons: [['Hide it behind the scrolls', 'decrees'], ['Hide it under the oil jar', 'oil']],
      after: key => [
        ...key === 'oil' ? [['Lucius', 'I tipped the jar. There’s oil on the page.'], ['False clerk', 'That was the buyer’s copy!']] :
          [['False clerk', 'No book? Just the witnesses, then.'], ['Corax', 'He tore out the list of names.']],
        ['Corax', 'Ask at the bankers’ tables who else has that dolphin.'],
      ] },
    { steps: ['slip'], who: 'writer', item: 'slip', place: 'Bankers’ tables', verb: 'Talk', goal: 'Match the slip at the bankers’ tables',
      say: () => [
        ['Counting clerk', 'Five across. Carry one.'],
        ['Lucius', 'Same dolphin as mine. Who took the other copy?'],
        ['Writer', 'A man with a red hem. He’s gone to the Basilica Aemilia.'],
      ], buttons: [['After him', 'on']] },
    { steps: ['runner', 'sparrow'], who: 'sparrow', place: 'Basilica Aemilia', verb: 'Fight', goal: 'Stop the Sparrow by the Basilica Aemilia',
      room: { x: 3.4, z: -26, r: 6 }, within: 16, near: ['Sparrow', 'All this fuss over one little bag.'],
      start: 'Tap the Sparrow to fight · walk clear of the red',
      fight: () => ({ title: 'The Sparrow', fair: true, bite: .14, slow: 1.1,
        foes: [{ ...FOES.thief, name: 'Sparrow', look: 'nia:sparrow', acc: 14, hit: 3, def: 14, max: 44, walk: 3.4, moves: ['slash'], every: [2600, 3400] }],
        phases: [{ at: .55, moves: ['dart', 'slash'], pace: .95, say: 'Silver spills from the sack.' }] }),
      lost: 'Sparrow · Catch your breath. I can’t run with this.', aloud: true,
      after: [['Sparrow', 'You carry it. I’m done.']] },
    { steps: ['recover', 'sack'], who: 'corax', room: DOOR, item: 'sack', place: 'Temple of Saturn', verb: 'Talk', goal: 'Take the sack back to Corax',
      say: f => [
        ['Corax', 'The sack’s back! And the book?'],
        ['Lucius', f.hide === 'oil' ? 'Under the jar. Here.' : f.hide === 'decrees' ? 'Behind the scrolls. Here.' : 'Where I hid it. Here.'],
        ['Corax', f.hide === 'oil' ? 'Oil took the buyer’s copy. We’ve still got the names.' : 'Every witness torn out. The buyer’s copy survived.'],
        f.april ? ['Corax', 'Whose name goes in the book?'] : ['Corax', '350 denarii for you. Take the slip to Paccius, by the Rostra.'],
      ],
      buttons: f => f.april ? names : [['Take the pay · 350 denarii', 'on']] },
    { steps: ['dolphin', 'plea'], who: 'paccius', item: 'slip', place: 'The Rostra', verb: 'Talk', goal: 'Show Paccius the dolphin slip',
      say: () => [
        ['Paccius', 'I know that writing. Aquila always cuts the tail twice.'],
        ['Paccius', 'Get me a guard. They know what I saw.'],
        ['Philargyrus', 'He’s written it all down. Quick, while the ink’s wet.'],
      ], buttons: [['Give it to the guard', 'guard'], ['Copy the names', 'copy']],
      after: key => [
        ...key === 'guard' ? [['Lucius', 'Go with Paccius. Keep that dry.'], ['Guard', 'I’ll see him to the river.']] :
          [['Lucius', 'Fold it inwards.'], ['Philargyrus', 'I’ll keep the names.']],
        ['Philargyrus', 'His packet’s at the river, below the Aemilian bridge. Hurry!'],
      ] },
    { steps: ['bridge', 'torch'], who: 'torch', foes: ['torch', 'cord'], place: 'The river bank', verb: 'Fight', goal: 'Stop the men with the torch at the river',
      room: { x: -309, z: 204.6, r: 6 }, within: 18, near: ['Philargyrus', 'They want to burn the packet. Stop them!'],
      start: 'Tap him to fight · walk clear of the red',
      fight: () => ({ title: 'The men with the torch', fair: true, slow: 1.1, bite: .14,
        foes: [{ ...FOES.tough, name: 'Man with the torch', look: 'clodian:2', acc: 11, hit: 2, max: 30, moves: ['swing', 'haymaker'] },
          { ...FOES.brother, name: 'Man with the cord', look: 'milonian:3', acc: 10, hit: 2, max: 16 }] }),
      lost: 'Philargyrus · Catch your breath. The reeds are still too wet to burn.', aloud: true,
      after: [['Philargyrus', 'There. The packet’s caught in the reeds.']] },
    { steps: ['packet'], thing: 'reeds', place: 'The river bank', verb: 'Pull', goal: 'Pull the packet from the reeds',
      work: { label: 'Pulling out the packet', seconds: 2.4 },
      after: (_, f) => [
        ...f.plea === 'copy' ? [['Philargyrus', 'Paccius is hurt. We’ve hidden him.'], ['Philargyrus', 'His own page went under. You have the names.']] :
          [['Philargyrus', 'Paccius is safe. Your guard got him out.'], ['Guard', 'His page is dry. My boots aren’t.']],
        ['Lucius', 'This is Aquila’s writing. He signed the money out.'],
        ['Lucius', 'It paid his debt.'],
      ] },
    { steps: ['aquila', 'iron', 'balance', 'close'], who: 'philargyrus', item: 'packet', place: 'The river bank', verb: 'Talk', goal: 'Take the packet to Philargyrus',
      say: f => [
        ['Philargyrus', 'I taught Aquila to write. He never left a margin.'],
        ['Philargyrus', '150 denarii, and this ring. Hold out your writing hand.'],
        ['Lucius', 'It’s a little loose.'],
        ['Philargyrus', 'Make a fist. There. A clerk of Rome.'],
        ...f.aquila ? [] : [['Philargyrus', 'Now, clerk. What do I file about Aquila?']],
      ],
      buttons: f => f.aquila ? [['Take the ring · 150 denarii', 'on']] : names },
  ],
}
for (const beat of script.beats) beat.proof = proof
