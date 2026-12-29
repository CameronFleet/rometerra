// Imported only by the fixture server. Keep the same actions, fees and IDs
// as the two save-route proofs. The makers and their wares are invented.
import { reed as basket, clay as jug } from './dummies.js'
import { person } from '../../../art.js'
import { FOES, questSend, questTick } from '../../../src/arena/arena.js'
import { QUAYS } from '../../../src/ostia/barge.js'
import { PLACE } from '../../../src/landmarks/aerarium.js'
import { nearest, shops, shopAt, distance } from '../../../src/city/world.js'

function street(spec, name, model, side, home = PLACE, abroad = false) {
  const stall = { name, ...nearest({ x: home.x + side * 3, z: home.z + 3 }) }
  const places = { stall }
  if (abroad) places.landing = { name: 'Ostia landing', ...nearest({ x: QUAYS.ostia.x - 3, z: QUAYS.ostia.z + 3 }) }
  const actions = spec.actions.map(a => abroad && a.at > 0 ? { ...a, goal: { ...a.goal, place: 'landing' } } : a)
  actions[2] = { ...actions[2], menu: true }
  actions[3] = { ...actions[3], goal: { ...actions[3].goal, verb: 'Tell', text: 'Tell the maker your price' } }
  actions[3].awards = [{ key: 'chalk', items: { clay: 1 } }]
  const skip = () => ({ at: 40, awards: [actions[3].award, ...actions[3].awards] })
  const object = spec.actions[1].needs.object
  function mount(ctx) {
    const T = ctx.THREE
    const { at, flags } = ctx.s.quests['st-' + spec.id]
    const spot = places[actions.find(a => a.at === at).goal.place]
    const y = ctx.floor(spot.x, spot.z)
    const mesh = new T.Mesh(
      object === 'basket' ? new T.CylinderGeometry(0.42, 0.3, 0.48, 16) : new T.SphereGeometry(0.33, 16, 10),
      new T.MeshStandardMaterial({ color: flags?.colour || (side > 0 ? 0xbf6537 : 0xd29f52) }),
    )
    mesh.position.set(spot.x + 0.72, y + 0.55, spot.z)
    ctx.scene.add(mesh)
    const mark = () => ctx.act('mark', { object, effects: [ctx.give('grain'), ctx.take('grain')] })
    const walkers = []
    if (typeof window !== 'undefined' && (at === 10 || at === 20)) {
      for (const look of ['porter', 'runner']) {
        const a = person(look)
        ctx.follow(a)
        walkers.push(a)
      }
      window.coveredTarget = () => ctx.coveredBy(mesh.position)
      window.companionDistances = () => walkers.map(a => Math.hypot(a.g.position.x - ctx.hero.x, a.g.position.z - ctx.hero.z))
    }
    // A one-hit practice bout in the manager's copy only. The arena rolls
    // the actual blow after the player taps the sparring partner.
    function practice() {
      ctx.fight({ foes: [{ ...FOES.thief, max: 1, acc: 0, def: 0, moves: [] }] }, {
        mount(c, { create, onEnd }) {
          mesh.visible = false
          for (const a of walkers) a.g.visible = false
          const foe = person('runner')
          foe.g.updateMatrix = T.Object3D.prototype.updateMatrix
          c.scene.add(foe.g)
          const { x, y, z } = mesh.position
          foe.g.position.set(x, y - .55, z)
          c.camera.hold([x, y + 1, z + 3.7], [x, y + .5, z], 0, { hideHero: true })
          c.prompt('Touch', null, { who: name, text: 'Tap the runner.' })
          const me = { x, z: z + 1 }
          const q = create({ centre: me, spots: [{ x, z }] })
          return {
            q,
            tap(hit) {
              if (!hit.object) return
              if (window.trialDefeat) {
                window.trialDefeat = false
                return onEnd('lost')
              }
              questSend(q, { t: 'fight', k: q.foes[0].id })
            },
            tick(dt) {
              questTick(q, dt * 1000, me)
              if (q.status !== 'play') onEnd(q.status)
            },
            dispose() { foe.g.traverse(m => m.geometry?.dispose()) },
          }
        },
        onEnd(status) {
          mesh.visible = true
          for (const a of walkers) a.g.visible = true
          if (status === 'won') mark()
        },
      })
    }
    if (at === 0) ctx.prompt('Discuss', () => ctx.play({
      seconds: 6,
      lines: [{ who: name, text: 'Can you mark my ' + object + '?', at: 0 }, { who: 'Lucius', text: 'I have my chalk.', at: 3 }],
      run(c, t) {
        if (t === 0) c.camera.hold([stall.x + 2, y + 2, stall.z + 4], [stall.x, y + 1, stall.z], 6)
        mesh.rotation.y = c.still ? 0 : Math.PI * t / 6
      },
    }, { onEnd: () => ctx.act('ask') }))
    let cleared
    function frame() {
      if (at !== 10) return
      if (Math.hypot(ctx.hero.x - spot.x, ctx.hero.z - spot.z) > 3) return ctx.camera.release()
      if (!cleared) cleared = ctx.clearing(spot, 3)
      const { x, y, z } = mesh.position
      ctx.camera.hold([x, y + 1, z + 3], mesh.position, 0, { fov: 40, hideHero: true })
    }
    if (at === 10) {
      ctx.prompt('Mark', mark, { who: name, text: 'Tap the ' + object + ' to mark it.' })
      frame()
    }
    if (at === 20 && ctx.data.mark !== object) ctx.checkpoint({ mark: object })
    return {
      tap({ object: target }) {
        if (at !== 10 || target !== mesh) return false
        if (typeof window === 'undefined') mark()
        else practice()
        return true
      },
      tick: frame, leave() {},
      dispose() {
        for (const a of walkers) a.g.traverse(m => m.geometry?.dispose())
        mesh.removeFromParent()
        mesh.geometry.dispose()
        mesh.material.dispose()
      },
    }
  }
  return { ...spec, start: { ...spec.start, line: 'I need a steady hand.' }, skip, actors: { maker: { name, model } }, places, actions, world: async () => ({ mount }) }
}
export const reed = street(basket, 'The basket maker', 'porter', -1)
export const clay = street(jug, 'The potter', 'nia', 1)

// In the barge trial, take the basket downriver and meet the potter there.
export const quayReed = {
  ...street(basket, 'The basket maker', 'porter', 1, QUAYS.rome, true),
  replaces: ['doors'],
  wages: {
    legacyRegistry(s, reg) {
      if (!reg.doors || !s.receipts.stories.paid['reed:prior']) return reg
      return { ...reg, doors: { ...reg.doors, rewards: { gold: 0, xp: {} } } }
    },
    reconcile: s => !!s.receipts.stories.slots.reed,
  },
}
export const harbourClay = street(jug, 'The potter', 'nia', 1, QUAYS.ostia)


// Start inside a real shop so shopSync will offer a purchase at the same
// point as the touch. Neither the counter nor the shop data is mocked.
const shop = shops.filter(q => q.item && shopAt(nearest(q)) === q)
  .sort((a, b) => distance(a, PLACE) - distance(b, PLACE))[0]
const home = { x: shop.x, z: shop.z - 3 }
export const marketClay = street(jug, 'The potter', 'nia', 0, home)
export const marketReed = street(basket, 'The basket maker', 'porter', -1, home)

// A two-step replay for a veteran. The old trilogy paid for the seal.
export const treasury = {
  ...basket, id: 'treasury', name: 'The old seal', files: ['stories/treasury/story.js'],
  replaces: ['open-door', 'doors', 'lepidus'],
  places: marketReed.places, actors: { maker: { name: 'The seal keeper' } },
  actions: [
    { ...basket.actions[0], goal: { verb: 'Discuss', text: 'Ask about the seal', place: 'stall' } },
    { ...basket.actions[1], needs: { object: 'seal' }, award: { key: 'seal', denarii: 12, dignitas: 1 },
      goal: { verb: 'Mark', text: 'Tap the seal.', place: 'stall' } },
  ],
  convert: () => ({ at: 10, flags: { original: true }, paid: ['seal'] }),
  wages: {
    legacyRegistry: (_, registry) => registry,
    reconcile(s) {
      if (!treasury.replaces.every(key => s.quests[key]?.done)) return false
      s.quests['st-treasury'].done = true
      return true
    },
  },
  world: async () => ({ mount(ctx) {
    if (!ctx.s.quests['st-treasury'].at) return { dispose() {} }
    const T = ctx.THREE, { x, z } = treasury.places.stall, y = ctx.floor(x, z) + 1
    const seal = new T.Mesh(new T.SphereGeometry(.32), new T.MeshStandardMaterial({ color: 0xa43624 }))
    seal.position.set(x + .8, y, z)
    ctx.scene.add(seal)
    ctx.camera.hold([x + .8, y, z + 3], seal.position, 0, { hideHero: true })
    let intro = 2
    ctx.say('Keeper', 'This was the last seal.')
    return {
      tick(dt) {
        if (intro > 0 && (intro -= dt) <= 0) ctx.prompt('Hint', null, { text: 'Tap the seal.' })
      },
      tap(hit) {
        if (intro <= 0 && hit.object === seal) return ctx.commit('mark', { object: 'seal' }, {
          seconds: 2, lines: [],
          run(c, t) { if (!c.still) seal.position.y = y - .25 * t },
        }).ok
      },
      dispose() { seal.geometry.dispose(); seal.material.dispose() },
    }
  } }),
}

// The one-time conversion survives Leave. Nothing from the replay should.
export function convertedTreasury(save) {
  const expected = structuredClone(save)
  expected.quests['st-treasury'] = { at: 10, done: true, flags: { original: true } }
  const ledger = expected.receipts.stories
  ledger.slots.treasury = { token: 0, check: null, data: {} }
  ledger.paid['treasury:seal'] = 1
  return expected
}
