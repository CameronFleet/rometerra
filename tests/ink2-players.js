// Scripted careful players for the M2 set-piece games (ink2-games.js), shared by
// the unit tests and the WebKit playtest. Each player reads the state the way a
// person reads the screen and returns the next command ([cmd, ...args]) or null
// to wait. They follow the strategy the game's own help and goal lines teach.
import { shapeOf, YOU } from '../src/minigames/ink2-games.js'

export function seeded(a = 1) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// make(id) -> a fresh player (players keep a little memory, like a person does).
export function make(id) {
  const mem = {}
  return (st) => players[id](st, mem)
}

const eta = (st, i) => Math.hypot(st.lucius.x - st.places[i].x, st.lucius.y - st.places[i].y) / st.speed + st.places[i].hide

const players = {
  road(st) {
    if (st.phase === 'ride') return ['ride']
    if (st.phase === 'after') return ['next']
    const e = st.events[st.ev],
      odds = Math.min(0.95, e.talk.odds + 0.3 * st.ease)
    const talk = !e.talked,
      bribe = st.purse >= e.price,
      run = !e.ran && st.stamina > 0
    if (talk && odds >= 0.6) return ['talk']
    if (run) return ['outrun']
    if (bribe) return ['bribe']
    return ['talk']
  },
  greek(st) {
    if (st.view === 'key' && !st.sel) return ['view']
    // 1. Words you know, tried on cipher words of the same shape that agree with the key so far.
    for (let k = 0; k < st.known.length; k++) {
      const kw = st.known[k]
      if (kw.used) continue
      const j = st.words.findIndex(
        (w) =>
          w.cipher.length === kw.word.length &&
          shapeOf(w.cipher) === shapeOf(kw.word) &&
          [...w.cipher].every((g, i) => (st.key[g] ? st.key[g] === kw.word[i] : !Object.values(st.key).includes(kw.word[i]))),
      )
      if (j < 0) continue
      return st.crib === k ? ['word', j] : ['crib', k]
    }
    // 2. Slide the key back until the words read as Latin (a reader knows Latin when he sees it).
    if (!st.known.length && st.slide !== st.shift) return ['slide', -1]
    // 3. Any gaps: the key keeps the alphabet's order, so read the step off the letters in.
    const n = st.greek.length,
      shifts = {}
    for (const [g, L] of Object.entries(st.key)) {
      const s = (st.greek.indexOf(g) - st.latin.indexOf(L) + n) % n
      shifts[s] = (shifts[s] || 0) + 1
    }
    const s = +Object.entries(shifts).sort((a, b) => b[1] - a[1])[0]?.[0]
    const g = st.symbols.find((g) => !st.key[g])
    if (g && Number.isFinite(s)) return st.sel === g ? ['letter', st.latin[(st.greek.indexOf(g) - s + n) % n]] : ['symbol', g]
    if (g) return ['hint']
    return ['check']
  },
  bearers(st, mem) {
    // Ranged parties say which way to move: narrow each range from what they said.
    if (st.parties.some((p) => Object.keys(p.ranged).length)) {
      mem.b ||= Object.fromEntries(st.terms.map((t) => [t.id, [0, t.options.length - 1]]))
      if (mem.seen !== st.round) {
        mem.seen = st.round
        if (st.round > 0)
          for (const p of st.parties)
            for (const a of p.asks) {
              const v = st.history.at(-1)[a.term],
                b = mem.b[a.term]
              if (a.dir > 0) b[0] = Math.max(b[0], v + 1)
              else if (a.dir < 0) b[1] = Math.min(b[1], v - 1)
            }
      }
      for (const t of st.terms) {
        const [lo, hi] = mem.b[t.id],
          want = Math.floor((lo + hi) / 2)
        if (st.pick[t.id] !== want) return ['set', t.id, want]
      }
      return ['propose']
    }
    // Otherwise hear each party once (as the help says), then offer what all three will take.
    mem.heard ||= new Set()
    const next = st.parties.findIndex((_, i) => !mem.heard.has(i))
    if (next >= 0) {
      mem.heard.add(next)
      return ['hear', next]
    }
    if (st.heard >= 0) return ['hear', -1]
    for (const t of st.terms) {
      const ok = t.options.findIndex((_, j) => st.parties.every((p) => p.acc[t.id].includes(j)))
      if (ok >= 0 && st.pick[t.id] !== ok) return ['cycle', t.id]
    }
    return ['propose']
  },
  auction(st) {
    if (st.phase === 'lot') return ['open']
    const ready = st.bidders.find((b) => !b.exposed && b.ev >= st.needEv)
    if (ready) return ['accuse', ready.i]
    const tell = st.bidders.find((b) => !b.exposed && b.tell && !b.noted)
    if (tell) return ['note', tell.i]
    const l = st.lots[st.lot]
    if (l.target && st.high !== YOU && st.price + st.step <= (l.fair ?? l.value) && st.price + st.step <= st.purse) return ['bid']
    return null
  },
  hide(st) {
    if (st.phase !== 'listen') return null
    // Somewhere they will not search (the text says which places soldiers leave alone), as near as possible.
    const safe = st.places
      .map((p, i) => [p, i])
      .filter(([p]) => p.safe ?? !st.search.includes(p.id))
      .sort((a, b) => eta(st, a[1]) - eta(st, b[1]))
    const i = safe.length ? safe[0][1] : 0
    return st.sel === i ? ['go'] : ['pick', i]
  },
  inventory(st) {
    const l = st.lines[st.cur]
    return l ? ['call', l.options.indexOf(l.count)] : null
  },
  petitions(st) {
    const p = st.items[st.cur]
    return p ? ['file', p.pile] : null
  },
}
