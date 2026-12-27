// The Feud in the real city (stories/street.js plays it). Everything Cameron may want changed about it is here:
// who stands where, what they say, what there is to do. The steps, the pay and the saves are in rules.js and stay as they are.
import { CylinderGeometry, SphereGeometry, TorusGeometry } from 'three'
import { box, group, shape } from '../parts/props.js'
import { definition } from '../parts/bout.js'
import { cart, gold, indigo, iron, oak, pale, paper, red, rope, sign, stone, tollCart, wheel } from './cast.js'
import { specs } from './bouts.js'
import { paths } from './rules.js'

// What the engine asks of a step: everything he laid a hand on, in order, and what he chose.
const did = (...ids) => Object.fromEntries(ids.map(id => [id, key => {
  const path = paths[id].split(' ')
  return key ? { touched: true, path: [...path, key], choice: key } : { touched: true, path }
}]))
const plain = (...ids) => Object.fromEntries(Object.entries(did(...ids)).map(([id, f]) => [id, () => f()]))

// The old bouts, cut to half a minute in the street. Same moves, same warnings.
function bout(id, health, phases, bite) {
  const spec = specs[id]
  const def = definition({ ...spec, phases, opponents: spec.opponents.map((o, i) => ({ ...o, max: health[i] })) })
  return Object.assign(def, { flee: 10, radius: 6, bite })
}

const tilt = (g, x) => { g.rotation.x = x; return g }
// The laundry on the Quirinal: a wash house, its door open on the yard.
function washhouse(g) {
  const wall = 0xd9a06a, foot = 0x8d3a26
  box(g, wall, 0, 1.6, -1.3, 4, 3.2, .2)
  for (const s of [-1, 1]) {
    box(g, wall, s * 1.9, 1.6, 0, .2, 3.2, 2.6)
    box(g, wall, s * 1.4, 1.6, 1.25, 1.2, 3.2, .2)
    box(g, foot, s * 1.4, .35, 1.27, 1.24, .7, .24)
  }
  box(g, wall, 0, 3.02, 1.25, 1.7, .36, .2)
  for (const s of [-1, 1]) {
    const side = group(g, 0, 3.62, s * .78)
    side.rotation.x = s * .5
    for (let i = 0; i < 9; i++) box(side, i % 2 ? 0xa8482c : 0xbd5a38, -2 + .5 * i, 0, 0, .48, .14, 1.9)
  }
  // Her washing, so that one sees whose house it is.
  const line = rope(g, 9, 0xf0d79a, .025)
  line.set([-2, 2.7, 1.5], [-5, 2.5, 1.7], .3)
  box(g, oak, -5, 1.3, 1.7, .12, 2.6, .12)
  for (const [i, c] of [0xf7efdc, 0xd86a4b, 0x5d8fa8, 0xf1c35e].entries()) box(g, c, -2.6 - .6 * i, 2.05 - .04 * i, 1.58 + .04 * i, .46, .75, .03)
}
// The drying yard before it, on open ground: rails low enough to see who is shut in, and a gate with a bar across it.
function yard(g) {
  for (const s of [-1, 1]) {
    for (const y of [.35, .72, 1.09]) { box(g, 0x8e5a34, s * 1.9, y, 2.4, .08, .12, 2.1); box(g, 0x8e5a34, s * 1.4, y, 3.4, 1, .12, .08) }
    for (const [x, z] of [[1.9, 1.5], [1.9, 3.4], [.9, 3.4]]) box(g, 0x4c2c22, s * x, .62, z, .14, 1.24, .14)
  }
}
function gate(g) {
  for (let i = 0; i < 6; i++) box(g, i % 2 ? 0x7b4c2b : 0x8e5a34, -.7 + .28 * i, .58, 3.4, .2, 1.06, .07)
  box(g, pale, 0, .8, 3.5, 2.3, .16, .1).rotation.z = .06 // the bar somebody put across it
}
const rut = g => {
  box(g, 0x6a4a33, 0, .015, .3, 4, .03, .5)
  for (const z of [.02, .6]) box(g, stone, 0, .03, z, 4, .06, .08)
}
// The laundress's cart, seen from its side: down in the rut, or up on the plank.
const wagon = down => g => {
  const c = cart(g)
  c.rotation.y = Math.PI / 2
  c.position.set(0, down ? -.12 : .06, -.36)
  if (down) return void (c.rotation.x = .09)
  const p = box(g, pale, .25, .05, .3, 1.5, .08, .4)
  p.rotation.z = .05
}
const bands = g => {
  for (const [i, c] of [red, indigo].entries()) for (const j of [0, 1, 2]) {
    const m = shape(g, new TorusGeometry(.1, .034, 8, 14), c, -.32 + .34 * i + j * .08, .14 + .05 * Math.abs(i * 2 - 1 + j - 1), .32)
    m.rotation.y = Math.PI / 2
  }
}
const post = g => {
  for (const x of [-.72, .72]) { box(g, oak, x, .9, 0, .1, 1.8, .1); box(g, 0x4c2c22, x, .05, 0, .16, .1, .7) }
  shape(g, new CylinderGeometry(.035, .035, 1.5, 10), iron, 0, 1.75, 0).rotation.z = Math.PI / 2
}
const barrel = (g, x, z, tall = 1.15) => {
  shape(g, new CylinderGeometry(.42, .38, tall, 14), 0x9c6a3c, x, tall / 2, z)
  for (const y of [.2, tall - .2]) shape(g, new CylinderGeometry(.44, .44, .06, 14), iron, x, y, z)
}
function winch(g) {
  for (const s of [-1, 1]) { box(g, oak, s * .82, .85, 0, .16, 1.7, .18); box(g, 0x4c2c22, s * .82, .06, 0, .22, .12, 1); tilt(box(g, oak, s * .82, .65, .36, .12, 1.3, .12), -.45) }
  shape(g, new CylinderGeometry(.26, .26, 1.5, 16), 0x9c6a3c, 0, 1.25, 0).rotation.z = Math.PI / 2
  for (let i = 0; i < 8; i++) shape(g, new TorusGeometry(.275, .028, 6, 18), 0xd9bb7f, -.3 + .085 * i, 1.25, 0).rotation.y = Math.PI / 2
  for (let i = 0; i < 4; i++) box(g, oak, 1.02, 1.25, 0, .08, 1.15, .08).rotation.x = i * Math.PI / 4
}
const spare = g => { const h = group(g, 0, .62, .36); wheel(h, .5) }
// The last cart, pointing at the lens, with a stone block under its bare axle.
const last = whole => g => {
  const c = cart(g, { right: whole })
  c.rotation.y = -Math.PI / 2
  if (!whole) for (let i = 0; i < 3; i++) box(g, i % 2 ? oak : pale, .1, .08 + .14 * i, .5, .5 - .06 * i, .14, .4)
}
function chest(g) {
  box(g, 0x7b3f26, 0, .22, 0, .84, .44, .54)
  shape(g, new CylinderGeometry(.27, .27, .84, 14, 1, false, 0, Math.PI), 0x8d4c2e, 0, .44, 0).rotation.z = Math.PI / 2
  for (const x of [-.27, .27]) box(g, gold, x, .26, 0, .07, .48, .57)
  box(g, gold, 0, .38, .28, .15, .18, .04)
}
function decree(g, whole) {
  box(g, oak, 0, 1.6, 0, 1.9, 1.8, .12)
  for (const x of [-.85, .85]) box(g, 0x4c2c22, x, .8, -.04, .15, 1.6, .15)
  const page = paper(g, 1.15, 1.35, 7)
  page.position.set(whole ? 0 : .08, whole ? 1.65 : 1.5, .1)
  if (!whole) page.rotation.z = -.2
  if (whole) for (const x of [-.48, .48]) shape(g, new SphereGeometry(.05, 8, 6), gold, x, 2.22, .13)
}

// The same two at each of their places. Whoever stands there leaves as `then` says: he runs, or is gone when nobody looks.
const pair = (where, from, to, one, two, then) => Object.fromEntries([['red', 'Red', 'clodian', one], ['blue', 'Indigo', 'milonian', two]].map(([key, name, look, spot], i) =>
  [key + where, { name, look, stays: at => at < from ? null : at < to ? spot : at < to + 30 ? then?.[i]?.x ? then[i] : then : null }]))
const family = f => f.seat !== 'chest'
export const script = {
  name: 'The Feud',
  start: { x: -10, z: 7, who: 'crier' },
  flags: kept => ({ ...kept }),
  people: {
    crier: { name: 'Crier', look: 'scribe:crier', stays: at => at < 50 ? { x: -10, z: 7 } : null },
    // Red and Indigo: at the decree, then counting their takings by the road, then at the bridge, then in the market.
    ...pair('', 0, 30, { x: -25.6, z: -18.6 }, { x: -22.2, z: -18.4 }, 'gone'),
    ...pair('Road', 50, 90, { x: -86.4, z: -207, look: { x: -84, z: -206 } }, { x: -84, z: -206, look: { x: -86.4, z: -207 } }, null),
    ...pair('Bridge', 90, 130, { x: -338, z: 64 }, { x: -335.4, z: 65.8 }, 'gone'),
    ...pair('Market', 160, 180, { x: -206, z: 226.2 }, { x: -200, z: 226.2 }, [{ x: -207.8, z: 210.6 }, { x: -204.8, z: 210.4 }]), // (and in the end behind Flavia, where the lens sees them)
    septimus: { name: 'Septimus', city: 'septimus' },
    // The two he lets out come along until the last cart, and wait for him in the market.
    laundress: { name: 'Laundress', look: 'nia:laundress', stays: at => at < 50 ? { x: 23.6, z: -281.2, yaw: 0 } : at < 150 ? 'with' : at < 160 ? { x: -308.4, z: 114.6 } : { x: -209.6, z: 214.2 } },
    boy: { name: 'Boy', look: 'runner:boy', size: .74, stays: at => at < 50 ? { x: 22.3, z: -281.1, yaw: 0 } : at < 150 ? 'with' : at < 160 ? { x: -308, z: 116.6 } : { x: -210.8, z: 215.6 } },
    clerk: { name: 'Clerk', look: 'scribe', stays: at => at < 90 ? null : at < 130 ? { x: -342.4, z: 70 } : { x: -302.4, z: 116 } },
    goodwife: { name: 'Goodwife', look: 'livia:goodwife', stays: at => at < 90 ? null : at < 130 ? { x: -345, z: 71.6 } : { x: -299.6, z: 113 } },
    fuller: { name: 'Fuller', look: 'fuller', stays: at => at < 90 ? null : at < 130 ? { x: -343.4, z: 74 } : { x: -308.6, z: 112.2 } },
    sawyer: { name: 'Sawyer', look: 'porter:salt', stays: at => at < 90 ? null : { x: -305.6, z: 134 } },
    wright: { name: 'Wheelwright', look: 'murrius:wright', stays: at => at < 160 ? null : at < 170 ? { x: -207.6, z: 219.4, look: { x: -206, z: 213 } } : at < 180 ? { x: -203, z: 227.6 } : 'gone' }, // (he comes up to them for his line, and goes back to his cart to fight)
    // Flavia waits in the market for the showdown. (In the Forum she is the city's own, and named after this one: the lens takes the
    // first Flavia of this list who is there, and the city's always is.)
    host: { name: 'Flavia', look: 'flavia', instead: 'flavia', stays: at => at >= 160 ? { x: -206, z: 214 } : null },
    flavia: { name: 'Flavia', city: 'flavia' },
    fish: { name: 'Fish seller', look: 'vendor:fishwife', stays: at => at >= 160 ? { x: -202.2, z: 213.6 } : null },
    guard: { name: 'Watchman', look: 'soldier', stays: (at, f) => at >= 160 && !family(f) ? { x: -200, z: 214.6 } : null },
  },
  items: {
    receipts: { name: 'Two receipts', icon: 'scroll', from: 30, until: 170, about: 'One from Red, one from Indigo. The same wheel is on both.' },
    sign: { name: 'Toll sign', icon: 'tablet', from: 60, until: 170, about: 'Red in front, indigo on the back, and that wheel again.' },
    wheel: { name: 'Spare wheel', icon: 'fittings', from: 140, until: 150, about: 'For the last cart.' },
  },
  end: f => f.keeper === 'compact' ? 'One price now, and one desk. How often does the boy pay? “Once. On the way in.” “He’s on his way out.”' :
    'The neighbours take turns now. Who’s on till supper? “Me,” says the fish seller. “Mind my fish. I’ll mind your street.”',
  things: {
    board: { at: { x: -24, z: -20.4 }, parts: [{ until: 30, draw: g => decree(g, false) }, { from: 30, draw: g => decree(g, true) }] },
    house: { at: { x: 23, z: -283.4 }, parts: [{ draw: washhouse }, { draw: yard }, { until: 50, draw: gate }] },
    door: { tall: 2.2, at: { x: 23, z: -278.4 }, face: { x: 23, z: -280 }, reach: 1.6 },
    road: { at: { x: -70, z: -222 }, parts: [
      { draw: rut }, { until: 60, draw: wagon(true) }, { from: 60, draw: wagon(false) }, { from: 80, draw: bands },
    ] },
    toll: { at: { x: -66.6, z: -221.6 }, parts: [
      { draw: post }, { until: 60, draw(g) { const b = sign(g, 1.42); b.position.y = 1.35 } },
    ] },
    cart: { tall: 2.4, at: { x: -70, z: -220.2 }, face: { x: -70, z: -222 }, reach: 1.8 },
    barrels: { at: { x: -80.6, z: -205 }, parts: [{ draw(g) { barrel(g, 0, 0, 1.3); barrel(g, .3, .95); barrel(g, -.1, -.95) } }] },
    hide: { tall: 2, at: { x: -79.2, z: -204.8 }, face: { x: -80.6, z: -205 }, reach: 1.6 },
    windlass: { at: { x: -303, z: 132.6 }, parts: [{ draw: winch }, { until: 140, draw: spare }] },
    winch: { tall: 2.6, at: { x: -303, z: 134.4 }, face: { x: -303, z: 132.6 }, reach: 1.7 },
    wagon: { at: { x: -305, z: 113 }, parts: [{ until: 150, draw: last(false) }, { from: 150, draw: last(true) }] },
    axle: { tall: 2.4, at: { x: -305, z: 115.2 }, face: { x: -305, z: 113 }, reach: 1.7 },
    chest: { at: { x: -301.2, z: 113.6, yaw: -.4 }, parts: [{ from: 90, draw: chest }] },
    tollcart: { at: { x: -203, z: 224.8 }, parts: [{ from: 160, draw(g) { tollCart(g) } }] },
  },
  beats: [
    { steps: ['heels', 'pin'], who: 'crier', verb: 'Talk', goal: 'Talk to the crier',
      say: () => [
        ['Crier', 'That’s the Senate’s emergency decree, by the Rostra.'],
        ['Crier', 'Red’s tearing at one end. Indigo’s tearing at the other.'],
        ['Lucius', 'I thought they hated each other.'],
        ['Crier', 'Do they? Look at their footprints. Same nail missing. Twice.'],
        ['Crier', 'Stop them, will you? I still have to read it out.'],
      ], buttons: [['I’ll stop them', 'on']], proof: plain('heels', 'pin') },
    { steps: ['reader'], who: 'red', foes: ['red', 'blue'], place: 'Rostra', verb: 'Fight', goal: 'Stop Red and Indigo at the Rostra',
      near: ['Red', 'Tear from your end. I’ll do mine.'], room: { x: -24, z: -16, r: 7 },
      start: 'Tap Red to fight · walk clear of the red',
      fight: () => bout('reader', [24, 20], [], .22),
      lost: 'Crier · Get your breath back. They’re still tearing.',
      proof: { reader: () => ({ status: 'won' }) }, aloud: true,
      after: [['Lucius', 'They each dropped a receipt. Flavia will know.']] },
    { steps: ['receipts'], who: 'flavia', item: 'receipts', verb: 'Talk', goal: 'Show Flavia the two receipts',
      say: () => [
        ['Flavia', 'Red charges me to keep Indigo away.'],
        ['Flavia', 'Indigo charges me to keep Red away.'],
        ['Lucius', 'It’s the same wheel on both receipts.'],
        ['Flavia', 'My laundress paid them both. Now her house is shut up.'],
        ['Flavia', 'She’s on the Quirinal, the hill to the north. Go and see.'],
      ], buttons: [['Up to the Quirinal', 'on']], proof: plain('receipts') },
    { steps: ['shutter'], thing: 'door', place: 'The laundress’s house', verb: 'Lever', goal: 'Find the laundress on the Quirinal',
      near: ['Boy', 'We’re shut in! Get the bar off the gate!'], within: 20,
      work: { label: 'Levering the bar off the gate', seconds: 2.6 }, proof: plain('shutter'),
      after: [
        ['Laundress', 'I said shut up the house. I was still in it!'],
        ['Boy', 'I saw who did it. One nail out of his heel.'],
        ['Boy', 'He took our cart. Down the hill, towards the gate!'],
      ] },
    { steps: ['wheel', 'sign'], thing: 'cart', place: 'The road to the gate', verb: 'Push', goal: 'Find the laundress’s cart down the hill',
      near: ['Laundress', 'There’s my cart! He’s left it in a rut.'],
      work: { label: 'Pushing a plank under the wheel', seconds: 2.8 }, proof: plain('wheel', 'sign'),
      after: [
        ['Laundress', 'And that’s their toll sign. Red in front.'],
        ['Lucius', 'And indigo on the back. The same wheel on both.'],
        ['Laundress', 'Take it with you. I’ll strap up the cracked wheel.'],
        ['Boy', 'There they are, counting money! Get behind those barrels.'],
      ] },
    { steps: ['strap', 'tail'], thing: 'hide', place: 'The barrels', verb: 'Listen', goal: 'Hide behind the barrels and listen',
      work: { label: 'Keeping very still', seconds: 2.6 }, proof: { ...plain('strap'), tail: { hauled: true } },
      after: [
        ['Red', 'You’ve got our sash on backwards.'],
        ['Indigo', 'Just take the money to the wheelwright.'],
        ['Red', 'I was taking it to the wheelwright.'],
        ['Boy', 'One boss for both! The gate watch writes down who pays.'],
      ] },
    { steps: ['book', 'answer'], who: 'septimus', place: 'Porta Fontinalis', verb: 'Talk', goal: 'Ask Septimus at the gate for his book',
      say: () => [
        ['Septimus', 'Everyone who pays at this gate goes in my book.'],
        ['Lucius', 'Red, paid by the wheelwright. Indigo, paid by the wheelwright.'],
        ['Boy', 'I saw them here. The night the tribunes left.'],
        ['Septimus', 'Give me a witness, and I can send men to the river.'],
      ], buttons: [['Name the boy', 'name'], ['Leave him out of it', 'protect']],
      proof: { ...plain('book'), ...did('answer') },
      after: key => key === 'protect' ? [
        ['Lucius', 'You’ve got my name. Leave his out.'],
        ['Septimus', 'Fair enough. They’re blocking the bridge to the island. Hurry.'],
      ] : [
        ['Lucius', 'Her boy saw them. Ask him here, with her.'],
        ['Septimus', 'Good lad. They’re blocking the bridge to the island. Hurry.'],
      ] },
    { steps: ['line', 'crossing'], who: 'redBridge', foes: ['redBridge', 'blueBridge'], place: 'Fabrician bridge', verb: 'Fight', goal: 'Clear the bridge to Tiber Island',
      near: ['Red', 'Bridge is shut. Crossing it is extra.'], room: { x: -336, z: 62, r: 7 },
      start: 'Tap Red to fight · he runs at you, so step aside',
      fight: () => bout('line', [26, 18], [{ at: .5, moves: ['charge', 'club'], say: 'He’s angry now. Let him run at you.' }], .21),
      lost: 'Clerk · Sit down a moment. They’re not going anywhere.',
      proof: { line: () => ({ status: 'won' }), crossing: { hauled: true } },
      after: [
        ['Clerk', 'The bridge is open! Everybody over, quick.'],
        ['Clerk', 'Our last cart’s down the river bank. It’s lost a wheel.'],
        ['Clerk', 'There’s a spare at the fishing pier, just past it.'],
      ] },
    { steps: ['chock'], thing: 'winch', place: 'Fishing pier', verb: 'Free', goal: 'Get the spare wheel at the fishing pier',
      near: ['Sawyer', 'The drum slips. Push a wedge under it.'],
      work: { label: 'Wedging the drum and freeing the wheel', seconds: 2.8 }, proof: plain('chock'), aloud: true,
      after: [['Sawyer', 'She’s holding. Off you go with the wheel.']] },
    { steps: ['axle'], thing: 'axle', item: 'wheel', place: 'The last cart', verb: 'Fit', goal: 'Fit the wheel to the last cart',
      work: { label: 'Knocking the wheel on', seconds: 2.8 }, proof: plain('axle'), aloud: true,
      after: [['Clerk', 'It fits! There’s one place left.']] },
    { steps: ['seat'], who: 'clerk', place: 'The last cart', verb: 'Talk', goal: 'Tell the clerk who gets the last place',
      say: () => [
        ['Clerk', 'One place left, beside the driver.'],
        ['Clerk', 'That chest has the orders for the watch.'],
        ['Laundress', 'And he’s been walking since the Quirinal.'],
      ], buttons: [['Mother and boy', 'family'], ['The chest', 'chest']], proof: did('seat'),
      after: key => key === 'chest' ? [
        ['Laundress', 'He can walk. He’s been telling me so for miles.'],
        ['Clerk', 'The watch will be in the cattle market. So will Flavia.'],
      ] : [
        ['Laundress', 'We’ll tell the cattle market you’re coming.'],
        ['Clerk', 'It’s south, along the river. Flavia’s there already.'],
      ] },
    { steps: ['crowd'], who: 'host', item: ['receipts', 'sign'], place: 'River Cattle Market', verb: 'Talk', goal: 'Meet Flavia in the River Cattle Market',
      say: () => [
        ['Flavia', 'Red takes your money. Indigo takes it again.'],
        ['Lucius', 'Here are both receipts. And here’s their sign.'],
        ['Flavia', 'One wheel on all three. One wheelwright pays them both!'],
        ['Wheelwright', 'New road. New toll. Who’s going to stop me?'],
      ], buttons: [['I am', 'on']], proof: plain('crowd') },
    { steps: ['toll'], who: 'wright', meet: ['wright'], place: 'River Cattle Market', verb: 'Fight', goal: 'Stop the wheelwright',
      room: { x: -203, z: 229, r: 7 }, start: 'Tap him to fight · walk clear of the red',
      fight: () => {
        const def = bout('toll', [58], [
          { at: .67, moves: ['charge', 'sweep'], say: 'He swings right round. Get back from him.' },
          { at: .34, moves: ['sweep', 'charge', 'smash'], say: 'He’s tiring. Keep at it!' },
        ], .17)
        def.title = def.foes[0].name = 'The wheelwright'
        def.foes[0].look = 'murrius:wright' // (the man on the old cart had another face)
        return def
      },
      lost: 'Flavia · Get your breath back. He’s still counting.',
      proof: { toll: () => ({ status: 'won' }) }, aloud: true,
      after: [['Flavia', 'Look at him run! Come here a moment.']] },
    { steps: ['keeper'], who: 'host', place: 'River Cattle Market', verb: 'Talk', goal: 'Settle with Flavia who keeps watch',
      say: () => [
        ['Flavia', 'Somebody still has to mind this market.'],
        ['Fish seller', 'We could take turns. I’ve got a stool.'],
        ['Red', 'Or we do it together. One price, and we stick to it.'],
      ], buttons: [['The neighbours take turns', 'stewards'], ['One price for all', 'compact']], proof: did('keeper') },
  ],
}
