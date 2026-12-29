// M2 repeatable training jobs for Scribing and Streetwise (docs/PROGRESSION.md, "Numbers
// for M2" §1), built from the set-piece games. Pure: no DOM. W7 places them in the world.
//
//   jobs[kind]                 -> { name, skill, min, from, seconds, games }
//   jobReward(kind, level)     -> { skill, xp, denarii } (what one finished job pays)
//   jobPlan(kind, { level, random }) -> [{ game, kind: 'slice' | 'ink2', data }]
//       a fresh job: each step is created with create(game, { level, random, data })
//       from slice-games.js or ink2-games.js and played in order (ink2-games-ui.js
//       playJob() does exactly that).
//   jobDone(kind, level, results) -> the reward if every step was won, else null.
//
// Each job is different every time: the copy job picks letters from the copy pool,
// the clerks' table a new cipher shift and message and a handful of petitions, the
// auction a different set of lots and different shills.
import { defaults, shuffle } from '../minigames/ink2-games.js'
import { text as M1 } from '../../quests/text-slice.js'
import { text as T } from '../../quests/text-ink2.js'

export const jobs = {
  copywork: { name: 'Copy work for Aquila', skill: 'Scribing', min: 1, from: '1.1', seconds: 40, games: ['copy'] },
  clerks: { name: 'The clerks’ table at the Aerarium', skill: 'Scribing', min: 10, from: '1.4', seconds: 70, games: ['greek', 'petitions'] },
  auctions: { name: 'Auctions in the Forum', skill: 'Streetwise', min: 15, from: '1.6', seconds: 70, games: ['auction'] },
}

export function jobReward(kind, level = 1) {
  const j = jobs[kind]
  if (!j) throw new Error('No job ' + kind)
  const over = Math.max(0, level - j.min)
  if (kind === 'copywork') return { skill: j.skill, xp: 40, denarii: 2 }
  if (kind === 'clerks') return { skill: j.skill, xp: 100 + 3 * over, denarii: 4 + Math.floor(over / 5) }
  return { skill: j.skill, xp: 95 + 3 * over, denarii: 3 }
}

// Latin the clerks copy and encipher: M1's letters and decree, and the Formiae cipher's lines.
export const copyPool = [...new Set([...(M1.wiring?.morningCall?.copyLines || []), ...(M1.wiring?.sevenCopies?.copyLines || []), ...T.formiae.cipher.plain])]

const pick = (arr, n, rand) => shuffle([...arr], rand).slice(0, n)

export function jobPlan(kind, { level = 1, random = Math.random } = {}) {
  if (kind === 'copywork') {
    // Two short lines, no odd hand: a plain copying job.
    const lines = pick(
      copyPool.filter((l) => l.length <= 22),
      2,
      random,
    )
    return [{ game: 'copy', kind: 'slice', data: { xp: 0, lines, odd: -1 } }]
  }
  if (kind === 'clerks') {
    const G = defaults.greek
    const shift = 1 + Math.floor(random() * 6)
    const plain = pick(
      copyPool.filter((l) => l.length <= 20),
      3,
      random,
    )
    const items = pick(
      defaults.petitions.items.filter((p) => !p.clerk),
      6,
      random,
    )
    return [
      {
        game: 'greek',
        kind: 'ink2',
        data: {
          xp: 0,
          plain,
          shift,
          english: [],
          help: 'Each letter has moved the same number of places along. Slide the key back until the words are Latin.',
          hints: ['Every letter has moved the same number of places. Slide the key back until the words are Latin.'],
          latin: G.latin,
          greek: G.greek,
        },
      },
      { game: 'petitions', kind: 'ink2', data: { xp: 0, items } },
    ]
  }
  if (kind === 'auctions') {
    const A = defaults.auction
    // Five lots in a new order; two or three of the ring are the crier's men today.
    const lots = pick(A.lots, 5, random)
    const n = 2 + (random() < 0.4 ? 1 : 0)
    const shills = new Set(pick(A.bidders.map((b) => b.id), n, random))
    const tells = A.bidders.filter((b) => b.shill).flatMap((b) => b.tells || [])
    const bidders = A.bidders.map((b) => {
      const shill = shills.has(b.id)
      return { ...b, shill, tells: shill ? pick(tells, 2, random) : [], wants: shill ? undefined : pick(lots.map((l) => l.id), 2, random) }
    })
    return [{ game: 'auction', kind: 'ink2', data: { xp: 0, lots, bidders } }]
  }
  throw new Error('No job ' + kind)
}

export function jobDone(kind, level, results) {
  return results.length === jobs[kind].games.length && results.every((r) => r.won) ? jobReward(kind, level) : null
}
