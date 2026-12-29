import { mission, count } from '../game/chronicle.js'
import { has, level, isOpen } from '../game/game.js'
import { feudPaid, feudTier } from '../../stories/old.js'
const neighbors = (p) =>
  [p - 6, p + 1, p + 6, p - 1].filter(
    (q) => q >= 0 && q < 42 && (Math.abs(q - p) === 6 || Math.floor(q / 6) === Math.floor(p / 6)),
  )
const random = (seed) => (n) => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) % n
export const crew = ['Clodian', 'Milonian']
export function directions(p) {
  return neighbors(p)
}
export function walk(from, to, walls) {
  const queue = [[from]],
    seen = new Set([from, ...walls])
  for (const path of queue) {
    if (path.at(-1) === to) return path.slice(1)
    for (const p of neighbors(path.at(-1)))
      if (!seen.has(p)) {
        seen.add(p)
        queue.push([...path, p])
      }
  }
  return []
}
function street(s, m, r) {
  const at = 38,
    exit = 2,
    free = Array.from({ length: 42 }, (_, i) => i).filter((i) => i !== at && i !== exit)
  const take = () => free.splice(r(free.length), 1)[0]
  const walls = []
  for (let i = 0; i < 9; i++) {
    const p = take(),
      trial = [...walls, p]
    if (free.concat(exit).every((q) => walk(at, q, trial).length)) walls.push(p)
  }
  const goals = []
  for (let i = 0; i < (m.mode === 2 ? 0 : 3 + Math.min(2, Math.floor(m.chapter / 3))); i++) {
    const far = free.filter((p) => walk(goals.at(-1) ?? at, p, walls).length > 4)
    const p = far.length ? far[r(far.length)] : free[0]
    goals.push(p)
    free.splice(free.indexOf(p), 1)
  }
  const enemies = []
  for (let i = 0; i < Math.min(6, 3 + Math.floor(m.chapter / 3) + (m.mode === 2 ? 1 : 0)); i++) {
    const p = take(),
      side = (i + m.index) % 2
    enemies.push({
      p,
      side,
      hp: 3 + Math.floor(m.chapter / 2) + (i % 3 === 0 ? 1 : 0),
      speed: i % 3 === 1 ? 2 : 3,
    })
  }
  const traps = Array.from({ length: m.mode === 3 ? 6 : 2 }, take)
  const max = 18 + level(s.xp.Brawling) * 2 + (s.gear.includes('pads') ? 7 : 0) + Math.min(s.watch.trust, 6)
  return {
    clear: m.mode === 2,
    at,
    exit,
    walls,
    goals,
    enemies,
    traps,
    turn: 0,
    max,
    hp: max,
    focus: 2,
    log: 'Tap a lit neighbour to step or brawl.',
  }
}
export function rotate(tile) {
  return ((tile << 1) & 15) | (tile >> 3)
}
const bit = (a, b) => ({ '-6': 1, 1: 2, 6: 4, '-1': 8 })[b - a]
export function connected(b) {
  const reached = new Set([b.at])
  for (const p of reached)
    for (const q of neighbors(p)) if (b.tiles[p] & bit(p, q) && b.tiles[q] & bit(q, p)) reached.add(q)
  return reached
}
// Grow a spanning tree from the seal, then rotate each fragment independently.
export function seal(seed) {
  const r = random(seed),
    tiles = Array(42).fill(0),
    at = 20,
    open = [at]
  while (open.length < 42) {
    const front = open.filter((p) => neighbors(p).some((q) => !open.includes(q)))
    const p = front[r(front.length)],
      next = neighbors(p).filter((q) => !open.includes(q)),
      q = next[r(next.length)]
    tiles[p] |= bit(p, q)
    tiles[q] |= bit(q, p)
    open.push(q)
  }
  return { at, tiles, turn: 0, hints: 0, log: 'All 42 pieces must glow. No line points off the edge.' }
}
export function start(s) {
  const m = mission(s)
  if (!m || s.watch.board || !has(s, m.need)) return false
  const seed = 973 + m.index * 173
  if (m.puzzle) {
    const b = seal(seed),
      r = random(seed + 3)
    b.tiles = b.tiles.map((t) => {
      for (let i = r(4); i; i--) t = rotate(t)
      return t
    })
    s.watch.board = b
  } else s.watch.board = street(s, m, random(seed))
  return true
}
export function won(b) {
  if (b.foes) return b.foes.every((e) => e.hp === 0)
  return b.tiles
    ? connected(b).size === 42
    : b.at === b.exit && !b.goals.length && (!b.clear || !b.enemies.length)
}
export function turn(s, input) {
  const w = s.watch,
    b = w.board,
    m = mission(s)
  if (!b || b.foes || !m || b.hp === 0 || won(b)) return false
  const p = Number(input)
  if (b.tiles) {
    if (input === 'hint') {
      const solution = seal(973 + m.index * 173).tiles
      const wrong = b.tiles.findIndex((v, i) => v !== solution[i])
      if (wrong < 0) return false
      delete b.last
      b.tiles[wrong] = solution[wrong]
      b.hints++
      b.log =
        'Piece ' +
        (wrong + 1) +
        ' aligned · ' +
        (b.hints <= level(s.xp.Scribing) ? 'Free hint' : 'Reward reduced, minimum 4 d')
    } else if (input === 'undo' && b.last) {
      b.tiles[b.last.p] = b.last.value
      delete b.last
      b.log = 'Rotation undone'
    } else if (Number.isInteger(p) && p >= 0 && p < 42) {
      b.last = { p, value: b.tiles[p] }
      b.tiles[p] = rotate(b.tiles[p])
      b.log = connected(b).size + ' of 42 connected'
    } else return false
    b.turn++
    return true
  }
  const msgs = []
  const hit = 2 + Math.floor(level(s.xp.Brawling) / 3) + (s.gear.includes('wraps') ? 1 : 0)
  const enemy = b.enemies.find((a) => a.p === p)
  const braced = input === 'brace'
  if (braced) {
    b.focus = Math.min(4, b.focus + 1)
    msgs.push('Braced')
  } else if (input === 'rally' && b.focus >= 3) {
    for (const e of b.enemies) if (walk(b.at, e.p, b.walls).length <= 2) e.hp -= hit + 2
    b.focus -= 3
    msgs.push('Rally!')
  } else if (input === 'pay' && b.enemies.length && s.gold >= 12) {
    s.gold -= 12
    b.enemies.sort((a, c) => walk(b.at, a.p, b.walls).length - walk(b.at, c.p, b.walls).length).shift()
    msgs.push('Bought safe passage')
  } else if (input === 'heal' && b.hp < b.max) {
    const k = ['kit', 'salve', 'tonic', 'feast', 'stew', 'bread'].find((k) => s.bag[k] > (m.need[k] || 0))
    if (!k) return false
    if (!--s.bag[k]) delete s.bag[k]
    b.hp = Math.min(b.max, b.hp + { feast: 18, bread: 6, stew: 10, tonic: 9, salve: 16, kit: 30 }[k])
    msgs.push('Recovered')
  } else if (neighbors(b.at).includes(p) && !b.walls.includes(p)) {
    if (enemy) {
      enemy.hp -= hit
      b.focus = Math.min(4, b.focus + 1)
      s.xp.Brawling += 3
      msgs.push(crew[enemy.side] + ' −' + hit)
    } else {
      b.at = p
      if (b.goals.includes(p)) {
        if (m.mode === 4 && p !== b.goals[0]) msgs.push('Find number 1 first')
        else {
          b.goals.splice(b.goals.indexOf(p), 1)
          b.focus = Math.min(4, b.focus + 1)
          s.xp.Streetwise += 4
          if (m.mode === 1) {
            b.hp = Math.min(b.max, b.hp + 3)
            msgs.push('Family safe · +3 HP')
          } else msgs.push('Collected')
        }
      }
      if (b.traps.includes(p)) {
        b.hp -= 2
        b.traps.splice(b.traps.indexOf(p), 1)
        msgs.push('Hazard −2')
      }
    }
  } else return false
  b.turn++
  b.enemies = b.enemies.filter((a) => a.hp > 0)
  for (const e of b.enemies) {
    if (e.hp <= 0) continue
    const close = neighbors(e.p)
    const rival = b.enemies.find((a) => a.hp > 0 && a.side !== e.side && close.includes(a.p))
    if (close.includes(b.at)) {
      if (braced) {
        e.hp -= 2
        s.xp.Brawling += 2
        msgs.push('Counter')
      } else {
        const dmg = 1 + Math.floor(m.chapter / 5)
        b.hp -= dmg
        msgs.push(crew[e.side] + ' −' + dmg + ' HP')
        if (m.mode === 5 && s.gold > 0) {
          const theft = Math.min(3, s.gold)
          s.gold -= theft
          msgs.push('Lost ' + theft + ' d')
        }
      }
    } else if (rival) {
      rival.hp -= 2
      msgs.push('Feud −2')
    } else if ((b.turn + e.side) % e.speed === 0) {
      const next = walk(e.p, b.at, [...b.walls, ...b.enemies.filter((a) => a !== e).map((a) => a.p)])[0]
      if (next !== undefined && next !== b.at) e.p = next
    }
  }
  b.enemies = b.enemies.filter((a) => a.hp > 0)
  b.hp = Math.max(0, b.hp)
  b.log = msgs.join(' · ') || 'Brace to build focus and counter.'
  if (!b.goals.length && (!b.clear || !b.enemies.length)) b.log = 'Gate open · Head for the green arrow.'
  return true
}
// A dispatch the story The Feud has paid for: one of the seven it tells again, or a board it settled.
export const settled = (s) => feudPaid(s, 'old-' + (s.watch.index + 1)) || feudPaid(s, 'fee-' + (s.watch.index + 1))
export function payment(s) {
  if (settled(s)) return 0
  const m = mission(s),
    b = s.watch.board
  return level(s.xp.Streetwise) + Math.max(4, m.pay - Math.max(0, (b.hints || 0) - level(s.xp.Scribing)))
}
export function settle(s, choice) {
  const w = s.watch,
    b = w.board,
    m = mission(s),
    paid = settled(s),
    gift = feudPaid(s, 'old-' + (w.index + 1)) // (its tonic and its purse went out with the board)
  if (!b || !won(b) || b.hp === 0 || !has(s, m.need) || ![0, 1].includes(choice)) return false
  for (const [k, n] of Object.entries(m.need)) {
    s.bag[k] -= n
    if (!s.bag[k]) delete s.bag[k]
  }
  if (m.leg === 7) {
    w.decisions.push(choice)
    if (!choice) {
      w.trust++
      if (!gift) s.bag.tonic = (s.bag.tonic || 0) + 1
    }
  }
  const reward = payment(s) + (choice && m.leg === 7 && !gift ? 45 : 0)
  s.gold += reward
  if (!paid) {
    s.xp.Streetwise += 16
    if (b.tiles) s.xp.Scribing += 30
    else s.xp.Brawling += 10
  }
  const taught = m.leg === 7 && feudTier(s, m.chapter + 1) // (the same training, paid as a tier of the story)
  w.turns += b.turn
  w.board = null
  w.index++
  // The first two completed patrol circuits supply a belt and a throwing set.
  const prize = w.index === 8 ? 'cingulum' : w.index === 16 ? 'pilum' : null
  const earned = prize && !s.kit.owned.includes(prize) && !feudPaid(s, prize)
  if (earned) s.kit.owned.push(prize)
  // M2 (W7): the Feud's chapter-end award (docs/PROGRESSION.md §4, the M0 table), paid as a
  // chapter's last dispatch is settled. Chapters finished before M2 are not paid back.
  const award = m.leg === 7 && !taught ? feudAward(w.index / 8) : null
  if (award) for (const [k, n] of Object.entries(award)) s.xp[k] += n
  if (w.index === count) s.track = s.step < 7 && isOpen(s, 'grain') ? 'main' : 'orders'
  return 'Street secured · ' + w.index + ' / ' + count + (earned ? ' · New ' + prize : '') + (award ? ' · Chapter ' + w.index / 8 + ' closed · ' + Object.entries(award).map(([k, n]) => '+' + n + ' ' + k).join(' ') : '')
}
// M2 (W7): odd chapters Streetwise 200, Brawling 150, Oratory 100; even chapters Streetwise 200,
// Scribing 150, Oratory 100 (M0 table, docs/progression/quests.csv F1–F12).
export function feudAward(chapter) {
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > 12) return null
  return chapter % 2 ? { Streetwise: 200, Brawling: 150, Oratory: 100 } : { Streetwise: 200, Scribing: 150, Oratory: 100 }
}
export function retreat(s) {
  if (!s.watch.board) return false
  const loss = Math.min(s.gold, s.watch.board.hp === 0 ? 10 : 0)
  s.gold -= loss
  s.watch.board = null
  return loss ? 'Lost ' + loss + ' denarii' : 'Supplies kept'
}
