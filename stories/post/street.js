// A Dead Man's Post in the real city (stories/street.js plays it). Everything Cameron may want changed about it is here:
// who stands where, what they say, what there is to do. The steps, the pay and the saves are in rules.js and stay as they are.
import * as T from 'three'
import { shape, box } from '../parts/props.js'
import { healing } from '../../src/game/game.js'
import { loan } from './practice.js'
import { first } from './fights/first.js'

const keeper = f => f.witness === 'keeper'
const from = (n, spot) => at => at >= n ? spot : null
// Comes along from step n on, having stood at the spot before it. At the quay (from 290) they wait by Nysa.
const joins = (n, spot) => at => at >= n ? 'with' : spot

// A flame: a long crystal, orange outside and yellow within, standing on its foot (it licks and leans in street.js).
const tongue = (r, up, tall) => new T.OctahedronGeometry(r, 0).scale(1, tall, 1).translate(0, up, 0)
const flame = (g, x, y, z, r, tall = 2.2) => {
  for (const [k, color, glow, dz] of [[1, 0xff7a1c, 0xe04a08, 0], [.58, 0xffd860, 0xe8a820, r * .45]]) {
    const m = shape(g, tongue(r * k, r * k * tall * .8, tall), color, x, y, z + dz)
    m.material.emissive.setHex(glow)
  }
}
const smoke = (g, x, y, z) => {
  const m = shape(g, new T.IcosahedronGeometry(.42, 0), 0x4a4440, x, y, z)
  Object.assign(m.material, { transparent: true, opacity: .35, depthWrite: false })
  m.userData.smoke = true
}

// Flavia's red bag, on whoever has it: one sees at once whom to stop.
function satchel({ body }) {
  box(body, 0xc22f1f, .34, .86, -.3, .5, .4, .2)
  box(body, 0x8d1f16, .34, .98, -.3, .54, .16, .23)
  box(body, 0xf4e6c4, .3, 1.1, -.3, .3, .16, .05)
  box(body, 0x6d2a1a, .05, 1.2, -.27, .08, .75, .05).rotation.z = .75
}

export const script = {
  name: 'A Dead Man’s Post',
  start: { x: 9, z: 20 },
  flags: (kept, data) => {
    const f = { ...kept, ...data?.post }
    return { ...f, witness: f.witness || f.sign, ate: f.ate || f.meal === 'eat' }
  },
  people: {
    thief: { name: 'Cutpurse', look: 'fuller:cutpurse', wear: satchel, stays: at => at < 20 ? { x: 12, z: 13 } : 'gone' },
    felix: { name: 'Felix', look: 'runner:felix', size: .8, stays: joins(90, { x: 32, z: -48 }) },
    prima: { name: 'Prima', look: 'livia:prima', stays: (at, f) => at >= 190 && !keeper(f) ? 'with' : { x: 104.3, z: 26.3 } },
    keeper: { name: 'Bathkeeper', look: 'porter:bathkeeper', stays: (at, f) => at >= 190 && keeper(f) ? 'with' : { x: 106.7, z: 27.3 } },
    dama: { name: 'Dama', look: 'hilarus:dama', stays: from(0, { x: 124.6, z: -156 }) },
    tenant: { name: 'Tenant', look: 'vendor:tenant', stays: joins(250, { x: 129.8, z: -155.6 }) },
    attendant: { name: 'Attendant', look: 'priest:attendant', stays: from(0, { x: -139, z: 16 }) },
    boy: { name: 'Boys', look: 'runner:boy', size: .66, stays: joins(290, { x: -142.6, z: 19 }) },
    brother: { name: 'Brother', look: 'runner:beansboy', size: .7, stays: joins(290, { x: -143, z: 21.4 }) },
    mettius: { name: 'Mettius', look: 'mettius', stays: from(270, { x: -236.4, z: 113.4 }) },
    // Flavia waits at the quay with his pay. (In the Forum she is the city's own Flavia, who never leaves her place.)
    payer: { name: 'Flavia', look: 'flavia', instead: 'flavia', stays: from(270, { x: -230.6, z: 113.4 }) },
    flavia: { name: 'Flavia', city: 'flavia' },
    titus: { name: 'Titus', city: 'titus' },
    gaius: { name: 'Gaius', city: 'gaius' },
    nysa: { name: 'Nysa', city: 'nia' },
  },
  // What he carries for it: in the bag, to use on what is in front of him.
  items: {
    letter: { name: 'Letter for Balbus', icon: 'scroll', from: 70, until: 310, about: 'The seal gets his children beds. The address has run.' },
    tag: { name: 'Eel tag', icon: 'fish', from: 70, until: 210, about: 'A painted eel, and an address nobody can read.' },
    jug: { name: 'Jug', icon: 'vase', from: 90, until: 100, about: 'Felix’s jug. Empty.' },
    water: { name: 'Jug of water', icon: 'water', from: 100, until: 130, about: 'For the dough.' },
    wheat: { name: 'Wheat', icon: 'grain', from: 120, until: 130, about: 'Two measures, for one loaf.' },
    loaf: { name: 'Warm loaf', icon: 'bread', from: 130, until: 140, about: 'Half of it is Felix’s.' },
    oil: { name: 'Lamp oil', icon: 'oil', from: 150, until: 170, about: 'For the lamp by the pegs in the baths.' },
    clay: { name: 'Clay tablet', icon: 'clay', from: 210, until: 220, about: 'The address, pressed in clay. It crumbles until it is fired.' },
    tablet: { name: 'Fired tablet', icon: 'tablet', from: 220, until: 310, about: 'The weavers’ stair, by the loom.' },
    bundle: { name: 'Bundle with the eel', icon: 'cloth', from: 290, until: 310, about: 'All Balbus’s family owns.' },
  },
  end: 'The dead man’s letter got there. His family has beds, and you have the rent.',
  things: {
    fountain: { tall: 2.9, at: { x: -6, z: 4 }, face: { x: -6, z: 1 }, reach: 2 },
    field: { at: { x: -32, z: 60 }, face: { x: -32, z: 58 }, reach: 2 },
    oven: { tall: 3.2, at: { x: -11, z: 81 }, face: { x: -11, z: 79 }, reach: 2 },
    kiln: { tall: 3.4, at: { x: 113, z: -17 }, face: { x: 113, z: -21 }, reach: 2 },
    lamp: { tall: 1.9, at: { x: 104.2, z: 32 }, stand: { x: 105.7, z: 32.2 }, parts: [
      { draw(g) { shape(g, new T.CylinderGeometry(.05, .13, 1.15, 8), 0x8a5a2c, 0, .57, 0); shape(g, new T.CylinderGeometry(.2, .1, .13, 10), 0xc98b3a, 0, 1.2, 0) } },
      { from: 170, flame: true, draw(g) { flame(g, 0, 1.24, 0, .08) } },
    ] },
    // Where he stands to talk to Prima and the bathkeeper: from here the camera sees each of them over the low walls of the baths.
    girl: { tall: 2.9, at: { x: 105, z: 28 }, face: { x: 104.3, z: 26.3 } },
    fire: { at: { x: 127, z: -156.6 }, face: { x: 127, z: -159 }, parts: [
      { until: 240, draw(g) { shape(g, new T.CylinderGeometry(.24, .18, .36, 12), 0x8a5a2c, .7, .18, 0); shape(g, new T.CylinderGeometry(.21, .21, .03, 12), 0x4aa8c9, .7, .34, 0) } },
      { until: 240, flame: true, draw(g) {
        for (const [x, y, r] of [[-1, .1, .3], [-.62, .5, .42], [-.2, .9, .5], [.2, .35, .46], [.55, .85, .44], [.95, .25, .34], [-.4, 1.35, .3], [.35, 1.45, .28]]) flame(g, x, y, -1.5 + (y > .6 ? -.2 : .1), r)
        for (const x of [-.5, .1, .6]) smoke(g, x, 1.9, -1.7)
      } },
    ] },
    bundle: { at: { x: -141, z: 20.6 }, parts: [
      { until: 290, draw(g) { shape(g, new T.SphereGeometry(.34, 10, 8), 0xb98a52, 0, .3, 0).scale.set(1.25, .85, 1); box(g, 0x2c7fb8, 0, .36, .3, .5, .09, .06) } },
    ] },
  },
  beats: [
    { steps: ['door'], first: 'door', who: 'thief', verb: '', goal: 'Stop the thief' },
    { steps: ['snatch'], who: 'thief', verb: 'Fight', goal: 'Stop the thief', within: 30, room: { x: 12.6, z: 16, r: 6 },
      near: ['Flavia', 'Lucius! He’s got my bag. Stop him!'],
      start: 'Tap him to fight · walk clear of the red',
      fight: () => {
        const def = first(0)
        def.foes[0].look = 'fuller:cutpurse'
        def.foes[0].max = 20 // (the very first fight: some 20 seconds)
        return def
      },
      lost: ['Flavia', 'Get your breath back. He’s still there, the fool.'].join(' · '),
      proof: { snatch: (stats, ctx) => ({ status: 'won', result: 'won', phase: 1, dodged: true, checkpoint: { post: { hurt: !!stats?.hurt, ate: !!stats?.ate } } }) } },
    { steps: ['walk', 'letter', 'meal', 'shield', 'tag'], who: 'flavia', verb: 'Talk', goal: 'Take the bag back to Flavia',
      say: () => [
        ['Flavia', 'My letters! Good. Ten denarii if you deliver this one.'],
        ['Flavia', 'The letter’s for Balbus.'],
        ['Lucius', 'He died yesterday.'],
        ['Flavia', 'His children didn’t. That seal gets them beds.'],
        ['Lucius', 'The address is gone.'],
        ['Flavia', 'Show this eel to Felix, the bread boy. He’s in the Basilica. And take the painted shield.'],
      ],
      buttons: (f, ctx) => f.hurt && !f.ate && ctx.s.meal < healing.bread ?
        [['Eat her flatbread first', 'eat'], ['Save the bread', 'save']] : [['Take letter and shield', 'save']],
      proof: {
        meal: (key, ctx) => key !== 'eat' || ctx.s.meal >= healing.bread ? { choice: 'save' } :
          { choice: 'eat', effects: loan(ctx.s, 'meal') ? [ctx.give('bread'), ctx.eat()] : [ctx.eat()] },
        shield: (key, ctx) => loan(ctx.s, 'shield') ? {} : { effects: [ctx.equip('parma')] },
      } },
    { steps: ['aisle', 'boy'], who: 'felix', place: 'Basilica Aemilia', verb: 'Talk', goal: 'Find Felix in the Basilica',
      say: () => [
        ['Lucius', 'Whose eel is this?'],
        ['Felix', 'I know that eel. Ask me after breakfast.'],
        ['Lucius', 'What’s for breakfast?'],
        ['Felix', 'Bread. You’re making it. Water first, at the fountain.'],
      ], buttons: [['Come on, then', 'on']] },
    { steps: ['jug', 'map'], thing: 'fountain', item: 'jug', place: 'Forum fountain', verb: 'Fill', goal: 'Fill the jug at the fountain',
      work: { label: 'Filling the jug', seconds: 2.4 }, aloud: true,
      after: [['Felix', 'Now the wheat field. Keep the forge on your right.']] },
    { steps: ['wheat'], thing: 'field', place: 'Wheat field', verb: 'Cut', goal: 'Cut wheat for the loaf',
      work: { label: 'Cutting wheat', seconds: 2.8 }, aloud: true,
      after: [['Felix', 'That’ll do. The oven’s just south of here.']] },
    { steps: ['bake'], thing: 'oven', item: ['wheat', 'water'], place: 'Bread oven', verb: 'Bake', goal: 'Bake the loaf',
      work: { label: 'Baking the loaf', seconds: 3.2 }, on: true },
    { steps: ['share'], who: 'felix', item: 'loaf', place: 'Bread oven', verb: 'Talk', goal: 'Share the loaf with Felix',
      say: () => [
        ['Felix', 'Golden! Halves.'],
        ['Felix', 'Balbus has that eel on his bath towel.'],
        ['Felix', 'It’s dark in there. Flavia sent five asses for lamp oil. Titus sells it.'],
      ], buttons: [['Off to Titus', 'on']] },
    { steps: ['oil'], who: 'titus', verb: 'Talk', goal: 'Buy lamp oil from Titus',
      say: () => [['Titus', 'For a lamp? Good. I wouldn’t eat it.']], buttons: [['Buy oil · 5 asses', 'on']] },
    { steps: ['follow', 'wick'], thing: 'lamp', item: 'oil', place: 'The baths', verb: 'Light', goal: 'Light the lamp in the baths',
      near: ['Felix', 'Mind the wet bit.'], within: 13,
      work: { label: 'Lighting the lamp', seconds: 2.2 }, aloud: true,
      after: [['Bathkeeper', 'Balbus? Ask the girl. That’s his towel.']] },
    { steps: ['eel', 'sign'], thing: 'girl', place: 'The baths', verb: 'Talk', goal: 'Ask the girl about the eel',
      say: () => [
        ['Prima', 'That’s our eel! I did the blue bit. Father ran out of yellow.'],
        ['Lucius', 'This letter gets you beds. Somebody has to sign.'],
        ['Prima', 'I’m the eldest. I can sign for all four of us.'],
        ['Bathkeeper', 'If I sign, all the neighbours get beds too.'],
      ],
      buttons: [['Prima signs', 'heir'], ['The bathkeeper signs', 'keeper']],
      proof: { sign: key => ({ choice: key }) },
      after: key => key === 'keeper' ? [['Bathkeeper', 'I’ll need more blankets. Gaius can copy the address in clay. I’m coming with you.']] :
        [['Prima', 'I’m taking his towel. Gaius can copy the address in clay. I’m coming with you.']] },
    { steps: ['bench', 'press'], who: 'gaius', item: 'tag', verb: 'Talk', goal: 'Take the wet tag to Gaius',
      say: () => [['Gaius', 'Careful. The ink’s running. Press it in clay, quick.']], buttons: [['Press the address', 'on']],
      work: { label: 'Pressing the address into clay', seconds: 2.6 },
      after: [['Gaius', 'First one’s backwards. Read the other one.'], ['Lucius', 'The weavers’ stair. By the loom.'], ['Gaius', 'Fire it in my kiln first, or it’ll crumble.']] },
    { steps: ['fire'], thing: 'kiln', item: 'clay', place: 'Gaius’s kiln', verb: 'Fire', goal: 'Fire the tablet in the kiln',
      work: { label: 'Firing the tablet', seconds: 2.8 }, aloud: true,
      after: [['Felix', 'The loom’s up the hill. I’ll come too.']] },
    { steps: ['room', 'bucket'], thing: 'fire', place: 'Weaver’s loom', verb: 'Throw', goal: 'Find the weavers’ stair by the loom',
      near: ['Dama', 'The cloth’s on fire! Bucket, quick!'], within: 20,
      work: { label: 'Putting out the fire', seconds: 2 }, aloud: true,
      after: [['Dama', 'It’s out! See to her, she’s had a fright.']] },
    { steps: ['rescue', 'hill'], who: 'tenant', place: 'Weaver’s loom', verb: 'Talk', goal: 'Help the tenant',
      say: () => [
        ['Tenant', 'My boys?'],
        ['Dama', 'Safe. They’re up on the Capitol.'],
        ['Lucius', 'Come with me. We’ll fetch them.'],
        ['Dama', 'Uphill from here. Downhill’s the Circus.'],
      ], buttons: [['Take her along', 'on']] },
    { steps: ['run', 'lamp'], who: 'attendant', place: 'Capitol', verb: 'Talk', goal: 'Find the families on the Capitol',
      say: () => [['Attendant', 'The families are just over there. A light for someone?']],
      buttons: [['Light a lamp for Balbus', 'light'], ['Walk on', 'pass']],
      proof: { lamp: key => ({ choice: key }) },
      after: key => key === 'light' ? [['Lucius', 'For Balbus.']] : null, aloud: true },
    { steps: ['bundle'], thing: 'bundle', place: 'Capitol', verb: 'Lift', goal: 'Pick up the bundle with the eel',
      work: { label: 'Lifting the bundle', seconds: 1.8 }, aloud: true,
      after: [['Tenant', 'There they are. Both of them!']] },
    { steps: ['river', 'beds', 'shutters'], who: 'nysa', item: 'letter', place: 'Salt Quay', verb: 'Talk', goal: 'Bring them to Nysa at Salt Quay',
      say: () => [['Nysa', 'Balbus is on my list. Where is he?']],
      buttons: [['Speak for them', 'speak'], ['Show the letter', 'show']],
      proof: { beds: key => ({ choice: key }) },
      after: (key, f) => [
        ...key === 'show' ? [['Lucius', 'Read the line below his name.'], ['Nysa', 'It says his household too. In you come.']] :
          [['Lucius', 'He died. His family’s here.'], keeper(f) ? ['Bathkeeper', 'And the neighbours. I signed for them too.'] : ['Prima', 'I’m his daughter. That’s my mark.'], ['Nysa', 'In you come, then.']],
        keeper(f) ? ['Bathkeeper', 'Neighbours too. Come in, all of you.'] : ['Prima', 'Budge up. I want the edge.'],
        ['Mettius', 'Water! The horse first. Caesar’s taken Ariminum.'],
      ] },
    { steps: ['pay'], who: 'payer', place: 'Salt Quay', verb: 'Talk', goal: 'Collect your pay from Flavia',
      say: () => [['Flavia', 'Ten denarii. That’s your rent.'], ['Lucius', 'Where will the eels sleep?'], ['Flavia', 'Six to a jar.']],
      buttons: [['Take your pay · 10 denarii', 'on']] },
  ],
}
