// A Mouthful for Jupiter in the real city (stories/street.js plays it). Everything Cameron may want changed about it is here:
// who stands where, what they say, what there is to do. The steps, the pay and the saves are in rules.js and stay as they are.
import { CylinderGeometry, TorusGeometry } from 'three'
import { definition } from '../parts/bout.js'
import { box, c, coop, basket, grains, group, heap, hen, jar, pot, sack, seal, shape, tag } from './props.js'
import { hook } from './stall.js'
import { paths } from './rules.js'

// What the engine asks of a step: everything he laid a hand on, in order, and what he chose.
const did = id => key => {
  const path = paths[id].split(' ')
  return key ? { touched: true, path: [...path, key], choice: key } : { touched: true, path }
}
const plain = id => () => did(id)()

// The stray hen walks like anybody else of the street. Only her body is a hen's.
function feathers(fig) {
  for (const part of [...fig.g.children]) part.visible = false
  const bird = hen(fig.g, 0, 0, c.white, 3.1)
  fig.move = (t, dt, walk) => bird.pose(t, { walk: walk ? 1 : 0, peck: walk ? 0 : Math.max(0, Math.sin(t * 1.7) - .35) })
}
const withJar = ({ body }) => jar(body, .1, .95, .42)
const hooked = ({ body }) => {
  const g = group(body, .5, 0, .2)
  shape(g, new CylinderGeometry(.04, .045, 2.3, 8), c.oak, 0, 1.15, 0)
  shape(g, new TorusGeometry(.17, .04, 6, 16, Math.PI * 1.3), 0x3c3b42, 0, 2.4, .1).rotation.y = Math.PI / 2
}
const trough = g => {
  box(g, c.oak, 0, .28, 0, 1.7, .1, .6)
  for (const s of [-1, 1]) { box(g, c.dark, 0, .4, s * .3, 1.7, .22, .07); box(g, c.dark, s * .82, .4, 0, .07, .22, .6); box(g, c.dark, s * .7, .12, 0, .1, .26, .5) }
}
function mill(g) {
  // The stone, the hopper over it, and the chute he holds the sack under.
  pot(g, c.stone, 0, .45, -.9, .95, 1.05, .9, 20)
  pot(g, 0xb9aa8c, 0, 1.15, -.9, .5, .85, .55, 18)
  for (const s of [-1, 1]) box(g, c.oak, s * 1.3, 1.5, -.9, .14, 3, .14)
  box(g, c.oak, 0, 2.95, -.9, 2.8, .14, .14)
  pot(g, c.pale, 0, 2.35, -.9, .62, .22, .8, 4).rotation.y = Math.PI / 4
  const chute = box(g, c.pale, 0, 1.45, .02, .42, .07, 1.3)
  chute.rotation.x = .5
  for (const s of [-1, 1]) box(g, c.oak, s * .22, 1.52, .02, .05, .16, 1.3).rotation.x = .5
}
const spelt = g => heap(g, c.spelt, 0, .02, .75, .5, .5)
const crumbs = [[-126, -106.6], [-133, -105], [-139, -103.4], [-144.6, -97.6], [-149.6, -92.4], [-146, -89.4], [-139, -89], [-137.3, -80], [-136.9, -72], [-136.3, -64], [-134, -58], [-130.4, -52.6], [-126.4, -47.4], [-121, -42], [-114, -41.6], [-107.6, -41.4], [-101.2, -41.8], [-96.2, -38.2], [-92.8, -37.4], [-89.6, -37.6]]

export const script = {
  name: 'A Mouthful for Jupiter',
  start: { x: -121, z: -111, who: 'cursor' },
  flags: kept => ({ ...kept }),
  people: {
    cursor: { name: 'Cursor', look: 'porter:cursor', stays: at => at < 20 ? { x: -121, z: -111 } : at < 40 ? 'with' : { x: -79, z: -40.6 } },
    // (He and Zoilus keep out of the fight, where the lens sees them from anywhere it can end.) The hen takes to Lucius, and that is that.
    hen: { name: 'Hen', look: 'vendor', size: .42, wear: feathers, stays: at => at < 20 ? { x: -105, z: -117.4 } : 'with' },
    cominia: { name: 'Cominia', look: 'vendor:cominia', stays: () => ({ x: -88.6, z: -41.6 }) },
    zoilus: { name: 'Zoilus', look: 'eques:zoilus', stays: at => at < 160 ? { x: -88.2, z: -39 } : { x: -254.6, z: -6.6 } },
    looter: { name: 'The man with the hook', look: 'looter', wear: hooked, stays: at => at < 50 ? { x: -83.4, z: -37.4 } : 'gone' },
    cornelia: { name: 'Cornelia', look: 'vestal:cornelia', stays: at => at < 160 ? { x: 37.4, z: 68.6 } : null },
    judge: { name: 'Cornelia', look: 'vestal:cornelia', stays: at => at >= 160 ? { x: -258, z: -8 } : null },
    girl: { name: 'Girl', look: 'vestal:girl', size: .86, pace: 5, stays: at => at < 120 ? { x: 39.9, z: 70.6 } : at < 130 ? { x: -1.4, z: 70.4 } : 'with' },
    relay: { name: 'Water girl', look: 'vestal:helper', size: .92, wear: withJar, stays: () => ({ x: -13, z: 98.2 }) },
    // (The jars go from hand to hand all the way from the Camenae: she has the next one.)
    tender: { name: 'Woman with a jar', look: 'nia:tender', wear: withJar, stays: () => ({ x: -10.6, z: 97.6 }) },
    miller: { name: 'Miller', look: 'fuller:miller', stays: () => ({ x: -4, z: 68.4 }) },
    livia: { name: 'Livia', city: 'livia' },
  },
  items: {
    barley: { name: 'Handful of barley', icon: 'grain', from: 10, until: 170, about: 'From under the hens’ feeder. Somebody fed them first.' },
    tag: { name: 'The Vestals’ tag', icon: 'tablet', from: 40, until: 80, about: 'It was at the bottom of Zoilus’s basket.' },
    jar: { name: 'Jar of water', icon: 'water', from: 110, until: 120, about: 'It has no foot. Don’t put it down.' },
    sack: { name: 'Sack of spelt', icon: 'grain', from: 130, until: 170, about: 'The Vestals’ winter store, or some of it.' },
    seal: { name: 'Zoilus’s seal', icon: 'scrap', from: 140, until: 170, about: 'Red wax, with a hen on it.' },
  },
  end: f => (f.answer === 'replace' ? 'Zoilus feeds the sacred hens now, before sunrise.' : 'The girl feeds the sacred hens now, before sunrise.') +
    ' You have Cornelia’s letter for a vow to Apollo, and a hen who likes your sandal.',
  things: {
    feeder: { at: { x: -117.4, z: -110.4 }, parts: [{ draw: trough }, { from: 10, draw(g) { grains(g, 30, .45, c.barley, .03, 1, .07) } }] },
    ...Object.fromEntries(crumbs.map(([x, z], i) => ['crumbs' + i, { at: { x, z }, parts: [{ from: 10, until: 50, draw(g) { grains(g, 26, .5, c.barley, .04, i, .09) } }] }])),
    // (Below the temple of Vespasian, in the sun: the city's own stall, twenty metres back, is in the shade of Jupiter's temple all day.)
    stall: { at: { x: -90.7, z: -41, yaw: .58 }, parts: [{ draw(g) {
      box(g, c.oak, 0, .42, 0, 2.1, .84, .7); box(g, c.pale, 0, .88, 0, 2.2, .08, .84)
      for (let i = 0; i < 5; i++) box(g, i % 2 ? c.linen : c.red, -.84 + i * .42, .6, .38, .42, .4, .03)
      for (const [x, k] of [[-.6, c.barley], [.1, c.spelt], [.7, c.barley]]) { pot(g, c.wicker, x, 1.02, 0, .27, .2, .22); heap(g, k, x, 1.1, 0, .22, .6) }
    } }] },
    loot: { at: { x: -86.9, z: -40.2 }, parts: [{ draw(g) { basket(g).scale.setScalar(1.25) } }] },
    right: { at: { x: -76.6, z: -39.2 }, parts: [
      { draw(g) { coop(g, 0, 0, { wide: 1.9, birds: 2, color: c.white, sealed: true }) } },
      { from: 60, draw(g) { pot(g, c.gold, 0, .06, .95, .32, .2, .12); heap(g, c.barley, 0, .1, .95, .24, .35) } },
    ] },
    dish: { tall: 2.1, at: { x: -76.6, z: -37.2 }, face: { x: -76.6, z: -39.2 }, reach: 1.7 },
    millstone: { at: { x: -1.4, z: 65.2 }, parts: [{ draw: mill }, { until: 130, draw: spelt }] },
    chute: { tall: 3.2, at: { x: -1.4, z: 67.2 }, face: { x: -1.4, z: 65.2 }, stand: { x: -1.8, z: 67.4 }, reach: 1.7 },
    oven: { tall: 3.2, at: { x: -11, z: 81 }, face: { x: -11, z: 79 }, reach: 2 },
    evidence: { at: { x: -256.2, z: -8.6 }, parts: [
      { draw(g) { box(g, c.oak, 0, .42, 0, 1.7, .84, .7); box(g, c.linen, 0, .87, 0, 1.8, .06, .8) } },
      { from: 170, draw(g) { heap(g, c.barley, -.5, .92, 0, .15, .6); seal(g, 0, 1.02, .1); const s = sack(g, .5, .9, 0); s.scale.setScalar(.7); tag(s, .02, .38, .31) } },
    ] },
    washbowl: { at: { x: -265, z: -8 }, parts: [{ draw(g) {
      pot(g, c.stone, 0, .4, 0, .16, .26, .8); pot(g, c.stone, 0, .88, 0, .5, .3, .2, 18); pot(g, c.water, 0, .97, 0, .43, .43, .03, 18)
    } }] },
    basin: { tall: 1.7, at: { x: -265, z: -6.4 }, face: { x: -265, z: -8 }, reach: 1.6 },
  },
  beats: [
    { steps: ['feeder'], who: 'cursor', verb: 'Talk', goal: 'Talk to Cursor, who keeps the sacred hens',
      say: () => [
        ['Cursor', 'The sacred hens won’t eat. That’s a bad sign for Rome.'],
        ['Cursor', 'No sign, no hearing. Everybody goes home.'],
        ['Lucius', 'Perhaps they’re full. Shall I look under the feeder?'],
      ], buttons: [['Look under the feeder', 'on']],
      work: { label: 'Feeling under the feeder', seconds: 2.4 }, proof: { feeder: plain('feeder') },
      after: [
        ['Cursor', 'Loose barley! Somebody fed them before dawn.'],
        ['Cursor', 'And there goes one of them. Fetch her back, would you?'],
      ] },
    { steps: ['hen'], who: 'hen', verb: 'Lure', goal: 'Catch the hen in the yard',
      near: ['Cursor', 'Don’t chase her. Show her some barley.'], within: 12,
      work: { label: 'Showing her the barley', seconds: 2.2 }, proof: { hen: { home: true } },
      after: [
        ['Cursor', 'Well. She’s not leaving you now. Take her along.'],
        ['Cursor', 'Zoilus went down the hill with a leaking basket. Follow the barley!'],
      ] },
    { steps: ['trail', 'scoop'], who: 'cominia', place: 'Cominia’s barley stall', verb: 'Talk', goal: 'Follow the barley down to Cominia’s stall',
      say: () => [
        ['Cominia', 'Zoilus! You haven’t paid for that barley.'],
        ['Zoilus', 'I must’ve put the wrong thing in my basket.'],
        ['Lucius', 'It’s the same barley the hens had. And what’s this tag?'],
        ['Cominia', 'That’s the Vestals’ tag! That’s Cornelia’s sack!'],
        ['Zoilus', 'Quick! Get that basket back!'],
      ], buttons: [['Hold on to the basket', 'on']], proof: { trail: { arrived: true }, scoop: plain('scoop') } },
    { steps: ['snatch'], who: 'looter', place: 'Cominia’s barley stall', verb: 'Fight', goal: 'Stop the man with the hook',
      room: { x: -83, z: -37.8, r: 6 }, start: 'Tap him to fight · walk clear of the red',
      fight: () => {
        const def = definition({ ...hook, opponents: [{ ...hook.opponents[0], max: 50 }],
          phases: [{ at: .5, moves: ['charge', 'club'], say: 'He’s dropping barley. Keep at it!' }] })
        return Object.assign(def, { flee: 10, radius: 6, bite: .19 })
      },
      lost: 'Cominia · Sit down, get your breath. He’s still here.',
      proof: { snatch: () => ({ status: 'won' }) },
      after: [
        ['Zoilus', 'All right! Full birds won’t eat. No sign, no hearing.'],
        ['Lucius', 'And nobody asks where the Vestals’ spelt went.'],
        ['Cursor', 'The birds in this cage haven’t been fed. Try them!'],
      ] },
    { steps: ['dish'], thing: 'dish', item: 'barley', place: 'The sealed cage', verb: 'Feed', goal: 'Offer grain to the right birds',
      near: ['Cursor', 'The seal’s whole. These haven’t had a grain.'], within: 9,
      work: { label: 'Sliding the dish under her beak', seconds: 2.4 }, proof: { dish: plain('dish') }, on: true, aloud: true,
      after: [['Cursor', 'It fell from her beak! That’s the best sign there is!']] },
    { steps: ['vow'], who: 'cursor', place: 'Cominia’s barley stall', verb: 'Talk', goal: 'Talk to Cursor',
      say: () => [
        ['Cursor', 'The hearing’s on! And Jupiter’s listening.'],
        ['Cursor', 'One grain for him, and you can ask for something.'],
      ], buttons: [['Give Jupiter a grain', 'offer'], ['Wait for now', 'wait']], proof: { vow: did('vow') },
      after: key => [
        key === 'wait' ? ['Lucius', 'I’ll wait till I know what to ask for.'] : ['Lucius', 'For Jupiter.'],
        ['Cursor', 'Sixty denarii. The hen walked, the state pays.'],
        ['Cursor', 'Take the tag to Cornelia. She’s by the Temple of Vesta.'],
      ] },
    { steps: ['tag'], who: 'cornelia', item: 'tag', place: 'Temple of Vesta', verb: 'Talk', goal: 'Take the tag to Cornelia, the Vestal',
      say: () => [
        ['Cornelia', 'That’s our tag. And my spelt smells of hens!'],
        ['Lucius', 'That’ll be her. She followed me.'],
        ['Cornelia', 'We’re out of spelt, and out of water too.'],
        ['Cornelia', 'Our girls bring it from the spring, hand to hand.'],
        ['Cornelia', 'Meet the last one, just south of here. Bring me the jar.'],
      ], buttons: [['I’ll fetch the jar', 'on']], proof: { tag: plain('tag') } },
    { steps: ['dip', 'arch', 'foot'], who: 'relay', place: 'Below the Palatine', verb: 'Talk', goal: 'Fetch the water jar, south of the temple',
      say: () => [
        ['Water girl', 'Here. It’s come all the way from the Camenae.'],
        ['Lucius', 'It’s got no bottom! Where do I put it down?'],
        ['Water girl', 'You don’t. That’s the point of it.'],
      ], buttons: [['Take it with both hands', 'on']],
      work: { label: 'Lifting the jar', seconds: 1.8 },
      proof: { dip: plain('dip'), arch: { arrived: true, full: true }, foot: { arrived: true, full: true } }, aloud: true,
      after: [['Water girl', 'Short steps. Mind the hen!']] },
    { steps: ['lip'], who: 'cornelia', item: 'jar', place: 'Temple of Vesta', verb: 'Talk', goal: 'Bring the jar back to Cornelia',
      say: () => [
        ['Cornelia', 'Still full. And you didn’t put it down once.'],
        ['Cornelia', 'Now for our spelt. It went to the mill, by the bread oven.'],
        ['Girl', 'I’m coming too. I’d know that spelt anywhere.'],
      ], buttons: [['Off to the mill', 'on']], proof: { lip: { arrived: true, full: true } } },
    { steps: ['sack'], thing: 'chute', place: 'The mill', verb: 'Hold', goal: 'Catch the spelt at the mill',
      near: ['Miller', 'Hold your sack under the chute. Mind your ears.'],
      work: { label: 'Filling the sack', seconds: 2.8 }, proof: { sack: { full: true } },
      after: [
        ['Girl', 'That’s where our winter store went!'],
        ['Miller', 'I was paid to look the other way. In barley.'],
        ['Girl', 'Livia has another sack of it. Come on!'],
      ] },
    { steps: ['seal'], who: 'livia', verb: 'Talk', goal: 'Ask Livia about the other sack',
      say: () => [
        ['Livia', 'Zoilus left it here. For the birds, he said.'],
        ['Girl', 'It’s got our tag! And somebody else’s wax.'],
        ['Livia', 'A hen. He seals his loot with a hen.'],
        ['Livia', 'Take the seal. And roast me a panful, my oven’s hot.'],
      ], buttons: [['Break off the seal', 'on']], proof: { seal: plain('seal') } },
    { steps: ['roast', 'grind'], thing: 'oven', item: 'sack', place: 'Livia’s oven', verb: 'Roast', goal: 'Roast the spelt at the oven',
      work: { label: 'Roasting, grinding, a pinch of salt', seconds: 3.2 }, proof: { roast: { golden: true }, grind: plain('grind') },
      after: [
        ['Girl', 'Golden! That’s spelt, not barley. Anybody can smell it.'],
        ['Girl', 'Bring the seal. Cornelia’s gone to Apollo’s temple.'],
        ['Lucius', 'Where’s that?'],
        ['Girl', 'West, near the river. I’ll come with you.'],
      ] },
    { steps: ['proof', 'answer'], who: 'judge', item: ['seal', 'sack', 'barley'], place: 'Temple of Apollo Medicus', verb: 'Talk', goal: 'Show Cornelia everything at Apollo’s temple',
      say: () => [
        ['Lucius', 'Barley from the hens. Your spelt. And his seal.'],
        ['Cornelia', 'They nearly sent all Rome home over a hen.'],
        ['Zoilus', 'I can put every grain back!'],
        ['Cornelia', 'Lucius? You choose.'],
      ], buttons: [['Show everybody his seal', 'expose'], ['Make him pour it back', 'replace']], proof: { proof: plain('proof'), answer: did('answer') },
      after: key => key === 'replace' ? [
        ['Zoilus', 'Right. Another scoop, then.'],
        ['Cornelia', 'And one more for the smell. You feed the hens from now on.'],
        ['Cornelia', 'Lucius, there’s a letter for you. Wash your hands first.'],
      ] : [
        ['Cornelia', 'A hen! He signed it with a hen!'],
        ['Girl', 'Do I get the birds? What time do hens get up?'],
        ['Zoilus', 'Before you do.'],
        ['Cornelia', 'Lucius, there’s a letter for you. Wash your hands first.'],
      ] },
    { steps: ['letter'], thing: 'basin', place: 'Temple of Apollo Medicus', verb: 'Wash', goal: 'Wash your hands and take the letter',
      work: { label: 'Washing off the hen', seconds: 2.2 }, proof: { letter: plain('letter') } },
  ],
}
