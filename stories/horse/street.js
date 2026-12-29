// The Last Horse South in the real city (stories/street.js plays it). Everything Cameron may want changed about it is here:
// who stands where, what they say, what there is to do. The steps, the pay and the saves are in rules.js and stay as they are.
// Two places: the southern end of the Campus, on the river, and the Appian Way outside Porta Capena. The kilometre between them is
// walked in three parts of about 350 m, all together: Numerius waits on the river quay (not in Cicero's hall, which would be half a
// kilometre round), and beside the Circus the horse stops for somebody's stew.
import { CylinderGeometry, OctahedronGeometry } from 'three'
import { box, group, person, shape } from '../parts/props.js'
import { bay, bowl, cloak, dye, groom, oak, pilum, print, shield, straw } from './cast.js'
import { journey } from '../../src/map/roads.js'
import { paths, volleys } from './rules.js'

const at = (x, z, yaw) => ({ x, z, ...(yaw !== undefined && { yaw }) })
const did = (id, last) => ({ touched: true, path: [...paths[id].split(' '), ...last ? [last] : []], ...(last && { choice: last }) })
const won = { status: 'won' }, there = { arrived: true }
const BUCKET = at(-504, 46), BANK = at(-534, 58)

// The roof of shields goes up while it is the thing to do.
let roof = false, mounted = null
const file = i => fig => {
  const s = shield(fig.g), move = fig.move
  let k = 0
  fig.move = (t, dt, moving) => {
    move(t, dt, moving)
    k += ((roof ? 1 : 0) - k) * Math.min(1, dt * 5)
    s.position.set(0, .95 + 1.15 * k, .42 - .3 * k)
    s.rotation.x = -k * Math.PI / 2
    for (const n of [0, 2]) fig.limbs[n].rotation.x = -.6 - 2.2 * k
  }
}
// The bay is one of the party. Whoever rides sits up on him, and his own figure is off the ground meanwhile.
const horse = fig => {
  for (const o of fig.g.children) o.visible = false
  const h = bay(fig.g), riders = {}
  h.g.scale.setScalar(.95)
  const last = { x: 0, z: 0 }
  fig.move = (t, dt, moving) => {
    const p = fig.g.position, d = Math.hypot(p.x - last.x, p.z - last.z)
    last.x = p.x, last.z = p.z
    h.walk(moving && d < 2 ? d : 0)
    if (mounted && !riders[mounted]) {
      const r = riders[mounted] = mounted === 'rufus' ? person(h.g, 'rufus', 0, 0) : groom(h.g, 0, 0, { cloak: true })
      r.g.position.set(0, .72, -.1)
      for (const i of [1, 3]) { r.limbs[i].rotation.set(-1.15, 0, (i === 1 ? 1 : -1) * .42); r.joints[i].rotation.x = .9 }
      r.limbs[0].rotation.x = r.limbs[2].rotation.x = -.75
    }
    for (const k in riders) riders[k].g.visible = k === mounted
  }
}
const afoot = (key, wear) => fig => {
  wear?.(fig)
  const move = fig.move, all = new Map()
  fig.move = (t, dt, moving) => {
    move(t, dt, moving)
    const up = mounted === key
    if (up) for (const o of fig.g.children) { if (!all.has(o)) all.set(o, o.visible); o.visible = false }
    else if (all.size) { for (const [o, v] of all) o.visible = v; all.clear() }
  }
}

// The three fights of the story in the street, by the street's own rules.
const man = (name, look, max, more) => ({ name, look, level: 6, kit: {}, max, acc: 10, def: 10, hit: 2, speed: 4, reach: 1.6, walk: 2, every: [2800, 3600], first: 1500, ...more })
const fight = (title, foes, phases, more) => () => ({ title, street: true, fair: true, slow: 1.15, bite: .2, flee: 14, foes, phases, ...more })
const spar = fight('A bout with the optio', [man('The optio', 'veteran:optio', 52, { def: 11, moves: ['heavy'] })],
  [{ at: .6, moves: ['bash', 'heavy'], say: 'Good. Now mind the shield.' }], { bite: .16 })
const scout = fight('The scout', [man('The scout', 'looter', 60, { def: 11, moves: ['stone', 'swing'] })],
  [{ at: .5, moves: ['slash', 'swing'], say: 'He’s out of stones. Here comes the stick.' }], { bite: .18 })
const bassus = fight('Bassus', [
  man('Bassus', 'clodian:bassus', 50, { def: 11, hit: 1, moves: ['bash', 'club'] }),
  man('The slinger', 'milonian', 14, { hit: 1, moves: ['stone'], every: [5600, 6800], first: 4400, walk: 0, post: true }),
], [{ at: .4, moves: ['club', 'charge'], say: 'I paid good money for that wicker!' }], { slow: 1.1, bite: .15 })

export const script = {
  name: 'The Last Horse South',
  start: { x: -512, z: 33, yaw: -.6, who: 'rufus' },
  flags: kept => ({ ...kept }),
  people: {
    // (Rufus has a place of his own by the Basilica.)
    rufus: { name: 'Rufus', look: 'rufus', instead: 'rufus', pace: 5, stays: (n, f) => {
      mounted = n >= 180 ? f.rider || 'groom' : null
      return n < 70 ? at(-512, 33, -.6) : n < 120 ? at(-541, 52.6) : n === 170 ? at(290.4, 628.4) : 'with'
    } },
    optio: { name: 'Optio', look: 'veteran:optio', stays: () => at(-519.5, 29.4) },
    decimus: { name: 'Decimus', look: 'veteran', stays: n => n < 20 ? at(-517.2, 31.4) : at(-515.4, 31) }, // (first a little further off: there the lens looked over his head at Rufus)
    ...Object.fromEntries([0, 1, 2, 3].map(i => ['file' + i, { name: 'Recruit', look: 'soldier', wear: file(i), stays: n => { roof = n === 30; return at(-524.6 + i * 1.35, 26.4, 0) } }])),
    groom: { name: 'Groom', look: 'runner:groom', pace: 5, wear: afoot('groom', fig => { dye(fig); cloak(fig.g, 0, 1.08, -.27) }),
      stays: n => n < 110 ? BANK : n === 170 ? at(290, 625) : 'with' },
    medic: { name: 'Medic', look: 'priest:attendant', stays: () => at(-531.1, 56) },
    boy: { name: 'Stable boy', look: 'runner:boy', size: .8, stays: () => at(-543.6, 54.6) },
    lad: { name: 'Stable boy', look: 'runner:beansboy', size: .72, stays: () => at(-547, 56) },
    // (While they settle who rides, the three stand apart: in his footsteps they hid each other.)
    bay: { name: 'The bay', look: 'porter', pace: 5, wear: horse, stays: n => n < 120 ? at(-540.2, 56.2, .8) : n < 170 ? 'with' : n < 190 ? at(287, 627, .3) : 'gone' },
    numerius: { name: 'Numerius', look: 'eques:numerius', stays: () => at(-250, 181) },
    scout: { name: 'The scout', look: 'looter', stays: n => n < 170 ? at(295, 621) : 'gone' },
    bassus: { name: 'Bassus', look: 'clodian:bassus', stays: n => n < 200 ? at(293, 646) : 'gone' },
    slinger: { name: 'The slinger', look: 'milonian', stays: n => n < 190 ? at(297, 649) : 'gone' },
    eros: { name: 'Eros', look: 'knot:eros', stays: n => n < 190 ? null : at(256.6, 570.4) },
  },
  items: {
    cloak: { name: 'The groom’s cloak', icon: 'cloak', from: 60, until: 110, about: 'He sews a little horse on everything he owns.' },
    notice: { name: 'Levy notice', icon: 'tablet', from: 60, until: 120, about: 'It says he has to be a soldier. He’d rather not.' },
    letter: { name: 'Letter for Cicero', icon: 'scroll', from: 130, until: 180, about: 'Two seals, and a line of Greek inside. He’s near Formiae, down the Appian Way.' },
    greek: { name: 'The Greek line', icon: 'tablet', from: 140, when: f => f.line === 'copy', about: 'Your copy. Rufus wants it kept off the road.' },
  },
  end: f => f.rider === 'rufus' ? 'Rufus took the letter south, and it got there. The groom is a soldier after all. The horse is home.' :
    'The groom took the letter south, and it got there. He’s a courier now, not a soldier. The horse is home.',
  things: {
    targets: { at: at(-507, 27), face: at(-507, 21), tall: 2.7, parts: [
      { draw(g) { for (const [x, z] of [[-2, -5], [0, -7.4], [2.1, -5.8]]) straw(g, x, z) } },
      { until: 20, draw(g) { for (const x of [-.2, 0, .2]) { const p = pilum(g); p.position.set(1.1 + x, .1, 0); p.rotation.set(0, 0, .12 * x) } } },
      { from: 30, draw(g) { for (const [x, z] of [[-2, -4.7], [0, -7.1], [2.1, -5.5]]) { const p = pilum(g); p.position.set(x, 1.2, z + .6); p.rotation.x = -1.35 } } },
    ] },
    altar: { at: at(-517.4, 33.4), parts: [
      { draw(g) { box(g, 0xd6c8ab, 0, .15, 0, 1.3, .3, .9); box(g, 0xe6dac0, 0, .65, 0, 1, .75, .66); box(g, 0xb9aa90, 0, 1.06, 0, 1.2, .12, .8) } },
      { flame: true, draw(g) { for (const [r, c, e] of [[.16, 0xff7a1c, 0xe04a08], [.09, 0xffd860, 0xe8a820]]) { const m = shape(g, new OctahedronGeometry(r, 0).scale(1, 2.2, 1).translate(0, r * 1.8, 0), c, 0, 1.12, 0); m.material.emissive.setHex(e) } } },
      { until: 60, draw(g) { const c = cloak(g, .2, .95, .5); c.scale.setScalar(.8) } },
    ] },
    bucket: { at: BUCKET, face: at(BUCKET.x + .9, BUCKET.z), tall: 1.7, parts: [
      { draw(g) {
        const b = shape(g, new CylinderGeometry(.3, .22, .5, 14), oak, .9, .24, 0)
        b.rotation.z = 1.45
        const w = shape(g, new CylinderGeometry(.8, .8, .02, 18), 0x3a93ad, .2, .02, .5)
        w.scale.z = .7
      } },
    ] },
    // His wet boots, laid along the way he ran: from the bucket to the river.
    prints: { at: at((BUCKET.x + BANK.x) / 2, (BUCKET.z + BANK.z) / 2), parts: [{ from: 60, until: 120, draw(g) {
      const mid = { x: (BUCKET.x + BANK.x) / 2, z: (BUCKET.z + BANK.z) / 2 }, way = [BUCKET, ...journey(BUCKET, BANK, 0) || []]
      let left = 1
      for (let i = 1; i < way.length; i++) {
        const a = way[i - 1], b = way[i], l = Math.hypot(b.x - a.x, b.z - a.z)
        for (; left < l; left += 1.6) print(g, a.x + (b.x - a.x) * left / l - mid.x, a.z + (b.z - a.z) * left / l - mid.z, true, Math.atan2(a.x - b.x, a.z - b.z))
        left -= l
      }
    } }] },
    pot: { at: at(-544.6, 57.2), parts: [{ draw(g) {
      shape(g, new CylinderGeometry(.36, .28, .5, 16), 0x3b3230, 0, .5, 0)
      shape(g, new CylinderGeometry(.31, .31, .03, 16), 0x8d5a2c, 0, .74, 0)
      for (let i = 0; i < 3; i++) box(g, oak, Math.sin(i * 2.1) * .26, .12, Math.cos(i * 2.1) * .26, .12, .24, .12)
      for (const s of [-1, 1]) { const b = bowl(group(g, s * .8, 0, .5)); b.position.y = .06; b.stew.visible = false }
    } }] },
    // Somebody's dinner, left on a box in the street beside the Circus.
    dinner: { at: at(-32, 401), tall: 1.7, parts: [
      { draw(g) { box(g, oak, 0, .3, 0, 1.2, .6, .7); for (const x of [-.62, .62]) box(g, 0x553220, x, .3, 0, .06, .66, .76) } },
      { draw(g) { const b = bowl(g); b.position.set(.38, .62, .1); b.stew.visible = false } },
      { draw(g) { shape(g, new CylinderGeometry(.3, .22, .42, 16), 0x3b3230, -.2, .81, 0) } },
      { until: 140, draw(g) { shape(g, new CylinderGeometry(.26, .26, .03, 16), 0x8d5a2c, -.2, 1.02, 0) } },
    ] },
    arch: { at: at(252, 575), tall: 2.4 },
  },
  beats: [
    { steps: ['fall', 'run'], who: 'rufus', place: 'The drill field', verb: 'Talk', goal: 'Ask Rufus for a fresh horse',
      say: () => [
        ['Rufus', 'Find my groom and I can give you a fresh horse.'],
        ['Optio', 'He’s just run off! He’s taken about thirty. That one makes thirty-one.'],
        ['Decimus', 'You. You’ll do. Stand in his gap, and then we’ll see about your groom.'],
      ], buttons: [['Take his place', 'on']], proof: { fall: did('fall'), run: there }, aloud: true,
      after: [['Optio', 'Three spears, by the straw men. Off you go.']] },
    { steps: ['pila'], thing: 'targets', place: 'The straw men', verb: 'Throw', goal: 'Throw three spears at the straw men',
      work: { label: 'Throwing three spears', seconds: 3 }, proof: { pila: did('pila') }, aloud: true,
      after: [['Optio', 'Over the shoulder. Good. Now the roof!']] },
    { steps: ['roof'], who: 'decimus', place: 'The drill field', verb: 'Talk', goal: 'Join the roof of shields',
      say: () => [
        ['Decimus', 'Shields up, all of you. This is how you walk under stones.'],
        ['Optio', 'See that bit of sky? Shut it.'],
      ], buttons: [['Lift your shield', 'on']], work: { label: 'Holding the roof of shields', seconds: 3.4 },
      proof: { roof: { touched: true, volleys } }, aloud: true, after: [['Optio', 'No sky. That’s a roof. Now you and me.']] },
    { steps: ['spar'], who: 'optio', place: 'The drill field', verb: 'Fight', goal: 'Spar with the optio',
      room: { x: -519, z: 30, r: 5 }, start: 'Tap him to fight · walk clear of the red', fight: spar,
      lost: 'Optio · Up you get. You were doing well.', proof: { spar: won }, aloud: true,
      after: [['Optio', 'Enough! You’ll do. Decimus wants you, at the altar.']] },
    { steps: ['altar'], who: 'decimus', place: 'The altar of Mars', verb: 'Talk', goal: 'Go to Decimus at the altar of Mars',
      say: () => [
        ['Decimus', 'Ask Mars to bring you home. And that lad left his cloak here.'],
        ['Rufus', 'That’s my groom’s! He sews that horse on everything.'],
      ], buttons: [['Look in the cloak', 'on']], work: { label: 'Searching the cloak', seconds: 2 }, proof: { altar: did('altar') },
      after: [['Lucius', 'A levy notice, in the lining. Which way did he go?'], ['Decimus', 'Towards the river. He kicked a bucket over on the way.']] },
    { steps: ['pens', 'prints'], thing: 'bucket', place: 'The river path', verb: 'Look', goal: 'Find the bucket the groom kicked over',
      work: { label: 'Looking at the boot marks', seconds: 2 }, proof: { pens: did('pens'), prints: did('prints') }, aloud: true,
      after: [['Lucius', 'Boots full of water. Follow the wet pair.']] },
    { steps: ['track', 'swim', 'tonic'], who: 'groom', item: 'cloak', place: 'The river bank', verb: 'Talk', goal: 'Follow the wet prints to the groom',
      near: ['Medic', 'He swam the course in his boots. In January.'], within: 14,
      say: () => [
        ['Groom', 'Have they sent you to fetch me?'],
        ['Lucius', 'I was sent for the horse.'],
        ['Groom', 'He’ll go anywhere. He can’t read.'],
        ['Medic', 'He’s blue. Put his cloak round him, and get this mint tonic down him.'],
      ], buttons: [['Give him cloak and tonic', 'on']], work: { label: 'Warming him up', seconds: 2.4 },
      proof: { track: there, swim: did('swim'), tonic: did('tonic') }, aloud: true,
      after: [['Groom', 'That’s better. The horse is just up here. I’ll show you.']] },
    { steps: ['stew'], who: 'boy', place: 'The horses', verb: 'Talk', goal: 'Take the groom back to the horse',
      say: () => [
        ['Stable boy', 'Fish stew? Then he’s nearly yours. We’re hungry.'],
        ['Groom', 'They’ll keep the spoons as well. Watch.'],
      ], buttons: [['Fill two bowls', 'on']], work: { label: 'Ladling out the stew', seconds: 2.4 }, proof: { stew: did('stew') },
      after: [
        ['Stable boy', 'Keep a hand on him. He likes stew.'],
        ['Rufus', 'He’s yours. So is the groom, it seems. We’ll all walk him down to the Appian Way.'],
        ['Rufus', 'Cicero’s man Numerius is on the quay, with a letter that has to go south.'],
      ] },
    { steps: ['wax'], who: 'numerius', place: 'The river quay', verb: 'Talk', goal: 'Walk the bay along the river to Numerius',
      say: () => [
        ['Numerius', 'I asked for a fast horse. Why does he smell of fish?'],
        ['Groom', 'He’s had lunch.'],
        ['Numerius', 'Cicero’s near Formiae. This has to find him.'],
        ['Lucius', 'The wax is still warm. Is there another seal under it?'],
      ], buttons: [['Look under the wax', 'on']], work: { label: 'Lifting the wax', seconds: 2.2 }, proof: { wax: did('wax') },
      after: [
        ['Lucius', 'A second seal, and a line of Greek.'],
        ['Numerius', 'I never saw it. And I can’t read Greek. Mind you, he’s spelt “horse” wrong.'],
      ] },
    { steps: ['line'], thing: 'dinner', item: 'letter', place: 'Beside the Circus', verb: 'Stop', goal: 'Walk on past the Circus with the letter',
      near: ['Groom', 'Oh no. He’s smelt somebody’s stew.'], within: 16,
      say: () => [
        ['Groom', 'That’s him stopped. He’ll move when the pot’s empty.'],
        ['Rufus', 'Then you’ve got time for that Greek. Copy it, in case. Or shut it and forget it.'],
      ], buttons: [['Copy the Greek line', 'copy'], ['Shut it unread', 'sealed']],
      proof: { line: key => did('line', key) },
      after: key => [
        key === 'copy' ? ['Rufus', 'Now keep that copy off the road.'] : ['Rufus', 'Good. One letter’s quite enough.'],
        ['Groom', 'Pot’s empty. Walk on, before somebody comes back for it.'],
      ] },
    { steps: ['gate'], thing: 'arch', place: 'Porta Capena', verb: 'Talk', goal: 'Take the bay’s rope at Porta Capena',
      say: () => [
        ['Groom', 'He doesn’t like the arch. Put a hand on his nose.'],
        ['Groom', 'There. He likes you better than the arch.'],
        ['Rufus', 'Out by the Appian Way. I’m coming with you.'],
      ], buttons: [['Take the rope', 'on']], proof: { gate: did('gate') } },
    { steps: ['lead', 'scout'], who: 'scout', place: 'The Appian tombs', verb: 'Fight', goal: 'Lead the bay out to the tombs',
      near: ['Groom', 'Somebody’s behind that tomb. He’s got stones!'], within: 20, room: { x: 295, z: 621, r: 6 },
      start: 'Tap him to fight · walk clear of the red', fight: scout, lost: 'Rufus · Behind me. Get your breath back.',
      proof: { lead: there, scout: won }, aloud: true, after: [['Rufus', 'He’s off to tell somebody. One of us must ride, now.']] },
    { steps: ['rider'], who: 'groom', meet: ['groom', 'rufus', 'bay'], item: 'letter', place: 'The Appian tombs', verb: 'Talk', goal: 'Choose who rides south',
      say: () => [
        ['Groom', 'I’ll go. They’ll have to catch me to enlist me.'],
        ['Rufus', 'Let the boy hold your reins. I know the road.'],
      ], buttons: [['The groom rides', 'groom'], ['Rufus rides', 'rufus']],
      proof: { rider: key => did('rider', key) }, aloud: true,
      after: key => [[key === 'rufus' ? 'Rufus' : 'Groom', 'Up! But there are two men across the road, at the bend.']] },
    { steps: ['bassus'], who: 'bassus', foes: ['bassus', 'slinger'], place: 'The bend in the road', verb: 'Fight', goal: 'Clear the road for the rider',
      near: ['Bassus', 'Nobody rides south today.'], within: 18, room: { x: 294, z: 647, r: 6 },
      start: 'Bassus first · keep off the red, the slinger throws', fight: bassus,
      lost: 'Bassus · Go home, letter boy.', proof: { bassus: won },
      after: f => [['Bassus', 'I paid good money for that!'], ['Lucius', 'Ride! Don’t stop till Formiae.'], ['Lucius', 'Some days later, Eros has news. He’s waiting at Porta Capena.']] },
    { steps: ['receipt', 'lesson'], who: 'eros', place: 'Porta Capena', verb: 'Talk', goal: 'Some days later: meet Eros at Porta Capena',
      say: () => [
        ['Eros', 'Delivered, near Formiae. The seal fits ours. Paid work, then.'],
        ['Eros', 'There’s a note. “Feed the horse before you send him back.”'],
        ['Lucius', 'He’ll want his stew.'],
        ['Eros', 'Sixty denarii. And take one of these: a practice spear, or running sandals.'],
      ], buttons: [['Take the spear', 'spear'], ['Take the sandals', 'sandals']],
      proof: { receipt: did('receipt'), lesson: key => did('lesson', key) },
      after: (key, f) => f.rider === 'rufus' ? [['Eros', 'Rufus rode in this morning. The horse went straight to the pot.']] : [['Eros', 'Your groom has three letters today. All going the same way.']] },
  ],
}
