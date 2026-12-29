import { totals, equipment } from '../player/kit.js'
import { level, has, healing } from '../game/game.js'
import { mission } from '../game/chronicle.js'
import { distance, walkable, route, nearest } from '../city/world.js'

export const interval = 0.6
export const gangs = ['Clodius’s gang', 'Milo’s gang']

// Each contestant rolls separately. Defender wins ties. Successful hits start at one.
export function strike(attacker, defender, random = Math.random, result = {}) {
  result.kind = 'miss'
  const roll = (n) => Math.floor(random() * n)
  if (roll(attacker.accuracy) <= roll(defender.defence)) return 0
  if (defender.block && roll(100) < defender.block) {
    result.kind = 'block'
    return 0
  }
  // Split each uniform damage interval into an integer hit and a
  // uniform remainder. No extra draw, and natural maximums always win.
  const draw = random() * attacker.hit
  const damage = 1 + Math.floor(draw)
  result.kind = damage === attacker.hit ? 'max' : 'hit'
  if (result.kind === 'hit' && draw - Math.floor(draw) >= 0.95) {
    result.kind = 'crit'
    return Math.min(attacker.hit + 2, damage + Math.ceil(damage / 2))
  }
  return damage
}

// M1: hits with a missile weapon (sling, pilum) train Missile instead of Brawling.
export const hitSkill = (s) => (equipment[s.kit.weapon]?.missile ? 'Missile' : 'Brawling')
export function fighter(s) {
  const lv = level(s.xp.Brawling),
    weapon = equipment[s.kit.weapon],
    bonus = totals(s.kit)
  if (s.kit.weapon === 'sling' && s.bag.glandes) {
    bonus.hit += 2
    bonus.accuracy += 3
  }
  return {
    accuracy: 15 + lv + bonus.accuracy,
    defence: 11 + lv + bonus.defence,
    hit: 4 + bonus.hit + Math.floor(lv / 3) + Number(s.gear.includes('wraps')),
    speed: weapon?.speed || 3,
    reach: weapon?.reach || 1.6,
    block: bonus.block,
    max: 18 + bonus.max + s.meal + lv + Math.min(6, s.watch.trust) + (s.gear.includes('pads') ? 7 : 0),
  }
}

// Spend a cast bullet on release, hit or miss. With an empty pouch a slinger
// can still fight with pebbles. The pilum's slower cycle includes rearming.
export function swing(s, hero, rival, random, result) {
  if (s.kit.weapon === 'sling' && s.bag.glandes && !--s.bag.glandes) delete s.bag.glandes
  return strike(hero, rival, random, result)
}

// The paving grid also defines walls. Reject a shot through a closed corner
// and trim the normal approach to the first clear tile within weapon reach.
export function inReach(p, e, reach) {
  const d = distance(p, e)
  if (d > reach) return false
  if (d <= 1.6) return true
  let x = Math.round(p.x),
    z = Math.round(p.z)
  const steps = Math.ceil(d * 4)
  for (let i = 1; i <= steps; i++) {
    const u = Math.round(p.x + ((e.x - p.x) * i) / steps)
    const v = Math.round(p.z + ((e.z - p.z) * i) / steps)
    if (!walkable(u, v) || (x !== u && z !== v && (!walkable(x, v) || !walkable(u, z)))) return false
    x = u
    z = v
  }
  return true
}

// Choose two clear pitches beside the mission approach. Prefer screen separation
// and short, walkable approaches, even in the narrower lanes and on the island.
export function pitches(p, yaw) {
  const side = (q) => (q.x - p.x) * Math.cos(yaw) - (q.z - p.z) * Math.sin(yaw)
  const score = (q, sign) =>
    Math.abs(side(q) * sign - 3) * 2 +
    Math.abs(distance(p, q) - 3.4) +
    Math.abs((q.x - p.x) * Math.sin(yaw) + (q.z - p.z) * Math.cos(yaw)) * 0.39
  const cells = []
  for (let x = p.x - 6; x <= p.x + 6; x++)
    for (let z = p.z - 6; z <= p.z + 6; z++) {
      if (!walkable(x, z) || distance(p, { x, z }) < 2.4) continue
      cells.push({ x, z })
    }
  const chosen = []
  for (const sign of [-1, 1]) {
    cells.sort((a, b) => score(a, sign) - score(b, sign))
    const q =
      cells.find(
        (c) =>
          chosen.every((a) => distance(a, c) > 3 && Math.abs(side(a) - side(c)) > 1.6) &&
          route(p, c)?.length <= 6,
      ) || cells.find((c) => chosen.every((a) => distance(a, c) > 2) && route(p, c))
    if (q) chosen.push(q)
  }
  return chosen
}

export function challenge(s, p, yaw) {
  const m = mission(s)
  if (!m || m.puzzle || s.watch.board || !has(s, m.need)) return false
  const max = fighter(s).max
  const foes = pitches(p, yaw).map((q, i) => {
    const side = (i + m.index) % 2
    const health = 7 + 2 * m.chapter + side * 2 + m.leg + (m.leg === 7 ? 4 : 0)
    return { ...q, side, hp: health, max: health, cooldown: 2 + side }
  })
  if (foes.length !== 2) return false
  s.meal = 0
  s.watch.board = { foes, max, hp: max, turn: 0, cooldown: 1 }
  s.track = 'watch'
  return true
}

export function opponent(s, e) {
  const c = mission(s).chapter
  return {
    speed: 3 + e.side,
    accuracy: 10 + c,
    defence: 8 + c + e.side * 2,
    hit: 2 + e.side + Math.floor(c / 3),
  }
}
export function healItem(s) {
  const need = mission(s).need
  return ['kit', 'salve', 'tonic', 'feast', 'stew', 'wine', 'oil', 'bread', 'posca'].find(
    (k) => s.bag[k] > (need[k] || 0),
  )
}
export function eat(s) {
  const b = s.watch.board,
    k = healItem(s)
  if (!b?.foes || !k || !b.hp || b.hp >= b.max) return false
  if (!--s.bag[k]) delete s.bag[k]
  b.hp = Math.min(b.max, b.hp + healing[k])
  b.cooldown = Math.max(2, b.cooldown)
  return true
}

// w (M2, optional): the fight's vow watcher (vows.js watch); its clock is the board's turns.
export function tick(s, p, target, random = Math.random, w = null) {
  const b = s.watch.board,
    events = []
  if (!b?.foes || !b.hp || !b.foes.some((e) => e.hp)) return events
  const hero = fighter(s)
  if (w) hero.accuracy = Math.round(hero.accuracy * w.mods().accuracy)
  b.turn++
  const t = b.turn * interval
  const e = b.foes[target]
  if (b.cooldown > 0) b.cooldown--
  if (e?.hp && inReach(p, e, hero.reach) && !b.cooldown) {
    const outcome = {}
    const damage = Math.min(e.hp, swing(s, hero, opponent(s, e), random, outcome))
    e.hp -= damage
    s.xp[hitSkill(s)] += damage
    w?.heroStrike(t, { missile: !!equipment[s.kit.weapon]?.missile, landed: damage > 0 })
    b.cooldown = hero.speed
    events.push({ ...outcome, from: -1, to: target, damage })
  }
  b.foes.forEach((enemy, i) => {
    // The targeted rival can answer a ranged attack by throwing stones.
    if (!enemy.hp || !b.hp || !inReach(p, enemy, i === target ? Math.max(hero.reach, 1.6) : 1.6)) return
    if (--enemy.cooldown > 0) return
    const rival = opponent(s, enemy)
    const outcome = {}
    w?.foeStrike(t)
    // Stones thrown back at a ranged attacker are missiles; everything else is close work.
    const kind = i === target && distance(p, enemy) > 1.6 ? 'missile' : 'close'
    const damage = Math.min(b.hp, w ? w.hurt(strike(rival, hero, random, outcome), kind) : strike(rival, hero, random, outcome))
    b.hp -= damage
    enemy.cooldown = rival.speed
    events.push({ ...outcome, from: i, to: -1, damage })
  })
  return events
}

export function approach(p, e, yaw, collecting = false, reach = 1.6) {
  // Approach from the camera's left or right so both faces stay visible.
  let destination,
    pathTo,
    best = Infinity
  for (let dx = -1; dx <= 1; dx++)
    for (let dz = -1; dz <= 1; dz++) {
      const point = { x: e.x + dx, z: e.z + dz }
      if ((!dx && !dz) || !walkable(point.x, point.z)) continue
      if (dx && dz && (!walkable(e.x + dx, e.z) || !walkable(e.x, e.z + dz))) continue
      const path = route(p, point)
      if (!path || path.some((q) => !distance(q, e))) continue
      const separation = Math.abs(dx * Math.cos(yaw) - dz * Math.sin(yaw))
      const cost = path.length + (collecting ? 0 : 8 * Math.max(0, 1 - separation))
      if (cost < best) {
        best = cost
        destination = point
        pathTo = path
      }
    }

  if (destination && !collecting && reach > 1.6) {
    const trail = [nearest(p), ...pathTo]
    const i = trail.findIndex((q) => distance(q, e) > 0 && inReach(q, e, reach))
    if (i >= 0) return { point: trail[i], path: pathTo.slice(0, i) }
  }
  if (destination) return { point: destination, path: pathTo }
}
