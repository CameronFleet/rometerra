// A Name on the Wall in the real city (stories/street.js plays it), at the Ludus Magnus and the Colosseum. Everything Cameron may want
// changed about it is here: who stands where, what they say, what there is to do. The steps, the pay and the saves are in rules.js and
// story.js and stay as they are. The lesson and the bout on the sand are the story's real game (fights/sand.js).
import { animate } from '../../src/graphics/animation.js'
import { box, disc, framing, gladiator, gold, group, hide, ivory, red, shield, teal } from './props.js'
import { bill, ladder } from './letters.js'
import { sand } from './fights/sand.js'
import { billFor, routes } from './rules.js'

// What the engine asks of a step: every stroke in order, and what he chose.
const strokes = (route, choice) => ({ trace: route.split(' '), ...(choice && { choice }) })
const plain = id => () => strokes(routes[id])
const chosen = id => key => strokes(routes[id][key], key)
const judged = ({ result }) => ({ trace: ['opponent'], choice: result, checkpoint: { result } })

// A gladiator stands in the street like anybody else: the figure the city gives him is put away, and he is shown in his gear.
const seen = {}
const armed = (style, key) => fig => {
  for (const part of [...fig.g.children]) part.visible = false
  const man = gladiator(fig.g, style, false, true, true)
  fig.move = (t, dt, walk) => animate(man, t, dt, walk)
  seen[key] = fig.g
}
const known = key => fig => { seen[key] = fig.g }

// The story's own ring, on the real ground at `spot`. While it runs, whoever stands there anyway steps out of the picture.
// The city's people make room first, and only while the street is still drawn: under the ring's lens they would stay where they
// are, one of them right before it.
const ROOM = 500 // milliseconds
// `back`: what the panel says again when he has left without a result.
const ring = (event, spot, limit, room, away, back) => (ctx, done) => {
  const world = seen[away[0]]?.parent
  if (!world) return false
  const clear = ctx.clearing(spot, room)
  setTimeout(() => begin(ctx, done, { event, spot, limit, away, back, world, clear }), ROOM)
}
function begin(ctx, done, { event, spot, limit, away, back, world, clear }) {
  const root = group(ctx.scene, spot.x, (ctx.floor(spot.x, spot.z) ?? 0) + .035, spot.z)
  world.add(ctx.scene)
  // (The bill board and the rack as well: the lens goes round the two of them, and would pass behind both.)
  const hidden = [...away.map(k => seen[k]), ...world.children.filter(g => ['street:school', 'street:rack'].includes(g.name))].filter(g => g?.visible)
  for (const g of hidden) g.visible = false
  const { camera, frame } = framing(ctx, root, limit)
  const flags = ctx.s.quests['st-wall'].flags || {}
  let view, over
  const end = proof => {
    if (over) return
    over = true
    for (const g of hidden) g.visible = true
    if (clear) clear()
    ctx.camera.release()
    root.removeFromParent()
    if (!proof) ctx.prompt(back[0], null, { text: back[1] }) // (the umpire's last hint stood there)
    done(proof)
  }
  const ok = ctx.fight({ title: 'Segomar' }, { retry: false,
    mount(local, { onEnd }) {
      local.scene.position.copy(root.position)
      const cue = hint => local.prompt('Hint', null, { who: 'Umpire', text: hint || 'Tap Lucius to stop.' })
      view = sand({ scene: local.scene, camera, frame, still: local.still, sound: local.sound, cue,
        finish: result => onEnd(result === 'draw' ? 'lost' : result, { result }) }, { event, kit: flags.kit, riveted: flags.shield === 'rivets', phase: 0 })
      return { q: view.fight.q, tick: dt => view.tick(dt), tap: hit => view.tap(hit), leave: view.fight.leave, dispose: view.dispose }
    },
    onEnd(status, stats) {
      const result = stats?.result || view?.fight.result
      end(['won', 'lost', 'draw'].includes(result) ? { result } : null)
    } })
  if (!ok) end(null)
}

const easel = painted => g => {
  for (const s of [-1, 1]) box(g, hide, s * .45, .85, .1, .1, 1.75, .1).rotation.z = s * .12
  box(g, hide, 0, .75, .16, 1.2, .1, .14)
  const s = shield(group(g, 0, 1.6, .26), painted)
  s.g.scale.setScalar(1.05)
}
const paints = g => {
  box(g, hide, 0, .4, 0, 1.6, .8, .6)
  for (const [i, c] of [gold, red, teal, ivory].entries()) { disc(g, 0x9a5a34, -.55 + .37 * i, .9, 0, .14, .22).rotation.x = 0; disc(g, c, -.55 + .37 * i, 1.02, 0, .11, .02).rotation.x = 0 }
}
const rack = g => {
  for (const s of [-1, 1]) box(g, hide, s * 1.1, 1, 0, .12, 2, .12)
  for (const y of [.7, 1.7]) box(g, hide, 0, y, 0, 2.3, .1, .1)
  box(g, 0xd9dfe2, -.6, 1.25, .14, .13, 1.5, .05)
  box(g, gold, -.6, .55, .14, .4, .1, .12)
  shield(group(g, .45, 1.25, .16), true).g.scale.setScalar(.85)
}
// The bill boards, and what is on them: Ferox, or whatever he told Pontia to paint.
const board = g => {
  for (const s of [-1, 1]) box(g, hide, s * 1.35, 1.35, -.06, .14, 2.7, .14)
  box(g, 0x8a5a34, 0, 1.75, 0, 2.7, 1.95, .1)
}
const ferox = g => { bill(g, 0, 1.75, .08) }
const painted = []
const chosenBill = g => {
  const one = group(g, 0, 0, 0), two = group(g, 0, 0, 0)
  bill(one, 0, 1.75, .08)
  bill(two, 0, 1.75, .08, 'LUCIUS·SEGOMAR')
  painted.push({ one, two })
}
const show = wall => { for (const { one, two } of painted) (one.visible = wall !== 'both'), (two.visible = wall === 'both') }

const yard = { x: 454, z: 166 }, arena = { x: 344, z: 127 }
const reply = { won: 'You moved. I was counting on you staying there.', lost: 'Next time I’ll show you that second cut.', draw: 'If that’s a standing draw, can we sit down now?' }
export const script = {
  name: 'A Name on the Wall',
  start: { x: 446, z: 139, who: 'gaius' },
  flags: kept => { show(kept?.wall); return { ...kept } },
  people: {
    gaius: { name: 'Gaius', look: 'gaius', instead: 'gaius', stays: at => at < 80 ? { x: 446, z: 139 } : null },
    painter: { name: 'Painter', look: 'porter:painter', stays: () => ({ x: 457.4, z: 136.4 }) },
    // (For the bill he steps aside and Pontia comes out in front of the board, so that it hides neither of them.)
    bucco: { name: 'Bucco', look: 'murrius:bucco', wear: known('bucco'), stays: at => at >= 40 && at < 50 ? { x: 447.4, z: 161 } : { x: 450, z: 160.6 } },
    pontia: { name: 'Pontia', look: 'livia:pontia', wear: known('pontia'), stays: at => at >= 40 && at < 50 ? { x: 456, z: 162.8 } : at < 80 ? { x: 457, z: 160.8 } : null },
    // (After the lesson he goes to the side: he is half as tall again as the others, and the lens for Rusticus looks right over here.)
    segomar: { name: 'Segomar', look: 'veteran', size: 1.4, head: [3.5, .7], wear: armed('gaul', 'segomar'), stays: at => at < 60 ? { x: 454, z: 168.4 } : at < 80 ? { x: 449, z: 171 } : null },
    rusticus: { name: 'Rusticus', look: 'veteran', size: 1.05, head: [2.6, .54], wear: armed('gaul', 'rusticus'), stays: () => ({ x: 460, z: 167 }) },
    bis: { name: 'Bis', look: 'veteran', size: 1.05, head: [3.4, .6], wear: armed('samnite', 'bis'), stays: () => ({ x: 463.6, z: 167 }) },
    // The same two at the Colosseum, and the umpire.
    signs: { name: 'Pontia', look: 'livia:pontia', stays: at => at < 80 ? null : at < 180 ? { x: 335, z: 188 } : 'with' },
    umpire: { name: 'Umpire', look: 'priest:umpire', wear: known('umpire'), stays: at => at < 80 ? null : { x: 342, z: 124.4 } },
    rival: { name: 'Segomar', look: 'veteran', size: 1.4, head: [3.5, .7], wear: armed('gaul', 'rival'), stays: at => at < 80 ? null : at < 150 ? { x: 346, z: 123.6 } : 'with' },
  },
  items: {
    shield: { name: 'Ferox’s shield', icon: 'shield', from: 10, until: 60, about: 'Three men called Ferox have carried it.' },
    kit: { name: 'Kit for the sand', icon: 'gladius', from: 70, until: 140, about: 'What you chose at the school.' },
    bill: { name: 'New bill', icon: 'scroll', from: 180, about: 'For the board at the Ludus Magnus.' },
  },
  end: f => 'The new bill’s up, and the crowd’s seen it. “' + billFor(f.wall)[1] + '”',
  things: {
    easel: { at: { x: 455, z: 134.6 }, parts: [{ until: 20, draw: g => { box(g, hide, 0, .75, .16, 1.2, .1, .14); for (const s of [-1, 1]) box(g, hide, s * .45, .85, .1, .1, 1.75, .1).rotation.z = s * .12 } }, { from: 20, until: 30, draw: easel(false) }, { from: 30, draw: easel(true) }] },
    paints: { at: { x: 459.4, z: 135 }, parts: [{ draw: paints }] },
    rack: { at: { x: 461.4, z: 164.6 }, parts: [{ draw: rack }] },
    school: { at: { x: 454.4, z: 159 }, parts: [{ draw: board }, { from: 50, until: 180, draw: ferox }, { from: 190, draw: chosenBill }] },
    hang: { tall: 3.4, at: { x: 454.4, z: 161 }, face: { x: 454.4, z: 159 }, reach: 1.8 },
    wall: { at: { x: 331, z: 183 }, parts: [{ draw: board }, { draw(g) { ladder(group(g, 2.2, 0, 0)) } }, { until: 180, draw: ferox }, { from: 180, draw: chosenBill }] },
  },
  beats: [
    { steps: ['strap'], who: 'gaius', verb: 'Talk', goal: 'Talk to Gaius near the gladiators’ school',
      say: () => [
        ['Gaius', 'Ferox wants his shield back.'],
        ['Lucius', 'Which Ferox? There are three of them.'],
        ['Gaius', 'Try asking the shield.'],
        ['Gaius', 'It needs new paint first. The painter’s just over there.'],
      ], buttons: [['Take the shield', 'on']], proof: { strap: plain('strap') } },
    { steps: ['turn', 'paint'], who: 'painter', item: 'shield', verb: 'Talk', goal: 'Take the shield to the painter',
      say: () => [
        ['Painter', 'Three coats. I painted the first when I had hair.'],
        ['Lucius', 'Same man all that time?'],
        ['Painter', 'Same price.'],
        ['Painter', 'See that fleck of gold? That’s the thunderbolt. Start there.'],
      ], buttons: [['Pick up the brush', 'on']],
      work: { label: 'Painting the thunderbolt', seconds: 3 }, proof: { turn: plain('turn'), paint: plain('paint') },
      after: [
        ['Painter', 'Not bad. Ferox again. Whoever he is.'],
        ['Painter', 'Give it to Bucco, in the school yard. Through that gap, south.'],
      ] },
    { steps: ['shield'], who: 'bucco', item: 'shield', place: 'Ludus Magnus', verb: 'Talk', goal: 'Take the shield to Bucco in the school yard',
      say: (f, ctx) => [
        ['Bucco', 'Lovely. But look at the strap. That won’t hold.'],
        ['Bucco', ctx.has('rivets') ? 'Rivet it, or borrow one of mine to practise with.' : 'Borrow one of mine to practise with.'],
        ['Lucius', 'Practise for what?'],
      ],
      buttons: (f, ctx) => [['Borrow his shield', 'loan'], ...ctx.has('rivets') ? [['Use your own rivets', 'rivets']] : []],
      proof: { shield: (key, ctx) => ({ ...chosen('shield')(key), ...(key === 'rivets' && { effects: [ctx.take('rivets')] }) }) } },
    { steps: ['bill'], who: 'pontia', place: 'Ludus Magnus', verb: 'Talk', goal: 'Help Pontia pin up her bill',
      say: () => [
        ['Pontia', 'Want a bill? That’ll cost you. Or hold this corner.'],
        ['Lucius', 'Who’s fighting Ferox?'],
        ['Pontia', 'That line’s still empty.'],
        ['Bucco', 'It depends how you do in here.'],
      ], buttons: [['Hold the corner', 'on']],
      work: { label: 'Pinning up the bill', seconds: 2.2 }, proof: { bill: plain('bill') } },
    { steps: ['lesson'], who: 'segomar', place: 'Ludus Magnus', verb: 'Talk', goal: 'Practise with Segomar in the yard',
      say: () => [
        ['Segomar', 'Sorry about the noise. It’s the buckle.'],
        ['Segomar', 'Wooden swords. When I lift mine high, step aside.'],
      ], buttons: [['Ready', 'on']],
      play: ring('lesson', yard, 8.4, 22, ['segomar', 'rusticus', 'bis', 'bucco', 'pontia'], ['Talk', 'Practise with Segomar in the yard']), won: { result: 'won' },
      lost: 'Segomar · Come back when you’re ready.', proof: { lesson: judged },
      after: [['Segomar', 'Sorry. That one was me.'], ['Bucco', 'You’ll do! Go and pick your kit off the rack.']] },
    { steps: ['kit', 'practice'], who: 'rusticus', place: 'Ludus Magnus', verb: 'Talk', goal: 'Choose your kit at the rack',
      say: () => [
        ['Rusticus', 'Take the long sword. You can reach him from here.'],
        ['Bis', 'Take my shield, and get in close.'],
      ], buttons: [['The long sword', 'blade'], ['The big shield', 'shield']],
      proof: { kit: chosen('kit'), practice: () => ({ ...strokes(routes.practice), choice: 'none' }) },
      after: key => [
        ['Lucius', key === 'shield' ? 'I’ll get inside his reach.' : 'I’ll keep him at a distance.'],
        ['Bucco', 'Then you’re Ferox tonight. Pontia’s at the Colosseum, south side.'],
      ] },
    { steps: ['sign'], who: 'signs', place: 'Colosseum', verb: 'Talk', goal: 'Sign Pontia’s bill outside the Colosseum',
      say: () => [
        ['Pontia', 'There. Those big letters are yours till sundown.'],
        ['Lucius', 'Who had them yesterday?'],
        ['Pontia', 'You’ll see. Put your mark under FEROX.'],
      ], buttons: [['Sign it', 'on']], proof: { sign: plain('sign') },
      after: [['Pontia', 'The gate’s just behind you. Straight on, down to the sand.']] },
    { steps: ['palm', 'pledge', 'passage', 'reveal'], who: 'umpire', place: 'Colosseum', verb: 'Talk', goal: 'Go in through the south gate to the umpire',
      say: () => [
        ['Umpire', 'One hand up, and I step between you.'],
        ['Umpire', 'It doesn’t matter whose hand. Both blades go down.'],
        ['Lucius', 'Both down.'],
        ['Segomar', 'Oh, good. It’s you. Yesterday I was Ferox.'],
        ['Segomar', 'I know where you like to stand.'],
      ], buttons: [['Agreed', 'on']],
      proof: { palm: plain('palm'), pledge: plain('pledge'), passage: plain('passage'), reveal: plain('reveal') } },
    { steps: ['bout'], who: 'rival', item: 'kit', place: 'Colosseum', verb: 'Fight', goal: 'Face Segomar on the sand',
      play: ring('bout', arena, 17, 32, ['rival', 'umpire'], ['Fight', 'Face Segomar on the sand']), won: { result: 'won' },
      lost: 'Umpire · Whenever you’re ready. Nobody’s leaving.', proof: { bout: judged } },
    { steps: ['fees'], who: 'rival', place: 'Colosseum', verb: 'Talk', goal: 'Share the fees with Segomar',
      say: f => [
        ['Segomar', reply[f.bout] || reply.won],
        ['Umpire', 'Twenty denarii each. And February’s rent is paid.'],
        ['Segomar', 'Come on. Pontia wants to know what to paint.'],
      ], buttons: [['Take your fee · 20 denarii', 'on']], proof: { fees: plain('fees') } },
    { steps: ['ladder', 'wall', 'fresh'], who: 'signs', place: 'Colosseum', verb: 'Talk', goal: 'Tell Pontia outside what to paint',
      say: () => [
        ['Pontia', 'I saved you a space. What shall I put up?'],
        ['Pontia', 'Still Ferox? Or both your names?'],
      ], buttons: [['Just Ferox', 'ferox'], ['Both names', 'both']],
      proof: { ladder: plain('ladder'), wall: chosen('wall'), fresh: () => strokes(routes.fresh.left, 'left') },
      after: key => [
        ...key === 'both' ? [['Pontia', 'Two names, then. Hold the ladder.'], ['Lucius', 'You’ve got room if you write small.'], ['Segomar', 'I can stand a bit closer.']] :
          [['Pontia', 'Just Ferox?'], ['Lucius', 'It fits.'], ['Segomar', 'Can I be Ferox on Tuesdays?']],
        ['Pontia', 'Take this one to the school, would you? I’ll come too.'],
      ] },
    { steps: ['return'], thing: 'hang', item: 'bill', place: 'Ludus Magnus', verb: 'Hang', goal: 'Hang the new bill at the school',
      work: { label: 'Hanging the new bill', seconds: 2.4 }, proof: { return: plain('return') } },
  ],
}
