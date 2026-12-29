// The Widow Takes a Bow in the real city (stories/street.js plays it): who stands where, what they say, what there is to do.
// The steps, the pay and the saves are in rules.js and stay as they are.
import { CylinderGeometry, SphereGeometry } from 'three'
import { FOES } from '../../src/arena/arena.js'
import { seal } from '../../src/city/streets.js'
import { box, group, shape } from '../parts/props.js'
import { couch, linen, oak, paper, pot, red, spear, thumb, trunk, veil, wax, wear } from './cast.js'
import { paths, roads } from './rules.js'

const from = (n, spot) => at => at >= n ? spot : null
const until = (n, spot) => at => at < n ? spot : 'gone'

// One hand, three faces: she is known by the white bandage with the red knot, whatever she has on her head.
const bandaged = kind => fig => {
  thumb(fig, true)
  if (kind === 'veil') veil(fig)
  else if (kind) wear(fig, kind)
}
const masked = kind => fig => void wear(fig, kind)
const veiled = fig => { thumb(fig, false); thumb(fig, false, 2); veil(fig) }

function hangingRug(g) {
  for (const x of [-1.25, 1.25]) box(g, oak, x, 1.1, -1.8, .1, 2.2, .1)
  box(g, oak, 0, 2.16, -1.8, 2.7, .09, .1)
  for (let i = 0; i < 9; i++) box(g, [0x8c2018, 0xd9a441, 0x2f5a6e][i % 3], 0, 2.02 - i * .19, -1.76, 2.2, .185, .05)
  for (let i = 0; i < 12; i++) box(g, linen, -1.02 + i * .186, .34, -1.76, .04, .16, .03)
}
function cups(g) {
  box(g, oak, 0, .84, -1.6, 2.4, .1, .75)
  for (const x of [-1, 1]) box(g, 0x5b2f1f, x, .4, -1.6, .12, .8, .6)
  for (let i = 0; i < 5; i++) shape(g, new CylinderGeometry(.09, .06, .16, 10), 0xc4602f, -.9 + i * .4, .97, -1.5)
  shape(g, new SphereGeometry(.24, 10, 8), 0xa8502c, .85, 1.13, -1.75)
}
function table(g) {
  box(g, oak, 0, .84, -1.6, 1.7, .1, .85)
  for (const x of [-.7, .7]) box(g, 0x5b2f1f, x, .4, -1.6, .12, .8, .7)
}
const lying = (g, make, x, half) => {
  const p = group(g, x, .92, -1.5)
  p.rotation.x = -Math.PI / 2 + .35
  make(p, half)
}
const bed = (g, z) => { couch(g, 0, z) }

const done = (id, key) => ({ touched: true, path: [...paths[id].split(' '), ...key ? [key] : []] })
const joined = () => seal(973 + 3 * 173).tiles.map(v => v.toString(16)).join('')
const proof = {
  ...Object.fromEntries(Object.keys(paths).map(id => [id, () => done(id)])),
  ...Object.fromEntries(Object.keys(roads).map(id => [id, () => ({ arrived: true })])),
  court: () => ({ status: 'won' }),
  seal: () => ({ touched: true, tiles: joined() }),
  door: () => ({ through: true }),
  part: key => ({ ...done('part', key), choice: key }),
  lesson: key => ({ ...done('lesson', key), choice: key }),
}

export const script = {
  name: 'The Widow Takes a Bow',
  start: { x: -9.6, z: -27.6, yaw: .4, who: 'clerk' },
  flags: f => ({ ...f }),
  people: {
    clerk: { name: 'Treasury clerk', look: 'scribe:treasury', stays: from(0, { x: -9.6, z: -27.6 }) },
    // The company, its sale and its best customer.
    calca: { name: 'Calca', look: 'eques:calca', stays: at => at < 20 ? { x: -11, z: -13.4 } : { x: -302, z: 62.4 } },
    widow: { name: 'Widow', look: 'livia:actress', wear: bandaged('veil'), stays: until(20, { x: -6.8, z: -14.4 }) },
    lady: { name: 'Second widow', look: 'livia:mother', wear: veiled, stays: until(20, { x: -8, z: -12.4 }) },
    actor: { name: 'Actor', look: 'fuller:actor', stays: at => at < 20 ? { x: -13.6, z: -12.6 } : at < 140 ? { x: -325.6, z: -24.4 } : at < 160 ? { x: -437.4, z: -46.2 } : { x: -305.6, z: 65 } },
    rugs: { name: 'Rug seller', look: 'titus:spurius', stays: from(0, { x: -122.8, z: -217.4 }) },
    nose: { name: 'Woman with the nose', look: 'livia:actress', wear: bandaged('nose'), stays: until(30, { x: -126.2, z: -218.8 }) },
    cups: { name: 'Cup seller', look: 'vendor:cominia', stays: from(0, { x: -395, z: -223.6 }) },
    pale: { name: 'Woman with the pale face', look: 'livia:actress', wear: bandaged('pale'), stays: until(50, { x: -392, z: -223.6 }) },
    drinker: { name: 'Drinker', look: 'fuller:actor', wear: masked('red'), stays: from(0, { x: -398.4, z: -222 }) },
    usher: { name: 'Usher', look: 'veteran:usher', stays: from(0, { x: -573, z: -189 }) },
    partner: { name: 'Second widow', look: 'livia:mother', wear: veiled, stays: at => at < 110 ? { x: -506, z: -188 } : { x: -298.7, z: 61 } },
    runaway: { name: 'Widow', look: 'livia:actress', wear: bandaged('veil'), stays: until(100, { x: -503.4, z: -186.6 }) },
    actress: { name: 'Actress', look: 'livia:actress', wear: bandaged(), stays: at => at < 140 ? { x: -327, z: -27 } : at < 190 ? 'with' : { x: -305.2, z: 60.8 } },
    seizer: { name: 'Seizure man', look: 'porter:seizer', stays: until(130, { x: -326, z: -34 }) },
    mate: { name: 'His mate', look: 'milonian:4', stays: until(130, { x: -328, z: -35.6 }) },
  },
  items: {
    nose: { name: 'Pale mask', icon: 'head', from: 50, until: 100, about: 'She threw it in your face. It’s still warm.' },
    slip: { name: 'Sale slip', icon: 'scroll', from: 130, until: 180, about: 'Calca sold the couch. Calca bought the couch.' },
    wax: { name: 'Half a seal', icon: 'clay', from: 140, until: 180, about: 'Red wax. The front half of a dolphin.' },
    warrant: { name: 'Warrant', icon: 'tablet', from: 160, until: 220, about: 'It lay under the couch, with the other half of the seal.' },
    veil: { name: 'Black veil', icon: 'cloth', from: 190, until: 220, about: 'For a bereaved bidder.' },
  },
  end: f => (f.part === 'script' ? 'Calca plays Calca now, and the house is full.' : 'Calca hauls the painted sea upstairs now.') + ' The widows own their own couch.',
  things: {
    sale: { at: { x: -12.6, z: -14.6 }, parts: [{ draw(g) { bed(g, 0); spear(g, -1.5, .1) } }] },
    rug: { tall: 2.9, at: { x: -126, z: -215.6 }, face: { x: -126, z: -217.4 }, stand: { x: -124.8, z: -216.1 }, parts: [{ draw: hangingRug }] },
    stall: { at: { x: -395, z: -220.8 }, parts: [{ draw: cups }] },
    trunk: { tall: 2.1, at: { x: -322.6, z: -25.6 }, face: { x: -322.6, z: -27.2 }, stand: { x: -321, z: -26.4 }, reach: 2, parts: [{ draw(g) { trunk(g, 0, -1.6); const p = pot(g); p.position.set(-1.2, 0, -1.3) } }] },
    couch: { tall: 1.9, at: { x: -440.4, z: -44 }, face: { x: -440.4, z: -45.6 }, stand: { x: -441.4, z: -44.4 }, reach: 2, parts: [{ draw(g) { bed(g, -1.6) } }] },
    // (The auctioneer's spear behind the couch: beside it, it stood before Calca's face.)
    river: { at: { x: -302.8, z: 59.6 }, parts: [{ from: 110, draw(g) { bed(g, 0); spear(g, 1.4, -1.8) } }] },
    table: { tall: 1.9, at: { x: -315, z: 61.4 }, face: { x: -315, z: 59.8 }, stand: { x: -315.9, z: 60.6 }, parts: [{ draw: table },
      { until: 180, draw(g) { lying(g, paper, -.4); lying(g, wax, .35, -1) } }, { from: 180, draw(g) { lying(g, wax, 0, 0) } }] },
  },
  beats: [
    { steps: ['spear'], who: 'clerk', place: 'The Rostra', verb: 'Talk', goal: 'Talk to the treasury clerk',
      say: () => [
        ['Treasury clerk', 'One widow buys everything at the auctions.'],
        ['Treasury clerk', 'Find out who pays her. There’s a sale on now, by the spear.'],
      ], buttons: [['Watch the sale', 'on']] },
    { steps: ['follow'], who: 'calca', place: 'Auction in the Forum', verb: 'Watch', goal: 'Watch the sale by the spear',
      say: () => [
        ['Calca', 'One couch. Hardly slept on. Sold to the widow!'],
        ['Actor', 'I was using that.'],
        ['Lucius', 'She hadn’t bid.'],
        ['Second widow', 'Give her time. It’s her first performance.'],
        ['Lucius', 'A bandaged thumb, with a red knot. I’ll know that again.'],
      ], buttons: [['Follow that thumb', 'on']], aloud: true,
      after: [['Treasury clerk', 'She’s run off north, to the rug seller!']] },
    { steps: ['rug'], thing: 'rug', place: 'Rug seller', verb: 'Lift', goal: 'Look behind the rug seller’s rug',
      within: 14, near: ['Rug seller', 'That rug’s not for sale. Somebody’s behind it.'],
      work: { label: 'Lifting the rug', seconds: 1.8 }, aloud: true,
      after: [['Lucius', 'Same thumb. Longer nose. She’s off to the cup stall!']] },
    { steps: ['nose', 'cups'], who: 'cups', place: 'Cup stall', verb: 'Talk', goal: 'Find the bandaged thumb at the cup stall',
      say: () => [
        ['Lucius', 'I’m looking for a woman with a long nose.'],
        ['Cup seller', 'She sold it. They all swap faces here.'],
        ['Lucius', 'Then cups up, everybody. Let me see your hands.'],
      ], buttons: [['Raise a cup', 'on']],
      work: { label: 'Watching their hands', seconds: 2 }, aloud: true,
      after: [['Lucius', 'You again! Pale face, same thumb. To the theatre!']] },
    { steps: ['seats', 'climb', 'seat'], who: 'usher', place: 'Theatre of Pompey', verb: 'Talk', goal: 'Follow her to the Theatre of Pompey',
      say: () => [
        ['Usher', 'Pompey opened this stone theatre six years ago.'],
        ['Lucius', 'Did a widow come through? Bandaged thumb?'],
        ['Usher', 'Two widows. They swapped veils and went out to the garden.'],
      ], buttons: [['Into the garden', 'on']] },
    { steps: ['avenue', 'fork'], who: 'partner', place: 'Pompey’s garden', verb: 'Talk', goal: 'Look at the widows’ hands in the garden',
      say: () => [
        ['Lucius', 'May I see your hands, please?'],
        ['Second widow', 'Two bare thumbs. Would you like to see my feet as well?'],
        ['Lucius', 'No, thank you. And yours, madam?'],
      ], buttons: [['Ask the other widow', 'on']], aloud: true,
      after: [['Second widow', 'Run! To the trunk, by the Portico of Octavia!']] },
    { steps: ['wheels', 'trunk'], thing: 'trunk', place: 'Portico of Octavia', verb: 'Stop', goal: 'Stop the trunk at the Portico of Octavia',
      within: 16, near: ['Actor', 'They’re taking our trunk! Grab the strap!'],
      work: { label: 'Holding on to the strap', seconds: 2 }, aloud: true,
      after: [['Seizure man', 'It’s got a handle. Everything with a handle goes.']] },
    { steps: ['court'], who: 'seizer', foes: ['seizer', 'mate'], place: 'Portico of Octavia', verb: 'Fight', goal: 'Keep the men off the trunk',
      room: { x: -326, z: -34, r: 6 }, start: 'Tap him to fight · walk clear of the red',
      fight: () => ({ title: 'The seizure men', fair: true, slow: 1.1, bite: .1,
        foes: [{ ...FOES.tough, name: 'Seizure man', look: 'porter:seizer', kit: {}, acc: 11, hit: 2, max: 32, moves: ['swing', 'charge'] },
          { ...FOES.brother, name: 'His mate', look: 'milonian:4', kit: {}, acc: 10, hit: 2, max: 16 }] }),
      lost: 'Actor · Sit on the trunk and get your breath. They can’t lift both.', aloud: true,
      after: [['Seizure man', 'Keep your widow. Keep the pot.']] },
    { steps: ['slip', 'clapping'], who: 'actress', item: 'slip', place: 'Portico of Octavia', verb: 'Talk', goal: 'Talk to the woman with the bandaged thumb',
      say: () => [
        ['Lucius', 'You were bidding against your own company?'],
        ['Actress', 'Calca promised us the couch if I bid. Then he took it.'],
        ['Actress', 'This is half his seal. The warrant’s under the couch.'],
        ['Lucius', 'And where’s the couch?'],
        ['Actress', 'At rehearsal, in the Theatre of Balbus. Come on.'],
      ], buttons: [['Go with her', 'on']] },
    { steps: ['couch'], thing: 'couch', place: 'Theatre of Balbus', verb: 'Lift', goal: 'Get the warrant from under the couch',
      within: 14, near: ['Actor', 'My husband left me that couch.'],
      work: { label: 'Pulling out the warrant', seconds: 2.2 },
      after: [
        ['Actress', 'He left you a stool. We’re short of furniture.'],
        ['Lucius', 'Here’s the warrant, and the other half of the seal.'],
        ['Actress', 'Now we join them. There’s a table by the river gate.'],
      ] },
    { steps: ['wax', 'seal', 'veil'], thing: 'table', item: ['wax', 'warrant'], place: 'Theatre of Marcellus', verb: 'Join', goal: 'Join the seal at the table by the river gate',
      work: { label: 'Joining the two halves', seconds: 3 },
      after: [
        ['Lucius', 'It’s one stamp. Calca sells, and Calca buys.'],
        ['Actress', 'And we pay him to get our own things back.'],
        ['Actress', 'He’s selling the couch again, over there. Put this veil on.'],
        ['Lucius', 'How do I look in black?'],
        ['Actress', 'Bereaved. Perfect.'],
      ] },
    { steps: ['door', 'bid', 'part'], who: 'calca', item: ['veil', 'warrant'], place: 'Auction by the river gate', verb: 'Bid', goal: 'Bid for the couch at the sale by the river gate',
      say: () => [
        ['Calca', 'Sold to the widow on my left! No, my other left.'],
        ['Lucius', 'I bought it too.'],
        ['Actress', 'Three widows. One couch. And one seal, Calca.'],
        ['Calca', 'Ah. I bought it all myself.'],
        ['Actress', 'Then you’ll work it off. Rope, or script?'],
      ], buttons: [['The rope: he hauls the scenery', 'rope'], ['The script: he gets a part', 'script']],
      after: key => key === 'script' ? [['Calca', 'Who am I playing?'], ['Lucius', 'Yourself. Try to look honest.']] :
        [['Calca', 'Where do you want the sea?'], ['Actress', 'Upstairs.']] },
    { steps: ['sign', 'lesson'], who: 'actress', place: 'Auction by the river gate', verb: 'Talk', goal: 'Collect your pay from the actress',
      say: () => [
        ['Actor', 'Sign here, and we own our own furniture.'],
        ['Actress', '150 denarii for you. And one lesson.'],
        ['Actress', 'My best speech, or how to spot a marked slip?'],
      ], buttons: [['The speech · Oratory', 'speech'], ['The marked slip · Streetwise', 'slip']] },
  ],
}
for (const beat of script.beats) beat.proof = proof
