// A Place at Breakfast in the real city (stories/street.js plays it). Everything Cameron may want changed about it is here:
// who stands where, what they say, what there is to do. The steps, the pay and the saves are in rules.js and stay as they are.
import { CylinderGeometry, SphereGeometry } from 'three'
import { shape, box, group } from '../parts/props.js'
import { bench, bills, bowl, curtain, cushion, litter, loaf, oak, paper, pot, red, scroll, table } from './cast.js'
import { lot, world } from './house.js'
import { paths } from './rules.js'

// In Clodia's house, in the metres of its own plan (house.js): +v is the lane, the garden lies at -v.
const home = (u, v, turn = 0) => ({ ...world(u, v), yaw: lot.yaw + turn })
const from = (n, spot, then) => at => at >= n ? then : spot
const rooms = {
  quiet: home(-10.6, 8.9), behind: home(-8.2, 6.6), hall: home(-3.4, 10), knee: home(3.2, 10), kitchen: home(10.2, 6.8), pots: home(7.6, 8.8), dining: home(-6, -13), couch: home(-7.6, -14),
}
const paid = (id, extra = '') => ({ touched: true, path: (paths[id] + extra).split(' ') })
const sorted = (...path) => ({ touched: true, path })

// What they carry, so that one sees who is who.
const pads = ({ g }) => { for (const s of [-1, 1]) shape(g, new SphereGeometry(.15, 10, 7), red, s * .36, 1.42, 0).scale.set(1.1, .5, 1.25) }
const roll = ({ g }) => scroll(g).position.set(.12, 1.12, .47)
const half = s => ({ g }) => {
  box(g, 0xf6e3b4, s * .2, 1.12, .48, .24, .34, .02)
  box(g, red, s * .28, 1.02, .495, .07, .08, .02)
}
let loot = null // the cushion under Spurius's cloak: out of it once it is back on the pile
const stolen = ({ g }) => {
  half(-1)({ g })
  loot = cushion(g)
  loot.position.set(.1, 1.02, .33)
  loot.rotation.set(1.2, 0, .2)
}
// The red litter is one of the party: it goes between its two bearers, and stands still while they stand.
const carried = fig => {
  for (const o of fig.g.children) o.visible = false
  const chair = litter(fig.g), away = home(2, 22.4).yaw + Math.PI / 2
  chair.scale.setScalar(.72)
  fig.move = (t, dt, moving) => {
    const want = chair.set ? 0 : away - fig.g.rotation.y
    if (moving) chair.set = true
    chair.position.y += ((moving ? .3 : .02) - chair.position.y) * Math.min(1, dt * 5)
    chair.rotation.y += Math.atan2(Math.sin(want - chair.rotation.y), Math.cos(want - chair.rotation.y)) * (moving ? Math.min(1, dt * 5) : 1)
    chair.rotation.z = moving ? .025 * Math.sin(t * 9) : 0
  }
}

// The two fights of the story in the street, by the street's own rules.
const man = (name, look, max, more) => ({ name, look, level: 6, kit: {}, max, acc: 9, def: 9, hit: 1, speed: 4, reach: 1.6, walk: 2, every: [2900, 3700], first: 1500, ...more })
const poles = () => ({ title: 'The pole men', street: true, fair: true, slow: 1.15, bite: .13, flee: 14, foes: [
  man('The pole man', 'milonian', 30, { moves: ['swing', 'sweep'] }),
  man('His partner', 'milonian:2', 13, { moves: ['bash'], every: [5200, 6400], first: 4200 }),
], phases: [{ at: .5, moves: ['swing', 'sweep'], say: 'We’ll sweep you off it, then.' }] })
const brothers = () => ({ title: 'The Red Brothers', street: true, fair: true, slow: 1.2, bite: .11, flee: 14, foes: [
  man('Tall', 'clodian:2', 43, { acc: 8, moves: ['grab', 'charge'] }),
  man('Short', 'clodian:3', 18, { acc: 8, moves: ['swing'], every: [5200, 6400], first: 4400 }),
], phases: [{ at: .5, moves: ['charge', 'smash'], say: 'Put it down. I’ll do this myself.' }] })

export const script = {
  name: 'A Place at Breakfast',
  start: { x: -76, z: -176, yaw: .9, who: 'eros' },
  flags: kept => ({ ...kept }),
  // (In the garden everybody talks where none of its lanterns hangs between the camera and a face. Lucius stops 2.1 m from whoever he
  // talks to, on any side: the others stand close by that one, 1.1 m, or 3 m off, so that he never stops inside one of them.)
  people: {
    eros: { name: 'Eros', look: 'knot:eros', wear: roll, stays: at => at < 20 ? { x: -76, z: -176, yaw: .9 } : at < 80 ? home(6, -6.5) : at < 110 ? rooms.pots : home(-8.5, -3) },
    // (Hilarus and Caecilius Rex have a place of their own in the city, by Aquila's house.)
    hilarus: { name: 'Hilarus', look: 'hilarus', instead: 'hilarus', stays: at => at < 40 ? home(-3, 22.4) : at >= 80 && at < 110 ? home(-3.4, -5.8) : home(3, 3.4) },
    rex: { name: 'Rex', look: 'rex', instead: 'rex', stays: from(40, home(-1.2, -3), rooms.quiet) },
    phyllis: { name: 'Phyllis', look: 'nia:phyllis', wear: ({ g }) => pot(g).position.set(0, 1.02, .46), stays: from(40, home(-.1, -2.7), rooms.kitchen) },
    // (By the kitchen door, beside the way in: the fire everybody is sent to with pots and ink.)
    cook: { name: 'Cook', look: 'fuller:cook', stays: () => home(8.4, 2.6, Math.PI) },
    varus: { name: 'Varus', look: 'veteran:varus', stays: (at, f) => at >= 60 && at < 70 && f.offer === 'table' ? home(-5.4, -5.2) : at >= 50 && at < 60 ? home(-1.6, .2) : at >= 50 ? rooms.knee : home(-.55, -6) },
    calca: { name: 'Calca', look: 'eques:calca', wear: ({ g }) => { box(g, red, 0, 1.05, .36, .16, .9, .05).rotation.z = -.5 },
      stays: (at, f) => at < 50 ? home(.5, -5.6) : at < 70 ? rooms.behind : f.knot === 'hall' ? rooms.hall : rooms.dining },
    nepos: { name: 'Nepos', look: 'arena:nepos', wear: roll, stays: at => at < 40 ? home(.2, -7.1) : at < 70 ? home(0, -4.6) : home(-12, 8.4) },
    vinnius: { name: 'Vinnius', look: 'gaius:vinnius', wear: ({ g }) => bills(g, 5).position.set(0, .98, .5), stays: from(80, home(5, -6), rooms.couch) },
    pamphilus: { name: 'Pamphilus', look: 'fuller:pamphilus', wear: half(1), stays: at => at < 50 ? home(-5.4, -5.2) : at < 90 ? home(-1.6, -8.3) : home(-3, 12) },
    spurius: { name: 'Spurius', look: 'titus:spurius', wear: stolen, stays: (at, f) => {
      if (loot) loot.visible = at < 100
      return at < 50 ? home(-8.6, -4.8) : at < 110 ? home(-.6, -7.8) : f.rexes === 'seat' ? home(-5, -11) : home(3, 12)
    } },
    sextus: { name: 'Sextus', look: 'murrius:sextus', stays: at => at < 80 || at >= 100 && at < 160 ? home(-4.8, -9) : at < 160 ? home(-1.5, -7.1) : home(-10.95, -1.75) },
    vettia: { name: 'Vettia', look: 'livia:vettia', stays: at => at < 100 ? home(-13, 1.2) : at < 110 ? home(-10.6, 1.8) : at < 160 ? home(-8.4, -1) : home(-11.5, -.8) },
    bithus: { name: 'Bithus', look: 'porter:bithus', wear: pads, stays: at => at < 120 ? home(-10.7, .7) : at < 160 ? 'with' : { x: 81, z: 158 } },
    litter: { name: 'The red litter', look: 'porter', wear: carried, stays: at => at < 130 ? home(18, 22.4) : at < 160 ? 'with' : { x: 84, z: 158 } },
    second: { name: 'Bearer', look: 'hilarus:second', wear: pads, stays: at => at < 120 ? home(-11.7, .2) : at < 160 ? 'with' : { x: 87, z: 157 } },
    // (On the open side of the slope, well off the gap in Clodia's wall at 148, 178: there he counts as indoors and the camera cuts in.
    // By the round altar one of Catulus's cypresses stands before the camera, and those don't fade.)
    pole: { name: 'The pole man', look: 'milonian', stays: at => at < 150 ? { x: 148.5, z: 185.5 } : 'gone' },
    partner: { name: 'His partner', look: 'milonian:2', stays: at => at < 150 ? { x: 145.5, z: 184 } : 'gone' },
    // (The yard is on the side away from Cicero’s house: in a fight nearer to it his roof comes between them and the camera.)
    tall: { name: 'Tall', look: 'clodian:2', size: 1.15, stays: at => at < 160 ? { x: 78, z: 152 } : 'gone' },
    short: { name: 'Short', look: 'clodian:3', size: .85, stays: at => at < 160 ? { x: 75, z: 154 } : 'gone' },
  },
  items: {
    promise: { name: 'The missing line', icon: 'scroll', from: 20, until: 120, about: '“A meal for every bearer.” In your father’s hand.' },
    letter: { name: 'Vettia’s letter', icon: 'tablet', from: 100, until: 110, about: 'For the bearers, at the garden table.' },
    contract: { name: 'Bearers’ contract', icon: 'scroll', from: 120, until: 170, about: 'Breakfast for all six of them. Vettia signs it when they’re home safe.' },
  },
  end: 'Everyone has a place at breakfast, the bearers too. Your father’s promise is kept.',
  things: {
    door: { at: { ...home(0, 22), }, face: home(0, 20.4), tall: 3.1, parts: [
      { until: 30, draw(g) { const b = box(g, oak, 0, 1.15, -1.5, 3.1, .2, .16); b.name = 'bar'; for (const s of [-1, 1]) box(g, 0xf2b84b, s * 1.1, 1.15, -1.41, .12, .28, .06) } },
    ] },
    curtain: { at: home(-8.2, 3.8), face: home(-8.2, 5.2), tall: 3, parts: [
      { until: 70, draw(g) { const c = curtain(g, 2.3, 2.5); c.position.z = 1.4; c.draw(1, 2.2) } },
      { from: 70, draw(g) { const c = curtain(g, 2.3, 2.5); c.position.z = 1.4; c.draw(.12) } },
    ] },
    pile: { at: home(-5.8, -10), parts: [
      { draw(g) { for (let i = 0; i < 6; i++) cushion(g, i % 2 ? 0x2f7f86 : 0x8c2f6b).position.set(.03 * Math.sin(i * 2), .14 + i * .2, 0) } },
      { from: 100, draw(g) { cushion(g).position.set(0, 1.34, 0) } },
    ] },
    table: { at: home(-10.6, -2.2), face: home(-10.6, -3.6), tall: 2, parts: [
      { draw(g) { const t = group(g, 0, 0, -1.4); table(t); bench(t).position.set(0, 0, -.95) } },
      { from: 110, draw(g) { const n = paper(g, .42, .3, 3); n.position.set(.9, .92, -1.3); n.rotation.x = -Math.PI / 2 } },
      { from: 120, draw(g) {
        for (const x of [-.95, -.35, .25]) { const b = bowl(g); b.position.set(x, .98, -1.25) }
        for (const x of [-.65, .55]) loaf(g).position.set(x, .92, -1.6)
        shape(g, new CylinderGeometry(.1, .13, .34, 12), 0xb5653a, 0, 1.08, -1.6)
      } },
    ] },
    // At the open end of the lane: before the door Clodia's roof lies between him and the camera.
    lift: { at: home(15.6, 22.6), face: home(18, 22.4), tall: 2 },
  },
  beats: [
    { steps: ['fold', 'copy'], who: 'eros', place: 'Aquila’s house', verb: 'Talk', goal: 'Read the bond with Eros',
      say: () => [
        ['Eros', 'I copied every word I could see. It ends a thumb short.'],
        ['Eros', 'Look where the glue stops. There’s a line under there.'],
        ['Lucius', 'That’s my father’s hand. “A meal for every bearer.”'],
        ['Eros', 'The copy leaves it out. Write it back in. Small, it’s a promise.'],
      ], buttons: [['Write the line back in', 'on']],
      work: { label: 'Writing the line back in', seconds: 2.4 },
      proof: { fold: paid('fold'), copy: paid('copy') },
      after: [
        ['Eros', 'It’s Clodia’s bond, and her bearers are still hungry.'],
        ['Eros', 'Aquila’s lent you to her door this morning. Help Hilarus there, up on the Palatine.'],
      ] },
    { steps: ['door'], thing: 'door', place: 'Clodia’s house', verb: 'Open', goal: 'Open Clodia’s front door',
      near: ['Hilarus', 'Nine callers. Two hands. Yours. Lift that bar!'], within: 12,
      work: { label: 'Lifting the bar', seconds: 2 }, proof: { door: paid('door') }, aloud: true,
      after: [['Hilarus', 'I’ve got the door. You find everybody a place.']] },
    { steps: ['first'], who: 'rex', place: 'Clodia’s garden', verb: 'Talk', goal: 'Find a place for Rex and Phyllis',
      say: () => [
        ['Rex', 'A quiet room, please. My brother mustn’t hear.'],
        ['Phyllis', 'Hot! Hot! Which way’s the kitchen fire?'],
        ['Lucius', 'Your pot goes to the kitchen. You, sir, the room with the curtain.'],
      ], buttons: [['Show them the way', 'on']],
      proof: { first: sorted('rex:quiet', 'phyllis:kitchen') }, aloud: true,
      after: [['Phyllis', 'Mind your backs!']] },
    { steps: ['knot'], who: 'calca', place: 'Clodia’s garden', verb: 'Talk', goal: 'Place the three in the garden',
      say: () => [
        ['Varus', 'A seat by the front door. This knee won’t go far.'],
        ['Nepos', 'Somewhere private. This is for Vettia’s ears.'],
        ['Calca', 'The table, or the front door? You choose for me.'],
      ], buttons: [['Calca to the table', 'dining'], ['Calca by the front door', 'hall']],
      proof: { knot: key => ({ ...sorted('varus:hall', 'calca:' + key, 'nepos:quiet'), choice: key }) }, aloud: true,
      after: key => [['Hilarus', key === 'hall' ? 'Next to the curtain? Your funeral.' : 'He’ll count the spoons, but he won’t hear a thing.']] },
    { steps: ['offer'], who: 'nepos', place: 'Clodia’s garden', verb: 'Talk', goal: 'Hear what Nepos wants',
      say: () => [
        ['Nepos', 'It’s for Vettia. Nobody else needs to know.'],
        ['Nepos', 'I’ll pay for today’s food if she drops the clause.'],
        ['Lucius', 'The clause that feeds her bearers?'],
      ], buttons: [['Keep it private', 'private'], ['Call Varus over to listen', 'table']],
      proof: { offer: key => ({ ...paid('offer', ' ' + key), choice: key }) },
      after: key => [
        key === 'table' ? ['Varus', 'I heard that. So will Vettia.'] : ['Nepos', 'Good. Just you and me, then.'],
        ['Lucius', 'And the curtain. Curtains don’t wear sandals.'],
      ] },
    { steps: ['sandals'], thing: 'curtain', place: 'The quiet room', verb: 'Pull', goal: 'Pull the curtain back',
      work: { label: 'Pulling the curtain back', seconds: 1.8 }, proof: { sandals: paid('sandals') }, aloud: true,
      after: [['Calca', 'Ow. How much to forget the last bit?']] },
    { steps: ['bills'], who: 'vinnius', place: 'Clodia’s garden', verb: 'Talk', goal: 'Place Vinnius and Eros',
      say: () => [
        ['Vinnius', 'Six bills to settle. Where are they eating?'],
        ['Eros', 'My ink’s frozen. I need the kitchen fire.'],
        ['Lucius', 'Bills to the dining table. Ink to the kitchen.'],
      ], buttons: [['Send them through', 'on']],
      proof: { bills: sorted('vinnius:dining', 'eros:kitchen') }, aloud: true,
      after: [['Eros', 'Six bills. And not a single meal paid for.']] },
    { steps: ['rexes', 'cushion'], who: 'spurius', place: 'Clodia’s garden', verb: 'Talk', goal: 'Two men, one invitation. Find the real guest',
      say: () => [
        ['Pamphilus', 'I’m the wrong Rex. Which way’s the front door?'],
        ['Spurius', 'I’m Rex. The dining table, please. With cushions.'],
        ['Sextus', 'Cushions? Thirty-nine. There were forty.'],
        ['Lucius', 'Your cloak’s got tassels. Give it back.'],
        ['Spurius', 'It stuck to me.'],
      ], buttons: [['Send Spurius out', 'out'], ['Let him eat anyway', 'seat']],
      proof: {
        rexes: key => ({ ...sorted('pamphilus:hall', 'spurius:' + (key === 'out' ? 'hall' : 'dining')), choice: key }),
        cushion: paid('cushion'),
      },
      after: key => [
        ['Spurius', key === 'out' ? 'After all these years!' : 'So many cushions.'],
        ['Hilarus', 'That’s all of them in. Take Vettia’s letter to the bearers, at the garden table.'],
      ] },
    { steps: ['letter'], who: 'bithus', item: 'letter', place: 'The garden table', verb: 'Talk', goal: 'Take the letter to the bearers',
      say: () => [
        ['Bithus', 'We’ve carried our last litter till we get fed.'],
        ['Lucius', 'It says: “I owe the bearers six breakfasts. Vettia.”'],
        ['Vettia', 'Read it aloud, and I’m held to it. Tell him quietly, and he owes me one.'],
      ], buttons: [['Read it to everybody', 'aloud'], ['Tell only Bithus', 'private']],
      proof: { letter: key => ({ ...paid('letter', ' ' + key), choice: key }) },
      after: key => [['Bithus', key === 'aloud' ? 'Same table tomorrow, then.' : 'One trip. Straight home. No visiting.'], ['Bithus', 'But breakfast first.']] },
    { steps: ['bench'], thing: 'table', item: 'promise', place: 'The garden table', verb: 'Lay', goal: 'Lay breakfast for the bearers',
      work: { label: 'Laying the table', seconds: 2.8 }, proof: { bench: paid('bench') },
      after: [['Eros', 'Six meals owing. She’s signed.'], ['Bithus', 'That’s more like it. The red litter’s out in the lane. You’re on the front.']] },
    { steps: ['lift'], thing: 'lift', place: 'Clodia’s lane', verb: 'Lift', goal: 'Lift the red litter with the bearers',
      work: { label: 'All together. Lift!', seconds: 2.2 }, proof: { lift: paid('lift') }, aloud: true,
      after: [['Bithus', 'Knees, not back. You’ve only got the one. Down the slope!']] },
    { steps: ['carry', 'poles'], who: 'pole', foes: ['pole', 'partner'], place: 'The Palatine slope', verb: 'Fight', goal: 'Bring the litter down the slope',
      near: ['The pole man', 'No litter goes out till we get our cut.'], within: 12, room: { x: 147, z: 185, r: 6 },
      start: 'Tap a man to fight · walk clear of the red', fight: poles,
      lost: 'Bithus · Get your breath back. They’re still in the way.',
      proof: { carry: { arrived: true }, poles: { status: 'won' } }, aloud: true,
      after: [['Bithus', 'Slope’s clear. On to the yard by the litters.']] },
    { steps: ['brothers'], who: 'tall', foes: ['tall', 'short'], place: 'The yard by the litters', verb: 'Fight', goal: 'Get past the Red Brothers',
      near: ['Tall', 'It’s our yard. And our litter.'], within: 18, room: { x: 78, z: 154, r: 6 },
      start: 'Tall grabs, Short swings · walk clear of the red', fight: brothers,
      lost: 'Bithus · Up you get. The big one’s tiring.',
      proof: { brothers: { status: 'won' } }, aloud: true,
      after: [['Bithus', 'We’ll put it down here. Take Vettia the contract.']] },
    { steps: ['receipt', 'lesson'], who: 'vettia', item: 'contract', place: 'Clodia’s garden', verb: 'Talk', goal: 'Take the contract back to Vettia',
      say: () => [
        ['Vettia', 'Both thumbs. And the Red Brothers?'],
        ['Lucius', 'They want putting down for breakfast as well.'],
        ['Vettia', 'Your father made sure they ate. I’ll see to your rent.'],
        ['Vettia', 'Sixty denarii. And one lesson, on me. Speaking or writing?'],
      ], buttons: [['Learn speaking', 'oratory'], ['Learn writing', 'scribing']],
      proof: { receipt: paid('receipt'), lesson: key => ({ ...paid('lesson', ' ' + key), choice: key }) },
      after: (key, f) => [
        ...f.letter === 'private' ? [['Vettia', 'And I’ll have my trip. Just a stop at my sister’s.']] : [['Vettia', 'That table’s theirs in the morning.']],
        ['Sextus', 'Forty cushions. Three guests. Thirty-seven for me.'],
      ] },
  ],
}
