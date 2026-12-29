// Both Hands in the real city (stories/street.js plays it). Everything Cameron may want changed about it is here:
// who stands where, what they say, what there is to do. The steps, the pay and the saves are in rules.js and stay as they are.
// The race is the Circus's own race, with Tonsor in it, as before (laps.js passenger).
import { SphereGeometry } from 'three'
import { box, group, shape } from '../parts/props.js'
import { tonsor, thunder } from './beasts.js'
import { buckle, chariot, colours, garland, gate, leather, rail, repaint, ribbon, white } from './cast.js'
import { bucket } from './scenes.js'
import { ending, memory } from './horse.js'
import { journey } from '../../src/map/roads.js'
import { paths } from './rules.js'

const at = (x, z, yaw) => ({ x, z, ...(yaw !== undefined && { yaw }) })
const did = (id, last) => ({ touched: true, path: [...paths[id].split(' '), ...last ? [last] : []], ...(last && { choice: last }) })
const won = { status: 'won' }
const ALTAR = at(-109, 187), BULL = at(-168, 252)
const kept = ctx => ({ checkpoint: memory(ctx?.data) }) // what Tonsor remembers of the race goes with the save

// Celsa in her olive dress, Sura in the Whites' tunic, as on every other day.
const olive = fig => repaint(fig, [[0xf9d192, 0x8f9a5c], [0x99394d, 0x6b4a2e]])
const driver = fig => {
  white(fig)
  for (const y of [.82, .96, 1.1]) box(fig.body, leather, 0, y, .02, .7, .055, .56)
  shape(fig.joints[2], new SphereGeometry(.12, 8, 6), 0xfffaf0, 0, -.3, 0)
}
// The two animals are of the party, so they really walk.
const beast = make => fig => {
  for (const o of fig.g.children) o.visible = false
  const b = make(fig.g), last = {}
  let pace = 0
  fig.move = (t, dt, moving) => {
    const p = fig.g.position, d = last.x === undefined ? 0 : Math.hypot(p.x - last.x, p.z - last.z)
    last.x = p.x, last.z = p.z
    pace += ((moving && dt > 0 && d < 2 ? d / dt : 0) - pace) * Math.min(1, dt * 6)
    b(pace < .1 ? 0 : Math.min(9, pace), dt, t)
  }
}
let harnessed = false, thrown = 0, left = false, choice = 'gentle'
const barber = beast(parent => {
  const bare = tonsor(parent, { harness: false })
  let full
  return (speed, dt, t) => {
    if (harnessed) full ||= tonsor(parent)
    bare.g.visible = !harnessed
    if (full) full.g.visible = harnessed
    ;(harnessed ? full : bare).pose({ ears: .8, neck: speed ? .4 : .15 + .1 * Math.sin(t * .8), speed, dt })
  }
})
const old = beast(parent => {
  const bull = thunder(parent)
  return (speed, dt, t) => bull.pose({ dip: .12 + .1 * Math.sin(t * .7), bend: .25 * Math.sin(t * .5), speed, dt })
})

const man = (name, look, max, more) => ({ name, look, level: 4, kit: {}, max, acc: 10, def: 9, hit: 1, speed: 4, reach: 1.6, walk: 2, every: [2900, 3700], first: 1500, ...more })
const thieves = () => ({ title: 'The harness thieves', street: true, fair: true, slow: 1.18, bite: .14, flee: 14, foes: [
  man('The strap thief', 'looter', 36, { moves: ['slash', 'swing'] }),
  man('The pad thief', 'fuller:cutpurse', 16, { moves: ['charge'], every: [5200, 6400], first: 4200 }),
], phases: [{ at: .5, moves: ['charge', 'slash'], say: 'They’re turning. Mind the buckle.' }] })

export const script = {
  name: 'Both Hands',
  start: { ...ALTAR, yaw: .3, who: 'celsa' },
  flags: f => ({ ...f }),
  people: {
    celsa: { name: 'Celsa', look: 'livia:celsa', wear: olive, pace: 5, stays: n => n < 10 ? at(ALTAR.x, ALTAR.z, .3) : n < 30 ? 'with' : n < 60 ? at(-158, 253.4) : n < 80 ? 'with' : at(-176.4, 321.6) },
    sura: { name: 'Sura', look: 'fuller:sura', wear: driver, pace: 5, stays: n => n < 10 ? at(-106.6, 188.4, -.6) : n < 30 ? 'with' : n < 60 ? at(-159.6, 256.4) : n < 80 ? 'with' : at(-173, 319.9) },
    tonsor: { name: 'Tonsor', look: 'porter', wear: barber, stays: n => { harnessed = n >= 90; return n < 60 ? at(-156, 259, .8) : n < 90 ? 'with' : at(-169.2, 325.4, Math.PI / 2) } },
    thunder: { name: 'Old Thunder', look: 'porter', wear: old, stays: n => n < 50 ? at(-153.4, 256, 2.4) : at(-144.6, 256, -1.2) },
    thief: { name: 'The strap thief', look: 'looter', stays: n => n < 30 ? BULL : 'gone' },
    mate: { name: 'The pad thief', look: 'fuller:cutpurse', stays: n => n < 30 ? at(-170.6, 254) : 'gone' },
  },
  items: {
    bucket: { name: 'Tonsor’s bucket', icon: 'grain', from: 10, until: 60, about: 'Oats. It’s the only name he answers to.' },
    harness: { name: 'Racing harness', icon: 'cingulum', from: 30, until: 90, about: 'Tonsor shook it off on his way to the bull.' },
    ribbon: { name: 'The Whites’ band', icon: 'band', from: 90, until: 120, about: 'White, for two laps in the Circus.' },
  },
  // (Thrown twice he walks home, and that counts as well: then the page doesn't say he drove two laps.)
  end: f => (f.laps === 'walked' ? 'You came back from the Circus on foot' : 'You drove two laps in the Circus') +
    (choiceOf(f) === 'hard' ? '. Tonsor gave your ribbon to Sura, but he let you hold the reins.' : ', and Tonsor put his nose in your hand.'),
  things: {
    // Buckles, straps and flowers, all along the way he went.
    trail: { at: at((ALTAR.x + BULL.x) / 2, (ALTAR.z + BULL.z) / 2), parts: [{ until: 30, draw(g) {
      const mid = at((ALTAR.x + BULL.x) / 2, (ALTAR.z + BULL.z) / 2), way = [ALTAR, ...journey(ALTAR, BULL, 0) || []]
      let left = 4, n = 0
      for (let i = 1; i < way.length; i++) {
        const a = way[i - 1], b = way[i], l = Math.hypot(b.x - a.x, b.z - a.z)
        for (; left < l; left += 3.2, n++) {
          const o = group(g, a.x + (b.x - a.x) * left / l - mid.x + .35 * Math.sin(n * 2.4), .05, a.z + (b.z - a.z) * left / l - mid.z + .35 * Math.cos(n * 2.4))
          o.rotation.y = n * 1.7
          if (n % 4 === 0) buckle(o, .2).rotation.x = Math.PI / 2
          else if (n % 4 === 2) for (let k = 0; k < 4; k++) shape(o, new SphereGeometry(.1, 7, 5), [0x4e7f34, 0xe2453a, 0xf6c23e, 0x4e7f34][k], k * .16 - .24, .04, .05 * (k % 2))
          else for (let k = 0; k < 4; k++) box(o, n % 4 === 1 ? leather : 0xa33426, (k - 1.5) * .2, .02, .05 * Math.sin(k * 2), .21, .04, .1).rotation.y = .3 * Math.sin(k * 2)
        }
        left -= l
      }
    } }] },
    bridle: { at: at(ALTAR.x + 2, ALTAR.z - 1.6), parts: [{ draw(g) { bucket(g, 0, .3, 0) } }] },
    gate: { at: at(-151, 256), face: at(-149.4, 256), tall: 2.4, parts: [
      { draw(g) {
        for (const z of [-4.5, 4.5]) rail(g, 6.1, z, 9)
        rail(g, 10.6, 0, 9, Math.PI / 2)
        for (const z of [-3, 3]) rail(g, 1.6, z, 3, Math.PI / 2)
        for (let i = 0; i < 24; i++) box(g, i % 2 ? 0xe2b95c : 0xf0cd74, 3 + (i * 2.4) % 7, .03, -3.6 + (i * 1.7) % 7.2, .5, .05, .1).rotation.y = i * 1.3
        garland(g, 9, .34).position.set(1.7, 1.25, -2.9)
      } },
      { until: 60, draw(g) { const o = gate(group(g, 1.6, 0, -1.5), 0, 0, 3); o.rotation.y = -Math.PI / 2; o.leaf.rotation.y = 1.5 } },
      { from: 60, draw(g) { const o = gate(group(g, 1.6, 0, -1.5), 0, 0, 3); o.rotation.y = -Math.PI / 2 } },
    ] },
    // On open ground before the starting gates: inside, under the seats, there is no room for the camera.
    arch: { at: at(-145, 331), tall: 2.4, face: at(-143.6, 330) },
    // (Well clear of the long roof over the starting gates, which hid him.)
    car: { at: at(-174, 323.2), face: at(-173, 325.4), stand: at(-173, 323), tall: 2.4, parts: [{ draw(g) { const c = chariot(g); c.position.set(1, 0, 2.2); c.rotation.y = Math.PI / 2 } }] },
    tray: { at: at(-177.8, 323), parts: [{ from: 120, draw(g) {
      box(g, 0x74452a, 0, .8, 0, 1.3, .08, .6)
      for (const x of [-.5, .5]) box(g, 0x553220, x, .4, 0, .1, .8, .4)
      Object.values(colours).forEach((c, i) => ribbon(g, c).position.set(-.45 + i * .3, 1.12, 0))
    } }] },
  },
  beats: [
    { steps: ['bridle'], who: 'celsa', place: 'The Great Altar', verb: 'Talk', goal: 'Help Celsa of the stables',
      say: () => [
        ['Celsa', 'My horse has gone to see a bull. Call Tonsor, will you?'],
        ['Lucius', 'What does he answer to?'],
        ['Celsa', 'A bucket.'],
        ['Sura', 'I’m driving that horse in ten minutes.'],
        ['Celsa', 'He hasn’t been told.'],
      ], buttons: [['Take the bucket', 'on']], proof: { bridle: did('bridle') }, aloud: true,
      after: [['Celsa', 'He’s dropping his straps. Follow them, to the cattle market.']] },
    { steps: ['trail', 'thieves'], who: 'thief', foes: ['thief', 'mate'], place: 'The bronze bull', verb: 'Fight', goal: 'Follow the straps to the bronze bull',
      near: ['Sura', 'There’s our harness. And two men in it.'], within: 18, room: { x: -168, z: 253, r: 6 },
      start: 'Tap a man to fight · walk clear of the red', fight: thieves,
      lost: 'Celsa · Get up. That harness costs more than they do.',
      proof: { trail: { arrived: true }, thieves: won }, aloud: true, after: [['Celsa', 'That’s the harness. And there’s Tonsor, with his friend.']] },
    { steps: ['pad', 'thunder'], who: 'celsa', item: 'bucket', place: 'The cattle market', verb: 'Talk', goal: 'Draw the bull away from Tonsor',
      say: () => [
        ['Sura', 'Which one’s Old Thunder?'],
        ['Celsa', 'The one that moves.'],
        ['Celsa', 'Empty hands. Stand where he can see you. Leave him a way through.'],
      ], buttons: [['Show him two empty hands', 'on']], work: { label: 'Standing still, hands open', seconds: 3.4 },
      proof: { pad: did('pad'), thunder: won }, aloud: true, after: [['Celsa', 'There he goes, into his yard. Now shut the gate!']] },
    { steps: ['bolt'], thing: 'gate', place: 'The cattle market', verb: 'Shut', goal: 'Shut the gate behind Old Thunder',
      work: { label: 'Shutting the padded gate', seconds: 2 }, proof: { bolt: did('bolt') },
      after: [['Celsa', 'He likes the noise. Well done, both hands.'], ['Sura', 'Now the Circus. Lead Tonsor past the starting gates. It’s loud there.']] },
    { steps: ['lead', 'crowd'], thing: 'arch', place: 'Before the starting gates', verb: 'Calm', goal: 'Lead Tonsor past the starting gates of the Circus',
      near: ['Sura', 'See his ear? He’s listening to the crowd. Stand between.'], within: 12,
      work: { label: 'Standing between him and the noise', seconds: 2.8 }, proof: { lead: { arrived: true }, crowd: { arrived: true } }, aloud: true,
      after: [['Sura', 'There. He can hear your feet again. The stables are straight on.']] },
    { steps: ['harness'], thing: 'car', item: 'harness', place: 'The Circus stables', verb: 'Harness', goal: 'Harness Tonsor at the stables',
      work: { label: 'Fastening the breast strap', seconds: 2.4 }, proof: { harness: did('harness') },
      after: [
        ['Sura', 'Those eggs on the barrier count the laps. Seven is the usual race.'],
        ['Celsa', 'You’re getting two. I want him back today.'],
      ] },
    { steps: ['reins', 'bend'], who: 'sura', place: 'The Circus stables', verb: 'Talk', goal: 'Practise one bend with Sura',
      say: () => [
        ['Sura', 'Both hands. Let him feel you. I’ll let go first.'],
        ['Sura', 'Pull before the post. Hold him round. Then give him his head.'],
      ], buttons: [['Climb up beside him', 'on']], work: { label: 'Driving one bend with Sura', seconds: 3.2 },
      proof: { reins: did('reins'), bend: { turned: true } }, aloud: true, after: [['Sura', 'That’s it. He did the rest.']] },
    { steps: ['laps'], who: 'celsa', item: 'ribbon', place: 'The Circus stables', verb: 'Race', goal: 'Drive two laps in White',
      say: () => [['Celsa', 'Two laps. Put on the white band. Sura rides beside you.'], ['Sura', 'Leave a wheel between you and the others.']],
      buttons: [['Drive two laps', 'on']],
      // Thrown: up again and another try. The second time he walks home, and that counts as well.
      play(ctx, done) {
        const race = globalThis.__circus
        if (!race?.open) return false
        import('./laps.js').then(({ passenger, result }) => {
          const guest = passenger(memory(ctx.data), () => ctx.still)
          race.open({ kind: 'story', colour: 'white', guest, end(status, r) {
            if (r?.home && r.state === 'drive') return done({ choice: result(r), home: true, checkpoint: guest.memory })
            if (status !== 'later' && ++thrown >= 2) return done({ choice: 'walked', home: false, checkpoint: guest.memory })
            left = status === 'later'
            done(null)
          } })
        }).catch(() => done(null))
      },
      won: { choice: 'first', home: true },
      lost: () => left ? 'Celsa · He’s still harnessed. Come back when you’re ready.' : 'Sura · Up you get. He’s waiting for you.',
      proof: { laps: proof => proof },
      after: proof => [['Sura', { first: 'First. Now let him slow down.', placed: 'Next time we’ll take the inside. Good drive.',
        last: 'Last. Lovely view of the whole race.', walked: 'On foot, then. He walked back with you, all the same.' }[proof?.choice] || 'Good drive.']] },
    { steps: ['colours', 'hand'], who: 'celsa', place: 'The Circus stables', verb: 'Talk', goal: 'Choose your colours with Celsa',
      say: () => [['Celsa', 'Choose your colours. They’re yours to race in.']],
      buttons: [['White', 'white'], ['Red', 'red'], ['Blue', 'blue'], ['Green', 'green']],
      proof: {
        colours: (key, ctx) => ({ ...did('colours', key), ...kept(ctx) }),
        hand: (_, ctx) => { choice = ending(memory(ctx.data)); return did('hand', choice) },
      },
      after: () => [
        ['Celsa', 'Hold out your hand with the ribbon. Hold still. Tonsor decides.'],
        ...choice === 'hard' ? [['Celsa', 'He’s taking it to Sura. Let him.'], ['Lucius', 'I thought I’d chosen the colours.'], ['Sura', 'He’s chosen the driver.']] :
          [['Lucius', 'He wants the ribbon?'], ['Sura', 'No. Scratch him there.'], ['Celsa', 'He doesn’t do that for buckets.']],
      ] },
  ],
}
const choiceOf = f => f.hand || choice
