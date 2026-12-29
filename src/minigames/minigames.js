// Round 13: street events as short skill games. Pure state machines: no DOM,
// no clock and no Math.random unless injected, so tests can play them
// frame by frame. The panel UI lives in minigames-ui.js.
//
// create(id, { level, random }) -> state; tick(state, dt); input(state, cmd, ...args)
// state.status is 'play', 'won' or 'lost'; state.time counts down to 0.

export const tierOf = (level = 1) => Math.max(0, Math.min(1, (level - 1) / 24))
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// ---------------------------------------------------------------- modius
// Hold to pour wheat into a modius and let go between the rim line and the
// brim. The stream speeds up as the sack empties.
const modius = {
  seconds: 30,
  init(st) {
    st.need = 4
    st.maxMisses = 3
    st.band = 0.14 - 0.06 * st.tier
    st.lo = 1 - st.band
    this.measure(st)
  },
  measure(st) {
    st.fill = 0
    st.pouring = false
    st.rate = 0.34 + 0.16 * st.tier + 0.08 * st.rand()
  },
  tick(st, dt) {
    if (!st.pouring) return
    st.rate += (0.15 + 0.1 * st.tier) * dt
    st.fill += st.rate * dt
    if (st.fill > 1) {
      st.last = 'spilt'
      st.misses++
      this.measure(st)
    }
  },
  input(st, cmd) {
    if (cmd === 'press' && !st.pouring) st.pouring = true
    else if (cmd === 'release' && st.pouring) {
      if (st.fill >= st.lo) {
        st.last = 'good'
        st.score++
      } else {
        st.last = 'short'
        st.misses++
      }
      this.measure(st)
    }
  },
}

// ---------------------------------------------------------------- auctio
// Six bidders crowd the potter's table. Tap whoever raises an arm straight up
// to bid; waves to a friend and head-scratches are not bids.
const auctio = {
  seconds: 30,
  init(st) {
    st.need = 6
    st.maxMisses = 3
    st.window = 1.35 - 0.5 * st.tier
    st.gap = 1.15 - 0.35 * st.tier
    st.next = 0.8
    st.bidders = Array.from({ length: 6 }, () => ({ gesture: '', left: 0 }))
  },
  tick(st, dt) {
    for (const b of st.bidders) {
      if (!b.gesture) continue
      b.left -= dt
      if (b.left > 0) continue
      if (b.gesture === 'bid') {
        st.misses++
        st.last = 'missed'
      }
      b.gesture = ''
    }
    st.next -= dt
    if (st.next > 0) return
    st.next = st.gap * (0.75 + 0.5 * st.rand())
    const idle = st.bidders.map((b, i) => (b.gesture ? -1 : i)).filter((i) => i >= 0)
    if (idle.length < 4) return
    const b = st.bidders[idle[Math.floor(st.rand() * idle.length)]]
    const r = st.rand()
    b.gesture = r < 0.58 ? 'bid' : r < 0.79 ? 'wave' : 'scratch'
    b.left = st.window
  },
  input(st, cmd, i) {
    if (cmd !== 'tap' || !st.bidders[i]) return
    const b = st.bidders[i]
    if (b.gesture === 'bid') {
      st.score++
      st.last = 'bid'
    } else if (b.gesture) {
      st.misses++
      st.last = 'wrong'
    } else return
    b.gesture = ''
  },
}

// ---------------------------------------------------------------- cipher
// Caesar's letter shift on the 23-letter Latin alphabet (no J, U or W).
export const ABC = 'ABCDEFGHIKLMNOPQRSTVXYZ'
export const words = ['ROMA', 'CAPVA', 'CAESAR', 'SENATVS', 'LEGIO', 'POMPEIVS', 'TIBERIS', 'FORVM', 'CVRIA', 'ARIMINVM', 'BRVNDISIVM', 'CORFINIVM']
export const shift = (word, n) =>
  [...word].map((c) => ABC[(((ABC.indexOf(c) + n) % 23) + 23) % 23]).join('')
const cipher = {
  seconds: 45,
  init(st) {
    st.need = 3
    st.maxMisses = Infinity
    st.time = st.limit = 48 - 12 * st.tier
    const pool = words.slice()
    st.words = Array.from({ length: st.need }, (_, j) => {
      const plain = pool.splice(Math.floor(st.rand() * pool.length), 1)[0]
      // The first is always Caesar's own key of three (Suetonius, Julius 56.6).
      const key = j === 0 ? 3 : 1 + Math.floor(st.rand() * (5 + 17 * st.tier))
      return { plain, key, coded: shift(plain, key) }
    })
    st.wheel = 0
  },
  tick() {},
  reading: (st) => shift(st.words[st.score].coded, -st.wheel),
  input(st, cmd) {
    if (cmd === 'left') st.wheel = (st.wheel + 22) % 23
    else if (cmd === 'right') st.wheel = (st.wheel + 1) % 23
    else if (cmd === 'read') {
      if (st.wheel === st.words[st.score].key) {
        st.score++
        st.wheel = 0
        st.last = 'read'
      } else {
        st.misses++
        st.time -= 4
        st.last = 'wrong'
      }
    }
  },
}

// ---------------------------------------------------------------- fur
// The cutpurse bolts from the middle of the market. The stalls form a ring
// with gaps; roll handcarts into the gaps before he slips through to a street.
// You cannot drop a cart right next to him: he dodges round it.
export const N = 11
const fur = {
  seconds: 30,
  init(st) {
    st.need = 3
    st.maxMisses = Infinity
    this.board(st)
  },
  board(st) {
    const c = (N - 1) / 2
    st.grid = Array.from({ length: N * N }, (_, k) => {
      const x = k % N,
        y = Math.floor(k / N)
      return Math.max(Math.abs(x - c), Math.abs(y - c)) === 4 ? 1 : 0
    })
    const ring = []
    for (let k = 0; k < N * N; k++) {
      const x = k % N,
        y = Math.floor(k / N)
      if (st.grid[k] && Math.abs(x - c) !== Math.abs(y - c)) ring.push(k)
    }
    const gaps = 5 + Math.round(3 * st.tier)
    st.gaps = []
    while (st.gaps.length < gaps && ring.length) {
      const k = ring.splice(Math.floor(st.rand() * ring.length), 1)[0]
      if (st.gaps.some((g) => Math.abs((g % N) - (k % N)) + Math.abs(Math.floor(g / N) - Math.floor(k / N)) < 3))
        continue
      st.gaps.push(k)
      st.grid[k] = 0
    }
    // He breaks from a stall somewhere inside the ring.
    const r = () => c - 2 + Math.floor(st.rand() * 5)
    st.thief = { x: r(), y: r() }
    st.cursor = { x: c, y: c }
    st.carts = st.gaps.length + 1
    st.pace = 0.55 - 0.17 * st.tier
    st.step = st.pace + 1 // a moment to read the board
  },
  path(st) {
    const start = st.thief.x + st.thief.y * N,
      from = new Map([[start, -1]]),
      queue = [start]
    while (queue.length) {
      const k = queue.shift(),
        x = k % N,
        y = Math.floor(k / N)
      if (x === 0 || y === 0 || x === N - 1 || y === N - 1) {
        const path = []
        for (let j = k; j !== start; j = from.get(j)) path.unshift(j)
        return path
      }
      const next = [
        [x + 1, y],
        [x - 1, y],
        [x, y + 1],
        [x, y - 1],
      ].filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !st.grid[a + b * N])
      // Shuffle ties so he doesn't always run the same way.
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(st.rand() * (i + 1))
        ;[next[i], next[j]] = [next[j], next[i]]
      }
      for (const [a, b] of next) {
        const n = a + b * N
        if (from.has(n)) continue
        from.set(n, k)
        queue.push(n)
      }
    }
    return null
  },
  check(st) {
    const path = this.path(st)
    if (!path) {
      st.score++
      st.last = 'caught'
      // Boxed in, he wriggles under a stall: a new chase on a new board.
      if (st.score < st.need) this.board(st)
    }
    return path
  },
  tick(st, dt) {
    st.step -= dt
    if (st.step > 0) return
    st.step = st.pace
    const path = this.check(st)
    if (!path) return
    st.thief = { x: path[0] % N, y: Math.floor(path[0] / N) }
    const { x, y } = st.thief
    if (x === 0 || y === 0 || x === N - 1 || y === N - 1) {
      st.status = 'lost'
      st.reason = 'escaped'
    }
  },
  can(st, x, y) {
    return (
      x >= 0 &&
      y >= 0 &&
      x < N &&
      y < N &&
      st.carts > 0 &&
      !st.grid[x + y * N] &&
      Math.max(Math.abs(x - st.thief.x), Math.abs(y - st.thief.y)) >= 2
    )
  },
  input(st, cmd, a, b) {
    if (cmd === 'move') {
      st.cursor.x = clamp(st.cursor.x + a, 0, N - 1)
      st.cursor.y = clamp(st.cursor.y + b, 0, N - 1)
      return
    }
    if (cmd === 'place') [a, b] = [st.cursor.x, st.cursor.y]
    else if (cmd !== 'block') return
    if (!this.can(st, a, b)) {
      st.last = st.carts ? 'dodge' : 'empty'
      return
    }
    st.grid[a + b * N] = 2
    st.carts--
    st.last = 'cart'
    this.check(st)
  },
}

// ---------------------------------------------------------------- ignis
// Three fires at the bakery: awning, beam and doorway. Neighbours pass full
// buckets down the line; throw each where it matters. A fire that reaches
// the top spreads to the insula. An out fire next to a roaring one relights.
const ignis = {
  seconds: 35,
  init(st) {
    st.heat = [0, 1, 2].map(() => 0.42 + 0.28 * st.rand())
    st.ready = 1
    st.every = 1.15 + 0.2 * st.tier
    st.bucket = st.every
    st.grow = 0.05 + 0.035 * st.tier
    st.need = 3
    st.maxMisses = Infinity
  },
  tick(st, dt) {
    st.bucket -= dt
    if (st.bucket <= 0) {
      st.bucket += st.every
      st.ready = Math.min(2, st.ready + 1)
    }
    st.heat = st.heat.map((h, i) => {
      if (h > 0) return h + st.grow * dt * (0.8 + 0.4 * h)
      const hot = [st.heat[i - 1], st.heat[i + 1]].some((n) => n > 0.85)
      return hot ? 0.12 : 0
    })
    st.score = st.heat.filter((h) => h <= 0).length
    if (st.heat.some((h) => h >= 1)) {
      st.status = 'lost'
      st.reason = 'spread'
    } else if (st.score === 3) st.status = 'won'
  },
  input(st, cmd, i) {
    if (cmd !== 'throw' || !(i in st.heat) || st.ready < 1) return
    st.ready--
    st.heat[i] = st.heat[i] - 0.4 < 0.04 ? 0 : st.heat[i] - 0.4
    st.last = st.heat[i] ? 'hiss' : 'out'
    st.score = st.heat.filter((h) => h <= 0).length
    if (st.score === 3) st.status = 'won'
  },
}

// ---------------------------------------------------------------- tibia
// Keep the funeral in step with the pipers: tap as each beat reaches the line.
// Stray taps count as missteps.
const tibia = {
  seconds: 24,
  init(st) {
    const bpm = 72 + 20 * st.tier,
      beat = 60 / bpm
    st.window = 0.17 - 0.07 * st.tier
    st.notes = []
    let t = 1.8
    for (let k = 0; k < 18; k++) {
      st.notes.push({ t, hit: false, gone: false })
      const r = st.rand()
      t += beat * (k > 2 && r < 0.25 * st.tier ? 0.5 : r > 0.88 ? 2 : 1)
    }
    st.time = st.limit = Math.max(22, Math.ceil(t + 1.5))
    st.need = 14
    st.maxMisses = 5
  },
  tick(st) {
    for (const n of st.notes)
      if (!n.hit && !n.gone && st.t > n.t + st.window) {
        n.gone = true
        st.misses++
        st.last = 'missed'
      }
    if (st.notes.every((n) => n.hit || n.gone)) st.status = st.score >= st.need ? 'won' : 'lost'
  },
  input(st, cmd) {
    if (cmd !== 'tap') return
    let best = null
    for (const n of st.notes)
      if (!n.hit && !n.gone && (!best || Math.abs(n.t - st.t) < Math.abs(best.t - st.t))) best = n
    if (best && Math.abs(best.t - st.t) <= st.window) {
      best.hit = true
      st.score++
      st.last = 'hit'
    } else {
      st.misses++
      st.last = 'stray'
    }
  },
}

// ---------------------------------------------------------------- anseres
// Juno's geese have got out. Walk behind them so they waddle away from you
// into the pen in the top right corner. Field is W x 1.
export const W = 1.7
export const PEN = { x: W - 0.5, y: 0.4 }
const anseres = {
  seconds: 45,
  init(st) {
    const n = 4 + Math.round(2 * st.tier)
    st.geese = Array.from({ length: n }, () => ({
      x: 0.15 + st.rand() * 0.75,
      y: 0.2 + st.rand() * 0.7,
      vx: 0,
      vy: 0,
      penned: false,
      wander: st.rand() * 6.28,
    }))
    st.herder = { x: 0.25, y: 0.9 }
    st.target = null
    st.dir = { x: 0, y: 0 }
    st.speed = 1.05
    st.flee = 0.52 + 0.18 * st.tier
    st.need = n
    st.maxMisses = Infinity
  },
  tick(st, dt) {
    const h = st.herder
    let vx = st.dir.x,
      vy = st.dir.y
    if (st.target && !vx && !vy) {
      vx = st.target.x - h.x
      vy = st.target.y - h.y
      if (Math.hypot(vx, vy) < 0.02) vx = vy = 0
    }
    const m = Math.hypot(vx, vy)
    if (m) {
      h.x = clamp(h.x + (vx / m) * st.speed * dt, 0, W)
      h.y = clamp(h.y + (vy / m) * st.speed * dt, 0, 1)
    }
    for (const g of st.geese) {
      if (g.penned) {
        g.wander += dt
        continue
      }
      const dx = g.x - h.x,
        dy = g.y - h.y,
        d = Math.hypot(dx, dy) || 0.001
      if (d < 0.4) {
        const f = st.flee * (0.55 + 0.45 * (1 - d / 0.4))
        g.vx = (dx / d) * f
        g.vy = (dy / d) * f
      } else {
        g.wander += (st.rand() - 0.5) * 3 * dt
        g.vx = Math.cos(g.wander) * 0.07
        g.vy = Math.sin(g.wander) * 0.07
      }
      g.x = clamp(g.x + g.vx * dt, 0.03, W - 0.03)
      g.y = clamp(g.y + g.vy * dt, 0.03, 0.97)
      if (g.x > PEN.x && g.y < PEN.y) {
        g.penned = true
        g.x = Math.max(g.x, PEN.x + 0.05)
        g.y = Math.min(g.y, PEN.y - 0.05)
      }
    }
    st.score = st.geese.filter((g) => g.penned).length
    if (st.score === st.need) st.status = 'won'
  },
  input(st, cmd, a, b) {
    if (cmd === 'target') st.target = { x: clamp(a, 0, W), y: clamp(b, 0, 1) }
    else if (cmd === 'dir') st.dir = { x: a, y: b }
  },
}

// ---------------------------------------------------------------- libra
// Check the herb-seller's packets on a two-pan balance. Weights are fractions
// of the libra of twelve unciae. Put weights on the right pan (or, when the
// uncia is missing, beside the packet on the left) until the beam is level.
export const weights = [
  ['uncia', 1],
  ['sextans', 2],
  ['quadrans', 3],
  ['triens', 4],
  ['semis', 6],
  ['libra', 12],
]
const libra = {
  seconds: 40,
  init(st) {
    st.need = st.tier >= 0.5 ? 5 : 4
    st.maxMisses = Infinity
    // Past the first rung the uncia has gone missing: odd small packets need a
    // weight on the packet's own pan.
    st.have = weights.map((_, i) => !(i === 0 && st.tier >= 0.25))
    st.pan = weights.map(() => 0)
    st.hold = 0
    // Every packet must be levellable with the weights on hand.
    st.reach = new Set([0])
    weights.forEach(([, w], i) => {
      if (st.have[i]) st.reach = new Set([...st.reach].flatMap((v) => [v, v + w, v - w]))
    })
    this.packet(st)
  },
  packet(st) {
    const lo = 3 + Math.round(4 * st.tier),
      hi = 13 + Math.round(13 * st.tier)
    let t
    do t = lo + Math.floor(st.rand() * (hi - lo + 1))
    while (t === st.target || !st.reach.has(t))
    st.target = t
    st.pan = weights.map(() => 0)
  },
  diff: (st) => weights.reduce((a, [, w], i) => a + w * st.pan[i], 0) - st.target,
  tick(st, dt) {
    if (st.hold > 0 && (st.hold -= dt) <= 0) this.packet(st)
  },
  input(st, cmd, i) {
    if (cmd !== 'cycle' || !st.have[i] || st.hold > 0) return
    // off -> right pan -> left pan (beside the packet) -> off
    st.pan[i] = st.pan[i] === 0 ? 1 : st.pan[i] === 1 ? -1 : 0
    if (this.diff(st) === 0) {
      st.score++
      st.last = 'level'
      if (st.score < st.need) st.hold = 0.5
    }
  },
}

export const games = { modius, auctio, cipher, fur, ignis, tibia, anseres, libra }
export const reading = (st) => cipher.reading(st)
export const balance = (st) => libra.diff(st)
export const canBlock = (st, x, y) => fur.can(st, x, y)
export const escape = (st) => fur.path(st)

export function create(id, { level = 1, random = Math.random } = {}) {
  const g = games[id]
  if (!g) throw new Error('No mini-game ' + id)
  const st = {
    id,
    status: 'play',
    tier: tierOf(level),
    rand: random,
    t: 0,
    time: g.seconds,
    limit: g.seconds,
    score: 0,
    misses: 0,
    last: '',
    reason: '',
  }
  g.init(st)
  return st
}
export function tick(st, dt) {
  if (st.status !== 'play') return st
  st.t += dt
  st.time -= dt
  games[st.id].tick(st, dt)
  finish(st)
  return st
}
export function input(st, cmd, ...args) {
  if (st.status !== 'play') return st
  games[st.id].input(st, cmd, ...args)
  finish(st)
  return st
}
function finish(st) {
  if (st.status !== 'play') return
  if (st.score >= st.need) st.status = 'won'
  else if (st.misses >= st.maxMisses) {
    st.status = 'lost'
    st.reason = 'misses'
  } else if (st.time <= 0) {
    st.time = 0
    st.status = 'lost'
    st.reason = 'time'
  }
}

// Goal, controls and a sourced fact for each game (FACTS.md has the same lines).
export const info = {
  modius: {
    goal: 'Fill four modii to the gold band without spilling',
    touch: 'Hold to pour, let go in the band',
    keys: 'Hold Space, let go in the band',
    fact: 'Grain for the dole was counted out in modii. Clodius’s law of 58 BC made it free.',
    source: 'Cassius Dio 38.13.1. Asconius, On Piso 8C.',
  },
  auctio: {
    goal: 'Tap each arm raised straight up to bid. Ignore waves and scratches',
    touch: 'Tap the bidder',
    keys: 'Q W E / A S D or 1–6',
    fact: 'A spear planted in the Forum marked a public sale. Sulla auctioned his victims’ estates “under the spear”.',
    source: 'Cicero, On Duties 2.27.',
  },
  cipher: {
    goal: 'Turn the wheel until each word reads as Latin, then Read',
    touch: 'Tap ◀ ▶ to turn, Read to answer',
    keys: '← → to turn, Enter to read',
    fact: 'Caesar wrote private letters with every letter moved three on: D for A.',
    source: 'Suetonius, Julius 56.6.',
  },
  fur: {
    goal: 'Roll carts into the gaps in the stalls before the thief reaches a street. Three times',
    touch: 'Tap a gap to block it',
    keys: 'Arrows move, Space places',
    fact: 'A thief caught in the act owed four times the value under the praetor’s edict.',
    source: 'Gaius, Institutes 3.189.',
  },
  ignis: {
    goal: 'Put out all three fires before one reaches the top',
    touch: 'Tap a fire to throw the next bucket',
    keys: '1 2 3 or ← ↓ →',
    fact: 'Rome has no public fire brigade. Augustus will found the vigiles in AD 6. Until then neighbours, and private crews like Crassus’s, fight fires.',
    source: 'Cassius Dio 55.26.4–5. Plutarch, Crassus 2.4.',
  },
  tibia: {
    goal: 'Keep the mourners in step: hit 14 of 18 beats',
    touch: 'Tap as each beat reaches the line',
    keys: 'Space on the beat',
    fact: 'The Twelve Tables limited a funeral to ten flute players.',
    source: 'Cicero, On the Laws 2.59.',
  },
  anseres: {
    goal: 'Walk behind the geese to drive them into the pen',
    touch: 'Drag to walk Lucius',
    keys: 'WASD or arrows to walk',
    fact: 'The censors’ first contract is for feeding Juno’s geese, who woke the Capitol when the Gauls climbed it.',
    source: 'Pliny, Natural History 10.51. Livy 5.47.',
  },
  libra: {
    goal: 'Level the balance against each packet with the weights',
    touch: 'Tap a weight: right pan, then beside the packet, then off',
    keys: '1–6 cycle each weight',
    fact: 'A libra splits into twelve unciae. Varro derives uncia from unus, “one”.',
    source: 'Varro, On the Latin Language 5.171.',
  },
}
