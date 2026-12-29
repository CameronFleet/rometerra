// M2 set-piece mini-games (Ink and Wax 1.4–1.8). Pure state machines in the
// slice-games.js pattern: no DOM, no clock and no Math.random unless injected,
// so tests can play them frame by frame. Drawing and input live in
// ink2-games-ui.js, which reuses minigames-ui.js's play() panel. Repeatable
// jobs built from these games (and M1's copy game) are in ink2-jobs.js.
//
// create(id, { level, random, data }) -> state; tick(state, dt); input(state, cmd, ...args)
// result(state) -> { id, won, quality 0–1, xp, skill, reason, why, seconds, taps, flags }.
// state.status is 'play', 'won' or 'lost'. Untimed games have time = limit = Infinity.
//
// Every word comes from W2's quests/text-ink2.js: `defaults[id]` is built from it by
// the adapters below, and `data` (merged over the defaults one level deep) can
// replace any of it. Numbers the text does not carry (positions, odds, timings)
// live here.
//
// The M1 reviewer's rules hold for all seven: no clock runs while there is text to
// read (clocks start on the first move), tap targets are big, no game needs more
// than ~30 taps from a careful player, the help says what the best play is, and a
// loss names the real reason.
import { easeOf, bandOf } from './slice-games.js'
import { text as T, cast } from '../../quests/text-ink2.js'

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export function shuffle(arr, rand) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
export { easeOf, bandOf }

// Dialogue from the text ([speaker, line]) as { who, line }; the narrator has no name.
export const say = (lines) => (lines || []).map(([k, line]) => ({ who: k === 'narrator' ? '' : cast[k]?.name || k, line }))
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1)

// ---------------------------------------------------------------- data from the text
const R = T.formiae.road
// Where each road event happens, as a fraction of the road, and its talk odds at Oratory 1.
const ROAD = { patrol: { at: 0.4, odds: 0.55 }, scout: { at: 0.56, odds: 0.45 }, toll: { at: 0.74, odds: 0.65 } }
const C = T.formiae.cipher
const N = T.bearers.negotiation
const A = T.auction
// Short names for the auction ring (the columns are narrow on a phone), and what honest bidders want.
const BID = { green: 'Green', phileros: 'Phileros', widow: 'Widow', gaius: 'Gaius', murrius: 'Murrius', cook: 'Cook' }
const WANTS = { gaius: ['lamp', 'bed', 'carriage', 'silver'], murrius: ['flats'], cook: ['wine'] }
const nice = (v) => {
  const p = 10 ** Math.floor(Math.log10(Math.max(1, v))),
    m = v / p
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p
}
const D = T.doors
// The vault plan (VW x 1, doors at the top) and how long each place takes to hide a thick book in.
const SPOT = {
  decrees: { x: 0.25, y: 0.86, hide: 1.5 },
  oil: { x: 0.12, y: 0.26, hide: 2.5 },
  sacks: { x: 1.14, y: 0.72, hide: 2 },
  dust: { x: 0.56, y: 0.26, hide: 2 },
  plate: { x: 1.22, y: 0.26, hide: 2 },
  tunic: { x: 0.7, y: 0.56, hide: 0.5 },
}
// The ledger's figure where it differs from the room (M1's count, the third bay).
const LEDGER = { gold3: 48, sacks3: 25 }
const UNITS = {
  bar: ['crates of 1,000', 'stacks of 100', 'rows of 10', 'bars'],
  sack: ['carts of 1,000', 'piles of 100', 'rows of 10', 'sacks'],
}
const L8 = T.lepidus

export const defaults = {
  road: {
    xp: 90,
    purse: 4, // denarii for the road (Numerius pays two up front)
    stamina: 2, // hard runs the horse has in it (a ration on the road adds one)
    help: T.formiae.steps.roadHelp,
    stages: R.stages.map((s) => ({ id: s.id, name: s.name, line: s.line })),
    events: R.events.map((e, i) => ({
      id: e.id,
      name: e.where,
      at: ROAD[e.id]?.at ?? (i + 1) / (R.events.length + 1),
      intro: say(e.intro),
      talk: { label: e.talk.label, odds: ROAD[e.id]?.odds ?? 0.5, win: say(e.talk.win), lose: say(e.talk.lose) },
      bribe: { label: e.bribe.label, price: e.bribe.cost ?? 1, win: say(e.bribe.win) },
      outrun: { label: e.outrun.label, win: say(e.outrun.win), lose: say(e.outrun.lose) },
      after: e.outcome?.lose || '',
    })),
  },
  greek: {
    xp: 90,
    latin: C.latin,
    greek: C.greek,
    shift: C.shift,
    plain: C.plain, // the Latin; the game writes it in Greek letters
    english: C.english,
    hints: C.hints,
    known: [], // words the reader knows, to try on the cipher: [{ word, clue }]
    help: T.formiae.steps.cipherHelp,
    wrong: say(T.formiae.steps.cipherWrong),
  },
  bearers: {
    xp: 100,
    rounds: 4,
    mood: 60,
    help: T.bearers.steps.negotiateHelp,
    terms: N.issues.map((i) => ({ id: i.id, label: i.label, options: i.offers.map((o) => o.text), ids: i.offers.map((o) => o.id) })),
    parties: Object.entries(N.parties).map(([id, p]) => ({
      id,
      name: p.label,
      speaker: cast[p.speaker]?.name || p.speaker,
      demands: p.demands,
      // Which offers this party accepts, per issue (indices into the issue's offers).
      want: Object.fromEntries(N.issues.map((i) => [i.id, i.offers.flatMap((o, k) => (o.accepts[id] ? [k] : []))])),
      lines: { refuse: N.refuse[id], walk: capital(p.label) + ' will not hear another word.' },
    })),
  },
  auction: {
    xp: 110,
    purse: 0, // sesterces Lucius may bid with (0: he only watches)
    need: 2, // noted tells before the clerk will listen
    crier: cast.praeco?.name || 'The crier',
    help: A.steps.spotHelp,
    wrong: say(A.steps.spotWrong),
    patter: A.patter,
    lots: A.lots.map((l) => ({ id: l.id, name: l.name, text: l.line, start: l.open, value: l.price, reserve: l.price, step: nice((l.price - l.open) / 6) })),
    bidders: A.bidders.map((b) => ({ id: b.id, name: BID[b.id] || cast[b.speaker]?.name || b.id, shill: !!b.shill, look: b.look, tells: b.tells, bark: b.bark, wants: WANTS[b.id] })),
  },
  hide: {
    xp: 100,
    seconds: 8, // from the first step to the doors giving way
    start: { x: 0.7, y: 0.56 },
    door: { x: 0.7, y: 0.04 },
    help: D.steps.hideHelp,
    places: D.hiding.map((h) => ({ id: h.id, name: h.name, text: h.text, safe: h.safe, why: h.why, ...(SPOT[h.id] || { x: 0.7, y: 0.5, hide: 2 }) })),
    // The search: every place that is not safe, in the text's order.
    orders: [{ call: D.steps.hideHelp, search: D.hiding.filter((h) => !h.safe).map((h) => h.id) }],
  },
  inventory: {
    xp: 120,
    help: D.steps.countHelp,
    wrong: say(D.steps.countWrong),
    barks: D.count.barks,
    tallyLine: D.count.tally,
    lines: D.count.lines.map((l) => ({
      id: l.id,
      label: l.bay + ': ' + l.item,
      count: l.count,
      units: UNITS[l.unit] || UNITS.bar,
      of: l.id.replace(/\d+$/, '').replace('sacks', 'sesterces'),
      per: l.unit === 'sack' ? D.count.sackValue : 1,
      call: l.call,
      ledger: LEDGER[l.id],
    })),
    // Pliny, Natural History 33.56.
    totals: [
      { key: 'gold', label: 'Gold bars', total: D.count.totals.gold },
      { key: 'silver', label: 'Silver bars', total: D.count.totals.silver },
      { key: 'sesterces', label: 'Sesterces', total: D.count.totals.sesterces },
    ],
    spot: { name: 'the old decrees', x: 0.9, y: 0.88 }, // where phase 1 hid the ledger (the quest passes it)
  },
  petitions: {
    xp: 100,
    rule: L8.steps.sortHelp,
    wrong: say(L8.steps.sortWrong),
    piles: [
      { id: 'urgent', label: 'Urgent' },
      { id: 'false', label: 'False' },
      { id: 'bribe', label: 'Bribe' },
      { id: 'routine', label: 'Routine' },
    ],
    // The clerk's plea counts in any pile; flags.clerk says where it went (the close depends on it).
    items: L8.petitions.map((p) => ({ id: p.id, from: p.from, text: p.text, pile: p.pile, why: p.why, ...(p.plea ? { clerk: true, accept: ['urgent', 'false', 'bribe', 'routine'] } : {}) })),
  },
}

// ---------------------------------------------------------------- road (1.4)
// An expedition card down the Appian Way: the token rides between stages; each
// road event is a choice card (talk with Oratory odds shown, bribe for denarii,
// or outrun with Athletics odds shown, which spends one of the horse's hard runs).
// No timing anywhere (Cameron's playtest rule): every choice is a tap and a roll.
// A failed talk or a lost race costs a day and closes that way out. Nothing
// left to try (no talk, too poor, horse spent) and the packet is seized.
const road = {
  skill: 'Oratory',
  init(st, d) {
    st.stages = d.stages || []
    st.events = d.events.map((e) => ({ ...e, talked: false, ran: false, price: e.bribe?.price ?? 1 }))
    st.need = st.events.length
    st.purse = d.purse ?? 4
    st.purse0 = st.purse
    st.stamina = d.stamina ?? 2
    st.days = 0
    st.spent = 0
    st.pos = 0
    st.speed = 0.14
    st.ev = -1 // the event on the card
    st.phase = 'ride' // 'ride' | 'event' | 'after'
    st.choices = []
    st.outcome = null
    // Athletics (data.athletics, else the same level) sets the odds of a clean run.
    st.athEase = easeOf(d.athletics ?? st.level)
  },
  odds: (st, e) => clamp(e.talk.odds + 0.3 * st.ease, 0.05, 0.95),
  runOdds: (st, e) => clamp((e.outrun.odds ?? 0.75) + 0.2 * st.athEase, 0.05, 0.95),
  open(st, e = st.events[st.ev]) {
    if (!e) return { talk: false, bribe: false, outrun: false }
    return { talk: !e.talked && !!e.talk, bribe: st.purse >= e.price, outrun: !e.ran && st.stamina > 0 }
  },
  // The stage Lucius last passed (its line is shown while riding).
  stage(st) {
    const n = st.stages.length
    return n ? st.stages[Math.min(n - 1, Math.floor(st.pos * (n - 1) + 1e-9))] : null
  },
  tick(st, dt) {
    if (st.phase !== 'ride') return
    const next = st.events.findIndex((e, i) => i > st.ev)
    const stop = next >= 0 ? st.events[next].at : 1
    st.pos = Math.min(stop, st.pos + st.speed * dt)
    if (st.pos >= stop) this.arrive(st, next)
  },
  arrive(st, next) {
    if (next < 0) {
      st.pos = 1
      st.status = 'won'
      st.last = 'arrived'
      return
    }
    st.ev = next
    st.phase = 'event'
    st.last = 'event'
  },
  input(st, cmd) {
    const e = st.events[st.ev]
    if (st.phase === 'ride') {
      // A tap skips the riding to the next stop: no waiting about.
      if (cmd === 'ride') {
        const next = st.events.findIndex((k, i) => i > st.ev)
        st.pos = next >= 0 ? st.events[next].at : 1
        this.arrive(st, next)
      }
      return
    }
    if (st.phase === 'after') {
      if (cmd !== 'next') return
      if (st.outcome.pass) {
        st.phase = 'ride'
        st.last = 'ride'
      } else {
        st.phase = 'event'
        const o = this.open(st)
        if (!o.talk && !o.bribe && !o.outrun) {
          st.status = 'lost'
          st.reason = 'seized'
        }
      }
      return
    }
    // phase 'event': the choice card.
    const o = this.open(st, e)
    if (cmd === 'talk' && o.talk) {
      e.talked = true
      if (st.rand() < this.odds(st, e)) this.pass(st, e, 'talk', e.talk.win)
      else {
        e.price = Math.max(e.price + 1, Math.round(e.price * 1.5))
        this.fail(st, e, 'talk', e.talk.lose)
      }
    } else if (cmd === 'bribe' && o.bribe) {
      st.purse -= e.price
      st.spent += e.price
      this.pass(st, e, 'bribe', e.bribe.win)
    } else if (cmd === 'outrun' && o.outrun) {
      st.stamina--
      e.ran = true
      if (st.rand() < this.runOdds(st, e)) this.pass(st, e, 'outrun', e.outrun.win)
      else {
        e.talked = true // they are angry now: no talking your way out
        this.fail(st, e, 'outrun', e.outrun.lose)
      }
    } else if (cmd in { talk: 1, bribe: 1, outrun: 1 }) st.last = 'closed'
  },
  pass(st, e, choice, lines) {
    st.choices.push({ event: e.id, choice, ok: true })
    st.score++
    st.outcome = { lines, pass: true, choice }
    st.phase = 'after'
    st.last = 'pass'
  },
  fail(st, e, choice, lines) {
    st.choices.push({ event: e.id, choice, ok: false })
    st.days++
    st.outcome = { lines, pass: false, choice, after: e.after }
    st.phase = 'after'
    st.last = 'held'
  },
  quality: (st) => clamp(1 - 0.15 * st.days - (0.3 * st.spent) / Math.max(1, st.purse0), 0, 1),
  flags: (st) => ({ choices: st.choices, spent: st.spent, days: st.days, purse: st.purse, stamina: st.stamina }),
}

// ---------------------------------------------------------------- greek (1.4)
// The letter is Latin written in Greek letters, each moved the same number of
// places along. Build the key: slide the whole key one place at a time (Eros:
// "go back three"), try words you know on cipher words of the same shape, or set
// single letters. The key table runs in Greek order, so the Latin alphabet shows
// through it. Read it: any wrong letter costs a slip and is wiped.
export const encode = (plain, shift, latin, greek) =>
  [...plain].map((c) => (c === ' ' ? ' ' : greek[(latin.indexOf(c) + shift) % greek.length])).join('')
// Two words have the same shape when they are the same length and repeat letters in the same places.
export const shapeOf = (w) => [...w].map((c) => w.indexOf(c)).join(',')
const greek = {
  skill: 'Scribing',
  init(st, d) {
    st.latin = d.latin
    st.greek = d.greek
    const clean = (s) =>
      s
        .toUpperCase()
        .replace(/J/g, 'I')
        .replace(/U/g, 'V')
        .replace(/W/g, 'VV')
        .split('')
        .filter((c) => c === ' ' || st.latin.includes(c))
        .join('')
        .replace(/\s+/g, ' ')
        .trim()
    st.shift = d.shift ?? 3
    st.lines = d.plain.map(clean)
    st.words = []
    st.lines.forEach((l, line) => l.split(' ').forEach((plain) => st.words.push({ plain, cipher: encode(plain, st.shift, st.latin, st.greek), line })))
    st.cipherLines = st.lines.map((l) => encode(l, st.shift, st.latin, st.greek))
    // The true key: Greek letter -> Latin letter.
    st.truth = {}
    for (const w of st.words) [...w.cipher].forEach((g, k) => (st.truth[g] = w.plain[k]))
    st.symbols = Object.keys(st.truth).sort((a, b) => st.greek.indexOf(a) - st.greek.indexOf(b))
    st.known = (d.known || []).map((k) => ({ ...k, word: clean(k.word), used: false }))
    st.key = {}
    st.slide = 0
    st.view = 'msg' // 'msg' (the letter) | 'key' (the key table)
    st.sel = ''
    st.crib = -1
    st.need = st.symbols.length
    st.maxMisses = 3
    st.hints = Math.min(4, 1 + bandOf(st.level) + (d.freeHints || 0))
    st.used = 0
    st.reply = ''
    st.wrong = 0
  },
  tick() {},
  set(st, g, L) {
    for (const k of Object.keys(st.key)) if (st.key[k] === L && k !== g) delete st.key[k]
    st.key[g] = L
  },
  input(st, cmd, a) {
    const n = st.greek.length
    if (cmd === 'view') {
      st.view = st.view === 'key' ? 'msg' : 'key'
      st.sel = ''
      st.last = 'view'
    } else if (cmd === 'slide') {
      // Move the whole key one place: each Greek letter reads as the Latin letter `slide` places back.
      st.slide = (((st.slide + (a < 0 ? 1 : -1)) % n) + n) % n
      st.key = {}
      for (const g of st.greek) {
        const j = (st.greek.indexOf(g) - st.slide + n) % n
        if (j < st.latin.length) st.key[g] = st.latin[j]
      }
      st.sel = ''
      st.crib = -1
      st.last = 'slide'
    } else if (cmd === 'symbol') {
      if (!st.greek.includes(a)) return
      st.sel = st.sel === a ? '' : a
      st.crib = -1
      st.last = 'symbol'
    } else if (cmd === 'letter') {
      if (!st.sel || !st.latin.includes(a)) return
      this.set(st, st.sel, a)
      st.sel = ''
      st.last = 'set'
    } else if (cmd === 'clear') {
      if (st.sel) delete st.key[st.sel]
      st.sel = ''
      st.last = 'cleared'
    } else if (cmd === 'crib') {
      if (!st.known[a]) return
      st.crib = st.crib === a ? -1 : a
      st.sel = ''
      st.last = 'crib'
    } else if (cmd === 'word') {
      const w = st.words[a]
      if (!w) return
      if (st.crib < 0) {
        // No word chosen to try: pick the word's first blank letter to fill.
        st.sel = [...w.cipher].find((g) => !st.key[g]) || w.cipher[0]
        st.last = 'symbol'
        return
      }
      const k = st.known[st.crib]
      if (k.word.length !== w.cipher.length || shapeOf(k.word) !== shapeOf(w.cipher)) {
        st.last = 'nofit'
        st.reply = k.word + ' has ' + k.word.length + ' letters' + (k.word.length === w.cipher.length ? ', but its repeats fall in other places' : '') + '. That word has ' + w.cipher.length + '.'
        return
      }
      ;[...w.cipher].forEach((g, i) => this.set(st, g, k.word[i]))
      k.used = true
      st.crib = -1
      st.last = 'fit'
      st.reply = ''
    } else if (cmd === 'hint') {
      if (st.hints <= 0) return
      // The most used letter that is blank or wrong, and the next line of advice.
      const freq = {}
      for (const w of st.words) for (const g of w.cipher) freq[g] = (freq[g] || 0) + 1
      const g = st.symbols.filter((g) => st.key[g] !== st.truth[g]).sort((a, b) => freq[b] - freq[a])[0]
      if (!g) return
      st.hints--
      st.used++
      this.set(st, g, st.truth[g])
      st.sel = ''
      st.last = 'hint'
      const tips = st.data.hints || []
      st.reply = (tips[st.used - 1] ? tips[st.used - 1] + ' ' : '') + g + ' is ' + st.truth[g] + '.'
    } else if (cmd === 'check') {
      const blank = st.symbols.filter((g) => !st.key[g]).length
      if (blank) {
        st.last = 'gaps'
        st.reply = blank + (blank === 1 ? ' letter is' : ' letters are') + ' still blank'
        return
      }
      const wrong = st.symbols.filter((g) => st.key[g] !== st.truth[g])
      if (!wrong.length) {
        st.score = st.need
        st.status = 'won'
        st.last = 'read'
        return
      }
      st.misses++
      st.wrong += wrong.length
      for (const g of wrong) delete st.key[g]
      st.last = 'wrong'
      const w = st.data.wrong?.[0]
      st.reply = (w ? (w.who ? w.who + ': ' : '') + w.line + ' ' : '') + wrong.length + (wrong.length === 1 ? ' letter was' : ' letters were') + ' wrong, and are wiped'
    }
    st.score = st.symbols.filter((g) => st.key[g] === st.truth[g]).length
  },
  quality: (st) => clamp(1 - 0.25 * st.misses - 0.08 * st.used, 0, 1),
  flags: (st) => ({ hints: st.used, wrong: st.wrong, plain: st.lines.join(' / '), english: (st.data.english || []).join(' ') }),
}

// ---------------------------------------------------------------- bearers (1.5)
// Three parties, several issues, an offer on each. Propose; each party refuses
// the offers it will not take (and says so, in character), and its mood rises
// or falls. Tap a party to hear what it wants. All three accept: done. Mood at
// zero: that party walks. Rounds run out: the litters stay in the street.
// `want` per party per issue is a list of accepted offer indices; with
// data.ranged it is a range [lo, hi] over ordered offers instead (the party says
// which way to move, and Oratory widens the range). Oratory also buys a round
// at 10 and at 20.
const bearers = {
  skill: 'Oratory',
  init(st, d) {
    st.terms = d.terms
    st.pick = Object.fromEntries(d.terms.map((t) => [t.id, t.start ?? 0]))
    const widen = Math.min(d.terms.length, bandOf(st.level))
    st.parties = d.parties.map((p) => {
      const acc = {},
        ranged = {}
      d.terms.forEach((t, k) => {
        const w = p.want?.[t.id]
        const all = t.options.map((_, j) => j)
        if (d.ranged && w) {
          const s = k < widen ? 1 : 0,
            lo = Math.max(0, w[0] - s),
            hi = Math.min(t.options.length - 1, w[1] + s)
          acc[t.id] = all.filter((j) => j >= lo && j <= hi)
          ranged[t.id] = true
        } else acc[t.id] = w ? [...w] : all
      })
      return { ...p, acc, ranged, mood: d.mood ?? 60, says: '', asks: [], ok: false }
    })
    st.rounds = (d.rounds ?? 4) + (st.level >= 10 ? 1 : 0) + (st.level >= 20 ? 1 : 0)
    st.round = 0
    st.need = st.parties.length
    st.history = []
    st.heard = -1
    st.heardAll = st.parties.map(() => false)
  },
  tick() {},
  // A party's objections to a set of terms: [{ term, dir: 1 | -1 | 0, by }].
  asks(p, terms, pick) {
    return terms.flatMap((t) => {
      const ok = p.acc[t.id],
        v = pick[t.id]
      if (ok.includes(v)) return []
      if (!p.ranged[t.id]) return [{ term: t.id, dir: 0, by: 1 }]
      const lo = Math.min(...ok),
        hi = Math.max(...ok)
      return [{ term: t.id, dir: v < lo ? 1 : -1, by: v < lo ? lo - v : v - hi }]
    })
  },
  input(st, cmd, a, b) {
    if (cmd === 'set' || cmd === 'cycle') {
      const t = st.terms.find((t) => t.id === a)
      if (!t) return
      const v = cmd === 'cycle' ? (st.pick[a] + 1) % t.options.length : b
      if (!(v >= 0 && v < t.options.length)) return
      st.pick[a] = v
      st.last = 'set'
      return
    }
    if (cmd === 'hear') {
      // a party's index to hear it, -1 to close
      if (a !== -1 && !st.parties[a]) return
      st.heard = a
      if (a >= 0) st.heardAll[a] = true
      st.last = 'hear'
      return
    }
    if (cmd !== 'propose') return
    st.round++
    for (const p of st.parties) {
      p.asks = this.asks(p, st.terms, st.pick)
      const off = p.asks.reduce((s, k) => s + k.by, 0)
      p.ok = !p.asks.length
      p.mood = clamp(p.mood + (p.ok ? 10 : 3 * (st.terms.length - p.asks.length) - 9 * off), 0, 100)
      p.says = p.mood <= 0 ? p.lines.walk : p.ok ? 'Agreed.' : p.lines.refuse || 'No.'
    }
    st.history.push({ ...st.pick })
    st.score = st.parties.filter((p) => p.ok).length
    const walked = st.parties.find((p) => p.mood <= 0)
    if (st.score === st.need) {
      st.status = 'won'
      st.last = 'deal'
    } else if (walked) {
      st.status = 'lost'
      st.reason = 'walk'
      st.walked = walked.id
      st.last = 'walk'
    } else if (st.round >= st.rounds) {
      st.status = 'lost'
      st.reason = 'rounds'
      st.last = 'rounds'
    } else st.last = 'counter'
  },
  quality: (st) => clamp(1.15 - 0.15 * st.round + (st.parties.reduce((s, p) => s + p.mood, 0) / st.parties.length - 60) / 200, 0, 1),
  flags: (st) => ({
    terms: Object.fromEntries(st.terms.map((t) => [t.id, t.ids ? t.ids[st.pick[t.id]] : st.pick[t.id]])),
    rounds: st.round,
    moods: Object.fromEntries(st.parties.map((p) => [p.id, p.mood])),
    walked: st.walked || '',
  }),
}

// ---------------------------------------------------------------- auction (1.6)
// The goods of an absent debtor, lot by lot, under the spear. The crier's eyes
// move round the ring. An honest bidder raises a hand and the crier turns to
// him; a shill bids only when the crier looks at him first, watches the crier
// instead of the lot, and never goes past the crier's figure. Tap a bidder when
// you have seen a shill's tell (until he bids again) to note it; with enough noted, the magistrate's clerk
// hears an accusation. Name every shill to stop the sale (a win). With a purse,
// a target lot bought for a fair price (one bid past where the shills stop) also
// wins. Streetwise widens the moment to note a tell and, higher up, marks it.
export const YOU = -2
const auction = {
  skill: 'Streetwise',
  init(st, d) {
    st.purse = d.purse ?? 0
    st.purse0 = st.purse
    st.lots = d.lots.map((l) => ({ ...l, step: l.step || d.step || 5, sold: false, to: null, price: 0 }))
    st.bidders = d.bidders.map((b, i) => ({ ...b, i, shill: !!b.shill, ev: 0, noted: false, exposed: false, tellT: 0, bidT: 0, arm: 0, max: 0 }))
    st.shills = st.bidders.filter((b) => b.shill).length
    st.needEv = d.need ?? 2
    st.window = 2 + 1 * st.ease // seconds the tell is marked on screen (noting it has no time limit)
    st.reveal = bandOf(st.level) // 2+: shills' eyes labelled; 3+: the tell is marked
    st.going = 3
    st.lot = 0
    st.phase = 'lot' // 'lot' (the card, untimed) | 'bid'
    st.need = st.shills
    st.maxMisses = 2
    st.sel = -1
    st.bought = []
    st.spent = 0
    st.target = st.lots.findIndex((l) => l.target)
    st.gotTarget = false
    st.log = ''
    st.reply = ''
    st.price = 0
    st.step = st.lots[0]?.step || 5
    st.high = -1
    st.quiet = 0
    st.gaze = -1
  },
  cap: (st, b, l) => l.reserve ?? l.value,
  open(st) {
    const l = st.lots[st.lot]
    st.phase = 'bid'
    st.step = l.step
    st.price = l.start ?? l.step
    st.high = -1
    st.quiet = 0
    st.gaze = -1
    st.gazeT = 0.6
    for (const b of st.bidders) {
      b.bidT = 0
      b.arm = 0
      b.tellT = 0
      b.tell = false
      b.noted = false
      // Honest bidders want what is on their list (or anything, with no list) up to about its worth,
      // and do not see what a target lot is worth.
      const wants = !b.wants || b.wants.includes(l.id)
      b.max = b.shill || !wants ? 0 : Math.floor(((l.target ? 0.3 : 0.5 + 0.6 * st.rand()) * l.value) / l.step) * l.step
    }
    st.last = 'open'
  },
  live: (st) => st.bidders.filter((b) => !b.exposed),
  bid(st, b, look) {
    st.price += st.step
    st.high = b.i
    st.quiet = 0
    b.arm = 0.9
    // A bid made because the crier looked first is a tell, and stays one until this bidder bids again.
    b.tell = look
    b.noted = false
    if (look) b.tellT = st.window
    st.last = 'bid'
    st.log = b.name + ' bids ' + st.price.toLocaleString('en-GB')
    if (!look) {
      // The crier turns to the hand.
      st.gaze = b.i
      st.gazeT = 1.1
    }
  },
  tick(st, dt) {
    for (const b of st.bidders) {
      b.arm = Math.max(0, b.arm - dt)
      b.tellT = Math.max(0, b.tellT - dt)
    }
    if (st.phase !== 'bid') return
    const l = st.lots[st.lot]
    st.quiet += dt
    st.gazeT -= dt
    if (st.gazeT <= 0) {
      // He looks round the ring, lingering on his friends, and fishes for a bid when it goes quiet.
      const can = this.live(st).filter((b) => b.shill && st.high !== b.i && st.price + st.step <= this.cap(st, b, l)),
        live = st.quiet > 0.9 && can.length ? can : this.live(st),
        weights = live.map((b) => (b.shill ? 1.6 : 1)),
        sum = weights.reduce((a, b) => a + b, 0)
      let r = st.rand() * sum,
        k = 0
      while (k < live.length - 1 && (r -= weights[k]) > 0) k++
      const b = live[k]
      st.gaze = b ? b.i : -1
      st.gazeT = (st.quiet > 0.9 ? 0.9 : 1.3) + 0.9 * st.rand()
      if (b?.shill && st.high !== b.i && st.price + st.step <= this.cap(st, b, l)) b.bidT = 0.45
    }
    for (const b of this.live(st)) {
      if (b.bidT > 0 && (b.bidT -= dt) <= 0) {
        if (st.gaze === b.i && st.high !== b.i && st.price + st.step <= this.cap(st, b, l)) this.bid(st, b, true)
      } else if (!b.shill && st.high !== b.i && st.price + st.step <= b.max && st.gaze !== b.i && st.rand() < 0.45 * dt) this.bid(st, b, false)
    }
    if (st.quiet >= st.going) this.sell(st)
  },
  sell(st) {
    const l = st.lots[st.lot]
    l.sold = true
    l.price = st.price
    l.to = st.high
    if (st.high === YOU) {
      st.purse -= st.price
      st.spent += st.price
      st.bought.push(l.id || l.name)
      if (l.target && st.price <= (l.fair ?? l.value)) st.gotTarget = true
    }
    const p = l.price.toLocaleString('en-GB')
    st.log = l.to === YOU ? 'Sold to you for ' + p : l.to >= 0 ? 'Sold to ' + st.bidders[l.to].name + ' for ' + p : 'No sale'
    st.last = 'sold'
    st.lot++
    st.phase = 'lot'
    this.check(st)
    if (st.status === 'play' && st.lot >= st.lots.length) {
      st.status = 'lost'
      st.reason = 'lots'
    }
  },
  check(st) {
    st.score = st.bidders.filter((b) => b.exposed).length
    if (st.score >= st.shills || st.gotTarget) {
      st.status = 'won'
      st.last = st.gotTarget ? 'target' : 'halted'
    }
  },
  input(st, cmd, a) {
    if (cmd === 'open') {
      if (st.phase === 'lot' && st.lot < st.lots.length) this.open(st)
      return
    }
    if (cmd === 'note') {
      const b = st.bidders[a]
      if (!b || b.exposed) return
      st.sel = a
      if (b.tell && !b.noted) {
        b.noted = true
        b.ev++
        st.last = 'noted'
        st.reply = b.shill && b.tells?.length ? b.tells[(b.ev - 1) % b.tells.length] : ''
      } else if (b.tell) st.last = 'already'
      else {
        st.last = !b.shill && b.arm > 0 ? 'honest' : 'nothing'
        st.reply = b.look || ''
      }
      return
    }
    if (cmd === 'accuse') {
      const b = st.bidders[a ?? st.sel]
      if (!b || b.exposed) return
      if (b.ev < st.needEv) return (st.last = 'grounds')
      if (b.shill) {
        b.exposed = true
        st.last = 'exposed'
        if (st.high === b.i) st.high = -1 // his bid is struck out
        this.check(st)
      } else {
        st.misses++
        b.ev = 0
        st.last = 'wrongful'
      }
      return
    }
    if (st.phase !== 'bid') return
    if (cmd === 'bid') {
      if (st.high === YOU) return (st.last = 'yours')
      if (st.price + st.step > st.purse) return (st.last = 'poor')
      st.price += st.step
      st.high = YOU
      st.quiet = 0
      st.last = 'youbid'
      st.log = 'You bid ' + st.price.toLocaleString('en-GB')
    } else if (cmd === 'pass') {
      // Let it go: the lot runs to its end without you.
      for (let k = 0; k < 2000 && st.phase === 'bid' && st.status === 'play'; k++) this.tick(st, 0.05)
    }
  },
  quality: (st) => clamp(0.75 + (0.25 * st.score) / Math.max(1, st.shills) + 0.15 * st.gotTarget - (0.2 * st.spent) / Math.max(1, st.purse0) - 0.15 * st.misses - 0.02 * st.lot, 0, 1),
  flags: (st) => ({
    exposed: st.bidders.filter((b) => b.exposed).map((b) => b.id || b.name),
    bought: st.bought,
    target: st.gotTarget,
    spent: st.spent,
    lots: st.lot,
  }),
}

// ---------------------------------------------------------------- hide (1.7, phase 1)
// The vault, top-down. Read the hiding places (tap one to read it), then send
// Lucius to one: he runs there and hides the ledger (some places take longer).
// The doors give way `seconds` after the first step. Then the soldiers search
// the places they search, in order. Hidden somewhere they search: found.
// Reading is untimed.
export const VW = 1.4 // the vault map is VW wide by 1 deep; the doors are at the top
const hide = {
  skill: 'Streetwise',
  init(st, d) {
    st.places = d.places.map((p) => ({ ...p }))
    st.order = d.orders[Math.floor(st.rand() * d.orders.length)]
    st.search = st.order.search.filter((id) => st.places.some((p) => p.id === id))
    st.lucius = { ...d.start }
    st.door = { ...d.door }
    st.speed = 0.3 + 0.06 * st.ease
    st.clock = (d.seconds ?? 8) + 3 * st.ease
    st.reveal = bandOf(st.level) >= 3 // a sharp eye marks the places they will search
    st.goal = -1
    st.sel = -1
    st.hiding = 0
    st.hidden = -1
    st.phase = 'listen' // 'listen' | 'move' | 'search'
    st.checked = []
    st.searchT = 0
    st.need = 1
    st.foundPlays = !!d.foundPlays // M2 (W7): in 1.7 a found ledger ends the game played (W6's 'found' branch)
  },
  // Seconds to run to place i and hide there, from where Lucius stands.
  eta(st, i) {
    const p = st.places[i]
    return dist(st.lucius, p) / st.speed + p.hide
  },
  tick(st, dt) {
    if (st.phase === 'move' && st.goal >= 0) {
      const p = st.places[st.goal],
        L = st.lucius,
        d = dist(L, p),
        v = st.speed * dt
      if (d > v) {
        L.x += ((p.x - L.x) / d) * v
        L.y += ((p.y - L.y) / d) * v
        st.hiding = 0
      } else {
        L.x = p.x
        L.y = p.y
        st.hiding += dt
        st.last = 'hiding'
        if (st.hiding >= p.hide) {
          st.hidden = st.goal
          st.left = st.time
          st.phase = 'search'
          st.time = st.limit = Infinity // the doors break, but the ledger is hidden
          st.searchT = 1.6
          st.last = 'hidden'
        }
      }
    } else if (st.phase === 'search') {
      st.searchT -= dt
      if (st.searchT > 0) return
      const id = st.search[st.checked.length]
      if (id == null) {
        st.status = 'won'
        st.score = 1
        st.last = 'safe'
        return
      }
      st.checked.push(id)
      st.last = 'searched'
      st.searchT = 1.4
      if (st.places[st.hidden].id === id) {
        if (st.foundPlays) Object.assign(st, { status: 'won', score: 0.5, last: 'found' })
        else {
          st.status = 'lost'
          st.reason = 'found'
        }
      }
    }
  },
  input(st, cmd, a) {
    if (st.phase === 'search') return
    if (cmd === 'pick') {
      if (!st.places[a]) return
      st.sel = a
      st.last = 'pick'
      return
    }
    if (cmd !== 'go') return
    const i = a ?? st.sel
    if (!st.places[i]) return
    if (st.phase === 'listen') st.time = st.limit = st.clock // the clock starts with the first step
    st.phase = 'move'
    if (st.goal !== i) st.hiding = 0
    st.goal = i
    st.sel = i
    st.last = 'run'
  },
  quality: (st) => clamp(0.5 + (0.5 * (st.left ?? 0)) / st.clock, 0, 1),
  flags: (st) => ({ place: st.places[st.hidden]?.id || '', name: st.places[st.hidden]?.name || '', searched: st.checked }),
}

// ---------------------------------------------------------------- inventory (1.7, phase 2)
// Call out the counts for the centurion. Each line is a pile laid out by place
// value (crates of a thousand, stacks of a hundred, rows of ten, single bars),
// each group in fives: count the groups and call the right figure of the three
// the clerks are muttering (one is the ledger's, which is wrong where the room is
// short). His scribe's tally must come to Pliny's totals. Meanwhile a soldier
// walks his beat past the hidden ledger: while he is near it, nerves rise. A
// right call steadies them; a wrong one, or glancing at the ledger, shakes them.
// Nerves at the top: you look, he looks, it is over.
export const groupsOf = (n) => [Math.floor(n / 1000), Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10]
const inventory = {
  skill: 'Scribing',
  init(st, d) {
    st.lines = d.lines.map((l) => ({ ...l, called: null, options: this.options(st, l), gone: [] }))
    st.cur = 0
    st.nerves = 0
    st.rate = 0.045 - 0.02 * st.ease
    st.spot = { ...d.spot }
    st.beat = 0 // the soldier's walk, 0..1 round the vault
    st.period = 9
    st.near = false
    st.need = st.lines.length
    st.maxMisses = 3
    st.hints = Math.min(4, 1 + bandOf(st.level) + (d.freeHints || 0))
    st.used = 0
    st.looks = 0
    st.reply = ''
    st.bark = ''
    st.barkT = 6
    st.barkN = 0
  },
  // Three figures: the true count, the ledger's (or a group miscounted by one), and another slip.
  options(st, l) {
    const g = groupsOf(l.count),
      val = (g) => g[0] * 1000 + g[1] * 100 + g[2] * 10 + g[3]
    const out = [l.count]
    const add = (v) => v > 0 && !out.includes(v) && out.push(v)
    if (l.ledger) add(l.ledger)
    const places = [0, 1, 2, 3].filter((k) => g[k] > 0)
    for (let tries = 0; out.length < 3 && tries < 12; tries++) {
      const k = places[Math.floor(st.rand() * places.length)] ?? 3,
        h = [...g]
      h[k] += st.rand() < 0.5 && h[k] > 0 ? -1 : 1
      add(val(h))
    }
    if (out.length < 3) add(val([g[1], g[0], g[2], g[3]])) // crates read as stacks
    while (out.length < 3) add(l.count + out.length * 10)
    return shuffle(out, st.rand)
  },
  soldier(st) {
    const a = st.beat * Math.PI * 2
    return { x: 0.5 + 0.42 * Math.cos(a), y: 0.55 + 0.38 * Math.sin(a) }
  },
  tick(st, dt) {
    st.beat = (st.beat + dt / st.period) % 1
    st.near = dist(this.soldier(st), st.spot) < 0.3
    if (st.near) st.nerves += st.rate * dt
    if ((st.barkT -= dt) <= 0 && st.data.barks?.length) {
      st.bark = st.data.barks[st.barkN++ % st.data.barks.length]
      st.barkT = 10
    }
    if (st.nerves >= 1) {
      st.nerves = 1
      st.status = 'lost'
      st.reason = 'nerves'
    }
  },
  input(st, cmd, a) {
    const l = st.lines[st.cur]
    if (cmd === 'look') {
      st.looks++
      st.nerves = Math.min(1, st.nerves + 0.35)
      st.last = 'look'
      if (st.nerves >= 1) {
        st.status = 'lost'
        st.reason = 'nerves'
      }
    } else if (cmd === 'hint') {
      const wrong = l.options.filter((v, i) => v !== l.count && !l.gone.includes(i))
      if (st.hints <= 0 || !wrong.length) return
      st.hints--
      st.used++
      l.gone.push(l.options.indexOf(wrong[0]))
      st.last = 'hint'
    } else if (cmd === 'call') {
      const v = l.options[a]
      if (v == null || l.gone.includes(a)) return
      if (v === l.count) {
        l.called = v
        st.score++
        st.nerves = Math.max(0, st.nerves - 0.2)
        st.cur++
        st.last = 'called'
        st.reply = l.call || ''
        if (st.cur >= st.lines.length) {
          st.status = 'won'
          st.last = 'tally'
        }
      } else {
        st.misses++
        st.nerves = Math.min(1, st.nerves + 0.15)
        l.gone.push(a)
        st.last = 'wrong'
        const w = st.data.wrong?.[0]
        st.reply = w ? (w.who ? w.who + ': ' : '') + w.line : 'Count it again'
      }
    }
  },
  // The scribe's tally so far, by what is counted: [{ key, label, called, total }].
  tally(st) {
    const out = st.data.totals.map((t) => ({ ...t, called: 0 }))
    for (const l of st.lines) {
      const t = out.find((t) => t.key === l.of)
      if (t && l.called != null) t.called += l.called * (l.per || 1)
    }
    return out
  },
  quality: (st) => clamp(1 - 0.2 * st.misses - 0.3 * st.nerves - 0.05 * st.used - 0.1 * st.looks, 0, 1),
  flags: (st) => ({ tally: inventory.tally(st), nerves: Math.round(st.nerves * 100) / 100, looks: st.looks }),
}

// ---------------------------------------------------------------- petitions (1.8)
// Wax petitions from the praetor's basket, one at a time. Read each and put it on
// a pile by the rule. A wrong pile costs a slip; Scribing gives hints. The clerk's
// plea counts in any pile it `accept`s; flags.clerk says where it went.
const petitions = {
  skill: 'Scribing',
  init(st, d) {
    const items = d.items.map((p) => ({ ...p, filed: '' }))
    // Shuffle, but keep the clerk's plea out of the first three.
    shuffle(items, st.rand)
    const c = items.findIndex((p) => p.clerk)
    if (c >= 0 && c < 3 && items.length > 4) {
      const [p] = items.splice(c, 1)
      items.splice(3 + Math.floor(st.rand() * (items.length - 3)), 0, p)
    }
    st.items = items
    st.piles = d.piles
    st.cur = 0
    st.need = items.length
    st.maxMisses = 3 + Math.round(2 * st.ease)
    st.hints = Math.min(4, 1 + bandOf(st.level) + (d.freeHints || 0))
    st.used = 0
    st.reply = ''
    st.clerk = ''
  },
  tick() {},
  ok: (p, pile) => (p.accept ? p.accept.includes(pile) : p.pile === pile),
  input(st, cmd, a) {
    const p = st.items[st.cur]
    if (!p) return
    if (cmd === 'file') {
      if (!st.piles.some((k) => k.id === a)) return
      if (this.ok(p, a)) this.file(st, p, a, 'right')
      else {
        st.misses++
        st.last = 'wrong'
        const w = st.data.wrong?.[0]
        st.reply = 'Not ' + st.piles.find((k) => k.id === a).label.toLowerCase() + '. ' + (w ? (w.who ? w.who + ': ' : '') + w.line : 'Read it again.')
      }
    } else if (cmd === 'hint' && st.hints > 0) {
      st.hints--
      st.used++
      this.file(st, p, p.pile, 'hint')
    }
  },
  file(st, p, pile, last) {
    p.filed = pile
    if (p.clerk) st.clerk = pile
    st.score++
    st.cur++
    st.last = last
    st.reply = p.clerk ? '' : p.why || ''
    if (st.cur >= st.items.length) st.status = 'won'
  },
  quality: (st) => clamp(1 - st.misses / st.maxMisses - 0.08 * st.used, 0, 1),
  flags: (st) => ({ clerk: st.clerk, piles: Object.fromEntries(st.piles.map((k) => [k.id, st.items.filter((p) => p.filed === k.id).length])) }),
}

// ---------------------------------------------------------------- engine
export const games = { road, greek, bearers, auction, hide, inventory, petitions }

const merge = (base, over) => (over ? { ...base, ...over } : { ...base })
export function create(id, { level = 1, random = Math.random, data } = {}) {
  const g = games[id]
  if (!g) throw new Error('No ink2 mini-game ' + id)
  const st = {
    id,
    status: 'play',
    level,
    ease: easeOf(level),
    rand: random,
    data: merge(defaults[id], data),
    t: 0,
    time: Infinity,
    limit: Infinity,
    score: 0,
    need: 1,
    misses: 0,
    maxMisses: Infinity,
    last: '',
    reason: '',
    taps: 0,
  }
  g.init(st, st.data)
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
  st.taps++
  games[st.id].input(st, cmd, ...args)
  finish(st)
  return st
}
function finish(st) {
  if (st.status !== 'play') return
  if (st.misses >= st.maxMisses) {
    st.status = 'lost'
    st.reason = 'misses'
  } else if (st.time <= 0) {
    st.time = 0
    st.status = 'lost'
    st.reason = 'time'
  }
}
// What the quest runner reads when a game ends. xp is a hint scaled by quality.
export function result(st) {
  const g = games[st.id],
    won = st.status === 'won',
    quality = won ? Math.round(g.quality(st) * 100) / 100 : 0,
    base = st.data.xp || 50
  return {
    id: st.id,
    won,
    quality,
    xp: won ? Math.round(base * (0.6 + 0.4 * quality)) : Math.round(base * 0.15),
    skill: g.skill,
    reason: st.reason,
    why: why(st),
    seconds: Math.round(st.t),
    taps: st.taps,
    flags: g.flags ? g.flags(st) : {},
  }
}
// The plain reason for a loss, true to what happened (shown under the canvas).
export function why(st) {
  if (st.status !== 'lost') return ''
  switch (st.id) {
    case 'road':
      return 'Nothing left to try: they will not listen, you cannot pay, and the horse is spent. They take the packet.'
    case 'greek':
      return 'Three wrong readings. Eros takes the copy back.'
    case 'bearers': {
      if (st.reason === 'walk') return st.parties.find((p) => p.id === st.walked)?.lines.walk || 'One side walked off.'
      const off = st.parties.filter((p) => !p.ok).map((p) => p.name)
      return 'Out of rounds. ' + off.join(' and ') + ' will not agree.'
    }
    case 'auction': {
      if (st.reason === 'misses') return 'You accused honest bidders twice. The clerk stops listening.'
      const left = st.shills - st.score
      const t = st.lots[st.target]
      return 'The last lot is sold. ' + left + (left === 1 ? ' shill' : ' shills') + ' never named' + (t ? ', and ' + t.name.replace(/^A /, 'the ') + ' went for ' + t.price.toLocaleString('en-GB') : '') + '.'
    }
    case 'hide': {
      if (st.reason === 'time') return 'The doors gave way before the ledger was hidden.'
      const p = st.places[st.hidden]
      return 'They searched ' + p.name.charAt(0).toLowerCase() + p.name.slice(1) + '. ' + (p.why || st.order.call)
    }
    case 'inventory':
      return st.reason === 'nerves' ? 'Your eyes went to ' + st.spot.name + '. So did the soldier’s.' : 'Three wrong counts. The centurion counts it himself, and watches you.'
    case 'petitions':
      return 'Too many misfiled. Philargyrus sends you back to copying.'
  }
  return ''
}

// Goal, controls and a sourced fact for each game (FACTS.md has the same lines).
// `skill` is the level the runner should pass in. The goal lines say the best play.
export const info = {
  road: {
    skill: 'Oratory',
    goal: 'Get the packet to Formiae. At each stop, talk if the odds are good, pay if you can spare it, run if the horse has it in him',
    touch: 'Tap a choice: each shows its chance or its cost',
    keys: '1 talk, 2 bribe, 3 outrun, Space to ride on',
    fact: 'Cicero left Rome on 18 January 49 BC and spent the next weeks at his villas near Formiae.',
    source: 'Cicero, Letters to Atticus 7.10–7.13.',
  },
  greek: {
    skill: 'Scribing',
    goal: 'Read the letter. Each Greek letter stands for a Latin one moved along: slide the key back until the words are Latin, then read it',
    touch: 'Back and On slide the key. Tap a Greek letter, then a Latin one, to set it alone',
    keys: '← → slide the key, click a Greek letter and type its Latin letter, Enter reads it',
    fact: 'Caesar wrote in a cipher that put the fourth letter of the alphabet for the first, and so on.',
    source: 'Suetonius, Julius 56.6.',
  },
  bearers: {
    skill: 'Oratory',
    goal: 'Find one offer on every point that all three will accept. Tap a party to hear what they want, then propose',
    touch: 'Tap a party to hear them, tap a point to change the offer, then Propose',
    keys: '1–3 hear a party, Q W E R T change a point, Enter to propose',
    fact: 'Rich Romans were carried through the city in litters by teams of enslaved bearers, six or eight to a litter.',
    source: 'Juvenal, Satires 1.64–65; Martial 9.2.11.',
  },
  auction: {
    skill: 'Streetwise',
    goal: 'Spot the crier’s shills: they bid when he looks at them first. Tap one as he does it; with two noted, accuse him',
    touch: 'Tap a bidder to note a tell. Accuse and Let it go are below',
    keys: '1–6 note a bidder, A accuse, B bid, P let it go, Enter opens a lot',
    fact: 'Auctions in Rome were held at a spear stuck in the ground, the sign of a public sale.',
    source: 'Cicero, On Duties 2.83; Festus, s.v. hasta.',
  },
  hide: {
    skill: 'Streetwise',
    goal: 'Hide the ledger where the soldiers will not move, count or read, before the doors give way',
    touch: 'Tap a place to read it, then Hide it here',
    keys: '1–6 read a place, Enter to hide it there',
    fact: 'When Caesar’s men came for the treasury the keys could not be found, so the doors were broken open.',
    source: 'Plutarch, Caesar 35; Appian, Civil Wars 2.41.',
  },
  inventory: {
    skill: 'Scribing',
    goal: 'Count each pile by its groups, in fives, and call the figure the room holds, not the ledger. Keep your eyes off the hiding place',
    touch: 'Count the groups, then tap the right figure',
    keys: '1–3 call a figure, H for a hint',
    fact: 'Pliny says Caesar took 15,000 gold bars, 30,000 silver bars and 30 million sesterces from the treasury.',
    source: 'Pliny, Natural History 33.56.',
  },
  petitions: {
    skill: 'Scribing',
    goal: 'Put each petition on its pile: urgent, false, bribe attached, or routine',
    touch: 'Read the petition, then tap its pile',
    keys: '1–4 a pile, H for a hint',
    fact: 'In April 49 BC Caesar left the praetor Marcus Aemilius Lepidus in charge of Rome.',
    source: 'Appian, Civil Wars 2.41; Cassius Dio 41.18.3.',
  },
}

// ---------------------------------------------------------------- guidance
// For the shared guidance layer (first-time card, yellow highlight, ghost hand, idle
// hints): help[id] = { goal, touch, keys }, and nextHint(st) -> { id, kind: 'tap' } naming
// the hit region (ink2-games-ui.js layout ids) of the best next move, or null when the
// best move is to watch. The hint follows the same strategy the goal line teaches.
export const help = Object.fromEntries(Object.entries(info).map(([id, i]) => [id, { goal: i.goal, touch: i.touch, keys: i.keys }]))
// The bearers' points show as tiles when every offer is a word or two, else one row per point.
export const bearerTiles = (st) => st.terms.length <= 4 && st.terms.every((t) => t.options.length <= 4 && t.options.every((o) => o.length <= 12))
const tap = (id) => ({ id, kind: 'tap' })
const hints = {
  road(st) {
    if (st.phase === 'ride') return tap('ride')
    if (st.phase === 'after') return tap('next')
    const e = st.events[st.ev],
      o = road.open(st, e)
    if (o.talk && road.odds(st, e) >= 0.6) return tap('talk')
    if (o.outrun) return tap('outrun')
    if (o.bribe) return tap('bribe')
    return o.talk ? tap('talk') : null
  },
  greek(st) {
    if (st.sel) return tap('let ' + st.truth[st.sel])
    if (st.view === 'key') return tap('key')
    for (const [k, kw] of st.known.entries()) {
      if (kw.used) continue
      const j = st.words.findIndex((w) => w.plain === kw.word)
      if (j < 0) continue
      return tap(st.crib === k ? 'word ' + j : 'crib ' + k)
    }
    const n = st.greek.length
    if (!st.known.length && st.slide !== st.shift) return tap((st.shift - st.slide + n) % n <= n / 2 ? 'slide -1' : 'slide 1')
    const g = st.symbols.find((g) => st.key[g] !== st.truth[g])
    if (g) {
      const j = st.words.findIndex((w) => w.cipher.includes(g) && [...w.cipher].find((c) => !st.key[c]) === g)
      return j >= 0 ? tap('word ' + j) : tap('hint')
    }
    return tap('check')
  },
  bearers(st) {
    if (st.heard >= 0) return tap('close')
    const unheard = st.heardAll.indexOf(false)
    if (unheard >= 0) return tap('party ' + unheard)
    for (const t of st.terms) {
      const ok = t.options.findIndex((_, j) => st.parties.every((p) => p.acc[t.id].includes(j)))
      if (ok >= 0 && st.pick[t.id] !== ok) return tap(bearerTiles(st) ? 'opt ' + t.id + ' ' + ok : 'term ' + t.id)
    }
    return tap('propose')
  },
  auction(st) {
    if (st.phase === 'lot') return tap('open')
    const ready = st.bidders.find((b) => !b.exposed && b.ev >= st.needEv)
    if (ready) return tap(st.sel === ready.i ? 'accuse' : 'bidder ' + ready.i)
    const tell = st.bidders.find((b) => !b.exposed && b.tell && !b.noted)
    if (tell) return tap('bidder ' + tell.i)
    const l = st.lots[st.lot]
    if (l?.target && st.high !== YOU && st.quiet > 1.5 && st.price + st.step <= Math.min(l.fair ?? l.value, st.purse)) return tap('bid')
    return null
  },
  hide(st) {
    if (st.phase !== 'listen') return null
    const best = st.places
      .map((p, i) => [p, i])
      .filter(([p]) => p.safe ?? !st.search.includes(p.id))
      .sort((a, b) => hide.eta(st, a[1]) - hide.eta(st, b[1]))[0]
    if (!best) return null
    return tap(st.sel === best[1] ? 'go' : 'place ' + best[1])
  },
  inventory(st) {
    const l = st.lines[st.cur]
    return l ? tap('call ' + l.options.indexOf(l.count)) : null
  },
  petitions(st) {
    const p = st.items[st.cur]
    return p ? tap('pile ' + p.pile) : null
  },
}
export function nextHint(st) {
  if (st.status !== 'play') return null
  return hints[st.id](st)
}
// firstHint(st) -> the guided first move. Where the game has one answer (hide), it shows how a move is made without
// giving it away: every place is ringed (`any`), and reading any of them is a right first move.
export function firstHint(st) {
  if (st.id !== 'hide' || st.status !== 'play') return nextHint(st)
  const any = st.places.map((p, i) => 'place ' + i)
  return { id: any[0], kind: 'tap', any }
}
// firstWhy(st) -> one plain line for the guided first move (docs/QUESTS.md "Mini-game guidance").
const whys = {
  road: () => 'Tap Ride on. Nothing has gone wrong yet.',
  greek: (st, h) => (h.id.startsWith('slide') ? 'Tap ' + (h.id === 'slide -1' ? 'Back one' : 'On one') + ' to slide the key one letter. Keep going until the words turn into Latin.' : 'Tap the yellow word. It is one you already know.'),
  bearers: () => 'Tap the yellow party and hear them out. Offers come after.',
  auction: () => 'Tap to open the lot. Then watch who bids when the crier looks at them first.',
  hide: () => 'Tap any yellow place to read it. Reading is free. When one sounds safe, tap Hide it here.',
  inventory: (st) => 'Count the groups, in fives. This pile comes to ' + st.lines[st.cur].count.toLocaleString('en-GB') + ': tap it.',
  petitions(st) {
    const p = st.items[st.cur]
    return 'Tap ' + st.piles.find((k) => k.id === p.pile).label + '. ' + (p.why || '')
  },
}
export function firstWhy(st) {
  const h = nextHint(st)
  return h ? whys[st.id](st, h) : ''
}
export const tally = (st) => inventory.tally(st)
export const roadOdds = (st, e = st.events[st.ev]) => (e ? road.odds(st, e) : 0)
export const runOdds = (st, e = st.events[st.ev]) => (e ? road.runOdds(st, e) : 0)
export const roadOpen = (st) => road.open(st)
export const roadStage = (st) => road.stage(st)
export const soldierAt = (st) => inventory.soldier(st)
export const eta = (st, i) => hide.eta(st, i)
export const partyAsks = (p, terms, pick) => bearers.asks(p, terms, pick)

// The quest runner's registry: registerAll(registerMinigame) registers each game
// as registerMinigame(id, impl). impl.create(opts) makes a state; the canvas UI is
// play() from ink2-games-ui.js (impl.ui).
export const ink2Games = Object.fromEntries(
  Object.keys(games).map((id) => [
    id,
    {
      id,
      skill: games[id].skill,
      create: (opts) => create(id, opts),
      tick,
      input,
      result,
      info: info[id],
      help: help[id],
      nextHint,
      defaults: defaults[id],
      ui: './ink2-games-ui.js',
    },
  ]),
)
export function registerAll(register) {
  for (const [id, impl] of Object.entries(ink2Games)) register(id, impl)
  return Object.keys(ink2Games)
}
