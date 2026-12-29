// M2 (W6): simple working fallbacks for the two mini-games of The Doors of Saturn, so the set
// piece plays before W5's games (ink2-games.js 'hide' and 'inventory') land. Pure rules (no DOM);
// the phone-first buttons are in doors-games-ui.js (impl.ui). Registered with registry.js only if
// no game of that id is registered yet, so W5's registration (registerAll) replaces them.
//
// Contract both versions meet (docs/QUESTS.md "The Doors of Saturn"):
//   create({ level, s, data, random }) → st with id, status 'play'|'won'|'lost', time, limit, score,
//   need, misses, maxMisses, last, reason; tick(st, dt); input(st, cmd, ...args); info;
//   result(st) → { won, flags } where, for 'hide', flags.place is the id of the place the ledger went
//   (one of data.places ids: the quest step keeps it, `keep: 'place'`, and plays 'found' if unsafe).
//   'hide' data: { places: text-ink2 doors.hiding, help }. No clock (Cameron: no timing requirements).
//   'inventory' data: { lines: doors.count.lines, totals, tally, barks, help, wrong, ledger: { id: n }, spot }.
export const MAX_WRONG = 3
// Cameron's playtest (binding for M2): no timing requirements. The doors give when the ledger is hidden.

// ---- hide: choose where the ledger goes before the doors give way -------------------------------
function createHide({ level = 1, data = {} } = {}) {
  const places = (data.places || []).map((p) => ({ id: p.id, name: p.name, text: p.text || '', safe: !!p.safe, why: p.why || '' }))
  return { id: 'hide', status: 'play', time: Infinity, limit: 0, level, score: 0, need: 1, misses: 0, maxMisses: Infinity, last: '', reason: '', places, look: -1, hidden: -1, help: data.help || '' }
}
// ---- inventory: call each line off the stack, not the ledger -------------------------------------
// The stack shows the count in tens of thousands, thousands, hundreds, tens and ones (as the soldiers
// lay out bars and sacks); three calls are offered, one right. Wrong calls: the centurion's carts disagree.
export const places = [10000, 1000, 100, 10, 1]
export const stack = (n) => places.map((u) => Math.floor(n / u) % 10)
// stack(17910) → [1, 7, 9, 1, 0]. swap: two neighbouring digits swapped (a misread), never a leading 0.
const swap = (n) => {
  const d = String(n).split('')
  for (let i = d.length - 1; i > 0; i--)
    if (d[i] !== d[i - 1]) {
      ;[d[i], d[i - 1]] = [d[i - 1], d[i]]
      if (d[0] !== '0') return Number(d.join(''))
      ;[d[i], d[i - 1]] = [d[i - 1], d[i]]
    }
  return n + 1
}
export function calls(line, ledger, random = Math.random) {
  const n = line.count
  const step = n >= 1000 ? 100 : n >= 100 ? 10 : 3
  const pool = [ledger, swap(n), n + step, n - step, n * 10].filter((x) => Number.isInteger(x) && x > 0 && x !== n)
  const out = [n]
  for (const x of pool) if (out.length < 3 && !out.includes(x)) out.push(x)
  // Shuffle (Fisher–Yates with the game's random), so the right call moves about.
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
function createInventory({ level = 1, data = {}, random = Math.random } = {}) {
  const lines = (data.lines || []).map((l) => ({ ...l, calls: calls(l, data.ledger?.[l.id], random) }))
  return {
    id: 'inventory',
    status: 'play',
    time: Infinity,
    limit: 0,
    score: 0,
    need: lines.length,
    misses: 0,
    maxMisses: MAX_WRONG + (level >= 30 ? 1 : 0),
    last: '',
    reason: '',
    lines,
    cur: 0,
    called: [],
    barks: data.barks || [],
    bark: 0,
    barkT: 5,
    help: data.help || '',
    wrong: data.wrong || '',
    tally: data.tally || '',
    t: 0,
  }
}
export function create(id, opts = {}) {
  if (id === 'hide') return createHide(opts)
  if (id === 'inventory') return createInventory(opts)
  throw new Error('No doors game ' + id)
}
export function tick(st, dt) {
  if (st.status !== 'play') return st
  if (st.id === 'inventory') {
    st.t += dt
    st.barkT -= dt
    if (st.barkT <= 0 && st.barks.length) {
      st.bark = (st.bark + 1) % st.barks.length
      st.barkT = 7
    }
  }
  return st
}
export function input(st, cmd, arg) {
  if (st.status !== 'play') return st
  if (st.id === 'hide') {
    // look: read a place; hide: put the ledger there (the doors decide the rest).
    const i = typeof arg === 'string' ? st.places.findIndex((p) => p.id === arg) : arg
    if (!st.places[i]) return st
    if (cmd === 'look') {
      st.look = i
      st.last = 'look'
    } else if (cmd === 'hide') {
      st.hidden = i
      st.look = i
      st.score = 1
      st.status = 'won'
      st.last = 'hidden'
    }
  } else if (st.id === 'inventory' && cmd === 'call') {
    const line = st.lines[st.cur]
    if (!line) return st
    if (Number(arg) === line.count) {
      st.called.push(line.id)
      st.score++
      st.cur++
      st.last = 'right'
      if (st.cur >= st.lines.length) st.status = 'won'
    } else {
      st.misses++
      st.last = 'wrong'
      if (st.misses >= st.maxMisses) {
        st.status = 'lost'
        st.reason = 'misses'
      }
    }
  }
  return st
}
export function result(st) {
  const won = st.status === 'won'
  if (st.id === 'hide') {
    const p = st.places[st.hidden]
    return { id: st.id, won, flags: { place: p?.id || '', safe: !!p?.safe } }
  }
  return { id: st.id, won, flags: { called: st.score, wrong: st.misses } }
}
// Guidance (the shared layer, docs/QUESTS.md "Mini-game guidance"): what each game is and how to play it,
// and nextHint(st), the next correct element to highlight after an idle spell or two wrong moves.
export const help = {
  hide: { goal: 'Hide Aquila’s ledger where the soldiers will not look', touch: 'Tap a place to read it, then Hide it here', keys: '1–6 read a place, Enter hides it there' },
  inventory: { goal: 'Call each line off the stack for the centurion’s scribe', touch: 'Read the stack, then tap the number to call', keys: '1–3 call a number' },
}
// → { id, target } with target the data-dg selector value: a place id to read, 'hide', or the number to call.
export function nextHint(st) {
  if (!st || st.status !== 'play') return null
  if (st.id === 'hide') {
    const safe = st.places.findIndex((p) => p.safe)
    if (st.look === safe && safe >= 0) return { id: 'hide', target: 'hide' }
    return safe >= 0 ? { id: 'look', target: st.places[safe].id } : null
  }
  const line = st.lines?.[st.cur]
  return line ? { id: 'call', target: line.count } : null
}
export const info = {
  hide: {
    goal: 'Hide Aquila’s ledger where the soldiers will not look',
    touch: 'Tap a place to read it, then Hide it here',
    keys: '1–6 read a place, Enter hides it there',
    fact: 'The tribune Lucius Caecilius Metellus stood in the treasury doorway and invoked the law against taking the money.',
    source: 'Plutarch, Caesar 35.',
  },
  inventory: {
    goal: 'Call each line off the stack for the centurion’s scribe',
    touch: 'Read the stack, then tap the number to call',
    keys: '1–3 call a number',
    fact: 'Pliny gives what was taken: 15,000 gold bars, 30,000 silver bars and 30 million sesterces in coin.',
    source: 'Pliny, Natural History 33.56.',
  },
}
export const doorsGames = Object.fromEntries(
  ['hide', 'inventory'].map((id) => [
    id,
    { id, skill: id === 'hide' ? 'Streetwise' : 'Scribing', create: (opts) => create(id, opts), tick, input, result, info: info[id], help: help[id], nextHint, ui: './doors-games-ui.js', fallback: true },
  ]),
)
// Register the fallbacks unless a game of that id is already registered (W5's win).
export function registerFallbacks(register, registered = {}) {
  const out = []
  for (const [id, impl] of Object.entries(doorsGames))
    if (!registered[id]) {
      register(id, impl)
      out.push(id)
    }
  return out
}
