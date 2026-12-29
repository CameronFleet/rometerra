import { createQuestFight, questTick, questSend, streetFight, STRIDE, stepOut } from '../../../src/arena/arena.js'
import { fighter, strike } from '../../../src/arena/brawl.js'
import { inShape } from '../../../src/arena/foes.js'

// Two short street encounters separated by the dropped satchel. The first man
// throws along the charge strip. Only the runner follows the strip himself.
export function first(phase = 0) {
  const def = streetFight({ level: 2, role: phase ? 'Runner' : 'Cutpurse' }, 1, true)
  Object.assign(def, { fair: true, radius: 4.2, slow: 1.22, bite: 0.13 })
  Object.assign(def.foes[0], {
    look: phase ? 'runner' : 'fuller', kit: {}, max: phase ? 27 : 35,
    acc: 8, hit: 2, speed: 4, reach: 1.38, moves: [phase ? 'bash' : 'charge'],
    first: 920, every: [3100, 3900], walk: 2.1, post: false,
  })
  return def
}
const dice = (a, d, random) => {
  const roll = {}
  const dmg = strike({ accuracy: a.acc, hit: a.hit }, { defence: d.def, block: d.block }, random, roll)
  return { dmg, kind: roll.kind }
}
const centre = { x: 0, z: 0 }
export const inside = (x, z) => Math.abs(x) <= 3.4 && Math.abs(z) <= 4
const clamp = (n, size) => Math.max(-size, Math.min(size, n))
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

// The same adapter drives the page and the bots. No extra hit roll for the
// counter. A tap only targets a man or sets a destination on the paving.
export function bout(save, { create, phase = 0, losses = 0, dodged = false, hurt = false, ate = false, random = Math.random, onEnd = () => {} } = {}) {
  const me = { x: 0, z: 1.5 }
  let q, foe, aim, outcome, counter = false
  let dropping = 0
  let walking = false, begun = false, elapsed = 0, phaseAge = 0
  function reset() {
    const stats = losses ? {
      ...save, kit: { ...save.kit, shield: save.kit.shield || 'parma' }, meal: Math.max(4, save.meal),
    } : save
    const hero = fighter(stats)
    hero.reach = Math.min(hero.reach, 1.19)
    const settings = { centre, hero, random, open: inside,
      steady: losses >= 2, spots: [{ x: phase ? 1.8 : -.84, z: phase ? -1.7 : 0 }] }
    // The runner brings a new definition onto the same ground. Keep the
    // city's rolls and vow protection when changing opponents.
    q = create && !q ? create(settings) : createQuestFight(first(phase), {
      ...settings, strike: q?.strike || dice, scale: q?.scale,
    })
    foe = q.foes[0]
    Object.assign(me, { x: phase ? 0 : .84, z: phase ? 1.5 : 0 })
    walking = begun = counter = false
    aim = null
    phaseAge = 0
  }
  reset()
  const under = () => foe.tele && inShape(foe.tele, me.x, me.z)
  function eat() {
    if (outcome || dropping || ate || !begun || q.you.hp >= q.you.max) return false
    const hp = q.you.hp
    questSend(q, { t: 'eat', h: 6 })
    ate = q.you.hp > hp
    return ate
  }
  function tap(point) {
    if (outcome || dropping) return
    if (!point) {
      begun = true
      questSend(q, { t: 'fight', k: foe.id })
      aim = foe
    } else if (begun) {
      questSend(q, { t: 'flee' })
      aim = { x: clamp(point.x, 3.4), z: clamp(point.z, 4) }
    }
  }
  function finish(result) {
    if (outcome) return
    outcome = result
    onEnd(result, { phase, losses: losses + Number(result === 'lost'), dodged, hurt, ate })
  }
  function tick(ms) {
    if (!begun || outcome) return []
    elapsed += ms
    if (dropping) {
      dropping += ms
      if (dropping < 1150) return []
      dropping = 0
      if (phase) finish('won')
      else {
        phase = 1
        losses = 0
        reset()
        return [{ type: 'runner' }]
      }
      return []
    }
    phaseAge += ms
    // The runner makes for the aisle before turning to rush through Lucius.
    if (phase && phaseAge < 720) {
      foe.x = Math.min(2.95, foe.x + ms * .0016)
      foe.z -= ms * .001
    }
    walking = false
    if (aim) {
      const d = distance(me, aim)
      const gap = d - (aim === foe ? Math.min(1.45, q.you.stats.reach) : 0)
      if (gap > 0.01) {
        const n = Math.min(gap, STRIDE * ms / 1000) / d
        me.x += (aim.x - me.x) * n
        me.z += (aim.z - me.z) * n
        walking = true
      } else if (aim !== foe) aim = null
    }
    const events = questTick(q, ms, me)
    for (const e of events) {
      if (e.type === 'boom' && !phase) foe.dash = null
      if (e.type === 'open') dodged = counter = true
      if (e.type === 'fx' && e.from === -1 && counter) {
        e.lunge = true
        counter = false
      }
    }
    hurt ||= q.you.hp < q.you.max
    // Open means the street engine actually saw Lucius inside the aimed
    // shape, then outside at impact. Damage or waiting alone can't buy the bag.
    if (q.status === 'lost' || (q.status === 'won' && !dodged)) finish('lost')
    else if (q.status === 'won') dropping = 1
    return events
  }
  return {
    me, tap, tick, eat,
    get retry() { return { phase, losses, dodged, hurt, ate } },
    get dropping() { return dropping },
    get ate() { return ate },
    get hungry() { return begun && !ate && !dropping && q.you.hp < q.you.max },
    leave: () => finish('left'),
    get q() { return q }, get foe() { return foe }, get phase() { return phase },
    get elapsed() { return elapsed }, get walking() { return walking }, get outcome() { return outcome },
    get loan() { return losses > 0 },
    get begun() { return begun }, get dodged() { return dodged },
    get hint() {
      if (dropping) return ''
      if (!begun) return phase ? 'Stop the runner' : 'Tap the thief'
      if (foe.tele) return under() ? 'Tap outside the red strip' : 'Clear'
      if (!ate && q.you.hp < q.you.max) return 'Hurt? Tap the porter’s bread'
      if (aim !== foe) return phase ? 'Stop the runner' : 'Tap the thief again'
      return ''
    },
  }
}

// stepOut can choose paving beyond the stalls. Test with a reachable
// destination inside the ring, just as a player must.
export function sidestep(b) {
  const t = b.foe.tele
  const to = t && stepOut(t, b.me, b.foe)
  if (!to) return null
  for (const sign of [1, -1]) {
    const x = Math.max(-3.4, Math.min(3.4, b.me.x + sign * (to.x - b.me.x)))
    const z = Math.max(-4, Math.min(4, b.me.z + sign * (to.z - b.me.z)))
    if (!inShape(t, x, z)) return { x, z }
  }
  return null
}
